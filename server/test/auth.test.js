import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { createCsrfToken, verifyCsrfToken } from '../src/utils/csrf-token.js';

const CLIENT_ORIGIN = 'http://client.test';
const JWT_SECRET = 'j'.repeat(32);
const CSRF_SECRET = 'c'.repeat(32);
const user = { id: 'user-123', name: 'Test User', email: 'test@example.com' };

describe('authentication API', () => {
  let server;
  let baseUrl;

  before(async () => {
    const authService = {
      async register() {
        return user;
      },
      async login() {
        return user;
      },
    };
    const userModel = {
      async findById(id) {
        return id === user.id ? { _id: user.id, ...user } : null;
      },
    };

    server = createApp({
      clientOrigin: CLIENT_ORIGIN,
      authService,
      userModel,
      jwtSecret: JWT_SECRET,
      csrfSecret: CSRF_SECRET,
    }).listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });

  it('validates registration input and requires the allowed origin', async () => {
    const invalid = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: CLIENT_ORIGIN },
      body: JSON.stringify({ name: 'x', email: 'bad', password: 'short' }),
    });
    assert.equal(invalid.status, 400);

    const forbidden = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://attacker.test' },
      body: JSON.stringify({ name: 'Test User', email: 'test@example.com', password: 'long-password-1' }),
    });
    assert.equal(forbidden.status, 403);
  });

  it('sets an HttpOnly access cookie and protects unsafe requests with CSRF', async () => {
    const login = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: CLIENT_ORIGIN },
      body: JSON.stringify({ email: user.email, password: 'long-password-1' }),
    });
    assert.equal(login.status, 200);
    const cookie = login.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Lax/i);
    assert.match(cookie, /devflow_access=/);

    const cookieValue = cookie.split(';', 1)[0];
    const csrfResponse = await fetch(`${baseUrl}/api/v1/auth/csrf`, {
      headers: { cookie: cookieValue },
    });
    assert.equal(csrfResponse.status, 200);
    const { data: { token } } = await csrfResponse.json();

    const rejected = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: { cookie: cookieValue, origin: CLIENT_ORIGIN },
    });
    assert.equal(rejected.status, 403);

    const logout = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        cookie: cookieValue,
        origin: CLIENT_ORIGIN,
        'x-csrf-token': token,
      },
    });
    assert.equal(logout.status, 204);
  });

  it('uses the __Host- secure cookie in production', async () => {
    const productionServer = createApp({
      clientOrigin: CLIENT_ORIGIN,
      authService: {
        async login() {
          return user;
        },
      },
      userModel: {},
      jwtSecret: JWT_SECRET,
      csrfSecret: CSRF_SECRET,
      secureCookies: true,
    }).listen(0);
    await new Promise((resolve) => productionServer.once('listening', resolve));

    try {
      const response = await fetch(`http://127.0.0.1:${productionServer.address().port}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: CLIENT_ORIGIN },
        body: JSON.stringify({ email: user.email, password: 'long-password-1' }),
      });

      assert.equal(response.status, 200);
      assert.match(response.headers.get('set-cookie'), /__Host-devflow_access=/);
      assert.match(response.headers.get('set-cookie'), /; Secure/i);
    } finally {
      await new Promise((resolve, reject) => {
        productionServer.close((error) => error ? reject(error) : resolve());
      });
    }
  });

  it('rejects malformed, tampered, and expired CSRF tokens', async () => {
    const now = Date.now();
    const token = createCsrfToken(CSRF_SECRET, now);
    assert.equal(token.split('.').length, 3);
    assert.equal(verifyCsrfToken(token, CSRF_SECRET, now), true);
    assert.equal(verifyCsrfToken(`${token}tampered`, CSRF_SECRET, now), false);
    assert.equal(verifyCsrfToken(token, CSRF_SECRET, now + 15 * 60 * 1000 + 1), false);
    assert.equal(verifyCsrfToken('invalid', CSRF_SECRET, now), false);

    const response = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        cookie: 'devflow_access=invalid',
        origin: CLIENT_ORIGIN,
        'x-csrf-token': 'invalid',
      },
    });
    assert.equal(response.status, 401);
  });
});
