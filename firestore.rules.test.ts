/**
 * Phase 0 Dirty Dozen Security Assertion Matrix for FinCraft Firestore Rules.
 * Verifies rule invariants statically against the schema constraints in firebase-blueprint.json.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Cross-user profile read/write attempt',
    collectionPath: '/users/victim_user_123',
    operation: 'create',
    payload: { uid: 'attacker_456', name: 'Mallory' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email write attempt',
    collectionPath: '/users/user_123',
    operation: 'create',
    payload: { uid: 'user_123', emailVerified: false },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow ghost field on profile creation',
    collectionPath: '/users/user_123',
    operation: 'create',
    payload: { uid: 'user_123', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow ghost field on transaction update',
    collectionPath: '/users/user_123/transactions/tx_1',
    operation: 'update',
    payload: { amount: 500, hacked: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Resource poisoning via oversized document ID',
    collectionPath: `/users/user_123/transactions/${'a'.repeat(200)}`,
    operation: 'create',
    payload: { ownerId: 'user_123', amount: 100 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Type poisoning on monthlyBudget update',
    collectionPath: '/users/user_123',
    operation: 'update',
    payload: { monthlyBudget: 'unlimited' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Forged ownerId in subcollection creation',
    collectionPath: '/users/user_123/wallets/wallet_1',
    operation: 'create',
    payload: { ownerId: 'victim_999', currency: 'INR', balance: 1000 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable createdAt mutation on update',
    collectionPath: '/users/user_123/goals/goal_1',
    operation: 'update',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client-forged timestamp bypassing request.time',
    collectionPath: '/users/user_123/transactions/tx_2',
    operation: 'create',
    payload: { ownerId: 'user_123', createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unbounded array injection in completedLessons',
    collectionPath: '/users/user_123',
    operation: 'update',
    payload: { completedLessons: Array.from({ length: 50 }, (_, i) => `lesson_${i}`) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Negative transaction amount rejection',
    collectionPath: '/users/user_123/transactions/tx_3',
    operation: 'create',
    payload: { ownerId: 'user_123', amount: -500 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Malformed currency code and date string',
    collectionPath: '/users/user_123/transactions/tx_4',
    operation: 'create',
    payload: { ownerId: 'user_123', currency: 'INVALID', date: '16-12-2026' },
    expectedResult: 'PERMISSION_DENIED',
  },
];
