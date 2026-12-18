import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import User from '../src/modules/users/user.model.js';
import Project from '../src/modules/projects/project.model.js';
import ProjectMembership from '../src/modules/projects/membership.model.js';
import Issue from '../src/modules/issues/issue.model.js';
import Sprint from '../src/modules/sprints/sprint.model.js';
import { startIsolatedMongo } from '../src/test-support/mongo.js';

const CLIENT_ORIGIN = 'http://client.test';
const JWT_SECRET = 's'.repeat(32);
const CSRF_SECRET = 'c'.repeat(32);
const TEST_PASSWORD = 'isolated-test-password';

describe('MongoDB sprint integration', () => {
  let database;
  let server;
  let baseUrl;
  let ownerSession;
  let memberSession;
  let outsideSession;
  let projectId;
  let otherProjectId;
  let outsideIssueId;
  let ownerIssueId;
  let sprintId;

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

  async function createIssue(project, session, title) {
    const response = await request(`/projects/${project}/issues`, session, {
      method: 'POST',
      body: { title },
    });
    assert.equal(response.status, 201);
    return (await response.json()).data.issue._id;
  }

  before(async () => {
    database = await startIsolatedMongo();
    assert.match(database.name, /^devflow_test_[a-f0-9]+$/);
    assert.equal(mongoose.connection.readyState, 1);
    await Promise.all([
      User.init(),
      Project.init(),
      ProjectMembership.init(),
      Issue.init(),
      Sprint.init(),
    ]);

    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);
    const [owner, member, outside] = await User.create([
      { name: 'Sprint Owner', email: 'owner@sprints.test', passwordHash },
      { name: 'Sprint Member', email: 'member@sprints.test', passwordHash },
      { name: 'Sprint Outsider', email: 'outside@sprints.test', passwordHash },
    ]);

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

    projectId = await createProject(ownerSession, 'Sprint Project', 'SPRINT');
    otherProjectId = await createProject(ownerSession, 'Other Sprint Project', 'OTHRSP');

    const addMember = await request(`/projects/${projectId}/members`, ownerSession, {
      method: 'POST',
      body: { email: member.email },
    });
    assert.equal(addMember.status, 201);

    ownerIssueId = await createIssue(projectId, ownerSession, 'Issue in sprint project');
    outsideIssueId = await createIssue(otherProjectId, ownerSession, 'Issue in other project');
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

  it('creates, persists, lists, and updates a validated sprint for a project member', async () => {
    const invalid = await request(`/projects/${projectId}/sprints`, memberSession, {
      method: 'POST',
      body: {
        name: 'Invalid sprint dates',
        startDate: '2026-07-10',
        endDate: '2026-07-01',
      },
    });
    assert.equal(invalid.status, 400);

    const created = await request(`/projects/${projectId}/sprints`, memberSession, {
      method: 'POST',
      body: {
        name: 'Sprint One',
        goal: 'Deliver the board workflow',
        startDate: '2026-07-01',
        endDate: '2026-07-14',
        status: 'active',
      },
    });
    assert.equal(created.status, 400);

    const response = await request(`/projects/${projectId}/sprints`, memberSession, {
      method: 'POST',
      body: {
        name: 'Sprint One',
        goal: 'Deliver the board workflow',
        startDate: '2026-07-01',
        endDate: '2026-07-14',
      },
    });
    assert.equal(response.status, 201);
    const sprint = (await response.json()).data.sprint;
    sprintId = sprint._id;
    assert.equal(sprint.projectId, projectId);
    assert.equal(sprint.status, 'planned');

    const stored = await Sprint.findById(sprintId).lean();
    assert.equal(stored.name, 'Sprint One');
    assert.equal(stored.goal, 'Deliver the board workflow');

    const update = await request(`/sprints/${sprintId}`, memberSession, {
      method: 'PATCH',
      body: { name: 'Sprint One Updated', endDate: '2026-07-15' },
    });
    assert.equal(update.status, 200);
    assert.equal((await update.json()).data.sprint.name, 'Sprint One Updated');

    const list = await request(`/projects/${projectId}/sprints?page=1&limit=1`, ownerSession);
    assert.equal(list.status, 200);
    const listed = await list.json();
    assert.equal(listed.data.length, 1);
    assert.equal(listed.meta.total, 1);
  });

  it('enforces sprint transitions and protects board access by project membership', async () => {
    const completedIssueId = await createIssue(projectId, ownerSession, 'Issue in completed sprint');
    const assignCompletedIssue = await request(`/sprints/${sprintId}/issues`, ownerSession, {
      method: 'POST',
      body: { issueId: completedIssueId },
    });
    assert.equal(assignCompletedIssue.status, 200);

    const outsideList = await request(`/projects/${projectId}/sprints`, outsideSession);
    assert.equal(outsideList.status, 404);
    const outsideBoard = await request(`/sprints/${sprintId}/board`, outsideSession);
    assert.equal(outsideBoard.status, 404);

    const started = await request(`/sprints/${sprintId}/start`, memberSession, { method: 'POST' });
    assert.equal(started.status, 200);
    assert.equal((await started.json()).data.sprint.status, 'active');

    const repeatedStart = await request(`/sprints/${sprintId}/start`, ownerSession, { method: 'POST' });
    assert.equal(repeatedStart.status, 409);

    const completed = await request(`/sprints/${sprintId}/complete`, ownerSession, { method: 'POST' });
    assert.equal(completed.status, 200);
    assert.equal((await completed.json()).data.sprint.status, 'completed');

    const repeatedComplete = await request(`/sprints/${sprintId}/complete`, ownerSession, { method: 'POST' });
    assert.equal(repeatedComplete.status, 409);
    const updateCompleted = await request(`/sprints/${sprintId}`, ownerSession, {
      method: 'PATCH',
      body: { name: 'Changed after completion' },
    });
    assert.equal(updateCompleted.status, 409);

    const updateCompletedIssue = await request(`/issues/${completedIssueId}`, memberSession, {
      method: 'PATCH',
      body: { status: 'done' },
    });
    assert.equal(updateCompletedIssue.status, 409);
    const deleteCompletedIssue = await request(`/issues/${completedIssueId}`, memberSession, {
      method: 'DELETE',
    });
    assert.equal(deleteCompletedIssue.status, 409);
    assert.ok(await Issue.exists({ _id: completedIssueId }));
  });

  it('adds and moves only same-project issues on the board and removes issues back to backlog', async () => {
    const newSprint = await request(`/projects/${projectId}/sprints`, ownerSession, {
      method: 'POST',
      body: {
        name: 'Board Sprint',
        startDate: '2026-08-01',
        endDate: '2026-08-14',
      },
    });
    assert.equal(newSprint.status, 201);
    const boardSprintId = (await newSprint.json()).data.sprint._id;
    const otherSprintResponse = await request(`/projects/${projectId}/sprints`, memberSession, {
      method: 'POST',
      body: {
        name: 'Another Board Sprint',
        startDate: '2026-09-01',
        endDate: '2026-09-14',
      },
    });
    assert.equal(otherSprintResponse.status, 201);
    const otherSprintId = (await otherSprintResponse.json()).data.sprint._id;

    const crossProjectAdd = await request(`/sprints/${boardSprintId}/issues`, memberSession, {
      method: 'POST',
      body: { issueId: outsideIssueId },
    });
    assert.equal(crossProjectAdd.status, 404);

    const assignments = await Promise.all([
      request(`/sprints/${boardSprintId}/issues`, memberSession, {
        method: 'POST',
        body: { issueId: ownerIssueId },
      }),
      request(`/sprints/${otherSprintId}/issues`, ownerSession, {
        method: 'POST',
        body: { issueId: ownerIssueId },
      }),
    ]);
    assert.deepEqual(assignments.map(({ status }) => status).sort(), [200, 409]);
    const assignedSprintId = (await Issue.findById(ownerIssueId).lean()).sprintId.toString();
    assert.ok([boardSprintId, otherSprintId].includes(assignedSprintId));
    const unassignedSprintId = assignedSprintId === boardSprintId ? otherSprintId : boardSprintId;

    const move = await request(`/sprints/${assignedSprintId}/issues/${ownerIssueId}`, memberSession, {
      method: 'PATCH',
      body: { status: 'in_progress' },
    });
    assert.equal(move.status, 200);
    assert.equal((await move.json()).data.issue.status, 'in_progress');

    const board = await request(`/sprints/${assignedSprintId}/board`, ownerSession);
    assert.equal(board.status, 200);
    const boardData = (await board.json()).data;
    assert.equal(boardData.columns.in_progress.length, 1);
    assert.equal(boardData.columns.in_progress[0]._id, ownerIssueId);

    const crossSprintMove = await request(`/sprints/${unassignedSprintId}/issues/${ownerIssueId}`, memberSession, {
      method: 'PATCH',
      body: { status: 'done' },
    });
    assert.equal(crossSprintMove.status, 404);

    const remove = await request(`/sprints/${assignedSprintId}/issues/${ownerIssueId}`, memberSession, {
      method: 'DELETE',
    });
    assert.equal(remove.status, 204);
    const removedIssue = await Issue.findById(ownerIssueId).lean();
    assert.equal(removedIssue.sprintId, null);
    assert.equal(removedIssue.status, 'backlog');
  });
});
