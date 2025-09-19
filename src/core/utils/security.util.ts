import { createHash } from 'crypto';

const DEFAULT_SALT = process.env.PASSWORD_SALT || 'knowledge-base-salt';

function computeHash(value: string, salt: string = DEFAULT_SALT): string {
  return createHash('sha256').update(`${value}:${salt}`).digest('hex');
}

export function hashPassword(password: string, salt: string = DEFAULT_SALT): string {
  if (!password || password.trim().length === 0) {
    throw new Error('Password cannot be empty');
  }
  return computeHash(password, salt);
}

export function verifyPassword(password: string, hash: string, salt: string = DEFAULT_SALT): boolean {
  return computeHash(password, salt) === hash;
}

export function sanitizePassword(password: string): string {
  return password.trim();
}
