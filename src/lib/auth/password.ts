import { compare, hash } from 'bcryptjs';

export const BCRYPT_ROUNDS = 12;

/**
 * A fixed hash used to spend the same bcrypt work when an email is unknown,
 * so response timing does not reveal which accounts exist.
 */
export const DUMMY_PASSWORD_HASH = '$2b$12$8QV.0/AotFGiCwd3IpkqnOCqaWNEMOacvbShXKPdI.a6WxtjIXd8C';

export function hashPassword(password: string): Promise<string> {
  return hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return compare(password, passwordHash);
}

export function verifyDummyPassword(password: string): Promise<boolean> {
  return compare(password, DUMMY_PASSWORD_HASH);
}
