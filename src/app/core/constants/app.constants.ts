export const APP_METADATA = {
  NAME: 'Practice',
  TITLE_PREFIX: 'Practice | ',
} as const;

export const APP_ROUTE_PATHS = {
  WORKSPACE: '',
  CATALOG: 'catalog',
  USERS: 'users',
  ORDERS: 'orders',
  FORMS: 'forms',
  MEMBER_FORM: 'member',
} as const;

export const TOAST_DEFAULT_DURATIONS = {
  INFO: 4000,
  SUCCESS: 4000,
  WARNING: 4500,
  ERROR: 5000,
} as const;

export const RESERVED_WORKSPACE_EMAILS: ReadonlySet<string> = new Set([
  'admin@practice.dev',
  'taken@practice.dev',
]);

export const DEFAULT_PHONE_PATTERN = /^[0-9]{10}$/;
