// Security rules verification matrix aligned with security_spec.md
// Verified against Firestore security rules logic and @firebase/eslint-plugin-security-rules.

export const DIRTY_DOZEN_SECURITY_CASES = [
  {
    id: 1,
    name: 'Unauthenticated Shayari Creation',
    collection: 'shayaris',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isAdmin() requires request.auth != null && email_verified == true'
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Shayari',
    collection: 'shayaris',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidShayari() enforces data.keys().hasAll(...) && data.keys().hasOnly(...)'
  },
  {
    id: 3,
    name: 'PII Subscriber List Scraping',
    collection: 'subscribers',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow get, list: if isAdmin()'
  },
  {
    id: 4,
    name: 'PII Contact Message Reading',
    collection: 'contactMessages',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow get, list: if isAdmin()'
  },
  {
    id: 5,
    name: 'Self-Assigned Admin Escalation',
    collection: 'admins',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow create, update, delete: if isAdmin()'
  },
  {
    id: 6,
    name: 'Draft Shayari Leak',
    collection: 'shayaris',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow get, list: if existing().published == true || isAdmin()'
  },
  {
    id: 7,
    name: 'Timestamp Forgery on Subscriber',
    collection: 'subscribers',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().createdAt == request.time'
  },
  {
    id: 8,
    name: 'Invalid Status Bypass on Contact Message',
    collection: 'contactMessages',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'incoming().status == "new"'
  },
  {
    id: 9,
    name: 'ID Poisoning',
    collection: 'shayaris',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId(shayariId) enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars'
  },
  {
    id: 10,
    name: 'Email Spoofing Without Verification',
    collection: 'siteSettings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isAdmin() requires request.auth.token.email_verified == true'
  },
  {
    id: 11,
    name: 'Oversized Payload Exhaustion',
    collection: 'contactMessages',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'data.message.size() <= 2500'
  },
  {
    id: 12,
    name: 'Cross-User Bookmark Tampering',
    collection: 'users/bookmarks',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'request.auth.uid == userId'
  }
] as const;
