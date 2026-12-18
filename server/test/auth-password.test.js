import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createAuthService } from '../src/modules/auth/auth.service.js';
import { ApiError } from '../src/utils/ApiError.js';

describe('password authentication', () => {
  it('authenticates a persisted password hash and rejects a wrong password', async () => {
    let storedUser;
    const UserModel = {
      async create(user) {
        storedUser = { _id: 'user-456', ...user };
        return storedUser;
      },
      findOne() {
        return { select: async () => storedUser };
      },
    };
    const service = createAuthService(UserModel);

    await service.register({
      name: 'Password User',
      email: 'password@example.com',
      password: 'correct-horse-battery',
    });

    assert.deepEqual(
      await service.login({ email: 'password@example.com', password: 'correct-horse-battery' }),
      { id: 'user-456', name: 'Password User', email: 'password@example.com' },
    );
    await assert.rejects(
      service.login({ email: 'password@example.com', password: 'incorrect-password' }),
      (error) => error instanceof ApiError && error.code === 'INVALID_CREDENTIALS',
    );
  });
});
