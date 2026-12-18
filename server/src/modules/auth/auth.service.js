import bcrypt from 'bcrypt';
import { ApiError } from '../../utils/ApiError.js';
import { toPublicUser } from '../users/user.service.js';

const BCRYPT_ROUNDS = 12;

export function createAuthService(UserModel, passwordHasher = bcrypt) {
  return {
    async register({ name, email, password }) {
      const passwordHash = await passwordHasher.hash(password, BCRYPT_ROUNDS);
      const user = await UserModel.create({
        name,
        email: email.toLowerCase().trim(),
        passwordHash,
      });

      return toPublicUser(user);
    },

    async login({ email, password }) {
      const user = await UserModel.findOne({ email: email.toLowerCase().trim() })
        .select('+passwordHash');
      const validPassword = user
        ? await passwordHasher.compare(password, user.passwordHash)
        : false;

      if (!validPassword) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
      }

      return toPublicUser(user);
    },
  };
}
