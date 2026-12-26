# MarMar Firestore Security Specification

## 1. Data Invariants
1. Cloud save documents live strictly at `/players/{userId}` where `{userId}` equals `request.auth.uid`.
2. Users must have a verified Google email (`request.auth.token.email_verified == true`) before reading or writing `/players/{userId}`.
3. No collection `list` queries are permitted on `/players` (`allow list: if false`).
4. `ownerId` and `createdAt` are immutable after document creation.
5. `createdAt` and `updatedAt` must strictly equal `request.time` on creation/update (never client-forged clocks).
6. All arrays (`ownedCosmetics`, `completedLevels`), maps (`cosmeticAdProgress` <= 40 keys), and strings (`equippedBoardId`, `equippedBackgroundId`, `equippedTileId`, `equippedEffectId`, `equippedParticleId`) enforce strict upper size bounds and element type guards.
7. Ghost/shadow fields are rejected via `data.keys().hasAll(...) && data.keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`.
8. Public leaderboards live at `/globalLeaderboard/{userId}`, `/stageRecords/{recordId}`, and `/stageBoards/{stageId}/records/{userId}`. No PII (`email`, `phone`) is ever permitted (`!name.matches('.*@.*')`), and all `list` rules require explicit field predicates (`cumulativeScore >= 0` / `score >= 0`).
9. Leaderboard updates enforce monotonic improvement (`incoming().cumulativeScore >= existing().cumulativeScore` / `incoming().score >= existing().score`), verified Google Auth (`email_verified == true`), and strict ownership (`request.auth.uid`).

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/write to `/players/user_1` (`auth == null`).
2. Unverified email user writing to `/players/user_1` or any leaderboard (`email_verified == false`).
3. Cross-user read (`auth.uid == 'user_2'` reading `/players/user_1`).
4. Cross-user write (`auth.uid == 'user_2'` writing `/players/user_1` or `/globalLeaderboard/user_1`).
5. Collection enumeration (`list` on `/players` or unfiltered `list` without score predicate on leaderboards).
6. Identity spoofing (`ownerId: 'other_uid'` on `/players/user_1` or `/stageRecords/1_user_1`).
7. Shadow field injection (`isAdmin: true` or `extraFlag: 1` on create or update).
8. Oversized ID path poisoning (`userId` > 128 chars or containing invalid chars).
9. Client timestamp forgery (`createdAt` or `updatedAt` != `request.time`).
10. Immutable field tampering (`ownerId`, `levelNumber`, or `createdAt` changed during update, or score regression on update).
11. Unbounded list/map or invalid type (`ownedCosmetics` > 50 entries, `cosmeticAdProgress` > 40 entries or non-map, `gems: -10`, `stars: 5`).
12. Invalid `language` enum (`language: 'fr'`) or email/PII leaked into leaderboard `displayName` (`user@example.com`).

