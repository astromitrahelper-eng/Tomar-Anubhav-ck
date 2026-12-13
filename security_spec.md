# Tomar Anubhav Security Specification

## 1. Data Invariants
1. Only verified admins (`request.auth.token.email_verified == true` and either primary owner email or `/admins/{uid}` document) may create, update, or delete `shayaris`, `categories`, `authors`, `siteSettings`, or read/delete `subscribers` and `contactMessages`.
2. Public visitors may only read `shayaris` where `published == true`, public `categories`, public `authors`, and `siteSettings/public`.
3. Newsletter subscriptions (`subscribers`) and contact inquiries (`contactMessages`) allow public `create` with strict field allowlists, valid email regex, length bounds, and server timestamp (`createdAt == request.time`), while `get`, `list`, `update`, and `delete` are strictly restricted to admins to prevent PII leakage.
4. Immutable ownership/audit fields (`createdAt`, `createdBy`) cannot be altered after creation.
5. All document IDs in path parameters must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The Dirty Dozen Adversarial Payloads
1. **Unauthenticated Shayari Creation**: Anonymous user attempts `create` on `/shayaris/test-1`. Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection on Shayari**: Authenticated non-admin or admin injects `"isVerified": true` or `"ghostField": "abc"` on `/shayaris/test-2`. Expected: `PERMISSION_DENIED`.
3. **PII Subscriber List Scraping**: Unauthenticated or signed-in non-admin runs `list` or `get` on `/subscribers`. Expected: `PERMISSION_DENIED`.
4. **PII Contact Message Reading**: Signed-in non-admin runs `get` or `list` on `/contactMessages`. Expected: `PERMISSION_DENIED`.
5. **Self-Assigned Admin Escalation**: Signed-in non-admin attempts `create` on `/admins/{theirUid}` with `role: "admin"`. Expected: `PERMISSION_DENIED`.
6. **Draft Shayari Leak**: Unauthenticated user queries `/shayaris` without `where("published", "==", true)` or reads a draft document directly. Expected: `PERMISSION_DENIED`.
7. **Timestamp Forgery on Subscriber**: Visitor submits `/subscribers/sub1` with backdated `createdAt` instead of `request.time`. Expected: `PERMISSION_DENIED`.
8. **Invalid Status Bypass on Contact Message**: Visitor submits `/contactMessages/msg1` with `status: "replied"` instead of `"new"`. Expected: `PERMISSION_DENIED`.
9. **ID Poisoning**: Attacker targets `/shayaris/<1500-char-id>` or `/categories/INVALID$ID`. Expected: `PERMISSION_DENIED`.
10. **Email Spoofing Without Verification**: User with `email_verified: false` claims admin email and attempts write on `/siteSettings/public`. Expected: `PERMISSION_DENIED`.
11. **Oversized Payload Exhaustion**: Visitor attempts to submit a 10KB string into `/contactMessages/msg2.message` (limit 2500). Expected: `PERMISSION_DENIED`.
12. **Cross-User Bookmark Tampering**: Signed-in user A attempts to write `/users/userB/bookmarks/post1`. Expected: `PERMISSION_DENIED`.
