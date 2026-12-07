/**
 * Payload-First Security TDD specification for Yield Firestore Rules.
 * Verifies all 12 adversarial payloads from security_spec.md must fail with PERMISSION_DENIED.
 */

export interface AdversarialPayloadCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialPayloadCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on beans',
    path: '/users/user-1/beans/bean-1',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email write attempt',
    path: '/users/user-1/logs/log-1',
    operation: 'create',
    auth: { uid: 'user-1', email_verified: false },
    payload: { id: 'log-1', ownerId: 'user-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user list attempt (IDOR)',
    path: '/users/user-1/logs',
    operation: 'list',
    auth: { uid: 'user-2', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Owner UID spoofing on create',
    path: '/users/user-1/beans/bean-1',
    operation: 'create',
    auth: { uid: 'user-1', email_verified: true },
    payload: {
      id: 'bean-1',
      ownerId: 'user-2',
      name: 'El Naranjo',
      roaster: 'Xav Coffee Works',
      origin: 'Honduras',
      process: 'natural',
      roast: 'light',
      tastingNotes: 'Apple',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow / ghost field injection (isAdmin)',
    path: '/users/user-1/beans/bean-2',
    operation: 'create',
    auth: { uid: 'user-1', email_verified: true },
    payload: {
      id: 'bean-2',
      ownerId: 'user-1',
      name: 'Guji Wamena',
      roaster: 'Xav Coffee Works',
      origin: 'Ethiopia',
      process: 'anaerobic',
      roast: 'medium',
      tastingNotes: 'Peach',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path variable poisoning with invalid characters',
    path: '/users/user-1/beans/bad..id$%!',
    operation: 'create',
    auth: { uid: 'user-1', email_verified: true },
    payload: { id: 'bad..id$%!', ownerId: 'user-1', name: 'Bad' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned subcollection write without parent /users/{uid}',
    path: '/users/orphan-user/beans/bean-1',
    operation: 'create',
    auth: { uid: 'orphan-user', email_verified: true },
    payload: { id: 'bean-1', ownerId: 'orphan-user', name: 'Orphan Bean' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-forged createdAt timestamp',
    path: '/users/user-1/logs/log-forged',
    operation: 'create',
    auth: { uid: 'user-1', email_verified: true },
    payload: { id: 'log-forged', ownerId: 'user-1', createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable field tampering on update (ownerId/doseGrams)',
    path: '/users/user-1/logs/log-1',
    operation: 'update',
    auth: { uid: 'user-1', email_verified: true },
    payload: { ownerId: 'user-2', doseGrams: 99 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value poisoning on allowed notes field (>2000 chars)',
    path: '/users/user-1/logs/log-1',
    operation: 'update',
    auth: { uid: 'user-1', email_verified: true },
    payload: { notes: 'x'.repeat(2500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invalid enum value for methodId',
    path: '/users/user-1/logs/log-enum',
    operation: 'create',
    auth: { uid: 'user-1', email_verified: true },
    payload: { id: 'log-enum', ownerId: 'user-1', methodId: 'siphon-invalid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Out-of-bounds rating (>5)',
    path: '/users/user-1/logs/log-rating',
    operation: 'create',
    auth: { uid: 'user-1', email_verified: true },
    payload: { id: 'log-rating', ownerId: 'user-1', rating: 99 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 13,
    name: 'Invalid enum value for grinderModel',
    path: '/users/user-1',
    operation: 'update',
    auth: { uid: 'user-1', email_verified: true },
    payload: { grinderModel: 'c40-invalid-axle' },
    expected: 'PERMISSION_DENIED',
  },
];
