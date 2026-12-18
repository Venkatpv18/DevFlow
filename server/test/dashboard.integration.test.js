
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
const JWT_SECRET = 'd'.repeat(32);
const CSRF_SECRET = 'c'.repeat(32);
const TEST_PASSWORD = 'isolated-test-password';

describe('MongoDB dashboard integration', () => {
  let database;
  let server;
  let baseUrl;
  let ownerSession;
  let memberSession;
  let outsiderSession;
  let emptySession;

  let ownerProjectId;
  let archivedProjectId;
  let outsiderProjectId;

  async function login(email) {
    const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: CLIENT_ORIGIN,
      },
      body: JSON.stringify({
        email,
        password: TEST_PASSWORD,
      }),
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

  async function requestDashboard(session) {
    return fetch(`${baseUrl}/api/v1/dashboard/summary`, {
      headers: {
        origin: CLIENT_ORIGIN,
        cookie: session.cookie,
      },
    });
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

    const [owner, member, outsider, emptyUser] = await User.create([
      {
        name: 'Dashboard Owner',
        email: 'owner@dashboard.test',
        passwordHash,
      },
      {
        name: 'Dashboard Member',
        email: 'member@dashboard.test',
        passwordHash,
      },
      {
        name: 'Dashboard Outsider',
        email: 'outsider@dashboard.test',
        passwordHash,
      },
      {
        name: 'Dashboard Empty User',
        email: 'empty@dashboard.test',
        passwordHash,
      },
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
    outsiderSession = await login(outsider.email);
    emptySession = await login(emptyUser.email);

    const [ownerProject, archivedProject, outsiderProject] = await Project.create([
      {
        name: 'Dashboard Main Project',
        key: 'DASHMAIN',
        description: 'Main dashboard integration project',
        ownerId: owner._id,
        issueSequence: 5,
        status: 'active',
      },
      {
        name: 'Dashboard Archived Project',
        key: 'DASHARCH',
        description: 'Archived dashboard integration project',
        ownerId: owner._id,
        issueSequence: 1,
        status: 'archived',
      },
      {
        name: 'Outsider Private Project',
        key: 'OUTSIDE',
        description: 'Private outsider project',
        ownerId: outsider._id,
        issueSequence: 1,
        status: 'active',
      },
    ]);

    ownerProjectId = ownerProject._id.toString();
    archivedProjectId = archivedProject._id.toString();
    outsiderProjectId = outsiderProject._id.toString();

    await ProjectMembership.create([
      {
        projectId: ownerProject._id,
        userId: owner._id,
        role: 'owner',
      },
      {
        projectId: ownerProject._id,
        userId: member._id,
        role: 'member',
      },
      {
        projectId: archivedProject._id,
        userId: owner._id,
        role: 'owner',
      },
      {
        projectId: outsiderProject._id,
        userId: outsider._id,
        role: 'owner',
      },
    ]);

    await Issue.create([
      {
        projectId: ownerProject._id,
        number: 1,
        title: 'Backlog low priority issue',
        status: 'backlog',
        priority: 'low',
        reporterId: owner._id,
      },
      {
        projectId: ownerProject._id,
        number: 2,
        title: 'Todo medium priority issue',
        status: 'todo',
        priority: 'medium',
        reporterId: owner._id,
      },
      {
        projectId: ownerProject._id,
        number: 3,
        title: 'In progress high priority issue',
        status: 'in_progress',
        priority: 'high',
        reporterId: owner._id,
      },
      {
        projectId: ownerProject._id,
        number: 4,
        title: 'Completed critical priority issue',
        status: 'done',
        priority: 'critical',
        reporterId: owner._id,
      },
      {
        projectId: ownerProject._id,
        number: 5,
        title: 'Second completed high priority issue',
        status: 'done',
        priority: 'high',
        reporterId: owner._id,
      },
      {
        projectId: archivedProject._id,
        number: 1,
        title: 'Archived project issue',
        status: 'todo',
        priority: 'critical',
        reporterId: owner._id,
      },
      {
        projectId: outsiderProject._id,
        number: 1,
        title: 'Outsider private issue',
        status: 'done',
        priority: 'low',
        reporterId: outsider._id,
      },
    ]);

    await Sprint.create([
      {
        projectId: ownerProject._id,
        name: 'Main planned sprint',
        startDate: new Date('2026-07-01'),
        endDate: new Date('2026-07-14'),
        status: 'planned',
      },
      {
        projectId: ownerProject._id,
        name: 'Main active sprint',
        startDate: new Date('2026-07-15'),
        endDate: new Date('2026-07-28'),
        status: 'active',
      },
      {
        projectId: archivedProject._id,
        name: 'Archived completed sprint',
        startDate: new Date('2026-08-01'),
        endDate: new Date('2026-08-14'),
        status: 'completed',
      },
      {
        projectId: outsiderProject._id,
        name: 'Outsider active sprint',
        startDate: new Date('2026-09-01'),
        endDate: new Date('2026-09-14'),
        status: 'active',
      },
    ]);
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

  it('returns accurate project, issue, priority, and sprint statistics', async () => {
    const response = await requestDashboard(ownerSession);

    assert.equal(response.status, 200);

    const { data: { summary } } = await response.json();

    assert.deepEqual(summary.projects, {
      total: 2,
      active: 1,
      archived: 1,
    });

    assert.equal(summary.issues.total, 6);

    assert.deepEqual(summary.issues.byStatus, {
      backlog: 1,
      todo: 2,
      in_progress: 1,
      done: 2,
    });

    assert.deepEqual(summary.issues.byPriority, {
      low: 1,
      medium: 1,
      high: 2,
      critical: 2,
    });

    assert.equal(summary.sprints.total, 3);

    assert.deepEqual(summary.sprints.byStatus, {
      planned: 1,
      active: 1,
      completed: 1,
    });
  });

  it('returns accurate summaries for each project', async () => {
    const response = await requestDashboard(ownerSession);

    assert.equal(response.status, 200);

    const { data: { summary } } = await response.json();

    const mainProject = summary.projectSummaries.find(
      (project) => project._id === ownerProjectId,
    );

    const archivedProject = summary.projectSummaries.find(
      (project) => project._id === archivedProjectId,
    );

    assert.ok(mainProject);
    assert.ok(archivedProject);

    assert.equal(mainProject.issueCount, 5);
    assert.equal(mainProject.completedIssueCount, 2);
    assert.equal(mainProject.activeSprintCount, 1);

    assert.equal(archivedProject.issueCount, 1);
    assert.equal(archivedProject.completedIssueCount, 0);
    assert.equal(archivedProject.activeSprintCount, 0);
    assert.equal(archivedProject.status, 'archived');
  });

  it('restricts dashboard statistics to projects belonging to the authenticated user', async () => {
    const memberResponse = await requestDashboard(memberSession);

    assert.equal(memberResponse.status, 200);

    const { data: { summary: memberSummary } } = await memberResponse.json();

    assert.equal(memberSummary.projects.total, 1);
    assert.equal(memberSummary.issues.total, 5);
    assert.equal(memberSummary.sprints.total, 2);
    assert.equal(memberSummary.projectSummaries.length, 1);
    assert.equal(memberSummary.projectSummaries[0]._id, ownerProjectId);

    const outsiderResponse = await requestDashboard(outsiderSession);

    assert.equal(outsiderResponse.status, 200);

    const { data: { summary: outsiderSummary } } = await outsiderResponse.json();

    assert.equal(outsiderSummary.projects.total, 1);
    assert.equal(outsiderSummary.issues.total, 1);
    assert.equal(outsiderSummary.sprints.total, 1);
    assert.equal(outsiderSummary.projectSummaries.length, 1);
    assert.equal(outsiderSummary.projectSummaries[0]._id, outsiderProjectId);

    assert.notEqual(outsiderSummary.projectSummaries[0]._id, ownerProjectId);
  });

  it('returns zero-filled statistics for a user without projects', async () => {
    const response = await requestDashboard(emptySession);

    assert.equal(response.status, 200);

    const { data: { summary } } = await response.json();

    assert.deepEqual(summary.projects, {
      total: 0,
      active: 0,
      archived: 0,
    });

    assert.deepEqual(summary.issues, {
      total: 0,
      byStatus: {
        backlog: 0,
        todo: 0,
        in_progress: 0,
        done: 0,
      },
      byPriority: {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
      },
    });

    assert.deepEqual(summary.sprints, {
      total: 0,
      byStatus: {
        planned: 0,
        active: 0,
        completed: 0,
      },
    });

    assert.deepEqual(summary.projectSummaries, []);
  });

  it('rejects dashboard requests without authentication', async () => {
    const response = await fetch(`${baseUrl}/api/v1/dashboard/summary`, {
      headers: {
        origin: CLIENT_ORIGIN,
      },
    });

    assert.equal(response.status, 401);
  });
});
