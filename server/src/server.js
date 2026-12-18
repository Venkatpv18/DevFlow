
import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { getConfig } from './config/env.js';
import { createAuthService } from './modules/auth/auth.service.js';
import User from './modules/users/user.model.js';

const config = getConfig();

const app = createApp({
  clientOrigin: config.clientOrigin,
  authService: createAuthService(User),
  userModel: User,
  jwtSecret: config.jwtSecret,
  csrfSecret: config.csrfSecret,
  secureCookies: config.isProduction,
});

await connectDatabase(config.mongoUri);

app.listen(config.port, '0.0.0.0', () => {
  console.log(`DevFlow API listening on port ${config.port}`);
});
