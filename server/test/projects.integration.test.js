import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import User from '../src/modules/users/user.model.js';
import Project from '../src/modules/projects/project.model.js';
import ProjectMembership from '../src/modules/projects/membership.model.js';
import { startIsolatedMongo } from '../src/test-support/mongo.js';

const CLIENT_ORIGIN = 'http://client.test';
const JWT_SECRET = 'j'.repeat(32);
const CSRF_SECRET = 'c'.repeat(32);
const TEST_PASSWORD = 'isolated-test-password';

describe('MongoDB project integration', () => {
  let database;
  let server;
  let baseUrl;
  let ownerSession;
  let memberSession;
  let outsiderSession;
  let projectId;
  let secondProjectId;
  let ownerId;
  let memberId;
  let outsiderId;

  async function login(email) {
    const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: CLIENT_ORIGIN },
      body: JSON.stringify({ email, password: TEST_PASSWORD }),
    });
    assert.equal(response.status, 200);
    const cookie = response.headers.get('set-cookie').split(';', 1)[0];
    const csrfResponse = await fetch(`${baseUrl}/api/v1/auth/csrf`, {
      headers: { cookie },
    });
    assert.equal(csrfResponse.status, 200);
    const { data: { token } } = await csrfResponse.json();
    return { cookie, token };
  }

  async function request(path, session, { method = 'GET', body } = {}) {
    const headers = { origin: CLIENT_ORIGIN, cookie: session.cookie };
    if (method !== 'GET') {
      headers['x-csrf-token'] = session.token;
      headers['content-type'] = 'application/json';
    }

    return fetch(`${baseUrl}/api/v1${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  }

  before(async () => {
    database = await startIsolatedMongo();
    assert.match(database.name, /^devflow_test_[a-f0-9]+$/);
    assert.equal(mongoose.connection.readyState, 1);
    await Promise.all([User.init(), Project.init(), ProjectMembership.init()]);

    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);
    const [owner, member, outsider] = await User.create([
      { name: 'Owner User', email: 'owner@test.invalid', passwordHash },
      { name: 'Member User', email: 'member@test.invalid', passwordHash },
      { name: 'Outside User', email: 'outside@test.invalid', passwordHash },
    ]);
    ownerId = owner._id.toString();
    memberId = member._id.toString();
    outsiderId = outsider._id.toString();

    server = createApp({
      clientOrigin: CLIENT_ORIGIN,
      jwtSecret: JWT_SECRET,
      csrfSecret: CSRF_SECRET,
    }).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    ownerSession = await login(owner.email);
    memberSession = await login(member.email);
    outsiderSession = await login(outsider.email);
  });

  after(async () => {
    try {
      if (server) {
        await new Promise((resolve, reject) => {
          server.close((error) => error ? reject(error) : resolve());
        });
      }
    } finally {
      if (database) {
        await database.close();
      }
    }
  });

  it('creates a project and owner membership that persist in MongoDB', async () => {
    const response = await request('/projects', ownerSession, {
      method: 'POST',
      body: { name: 'Persisted Project', key: 'PERSIST', description: 'Mongo integration' },
    });
    assert.equal(response.status, 201);
    const { data: { project } } = await response.json();
    projectId = project._id;

    const storedProject = await Project.findById(projectId).lean();
    const ownerMembership = await ProjectMembership.findOne({
      projectId,
      userId: ownerId,
    }).lean();
    assert.equal(storedProject.name, 'Persisted Project');
    assert.equal(storedProject.issueSequence, 0);
    assert.equal(ownerMembership.role, 'owner');

    const retrieved = await request(`/projects/${projectId}`, ownerSession);
    assert.equal(retrieved.status, 200);
    assert.equal((await retrieved.json()).data.project.key, 'PERSIST');

    const duplicateKey = await request('/projects', ownerSession, {
      method: 'POST',
      body: { name: 'Duplicate Project', key: 'PERSIST' },
    });
    assert.equal(duplicateKey.status, 409);

    const second = await request('/projects', ownerSession, {
      method: 'POST',
      body: { name: 'Another Project', key: 'ANOTHER' },
    });
    assert.equal(second.status, 201);
    secondProjectId = (await second.json()).data.project._id;
  });

  it('persists membership management and enforces owner/member permissions', async () => {
    const nonMemberRead = await request(`/projects/${projectId}`, memberSession);
    assert.equal(nonMemberRead.status, 404);

    const added = await request(`/projects/${projectId}/members`, ownerSession, {
      method: 'POST',
      body: { email: 'member@test.invalid', role: 'member' },
    });
    assert.equal(added.status, 201);
    const storedMembership = await ProjectMembership.findOne({
      projectId,
      userId: memberId,
    }).lean();
    assert.equal(storedMembership.role, 'member');

    const memberRead = await request(`/projects/${projectId}`, memberSession);
    assert.equal(memberRead.status, 200);
    assert.equal((await memberRead.json()).data.project.currentRole, 'member');

    const forbiddenProjectUpdate = await request(`/projects/${projectId}`, memberSession, {
      method: 'PATCH',
      body: { status: 'archived' },
    });
    assert.equal(forbiddenProjectUpdate.status, 403);

    const promoted = await request(`/projects/${projectId}/members/${memberId}`, ownerSession, {
      method: 'PATCH',
      body: { role: 'owner' },
    });
    assert.equal(promoted.status, 200);
    assert.equal((await ProjectMembership.findOne({ projectId, userId: memberId }).lean()).role, 'owner');

    const memberOwnerUpdate = await request(`/projects/${projectId}`, memberSession, {
      method: 'PATCH',
      body: { status: 'archived' },
    });
    assert.equal(memberOwnerUpdate.status, 200);

    const cannotRemoveCreator = await request(`/projects/${projectId}/members/${ownerId}`, ownerSession, {
      method: 'DELETE',
    });
    assert.equal(cannotRemoveCreator.status, 409);

    const removed = await request(`/projects/${projectId}/members/${memberId}`, ownerSession, {
      method: 'DELETE',
    });
    assert.equal(removed.status, 204);
    assert.equal(await ProjectMembership.countDocuments({ projectId, userId: memberId }), 0);
    assert.equal((await request(`/projects/${projectId}`, memberSession)).status, 404);
  });

  it('does not expose a different project to a nonmember', async () => {
    assert.ok(secondProjectId);
    assert.equal((await request(`/projects/${secondProjectId}`, outsiderSession)).status, 404);
    assert.equal(await ProjectMembership.countDocuments({
      projectId: secondProjectId,
      userId: outsiderId,
    }), 0);
  });
});
