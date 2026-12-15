import type { CalendarPreference, NumeralPreference } from '@/lib/preferences/options';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatarPath: string | null;
  bio: string | null;
  calendar: CalendarPreference;
  numerals: NumeralPreference;
  isDemo: boolean;
  createdAt: Date;
};

export type AuthField = 'name' | 'email' | 'password' | 'confirmPassword';

export type AuthFieldErrors = Partial<Record<AuthField, string>>;

/**
 * Serialisable result of a sign-in/sign-up server action. Values are message
 * keys (for example `validation.emailInvalid`) so the client stays localised.
 */
export type AuthState =
  { status: 'idle' } | { status: 'error'; code?: string; fields?: AuthFieldErrors };
