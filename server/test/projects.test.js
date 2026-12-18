import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';

const CLIENT_ORIGIN = 'http://client.test';
const JWT_SECRET = 'j'.repeat(32);
const CSRF_SECRET = 'c'.repeat(32);

function createQuery(resolveRows) {
  let skip = 0;
  let limit = Infinity;
  let populateUser = false;
  let selectedFields;

  const query = {
    select(fields) {
      selectedFields = fields.split(/\s+/);
      return this;
    },
    sort() {
      return this;
    },
    skip(value) {
      skip = value;
      return this;
    },
    limit(value) {
      limit = value;
      return this;
    },
    populate() {
      populateUser = true;
      return this;
    },
    async lean() {
      return resolveRows({ skip, limit, populateUser, selectedFields });
    },
    then(resolve, reject) {
      return Promise.resolve(resolveRows({ skip, limit, populateUser, selectedFields })).then(resolve, reject);
    },
  };

  return query;
}

function makeProjectModels() {
  const projects = [];
  const memberships = [];
  const users = [
    { _id: '111111111111111111111111', id: '111111111111111111111111', name: 'Owner', email: 'owner@example.com' },
    { _id: '222222222222222222222222', id: '222222222222222222222222', name: 'Member', email: 'member@example.com' },
    { _id: '333333333333333333333333', id: '333333333333333333333333', name: 'Outside', email: 'outside@example.com' },
  ];

  function makeDocument(data) {
    return {
      ...data,
      async save() {
        return this;
      },
      toObject() {
        const { save, toObject, ...plain } = this;
        return plain;
      },
    };
  }

  const ProjectModel = {
    async create(data) {
      const project = makeDocument({
        _id: 'aaaaaaaaaaaaaaaaaaaaaaaa',
        ...data,
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      projects.push(project);
      return project;
    },
    async findById(id) {
      return projects.find((project) => project._id === String(id)) || null;
    },
    find(filter) {
      return createQuery(({ skip, limit }) => {
        const projectIds = new Set((filter._id?.$in || []).map(String));
        return projects
          .filter((project) => projectIds.has(project._id))
          .filter((project) => !filter.status || project.status === filter.status)
          .slice(skip, skip + limit)
          .map(({ save, toObject, ...project }) => project);
      });
    },
    async countDocuments(filter) {
      const projectIds = new Set((filter._id?.$in || []).map(String));
      return projects.filter((project) => projectIds.has(project._id))
        .filter((project) => !filter.status || project.status === filter.status).length;
    },
    async deleteOne({ _id }) {
      const index = projects.findIndex((project) => project._id === String(_id));
      if (index >= 0) projects.splice(index, 1);
    },
  };

  const MembershipModel = {
    async create(data) {
      const membership = makeDocument({ ...data, createdAt: new Date() });
      memberships.push(membership);
      return membership;
    },
    async findOne({ projectId, userId }) {
      return memberships.find((membership) => String(membership.projectId) === String(projectId)
        && String(membership.userId) === String(userId)) || null;
    },
    find(filter) {
      return createQuery(({ populateUser, selectedFields }) => {
        const rows = memberships
          .filter((membership) => (!filter.userId || String(membership.userId) === String(filter.userId))
          && (!filter.projectId || String(membership.projectId) === String(filter.projectId))
          && (!filter.role || membership.role === filter.role))
        .map((membership) => {
          const { save, toObject, ...plain } = membership;
          if (!populateUser) return plain;
          return {
            ...plain,
            userId: users.find((user) => user._id === String(membership.userId)),
          };
        });
        return selectedFields
          ? rows.map((row) => Object.fromEntries(selectedFields.map((field) => [field, row[field]])))
          : rows;
      });
    },
    async countDocuments(filter) {
      return memberships.filter((membership) => String(membership.projectId) === String(filter.projectId)
        && (!filter.role || membership.role === filter.role)).length;
    },
    async deleteOne({ projectId, userId }) {
      const index = memberships.findIndex((membership) => String(membership.projectId) === String(projectId)
        && String(membership.userId) === String(userId));
      if (index >= 0) memberships.splice(index, 1);
    },
  };

  const UserModel = {
    async findById(id) {
      return users.find((user) => user._id === String(id)) || null;
    },
    async findOne({ email }) {
      return users.find((user) => user.email === email) || null;
    },
  };

  const authService = {
    async login({ email }) {
      const user = users.find((item) => item.email === email.toLowerCase());
      if (!user) throw new Error('Unexpected test user');
      return { id: user.id, name: user.name, email: user.email };
    },
  };

  return { ProjectModel, MembershipModel, UserModel, authService };
}

describe('project and membership API', () => {
  let server;
  let baseUrl;
  let ownerSession;

  async function login(email) {
    const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: CLIENT_ORIGIN },
      body: JSON.stringify({ email, password: 'valid-test-password' }),
    });
    assert.equal(response.status, 200);
    const cookie = response.headers.get('set-cookie').split(';', 1)[0];
    const csrfResponse = await fetch(`${baseUrl}/api/v1/auth/csrf`, {
      headers: { cookie },
    });
    const { data: { token } } = await csrfResponse.json();
    return { cookie, token };
  }

  async function request(path, session, { method = 'GET', body } = {}) {
    const headers = {
      origin: CLIENT_ORIGIN,
      cookie: session.cookie,
    };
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
    const models = makeProjectModels();
    server = createApp({
      clientOrigin: CLIENT_ORIGIN,
      authService: models.authService,
      userModel: models.UserModel,
      projectModel: models.ProjectModel,
      membershipModel: models.MembershipModel,
      jwtSecret: JWT_SECRET,
      csrfSecret: CSRF_SECRET,
    }).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    ownerSession = await login('owner@example.com');
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });

  it('creates persistent owner membership, lists projects, and rejects invalid data', async () => {
    const invalid = await request('/projects', ownerSession, {
      method: 'POST',
      body: { name: 'x', key: 'bad key' },
    });
    assert.equal(invalid.status, 400);

    const created = await request('/projects', ownerSession, {
      method: 'POST',
      body: { name: 'DevFlow', key: 'dev', description: 'Project workflow' },
    });
    assert.equal(created.status, 201);
    const { data: { project } } = await created.json();
    assert.equal(project.ownerId, '111111111111111111111111');

    const list = await request('/projects', ownerSession);
    assert.equal(list.status, 200);
    const { data: projects, meta } = await list.json();
    assert.equal(projects.length, 1);
    assert.equal(projects[0].currentRole, 'owner');
    assert.equal(meta.total, 1);
  });

  it('allows owners to manage members and scopes project reads by membership', async () => {
    const add = await request('/projects/aaaaaaaaaaaaaaaaaaaaaaaa/members', ownerSession, {
      method: 'POST',
      body: { email: 'member@example.com', role: 'member' },
    });
    assert.equal(add.status, 201);

    const duplicate = await request('/projects/aaaaaaaaaaaaaaaaaaaaaaaa/members', ownerSession, {
      method: 'POST',
      body: { email: 'member@example.com' },
    });
    assert.equal(duplicate.status, 409);

    const memberSession = await login('member@example.com');
    const detail = await request('/projects/aaaaaaaaaaaaaaaaaaaaaaaa', memberSession);
    assert.equal(detail.status, 200);
    assert.equal((await detail.json()).data.project.currentRole, 'member');

    const members = await request('/projects/aaaaaaaaaaaaaaaaaaaaaaaa/members', memberSession);
    assert.equal(members.status, 200);
    assert.equal((await members.json()).data.members.length, 2);

    const forbiddenUpdate = await request('/projects/aaaaaaaaaaaaaaaaaaaaaaaa', memberSession, {
      method: 'PATCH',
      body: { status: 'archived' },
    });
    assert.equal(forbiddenUpdate.status, 403);

    const promote = await request(
      '/projects/aaaaaaaaaaaaaaaaaaaaaaaa/members/222222222222222222222222',
      ownerSession,
      { method: 'PATCH', body: { role: 'owner' } },
    );
    assert.equal(promote.status, 200);

    const ownerUpdate = await request('/projects/aaaaaaaaaaaaaaaaaaaaaaaa', memberSession, {
      method: 'PATCH',
      body: { status: 'archived' },
    });
    assert.equal(ownerUpdate.status, 200);
    assert.equal((await ownerUpdate.json()).data.project.status, 'archived');

    const demote = await request(
      '/projects/aaaaaaaaaaaaaaaaaaaaaaaa/members/222222222222222222222222',
      ownerSession,
      { method: 'PATCH', body: { role: 'member' } },
    );
    assert.equal(demote.status, 200);

    const removeMember = await request(
      '/projects/aaaaaaaaaaaaaaaaaaaaaaaa/members/222222222222222222222222',
      ownerSession,
      { method: 'DELETE' },
    );
    assert.equal(removeMember.status, 204);

    const outsideSession = await login('outside@example.com');
    const hiddenProject = await request('/projects/aaaaaaaaaaaaaaaaaaaaaaaa', outsideSession);
    assert.equal(hiddenProject.status, 404);
  });

  it('prevents removing the project creator', async () => {
    const removeCreator = await request(
      '/projects/aaaaaaaaaaaaaaaaaaaaaaaa/members/111111111111111111111111',
      ownerSession,
      { method: 'DELETE' },
    );
    assert.equal(removeCreator.status, 409);
  });
});
