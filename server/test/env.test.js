import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getConfig } from '../src/config/env.js';

const validEnv = {
  MONGODB_URI: 'mongodb://127.0.0.1:27017/devflow-test',
  JWT_SECRET: 'a'.repeat(32),
  CSRF_SECRET: 'b'.repeat(32),
};

describe('environment configuration', () => {
  it('returns validated configuration and defaults', () => {
    assert.deepEqual(getConfig(validEnv), {
      port: 4000,
      mongoUri: validEnv.MONGODB_URI,
      jwtSecret: validEnv.JWT_SECRET,
      csrfSecret: validEnv.CSRF_SECRET,
      clientOrigin: 'http://localhost:5173',
      isProduction: false,
    });
  });

  it('rejects missing secrets and identical signing secrets', () => {
    assert.throws(() => getConfig({ MONGODB_URI: validEnv.MONGODB_URI }), /Missing required/);
    assert.throws(
      () => getConfig({ ...validEnv, CSRF_SECRET: validEnv.JWT_SECRET }),
      /must be different/,
    );
  });
});
