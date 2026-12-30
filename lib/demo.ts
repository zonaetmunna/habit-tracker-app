// A seeded account (scripts/seed) that anyone can try when EXPO_PUBLIC_DEMO_LOGIN=true.
export const DEMO_ACCOUNT = {
  email: 'demo@habits.test',
  password: 'habitdemo123',
} as const;

export function isDemoLoginEnabled(value: string | undefined = process.env.EXPO_PUBLIC_DEMO_LOGIN) {
  return value === 'true';
}

export function isDemoUser(email: string | null | undefined) {
  return email === DEMO_ACCOUNT.email;
}
