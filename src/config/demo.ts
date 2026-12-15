/**
 * Single source of truth for the seeded demo account. The seed script writes
 * it, the sign-in screen offers it, and the UI labels it as demo data.
 */
export const demoAccount = {
  email: 'demo@booknest.app',
  password: 'BookNest!2026',
} as const;
