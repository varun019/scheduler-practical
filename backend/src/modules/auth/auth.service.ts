import bcrypt from 'bcryptjs';
import { AppError } from '../../utils/app-error.js';
import { isDuplicateKeyError } from '../../utils/mongo.js';
import { UserModel } from '../users/user.model.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

const HASH_ROUNDS = 12;
// Compared against when the email is unknown, so both failures take about the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', HASH_ROUNDS);

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  timezone: string;
}

const toPublicUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  timezone: string;
}): PublicUser => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  timezone: user.timezone,
});

export async function register(input: RegisterInput): Promise<PublicUser> {
  const { password, ...profile } = input;
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  try {
    return toPublicUser(await UserModel.create({ ...profile, passwordHash }));
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
    const message = 'An account with this email already exists';
    throw new AppError(409, 'EMAIL_TAKEN', message, { email: message });
  }
}

export async function login({ email, password }: LoginInput): Promise<PublicUser> {
  const user = await UserModel.findOne({ email }).select('+passwordHash').lean();
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }
  return toPublicUser(user);
}

export async function getUser(userId: string): Promise<PublicUser> {
  const user = await UserModel.findById(userId).lean();
  if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Log in to continue.');
  return toPublicUser(user);
}
