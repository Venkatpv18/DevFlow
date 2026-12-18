import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import User from '../src/modules/users/user.model.js';
import Project from '../src/modules/projects/project.model.js';
import ProjectMembership from '../src/modules/projects/membership.model.js';
import Issue from '../src/modules/issues/issue.model.js';
import { startIsolatedMongo } from '../src/test-support/mongo.js';

const CLIENT_ORIGIN = 'http://client.test';
const JWT_SECRET = 'j'.repeat(32);
const CSRF_SECRET = 'c'.repeat(32);
const TEST_PASSWORD = 'isolated-test-password';

describe('MongoDB issue integration', () => {
  let database;
  let server;
  let baseUrl;
  let ownerSession;
  let memberSession;
  let outsideSession;
  let projectId;
  let otherProjectId;
  let memberId;
  let outsideId;
  let firstIssueId;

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

  async function createProject(session, name, key) {
    const response = await request('/projects', session, {
      method: 'POST',
      body: { name, key },
    });
    assert.equal(response.status, 201);
    return (await response.json()).data.project._id;
  }

  before(async () => {
    database = await startIsolatedMongo();
    assert.match(database.name, /^devflow_test_[a-f0-9]+$/);
    assert.equal(mongoose.connection.readyState, 1);
    await Promise.all([User.init(), Project.init(), ProjectMembership.init(), Issue.init()]);

    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);
    const [owner, member, outside] = await User.create([
      { name: 'Owner User', email: 'owner@issues.test', passwordHash },
      { name: 'Member User', email: 'member@issues.test', passwordHash },
      { name: 'Outside User', email: 'outside@issues.test', passwordHash },
    ]);
    memberId = member._id.toString();
    outsideId = outside._id.toString();

    server = createApp({
      clientOrigin: CLIENT_ORIGIN,
      jwtSecret: JWT_SECRET,
      csrfSecret: CSRF_SECRET,
    }).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    ownerSession = await login(owner.email);
    memberSession = await login(member.email);
    outsideSession = await login(outside.email);

    projectId = await createProject(ownerSession, 'Issue Project', 'ISSUE');
    otherProjectId = await createProject(ownerSession, 'Other Project', 'OTHER');

    const addMember = await request(`/projects/${projectId}/members`, ownerSession, {
      method: 'POST',
      body: { email: member.email },
    });
    assert.equal(addMember.status, 201);
    const addOutside = await request(`/projects/${otherProjectId}/members`, ownerSession, {
      method: 'POST',
      body: { email: outside.email },
    });
    assert.equal(addOutside.status, 201);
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

  it('creates and retrieves persisted issues and rejects invalid or cross-project assignees', async () => {
    const invalid = await request(`/projects/${projectId}/issues`, ownerSession, {
      method: 'POST',
      body: { title: 'x', assigneeId: outsideId },
    });
    assert.equal(invalid.status, 400);

    const crossProjectAssignee = await request(`/projects/${projectId}/issues`, ownerSession, {
      method: 'POST',
      body: { title: 'Cross-project assignment', assigneeId: outsideId },
    });
    assert.equal(crossProjectAssignee.status, 400);

    const created = await request(`/projects/${projectId}/issues`, ownerSession, {
      method: 'POST',
      body: {
        title: 'Persisted issue',
        description: 'Stored in isolated MongoDB',
        type: 'bug',
        priority: 'high',
        assigneeId: memberId,
        projectId: otherProjectId,
        number: 900,
        reporterId: outsideId,
      },
    });
    assert.equal(created.status, 400);

    const response = await request(`/projects/${projectId}/issues`, ownerSession, {
      method: 'POST',
      body: {
        title: 'Persisted issue',
        description: 'Stored in isolated MongoDB',
        type: 'bug',
        priority: 'high',
        assigneeId: memberId,
      },
    });
    assert.equal(response.status, 201);
    const { data: { issue } } = await response.json();
    firstIssueId = issue._id;
    assert.equal(issue.number, 1);
    assert.equal(issue.projectId, projectId);

    const stored = await Issue.findById(firstIssueId).lean();
    assert.equal(stored.title, 'Persisted issue');
    assert.equal(stored.reporterId.toString(), (await User.findOne({ email: 'owner@issues.test' }))._id.toString());
    assert.equal(stored.assigneeId.toString(), memberId);

    const retrieved = await request(`/issues/${firstIssueId}`, memberSession);
    assert.equal(retrieved.status, 200);
    assert.equal((await retrieved.json()).data.issue.title, 'Persisted issue');
  });

  it('updates status, priority, assignment, and enforces project membership', async () => {
    const updated = await request(`/issues/${firstIssueId}`, memberSession, {
      method: 'PATCH',
      body: { status: 'todo', priority: 'critical', assigneeId: null },
    });
    assert.equal(updated.status, 200);
    const updatedIssue = (await updated.json()).data.issue;
    assert.equal(updatedIssue.status, 'todo');
    assert.equal(updatedIssue.priority, 'critical');
    assert.equal(updatedIssue.assigneeId, null);

    const stored = await Issue.findById(firstIssueId).lean();
    assert.equal(stored.status, 'todo');
    assert.equal(stored.priority, 'critical');
    assert.equal(stored.assigneeId, null);

    const outsideRead = await request(`/issues/${firstIssueId}`, outsideSession);
    assert.equal(outsideRead.status, 404);
    const outsideList = await request(`/projects/${projectId}/issues`, outsideSession);
    assert.equal(outsideList.status, 404);
  });

  it('allocates unique issue numbers atomically and paginates filtered results', async () => {
    const concurrentResponses = await Promise.all(Array.from({ length: 8 }, (_, index) => (
      request(`/projects/${projectId}/issues`, memberSession, {
        method: 'POST',
        body: { title: `Concurrent task ${index + 1}`, priority: 'medium' },
      })
    )));
    assert.ok(concurrentResponses.every((response) => response.status === 201));
    const concurrentIssues = await Promise.all(concurrentResponses.map(async (response) => (
      (await response.json()).data.issue
    )));
    const numbers = concurrentIssues.map(({ number }) => number).sort((a, b) => a - b);
    assert.deepEqual(numbers, [2, 3, 4, 5, 6, 7, 8, 9]);
    assert.equal((await Project.findById(projectId).lean()).issueSequence, 9);

    const filtered = await request(
      `/projects/${projectId}/issues?status=todo&priority=critical&page=1&limit=1`,
      memberSession,
    );
    assert.equal(filtered.status, 200);
    const result = await filtered.json();
    assert.equal(result.data.length, 1);
    assert.equal(result.data[0]._id, firstIssueId);
    assert.deepEqual(result.meta, { page: 1, limit: 1, total: 1, pages: 1 });
  });

  it('deletes issues, returns 404 afterward, and rejects archived-project writes', async () => {
    const deleteResponse = await request(`/issues/${firstIssueId}`, ownerSession, {
      method: 'DELETE',
    });
    assert.equal(deleteResponse.status, 204);
    assert.equal((await request(`/issues/${firstIssueId}`, ownerSession)).status, 404);
    assert.equal(await Issue.countDocuments({ _id: firstIssueId }), 0);

    const archive = await request(`/projects/${projectId}`, ownerSession, {
      method: 'PATCH',
      body: { status: 'archived' },
    });
    assert.equal(archive.status, 200);
    const rejected = await request(`/projects/${projectId}/issues`, ownerSession, {
      method: 'POST',
      body: { title: 'Archived project issue' },
    });
    assert.equal(rejected.status, 409);
  });
});
