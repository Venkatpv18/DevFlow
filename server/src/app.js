
import cors from 'cors';
import express from 'express';
import cookieParser from 'cookie-parser';

import User from './modules/users/user.model.js';
import Project from './modules/projects/project.model.js';
import ProjectMembership from './modules/projects/membership.model.js';
import Issue from './modules/issues/issue.model.js';
import Sprint from './modules/sprints/sprint.model.js';

import { createAuthRouter } from './modules/auth/auth.routes.js';
import { createProjectRouter } from './modules/projects/project.routes.js';
import { createDashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { createIssueRouter } from './modules/issues/issue.routes.js';
import { createSprintRouter } from './modules/sprints/sprint.routes.js';

import { errorHandler } from './middleware/error-handler.js';
import { notFound } from './middleware/not-found.js';
import { requireAllowedOrigin } from './middleware/require-allowed-origin.js';

import { apiResponse } from './utils/api-response.js';
import { createAuthService } from './modules/auth/auth.service.js';

export function createApp({
  clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  authService = createAuthService(User),
  userModel = User,
  projectModel = Project,
  membershipModel = ProjectMembership,
  issueModel = Issue,
  sprintModel = Sprint,
  jwtSecret = process.env.JWT_SECRET,
  csrfSecret = process.env.CSRF_SECRET,
  secureCookies = process.env.NODE_ENV === 'production',
} = {}) {
  const app = express();

  app.disable('x-powered-by');

  app.use(cors({
    origin: clientOrigin,
    credentials: true,
  }));

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(requireAllowedOrigin(clientOrigin));

  app.use('/api/v1/auth', createAuthRouter({
    authService,
    userModel,
    jwtSecret,
    csrfSecret,
    secureCookies,
  }));

  app.use('/api/v1/projects', createProjectRouter({
    ProjectModel: projectModel,
    MembershipModel: membershipModel,
    UserModel: userModel,
    jwtSecret,
    csrfSecret,
    secureCookies,
  }));

  app.use('/api/v1', createIssueRouter({
    IssueModel: issueModel,
    ProjectModel: projectModel,
    MembershipModel: membershipModel,
    UserModel: userModel,
    SprintModel: sprintModel,
    jwtSecret,
    csrfSecret,
    secureCookies,
  }));

  app.use('/api/v1', createSprintRouter({
    SprintModel: sprintModel,
    IssueModel: issueModel,
    ProjectModel: projectModel,
    MembershipModel: membershipModel,
    UserModel: userModel,
    jwtSecret,
    csrfSecret,
    secureCookies,
  }));

  app.use('/api/v1/dashboard', createDashboardRouter({
    ProjectModel: projectModel,
    MembershipModel: membershipModel,
    IssueModel: issueModel,
    SprintModel: sprintModel,
    UserModel: userModel,
    jwtSecret,
    secureCookies,
  }));

  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json(apiResponse({ status: 'ok' }));
  });

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp();
