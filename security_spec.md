# Security Specification — Al-Tanzeel Per-User Firestore Storage

## 1. Data Invariants
1. **Strict Per-User Isolation**: Every document in `/users/{userId}` and its subcollections (`bookmarks`, `notes`, `hifz`) is accessible **only** by the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). No user can read, list, create, update, or delete another user's progress.
2. **Master Gate Integrity**: Subcollection writes (`bookmarks`, `notes`, `hifz`) require the parent `/users/{userId}` profile document to exist and belong to `request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `userId` and `createdAt` cannot change after document creation. Timestamps must equal `request.time`.
4. **Strict Field Boundaries**: Every document creation enforces `keys().hasAll(...)` and `keys().hasOnly(...)`, and updates enforce `affectedKeys().hasOnly(...)` along with bounded numeric ranges and string lengths.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Cross-User Profile Read**: User B (`uidB`) calls `get(/users/uidA)` -> `PERMISSION_DENIED`.
2. **Profile Collection Scrape**: User A calls `list(/users)` -> `PERMISSION_DENIED`.
3. **Cross-User Profile Spoof**: User A creates `/users/uidA` with `{ userId: "uidB", ... }` -> `PERMISSION_DENIED`.
4. **Ghost Field Injection**: User A creates `/users/uidA` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
5. **Out-of-Range Mushaf Page**: User A updates `/users/uidA` with `activeMushafPage: 9999` -> `PERMISSION_DENIED`.
6. **Out-of-Range Surah**: User A updates `/users/uidA` with `activeSurahNumber: 0` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: User A creates `/users/uidA` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
8. **Immutable Ownership Mutation**: User A updates `/users/uidA/hifz/2_255` changing `userId` -> `PERMISSION_DENIED`.
9. **Orphaned Subcollection Write**: User A writes `/users/uidA/bookmarks/2_255` before `/users/uidA` exists -> `PERMISSION_DENIED`.
10. **Invalid Hifz Status**: User A writes `/users/uidA/hifz/2_255` with `status: "hacked"` -> `PERMISSION_DENIED`.
11. **Oversized Note String (Denial of Wallet)**: User A writes `/users/uidA/notes/2_255` with `content` > 2000 chars -> `PERMISSION_DENIED`.
12. **Unverified Email Token**: Authenticated session with `email_verified: false` writes `/users/uidA` -> `PERMISSION_DENIED`.
