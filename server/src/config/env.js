export function getConfig(env = process.env) {
  const required = ['MONGODB_URI', 'JWT_SECRET', 'CSRF_SECRET'];
  const missing = required.filter((name) => !env[name]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (env.JWT_SECRET.length < 32 || env.CSRF_SECRET.length < 32) {
    throw new Error('JWT_SECRET and CSRF_SECRET must each be at least 32 characters long');
  }

  if (env.JWT_SECRET === env.CSRF_SECRET) {
    throw new Error('JWT_SECRET and CSRF_SECRET must be different values');
  }

  const port = Number(env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  return {
    port,
    mongoUri: env.MONGODB_URI,
    jwtSecret: env.JWT_SECRET,
    csrfSecret: env.CSRF_SECRET,
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
    isProduction: env.NODE_ENV === 'production',
  };
}
