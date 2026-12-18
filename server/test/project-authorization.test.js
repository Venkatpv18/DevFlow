import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import express from 'express';
import { authorizeProjectRole } from '../src/middleware/authorize-project-role.js';
import { errorHandler } from '../src/middleware/error-handler.js';
import { asyncHandler } from '../src/utils/async-handler.js';

describe('project role authorization', () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = express();
    app.use((req, _res, next) => {
      req.user = { id: 'user-123' };
      next();
    });
    const membershipModel = {
      async findOne({ projectId, userId }) {
        return projectId === 'project-1' && userId === 'user-123'
          ? { role: 'owner' }
          : { role: 'member' };
      },
    };
    app.get(
      '/projects/:projectId/settings',
      authorizeProjectRole(membershipModel, ['owner']),
      (_req, res) => res.status(200).json({ success: true }),
    );
    app.use(errorHandler);

    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });

  it('allows a permitted project owner and rejects a regular member', async () => {
    const owner = await fetch(`${baseUrl}/projects/project-1/settings`);
    const member = await fetch(`${baseUrl}/projects/project-2/settings`);

    assert.equal(owner.status, 200);
    assert.equal(member.status, 403);
  });
});
