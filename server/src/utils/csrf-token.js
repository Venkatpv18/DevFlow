import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const TOKEN_TTL_MS = 15 * 60 * 1000;

function signature(payload, secret) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createCsrfToken(secret, now = Date.now()) {
  const payload = `${now}.${randomBytes(32).toString('base64url')}`;
  return `${payload}.${signature(payload, secret)}`;
}

export function verifyCsrfToken(token, secret, now = Date.now()) {
  if (typeof token !== 'string') {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }

  const [timestamp, nonce, providedSignature] = parts;
  const issuedAt = Number(timestamp);
  if (!Number.isSafeInteger(issuedAt) || issuedAt > now || now - issuedAt > TOKEN_TTL_MS) {
    return false;
  }

  const payload = `${timestamp}.${nonce}`;
  const expectedSignature = Buffer.from(signature(payload, secret));
  const actualSignature = Buffer.from(providedSignature);

  return expectedSignature.length === actualSignature.length
    && timingSafeEqual(expectedSignature, actualSignature);
}
