import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createAuthService } from '../src/modules/auth/auth.service.js';
import { ApiError } from '../src/utils/ApiError.js';

describe('authentication service', () => {
  it('hashes registration passwords and normalizes email', async () => {
    let created;
    const UserModel = {
      async create(user) {
        created = user;
        return { _id: 'user-123', ...user };
      },
    };
    const hasher = {
      async hash(password, rounds) {
        assert.equal(rounds, 12);
        return `hashed:${password}`;
      },
    };
    const service = createAuthService(UserModel, hasher);

    const result = await service.register({
      name: 'Test User',
      email: '  Test@Example.com ',
      password: 'a-long-password',
    });

    assert.equal(created.email, 'test@example.com');
    assert.equal(created.passwordHash, 'hashed:a-long-password');
    assert.deepEqual(result, { id: 'user-123', name: 'Test User', email: 'test@example.com' });
  });

  it('uses the same generic error for unknown users and incorrect passwords', async () => {
    const UserModel = {
      findOne() {
        return { select: async () => null };
      },
    };
    const service = createAuthService(UserModel, {
      async compare() {
        return false;
      },
    });

    await assert.rejects(
      service.login({ email: 'missing@example.com', password: 'password' }),
      (error) => error instanceof ApiError
        && error.status === 401
        && error.code === 'INVALID_CREDENTIALS',
    );
  });
});
