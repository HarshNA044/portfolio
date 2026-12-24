# Security Specification

## Data Invariants
1. Only verified admins (`request.auth.token.email_verified == true` and either `email == 'harshna63@gmail.com'` or an existing `/admins/{uid}` document) can create, update, or delete `/site/portfolio`, `/projects/{projectId}`, or `/resume_files/{fileId}`.
2. Public visitors can read `/site/portfolio`, `/projects/{projectId}`, `/resume_files/{fileId}`, and `/test/connection`.
3. Contact form submissions (`/contact_messages/{messageId}`) are PII-isolated: anyone can create with a strict schema and server timestamp `request.time`, only verified admins can read/list/delete, and updates are always denied.
4. Every write enforces strict `keys().hasAll(...)` / `keys().hasOnly(...)` allowlists, `isValidId()` on document IDs, `.size()` bounds on every string and list, `updatedBy == request.auth.uid`, and server timestamps (`request.time`).
5. `/admins/{uid}` cannot be created, updated, or deleted from any client SDK.

## Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated write to `/site/portfolio` -> PERMISSION_DENIED
2. Non-admin verified user write to `/projects/proj-1` -> PERMISSION_DENIED
3. Spoofed admin email with `email_verified: false` writing to `/site/portfolio` -> PERMISSION_DENIED
4. Admin writing a ghost field `isSuperAdmin: true` to `/projects/proj-1` -> PERMISSION_DENIED
5. Admin writing mismatched `updatedBy` UID to `/site/portfolio` -> PERMISSION_DENIED
6. Admin writing client-forged `updatedAt` timestamp to `/projects/proj-1` -> PERMISSION_DENIED
7. Admin writing oversized `title` (> 160 chars) to `/projects/proj-1` -> PERMISSION_DENIED
8. Attacker writing invalid path ID containing spaces/symbols to `/contact_messages/bad id!` -> PERMISSION_DENIED
9. Unauthenticated visitor reading `/contact_messages/msg-1` -> PERMISSION_DENIED
10. Signed-in non-admin listing `/contact_messages` -> PERMISSION_DENIED
11. Visitor submitting contact message with ghost field `role: 'admin'` -> PERMISSION_DENIED
12. Signed-in user trying to create `/admins/{uid}` for self-elevation -> PERMISSION_DENIED
