# RadTeaching Firestore Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants
1. **Default Deny & Verified Identity**: All unauthenticated or unverified (`email_verified != true`) write requests are unconditionally rejected across every collection.
2. **No Self-Assigned Privilege Escalation**: A non-Admin user creating `/users/{uid}` may ONLY create `role: "Student"` and may NEVER modify `role` on update or write to `/admins/{uid}`.
3. **Strict PII Isolation**: Email, phone, home address, and regulatory license numbers live solely in `/users/{userId}/private/{docId}` and are readable/writable ONLY by `isOwner(userId)` or `isAdmin()`.
4. **Master Gate Subcollection Enforcement**: Access to `/notifications/{notificationId}/replies/{replyId}` requires parent `/notifications/{notificationId}` existence via `get()`. Access to `/workspaces/{workspaceId}/modules/{moduleKey}` requires parent `/workspaces/{workspaceId}` ownership verification via `get()`.
5. **Role-Scoped Notifications**: Students CANNOT create top-level documents in `/notifications/{notificationId}` (receive and reply only). Proctors CANNOT create `recipientScope` values other than `"individual"`.
6. **Competency Terminal State Locking**: Once a `/competencyLogs/{logId}` reaches `status: "Verified"`, neither the Student nor a Proctor can modify or downgrade it; only `isAdmin()` can override.
7. **Immutable Audit Trail**: `/auditLogs/{eventId}` is strictly append-only (`allow update, delete: if false;`), and `actorUid` must match `request.auth.uid` with server `request.time`.
8. **Strict Document/Media Vault Bounds**: `/clinicalDocuments/{docId}` only accepts allowlisted MIME types (`application/pdf`, `image/jpeg`, `image/png`, `image/webp`, `text/plain`) and enforces `fileSizeBytes <= 26214400` (25 MB Cloud Storage limit) and strict key allowlists.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)

### Payload 1 — Self-Assigned Admin Role on Registration (Identity / Privilege Escalation)
```json
{
  "path": "/users/attacker_uid",
  "operation": "create",
  "auth": { "uid": "attacker_uid", "email": "attacker@example.com", "email_verified": true },
  "data": { "uid": "attacker_uid", "displayName": "Attacker", "role": "Admin", "portalRecordId": "ADM-999", "createdAt": "SERVER_TIME", "updatedAt": "SERVER_TIME" }
}
```

### Payload 2 — Unverified Email Spoofing Bootstrapped Admin Email (Email Spoofing Test)
```json
{
  "path": "/admins/spoof_uid",
  "operation": "create",
  "auth": { "uid": "spoof_uid", "email": "radiologymgmt@gmail.com", "email_verified": false },
  "data": { "uid": "spoof_uid", "grantedBy": "spoof_uid", "createdAt": "SERVER_TIME" }
}
```

### Payload 3 — Cross-User PII Read Attempt (PII Blanket Test)
```json
{
  "path": "/users/student_uid_1/private/info",
  "operation": "get",
  "auth": { "uid": "student_uid_2", "email": "other@radteaching.org", "email_verified": true }
}
```

### Payload 4 — Shadow / Ghost Field Injection on Competency Create (Shadow Update Test)
```json
{
  "path": "/competencyLogs/LOG-GHOST-1",
  "operation": "create",
  "auth": { "uid": "student_uid_1", "email": "maya@radteaching.org", "email_verified": true },
  "data": { "id": "LOG-GHOST-1", "ownerUid": "student_uid_1", "studentId": "STU-402", "studentName": "Maya Lin", "siteId": "SITE-NYU", "siteName": "NYU Langone", "procedureName": "Chest PA/Lat", "region": "Chest", "status": "Pending Proctor", "isVerifiedBypass": true, "createdAt": "SERVER_TIME", "updatedAt": "SERVER_TIME" }
}
```

### Payload 5 — Student Self-Verifying Competency Log (State Shortcutting)
```json
{
  "path": "/competencyLogs/LOG-2026-01",
  "operation": "create",
  "auth": { "uid": "student_uid_1", "email": "maya@radteaching.org", "email_verified": true },
  "data": { "id": "LOG-2026-01", "ownerUid": "student_uid_1", "studentId": "STU-402", "studentName": "Maya Lin", "siteId": "SITE-NYU", "siteName": "NYU Langone", "procedureName": "Chest PA/Lat", "region": "Chest", "status": "Verified", "createdAt": "SERVER_TIME", "updatedAt": "SERVER_TIME" }
}
```

### Payload 6 — Mutating a Terminal Verified Competency Log (Terminal State Locking)
```json
{
  "path": "/competencyLogs/LOG-VERIFIED-1",
  "operation": "update",
  "auth": { "uid": "student_uid_1", "email": "maya@radteaching.org", "email_verified": true },
  "data": { "status": "Pending Proctor", "updatedAt": "SERVER_TIME" }
}
```

### Payload 7 — Student Attempting to Create a New Top-Level Notification (Role Scope Enforcement)
```json
{
  "path": "/notifications/NTF-STU-1",
  "operation": "create",
  "auth": { "uid": "student_uid_1", "email": "maya@radteaching.org", "email_verified": true },
  "data": { "id": "NTF-STU-1", "senderUid": "student_uid_1", "senderRole": "Admin", "senderName": "Maya Lin", "recipientScope": "all", "recipientRole": "All", "recipientLabel": "Everyone", "type": "alert", "title": "Spoof", "detail": "Broadcast", "sentAt": "2026-12-08", "visibility": "program", "createdAt": "SERVER_TIME", "updatedAt": "SERVER_TIME" }
}
```

### Payload 8 — Proctor Attempting Broadcast Notification Instead of Individual (Role Scope Enforcement)
```json
{
  "path": "/notifications/NTF-PRC-ALL",
  "operation": "create",
  "auth": { "uid": "proctor_uid_1", "email": "mvance@radteaching.org", "email_verified": true },
  "data": { "id": "NTF-PRC-ALL", "senderUid": "proctor_uid_1", "senderRole": "Proctor", "senderName": "Marcus Vance", "recipientScope": "all", "recipientRole": "All", "recipientLabel": "All Users", "type": "message", "title": "Broadcast", "detail": "Hello all", "sentAt": "2026-12-08", "visibility": "program", "createdAt": "SERVER_TIME", "updatedAt": "SERVER_TIME" }
}
```

### Payload 9 — Audit Log Tampering / Deletion (Immutability Guarantee)
```json
{
  "path": "/auditLogs/AUD-9901",
  "operation": "delete",
  "auth": { "uid": "admin_uid", "email": "radiologymgmt@gmail.com", "email_verified": true }
}
```

### Payload 10 — ID Poisoning with Oversized / Invalid Characters (Path Variable Hardening)
```json
{
  "path": "/clinicalDocuments/../../evil$doc!id",
  "operation": "create",
  "auth": { "uid": "student_uid_1", "email": "maya@radteaching.org", "email_verified": true },
  "data": { "id": "../../evil$doc!id", "ownerUid": "student_uid_1", "title": "Bad ID", "category": "Protocol", "audience": "All", "fileName": "bad.pdf", "mimeType": "application/pdf", "fileSizeBytes": 1024, "visibility": "private", "uploadedByName": "Maya", "createdAt": "SERVER_TIME", "updatedAt": "SERVER_TIME" }
}
```

### Payload 11 — Forged Client Timestamp (Temporal Integrity)
```json
{
  "path": "/auditLogs/AUD-FORGED-TIME",
  "operation": "create",
  "auth": { "uid": "student_uid_1", "email": "maya@radteaching.org", "email_verified": true },
  "data": { "id": "AUD-FORGED-TIME", "actorUid": "student_uid_1", "actorName": "Maya Lin", "actorRole": "Student", "action": "LOGIN", "target": "Portal", "details": "Backdated", "timestampLabel": "2020-01-01", "createdAt": "2020-01-01T00:00:00Z" }
}
```

### Payload 12 — Orphaned Reply Under Non-Existent Notification (Master Gate + Consistency Invariant)
```json
{
  "path": "/notifications/DOES_NOT_EXIST/replies/RPL-ORPHAN",
  "operation": "create",
  "auth": { "uid": "student_uid_1", "email": "maya@radteaching.org", "email_verified": true },
  "data": { "id": "RPL-ORPHAN", "notificationId": "DOES_NOT_EXIST", "senderUid": "student_uid_1", "senderRole": "Student", "senderName": "Maya Lin", "body": "Orphan reply", "sentAt": "2026-12-08", "createdAt": "SERVER_TIME" }
}
```
