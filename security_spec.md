# Security Specification — Yield Cloud Persistence

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document under `/users/{userId}`, `/users/{userId}/beans/{beanId}`, and `/users/{userId}/logs/{logId}` can ONLY be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId` and `data.ownerId == request.auth.uid`.
2. **Master Gate Relational Sync**: A coffee bean (`/users/{userId}/beans/{beanId}`) or brew log (`/users/{userId}/logs/{logId}`) cannot be created, read individually (`get`), updated, or deleted unless the parent user workspace document `/users/{userId}` exists.
3. **Zero PII Storage**: No email, phone number, or address fields are permitted in Firestore documents; user identity display comes strictly from Firebase Auth client state.
4. **Immutable Ownership & Temporal Integrity**: `ownerId`, `id`, and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on both create and update.
5. **Action-Based Updates & Strict Keys**: No shadow/ghost fields are allowed (`keys().hasOnly(...)` on create; `affectedKeys().hasOnly(...)` on every update action), and every string/numeric field is strictly bounded.
6. **Secure List Queries**: `allow list` on `beans` and `logs` enforces `isVerifiedOwner(userId) && resource.data.ownerId == request.auth.uid` without calling `get()`/`exists()`.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Unauthenticated client attempts `get` or `create` on `/users/u1/beans/b1`.
2. **Unverified Email Bypass**: Authenticated user with `email_verified: false` attempts to write `/users/u1/logs/l1`.
3. **Cross-User Read (IDOR)**: User `u2` attempts `get` or `list` on `/users/u1/logs`.
4. **Identity Spoofing on Create**: User `u1` creates `/users/u1/beans/b1` with `ownerId: "u2"`.
5. **Ghost / Shadow Field Injection**: User `u1` creates `/users/u1/beans/b1` with an extra field `isAdmin: true`.
6. **Path Variable Poisoning**: User `u1` creates `/users/u1/beans/invalid..id!@#` or a 200-char ID.
7. **Orphaned Subcollection Write**: User `u1` creates `/users/u1/beans/b1` when parent `/users/u1` does not exist.
8. **Client-Forged Timestamp**: User `u1` creates `/users/u1/logs/l1` with a backdated `createdAt` instead of `request.time`.
9. **Immutable Field Tampering**: User `u1` updates `/users/u1/logs/l1` trying to alter `createdAt`, `ownerId`, or `doseGrams`.
10. **Value Poisoning on Allowed Update Field**: User `u1` updates `notes` on `/users/u1/logs/l1` with a 5,000-character string or numeric type.
11. **Invalid Enum Injection**: User `u1` creates a brew log or updates preferences with `methodId: "unknown-brewer"`, `balance: "perfect"`, or `grinderModel: "unknown-grinder"`.
12. **Out-of-Bounds Metric Injection**: User `u1` creates a brew log with `rating: 99` or `doseGrams: -10`.
