import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  AdminUserProfile,
  AuditEvent,
  ClinicalInstructorProfile,
  ClinicalSite,
  CompetencyLog,
  CoveringTechnologist,
  ProctorProfile,
  QuizAttempt,
  QuizCategory,
  QuizQuestion,
  SharedDocumentItem,
  StudentProfile,
} from '../types';
import {
  db,
  handleFirestoreError,
  isBootstrappedAdminEmail,
  OperationType,
  storage,
} from './firebase';

export type WorkspaceModuleKey =
  | 'roster'
  | 'schedules'
  | 'attendance'
  | 'assessments'
  | 'compliance'
  | 'config'
  | 'notifications';

export interface CloudUserProfile {
  uid: string;
  displayName: string;
  role: 'Student' | 'Proctor' | 'Admin';
  clinicalRole?: string;
  portalRecordId: string;
  cohort?: string;
  assignedSiteCode?: string;
  assignedSiteIds?: string[];
  photoURL?: string;
}

export class ProvisioningError extends Error {
  constructor(
    public readonly reason: 'not_provisioned' | 'archived' | 'not_verified',
    public readonly email: string
  ) {
    super(
      reason === 'archived'
        ? `Account ${email} has been archived.`
        : reason === 'not_verified'
        ? `Account ${email} requires email verification before entering the portal.`
        : `Account ${email} is not provisioned in this organization.`
    );
    this.name = 'ProvisioningError';
  }
}

export interface ProvisionedUserRosterInput {
  students: StudentProfile[];
  proctors: ProctorProfile[];
  adminUsers: AdminUserProfile[];
  clinicalInstructors?: ClinicalInstructorProfile[];
  siteStaffTechs?: CoveringTechnologist[];
}

const ALL_WORKSPACE_MODULE_KEYS: WorkspaceModuleKey[] = [
  'roster',
  'schedules',
  'attendance',
  'assessments',
  'compliance',
  'config',
  'notifications',
];

const ORG_WORKSPACE_ID = 'default';
const VALID_EMAIL_DOC_RE = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;

export function normalizeEmailKey(email?: string | null): string | null {
  if (!email) return null;
  const cleaned = email.trim().toLowerCase();
  if (cleaned.length < 3 || cleaned.length > 160) return null;
  return VALID_EMAIL_DOC_RE.test(cleaned) ? cleaned : null;
}

export function canRoleWriteOrgModule(
  role: 'Student' | 'Proctor' | 'Admin',
  moduleKey: WorkspaceModuleKey
): boolean {
  if (role === 'Admin') return true;
  if (role === 'Proctor') {
    return (
      moduleKey === 'schedules' ||
      moduleKey === 'attendance' ||
      moduleKey === 'assessments' ||
      moduleKey === 'compliance' ||
      moduleKey === 'notifications'
    );
  }
  return (
    moduleKey === 'attendance' ||
    moduleKey === 'assessments' ||
    moduleKey === 'compliance' ||
    moduleKey === 'notifications'
  );
}

export interface UploadedCloudDocument {
  id: string;
  title: string;
  category: string;
  audience: string;
  siteId?: string;
  fileName: string;
  mimeType: 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp' | 'text/plain';
  fileSizeBytes: number;
  storagePath?: string;
  downloadUrl?: string;
  visibility: 'program' | 'private';
  uploadedByName: string;
}

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'text/plain',
]);

export function sanitizeDocId(raw: string, maxLen = 64): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').replace(/-+/g, '-').slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : `DOC-${Date.now()}`;
}

function clampString(val: string | undefined | null, maxLen: number, fallback = ''): string {
  const str = (val ?? fallback).toString().trim();
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

/**
 * Strip undefined values recursively so Firestore writes always succeed cleanly.
 */
function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function ensureCloudUserAccount(user: User): Promise<{
  profile: CloudUserProfile;
  isAdminAccount: boolean;
}> {
  const uid = sanitizeDocId(user.uid, 128);
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;
  const emailKey = normalizeEmailKey(user.email);
  const isBootstrappedAdmin =
    Boolean(user.emailVerified) && isBootstrappedAdminEmail(user.email);

  // Check authoritative email-keyed provisioned directory
  // (Works for BOTH emailVerified users AND Admin-bound direct-password accounts whose authUid matches user.uid)
  let provData: Record<string, unknown> | null = null;
  if (emailKey) {
    try {
      const provSnap = await getDoc(doc(db, 'provisionedUsers', emailKey));
      if (provSnap.exists()) {
        provData = provSnap.data() as Record<string, unknown>;
      }
    } catch (err) {
      if (!isBootstrappedAdmin) {
        console.warn('Unable to check provisionedUsers directory:', err);
      }
    }
  }

  const isAdminBoundDirectAuth =
    Boolean(provData) &&
    provData?.status === 'active' &&
    typeof provData?.authUid === 'string' &&
    provData.authUid === user.uid;

  // Enforce verified-or-admin-bound + provisioned-only access for non-bootstrapped accounts
  if (!isBootstrappedAdmin) {
    if (!user.emailVerified && !isAdminBoundDirectAuth) {
      throw new ProvisioningError('not_verified', user.email || 'Unknown email');
    }
    if (!provData) {
      throw new ProvisioningError('not_provisioned', user.email || 'Unknown email');
    }
    if (provData.status !== 'active') {
      throw new ProvisioningError('archived', user.email || 'Unknown email');
    }
  }

  const provRoleRaw = provData?.role;
  const resolvedRole: 'Student' | 'Proctor' | 'Admin' = isBootstrappedAdmin
    ? 'Admin'
    : provRoleRaw === 'Admin' || provRoleRaw === 'Proctor' || provRoleRaw === 'Student'
    ? provRoleRaw
    : 'Student';

  const resolvedDisplayName = clampString(
    (provData?.displayName as string | undefined) || user.displayName,
    120,
    'RadTeaching User'
  );
  const resolvedClinicalRole = clampString(
    (provData?.clinicalRole as string | undefined) ||
      (resolvedRole === 'Admin'
        ? 'ADMIN'
        : resolvedRole === 'Proctor'
        ? 'SITE_PROCTOR'
        : 'STUDENT'),
    64
  );
  const resolvedPortalRecordId = sanitizeDocId(
    (provData?.portalRecordId as string | undefined) ||
      (isBootstrappedAdmin ? 'ADM-001' : uid),
    64
  );
  const resolvedCohort = provData?.cohort
    ? clampString(String(provData.cohort), 80)
    : isBootstrappedAdmin
    ? 'Administration'
    : undefined;
  const resolvedSiteCode = provData?.assignedSiteCode
    ? clampString(String(provData.assignedSiteCode), 32)
    : isBootstrappedAdmin
    ? 'ALL'
    : undefined;
  const resolvedSiteIds = Array.isArray(provData?.assignedSiteIds)
    ? (provData.assignedSiteIds as unknown[]).map((s) => String(s)).filter(Boolean).slice(0, 25)
    : undefined;
  const resolvedPhotoUrl = clampString(user.photoURL, 512) || undefined;

  const profile: CloudUserProfile = {
    uid,
    displayName: resolvedDisplayName,
    role: resolvedRole,
    clinicalRole: resolvedClinicalRole,
    portalRecordId: resolvedPortalRecordId,
    cohort: resolvedCohort,
    assignedSiteCode: resolvedSiteCode,
    assignedSiteIds: resolvedSiteIds,
    photoURL: resolvedPhotoUrl,
  };

  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const existing = snap.data() as Partial<CloudUserProfile>;
      const updatePayload: Record<string, unknown> = {
        displayName: profile.displayName,
        role: profile.role,
        portalRecordId: profile.portalRecordId,
        updatedAt: serverTimestamp(),
      };
      if (profile.clinicalRole) updatePayload.clinicalRole = profile.clinicalRole;
      if (profile.cohort) updatePayload.cohort = profile.cohort;
      if (profile.assignedSiteCode) updatePayload.assignedSiteCode = profile.assignedSiteCode;
      if (profile.photoURL) updatePayload.photoURL = profile.photoURL;

      const needsSync =
        existing.role !== profile.role ||
        existing.displayName !== profile.displayName ||
        existing.portalRecordId !== profile.portalRecordId ||
        existing.clinicalRole !== profile.clinicalRole ||
        existing.cohort !== profile.cohort ||
        existing.assignedSiteCode !== profile.assignedSiteCode;

      if (needsSync) {
        await updateDoc(userRef, updatePayload);
      }
    } else {
      const createPayload: Record<string, unknown> = {
        uid: profile.uid,
        displayName: profile.displayName,
        role: profile.role,
        portalRecordId: profile.portalRecordId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (profile.clinicalRole) createPayload.clinicalRole = profile.clinicalRole;
      if (profile.cohort) createPayload.cohort = profile.cohort;
      if (profile.assignedSiteCode) createPayload.assignedSiteCode = profile.assignedSiteCode;
      if (profile.photoURL) createPayload.photoURL = profile.photoURL;

      await setDoc(userRef, createPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  // Ensure isolated PII subcollection document exists
  try {
    const privateSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (!privateSnap.exists()) {
      await setDoc(doc(db, 'users', uid, 'private', 'info'), {
        ownerUid: uid,
        email: clampString(user.email, 160, 'user@radteaching.org'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, privatePath);
  }

  return {
    profile,
    isAdminAccount: isBootstrappedAdmin || profile.role === 'Admin',
  };
}

/**
 * Admin-only sync: mirrors every Student, Proctor, Admin, Clinical Instructor, and
 * Site Staff Tech created/edited/archived in User Creation into `/provisionedUsers/{email}`
 * so any provisioned user from any organization can sign in with Google or Email/Password.
 */
export async function syncProvisionedUsersFromRoster(
  actorUid: string,
  roster: ProvisionedUserRosterInput
): Promise<void> {
  const safeUid = sanitizeDocId(actorUid, 128);

  type DesiredRecord = {
    email: string;
    displayName: string;
    role: 'Student' | 'Proctor' | 'Admin';
    clinicalRole: string;
    portalRecordId: string;
    cohort?: string;
    assignedSiteCode?: string;
    assignedSiteIds?: string[];
    authUid?: string;
    status: 'active' | 'archived';
    priority: number;
  };

  const desired = new Map<string, DesiredRecord>();
  const upsert = (rec: DesiredRecord) => {
    const existing = desired.get(rec.email);
    if (!existing || rec.priority >= existing.priority) {
      desired.set(rec.email, {
        ...rec,
        authUid: rec.authUid || existing?.authUid,
      });
    } else if (rec.authUid && !existing.authUid) {
      desired.set(rec.email, { ...existing, authUid: rec.authUid });
    }
  };

  // Priority 1: Students
  for (const s of roster.students || []) {
    const emailKey = normalizeEmailKey(s.email);
    if (!emailKey) continue;
    upsert({
      email: emailKey,
      displayName: clampString(s.name, 120, 'Student'),
      role: 'Student',
      clinicalRole: 'STUDENT',
      portalRecordId: sanitizeDocId(s.id, 64),
      cohort: s.cohort ? clampString(s.cohort, 80) : undefined,
      assignedSiteCode: s.assignedSiteId ? clampString(s.assignedSiteId, 32) : undefined,
      assignedSiteIds: s.assignedSiteId ? [clampString(s.assignedSiteId, 64)] : undefined,
      authUid: s.authUid ? sanitizeDocId(s.authUid, 128) : undefined,
      status: s.archived ? 'archived' : 'active',
      priority: 1,
    });
  }

  // Priority 2: Site Staff Techs (Proctor portal sign-off permissions)
  for (const t of roster.siteStaffTechs || []) {
    const emailKey = normalizeEmailKey(t.email);
    if (!emailKey) continue;
    const siteIds = (t.siteIds && t.siteIds.length > 0 ? t.siteIds : t.siteId ? [t.siteId] : [])
      .map((id) => clampString(id, 64))
      .filter(Boolean)
      .slice(0, 25);
    upsert({
      email: emailKey,
      displayName: clampString(t.name, 120, 'Site Staff Tech'),
      role: 'Proctor',
      clinicalRole: 'STAFF_TECH',
      portalRecordId: sanitizeDocId(t.id, 64),
      assignedSiteIds: siteIds.length > 0 ? siteIds : undefined,
      authUid: t.authUid ? sanitizeDocId(t.authUid, 128) : undefined,
      status: t.archived ? 'archived' : 'active',
      priority: 2,
    });
  }

  // Priority 3: Clinical Instructors
  for (const ci of roster.clinicalInstructors || []) {
    const emailKey = normalizeEmailKey(ci.email);
    if (!emailKey) continue;
    upsert({
      email: emailKey,
      displayName: clampString(ci.name, 120, 'Clinical Instructor'),
      role: 'Proctor',
      clinicalRole: 'CLINICAL_INSTRUCTOR',
      portalRecordId: sanitizeDocId(ci.id, 64),
      cohort: ci.assignedCohorts?.[0] ? clampString(ci.assignedCohorts[0], 80) : undefined,
      authUid: ci.authUid ? sanitizeDocId(ci.authUid, 128) : undefined,
      status: ci.archived ? 'archived' : 'active',
      priority: 3,
    });
  }

  // Priority 4: Proctors
  for (const p of roster.proctors || []) {
    const emailKey = normalizeEmailKey(p.email);
    if (!emailKey) continue;
    const siteIds = (
      p.assignedSiteIds && p.assignedSiteIds.length > 0
        ? p.assignedSiteIds
        : p.assignedSiteId
        ? [p.assignedSiteId]
        : []
    )
      .map((id) => clampString(id, 64))
      .filter(Boolean)
      .slice(0, 25);
    upsert({
      email: emailKey,
      displayName: clampString(p.name, 120, 'Proctor'),
      role: 'Proctor',
      clinicalRole: clampString(p.role || 'SITE_PROCTOR', 64),
      portalRecordId: sanitizeDocId(p.id, 64),
      assignedSiteCode: p.assignedSiteId ? clampString(p.assignedSiteId, 32) : undefined,
      assignedSiteIds: siteIds.length > 0 ? siteIds : undefined,
      authUid: p.authUid ? sanitizeDocId(p.authUid, 128) : undefined,
      status: p.archived ? 'archived' : 'active',
      priority: 4,
    });
  }

  // Priority 5: Program Admins
  for (const a of roster.adminUsers || []) {
    const emailKey = normalizeEmailKey(a.email);
    if (!emailKey) continue;
    upsert({
      email: emailKey,
      displayName: clampString(a.name, 120, 'Program Admin'),
      role: 'Admin',
      clinicalRole: 'ADMIN',
      portalRecordId: sanitizeDocId(a.id, 64),
      cohort: 'Administration',
      assignedSiteCode: 'ALL',
      authUid: a.authUid ? sanitizeDocId(a.authUid, 128) : undefined,
      status: a.archived ? 'archived' : 'active',
      priority: 5,
    });
  }

  try {
    const existingSnap = await getDocs(collection(db, 'provisionedUsers'));
    const existingMap = new Map<string, Record<string, unknown>>();
    existingSnap.forEach((d) => existingMap.set(d.id, d.data() as Record<string, unknown>));

    const writes: Promise<void>[] = [];

    // Upsert all active/archived roster members (preserving any previously bound authUid!)
    desired.forEach((rec, emailKey) => {
      const refDoc = doc(db, 'provisionedUsers', emailKey);
      const existingDoc = existingMap.get(emailKey);
      const effectiveAuthUid =
        rec.authUid ||
        (typeof existingDoc?.authUid === 'string' ? existingDoc.authUid : undefined);

      const baseFields: Record<string, unknown> = {
        email: emailKey,
        displayName: rec.displayName,
        role: rec.role,
        clinicalRole: rec.clinicalRole,
        portalRecordId: rec.portalRecordId,
        status: rec.status,
        updatedByUid: safeUid,
        updatedAt: serverTimestamp(),
      };
      if (rec.cohort) baseFields.cohort = rec.cohort;
      if (rec.assignedSiteCode) baseFields.assignedSiteCode = rec.assignedSiteCode;
      if (rec.assignedSiteIds && rec.assignedSiteIds.length > 0) {
        baseFields.assignedSiteIds = rec.assignedSiteIds;
      }
      if (effectiveAuthUid) {
        baseFields.authUid = sanitizeDocId(effectiveAuthUid, 128);
      }

      if (existingDoc) {
        writes.push(updateDoc(refDoc, baseFields));
      } else {
        writes.push(
          setDoc(refDoc, {
            ...baseFields,
            createdAt: serverTimestamp(),
          })
        );
      }
    });

    // Remove deleted non-bootstrapped emails from provisionedUsers
    existingMap.forEach((_docData, emailKey) => {
      if (!desired.has(emailKey) && !isBootstrappedAdminEmail(emailKey)) {
        writes.push(deleteDoc(doc(db, 'provisionedUsers', emailKey)));
      }
    });

    await Promise.all(writes);
  } catch (error) {
    console.error('Failed to sync provisionedUsers directory:', error);
  }
}

/**
 * Immediate Admin upsert for a single newly created direct-password account so it can
 * sign in within milliseconds without waiting for debounced roster sync.
 */
export async function upsertProvisionedUserImmediate(
  actorUid: string,
  rec: {
    email: string;
    displayName: string;
    role: 'Student' | 'Proctor' | 'Admin';
    clinicalRole: string;
    portalRecordId: string;
    cohort?: string;
    assignedSiteCode?: string;
    assignedSiteIds?: string[];
    authUid?: string;
  }
): Promise<void> {
  const emailKey = normalizeEmailKey(rec.email);
  if (!emailKey) return;
  const safeUid = sanitizeDocId(actorUid, 128);
  const refDoc = doc(db, 'provisionedUsers', emailKey);
  const baseFields: Record<string, unknown> = {
    email: emailKey,
    displayName: clampString(rec.displayName, 120, 'RadTeaching User'),
    role: rec.role,
    clinicalRole: clampString(rec.clinicalRole, 64),
    portalRecordId: sanitizeDocId(rec.portalRecordId, 64),
    status: 'active',
    updatedByUid: safeUid,
    updatedAt: serverTimestamp(),
  };
  if (rec.cohort) baseFields.cohort = clampString(rec.cohort, 80);
  if (rec.assignedSiteCode) baseFields.assignedSiteCode = clampString(rec.assignedSiteCode, 32);
  if (rec.assignedSiteIds && rec.assignedSiteIds.length > 0) {
    baseFields.assignedSiteIds = rec.assignedSiteIds.slice(0, 25);
  }
  if (rec.authUid) baseFields.authUid = sanitizeDocId(rec.authUid, 128);

  const existing = await getDoc(refDoc);
  if (existing.exists()) {
    await updateDoc(refDoc, baseFields);
  } else {
    await setDoc(refDoc, { ...baseFields, createdAt: serverTimestamp() });
  }
}

/**
 * Loads the shared organization workspace (`/orgWorkspaces/default/modules`).
 * If an Admin signs in for the first time after upgrading from legacy per-UID
 * `/workspaces/{uid}/modules`, automatically migrates existing modules and seeds
 * `/provisionedUsers/{email}` with zero data loss.
 */
export async function loadWorkspaceModules(
  uid: string,
  isAdminAccount = false
): Promise<{
  modules: Partial<Record<WorkspaceModuleKey, Record<string, unknown>>>;
  existingKeys: Set<WorkspaceModuleKey>;
}> {
  const safeUid = sanitizeDocId(uid, 128);
  const orgRootRef = doc(db, 'orgWorkspaces', ORG_WORKSPACE_ID);
  const orgModulesCol = collection(db, 'orgWorkspaces', ORG_WORKSPACE_ID, 'modules');
  const path = `orgWorkspaces/${ORG_WORKSPACE_ID}/modules`;

  try {
    let rootSnap = await getDoc(orgRootRef);
    const modules: Partial<Record<WorkspaceModuleKey, Record<string, unknown>>> = {};
    const existingKeys = new Set<WorkspaceModuleKey>();

    if (!rootSnap.exists() && isAdminAccount) {
      // Create shared organization root document
      await setDoc(orgRootRef, {
        orgId: ORG_WORKSPACE_ID,
        updatedByUid: safeUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      rootSnap = await getDoc(orgRootRef);

      // Zero-data-loss migration from legacy per-UID workspace if present
      try {
        const legacySnap = await getDocs(
          query(
            collection(db, 'workspaces', safeUid, 'modules'),
            where('ownerUid', '==', safeUid),
            limit(10)
          )
        );
        const migrationWrites: Promise<void>[] = [];
        legacySnap.forEach((docSnap) => {
          const key = docSnap.id as WorkspaceModuleKey;
          const raw = docSnap.data();
          if (
            ALL_WORKSPACE_MODULE_KEYS.includes(key) &&
            raw &&
            typeof raw.data === 'object' &&
            raw.data !== null
          ) {
            const cleaned = stripUndefinedDeep(raw.data as Record<string, unknown>);
            modules[key] = cleaned;
            existingKeys.add(key);
            migrationWrites.push(
              setDoc(doc(db, 'orgWorkspaces', ORG_WORKSPACE_ID, 'modules', key), {
                orgId: ORG_WORKSPACE_ID,
                moduleKey: key,
                data: cleaned,
                updatedByUid: safeUid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              })
            );
          }
        });
        if (migrationWrites.length > 0) {
          await Promise.all(migrationWrites);
        }
      } catch (migErr) {
        console.warn('Legacy workspace migration skipped:', migErr);
      }
    }

    if (rootSnap.exists()) {
      const snap = await getDocs(query(orgModulesCol, limit(10)));
      snap.forEach((docSnap) => {
        const key = docSnap.id as WorkspaceModuleKey;
        const raw = docSnap.data();
        if (raw && typeof raw.data === 'object' && raw.data !== null) {
          modules[key] = raw.data as Record<string, unknown>;
          existingKeys.add(key);
        }
      });

      // Ensure all 7 module documents exist (Admin initializes missing ones so
      // Students and Proctors can immediately update allowed operational modules)
      if (isAdminAccount) {
        const initWrites: Promise<void>[] = [];
        for (const key of ALL_WORKSPACE_MODULE_KEYS) {
          if (!existingKeys.has(key)) {
            initWrites.push(
              setDoc(doc(db, 'orgWorkspaces', ORG_WORKSPACE_ID, 'modules', key), {
                orgId: ORG_WORKSPACE_ID,
                moduleKey: key,
                data: {},
                updatedByUid: safeUid,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              }).then(() => {
                existingKeys.add(key);
              })
            );
          }
        }
        if (initWrites.length > 0) {
          await Promise.all(initWrites);
        }
      }
    }

    return { modules, existingKeys };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWorkspaceModule(
  uid: string,
  moduleKey: WorkspaceModuleKey,
  data: Record<string, unknown>,
  existingKeys: Set<WorkspaceModuleKey>,
  role: 'Student' | 'Proctor' | 'Admin' = 'Admin'
): Promise<void> {
  if (!canRoleWriteOrgModule(role, moduleKey)) {
    return;
  }

  const safeUid = sanitizeDocId(uid, 128);
  const docRef = doc(db, 'orgWorkspaces', ORG_WORKSPACE_ID, 'modules', moduleKey);
  const path = `orgWorkspaces/${ORG_WORKSPACE_ID}/modules/${moduleKey}`;
  const cleanedData = stripUndefinedDeep(data);

  try {
    if (existingKeys.has(moduleKey)) {
      await updateDoc(docRef, {
        data: cleanedData,
        updatedByUid: safeUid,
        updatedAt: serverTimestamp(),
      });
    } else if (role === 'Admin') {
      await setDoc(docRef, {
        orgId: ORG_WORKSPACE_ID,
        moduleKey,
        data: cleanedData,
        updatedByUid: safeUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      existingKeys.add(moduleKey);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function appendAuditEventToCloud(uid: string, event: AuditEvent): Promise<void> {
  const safeUid = sanitizeDocId(uid, 128);
  const eventId = sanitizeDocId(event.id, 64);
  const path = `auditLogs/${eventId}`;
  const validRole: 'Student' | 'Proctor' | 'Admin' =
    event.role === 'Admin' || event.role === 'Proctor' ? event.role : 'Student';

  try {
    await setDoc(doc(db, 'auditLogs', eventId), {
      id: eventId,
      actorUid: safeUid,
      actorName: clampString(event.actor, 120, 'Portal User'),
      actorRole: validRole,
      action: clampString(event.action, 80, 'PORTAL_ACTION'),
      target: clampString(event.target, 200, 'System'),
      details: clampString(event.details, 1500, 'Logged action'),
      timestampLabel: clampString(event.timestamp, 64, new Date().toISOString()),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncCompetencyLogToCloud(uid: string, log: CompetencyLog): Promise<void> {
  const safeUid = sanitizeDocId(uid, 128);
  const logId = sanitizeDocId(log.id, 64);
  const path = `competencyLogs/${logId}`;
  try {
    const refDoc = doc(db, 'competencyLogs', logId);
    const snap = await getDoc(refDoc);
    const status: 'Pending Proctor' | 'Verified' | 'Rejected' =
      log.status === 'Verified' || log.status === 'Rejected' ? log.status : 'Pending Proctor';
    const compactPayload = stripUndefinedDeep({
      procedureId: log.procedureId,
      reqType: log.reqType,
      mode: log.mode,
      patientRef: log.patientRef,
      datePerformed: log.datePerformed,
      proctorName: log.proctorName,
      repeatRequired: Boolean(log.repeatRequired),
    });

    if (snap.exists()) {
      await updateDoc(refDoc, {
        status,
        proctorNotes: clampString(log.proctorNotes, 1000),
        payload: compactPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(refDoc, {
        id: logId,
        ownerUid: safeUid,
        studentId: clampString(log.studentId, 64, 'STU-402'),
        studentName: clampString(log.studentName, 120, 'Student'),
        siteId: clampString(log.siteId, 64, 'SITE-NYU'),
        siteName: clampString(log.siteName, 140, 'Clinical Site'),
        procedureName: clampString(log.procedureName, 160, 'Radiology Exam'),
        region: clampString(log.region, 64, 'Chest'),
        status,
        proctorNotes: clampString(log.proctorNotes, 1000),
        adminNote: clampString(log.adminNotes, 1000),
        attachmentFileName: clampString(log.deIdCritiqueRef, 180),
        payload: compactPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncClinicalSiteToCloud(uid: string, site: ClinicalSite): Promise<void> {
  const safeUid = sanitizeDocId(uid, 128);
  const siteId = sanitizeDocId(site.id, 64);
  const path = `clinicalSites/${siteId}`;
  try {
    const refDoc = doc(db, 'clinicalSites', siteId);
    const snap = await getDoc(refDoc);
    const baseData = {
      id: siteId,
      code: clampString(site.code, 32, 'SITE'),
      name: clampString(site.name, 140, 'Clinical Affiliate'),
      address: clampString(site.address, 240),
      type: clampString(site.type, 80, 'Clinical Site'),
      lat: Number.isFinite(site.lat) ? site.lat : 40.7421,
      lng: Number.isFinite(site.lng) ? site.lng : -73.974,
      geofenceRadiusMeters: Math.min(5000, Math.max(10, site.geofenceRadiusMeters || 250)),
      geofenceRadiusFeet: Math.min(16500, Math.max(30, site.geofenceRadiusFeet || 820)),
      studentCapacity: Math.min(100, Math.max(0, site.studentCapacity || 4)),
      tags: (site.tags || []).slice(0, 10),
      visibility: 'program' as const,
      updatedByUid: safeUid,
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(refDoc, baseData);
    } else {
      await setDoc(refDoc, {
        ...baseData,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function uploadClinicalDocumentToCloud(
  uid: string,
  uploadedByName: string,
  isAdminAccount: boolean,
  file: File,
  meta: {
    title: string;
    category: string;
    audience: string;
    siteId?: string;
    visibility: 'program' | 'private';
  }
): Promise<{ docItem: SharedDocumentItem; storageUploaded: boolean }> {
  const safeUid = sanitizeDocId(uid, 128);
  const mimeType = ALLOWED_MIME_TYPES.has(file.type)
    ? (file.type as UploadedCloudDocument['mimeType'])
    : 'application/pdf';

  if (file.size > 26214400) {
    throw new Error('File exceeds the 25 MB maximum upload size.');
  }

  const docId = sanitizeDocId(`DOC-${Date.now()}`, 64);
  const safeFileName = clampString(file.name.replace(/[^a-zA-Z0-9._\- ]/g, '_'), 180, 'document.pdf');
  const storagePath = `clinical-vault/${safeUid}/${docId}_${safeFileName}`;

  let downloadUrl = '';
  let storageUploaded = false;

  try {
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, file, { contentType: mimeType });
    downloadUrl = await getDownloadURL(fileRef);
    storageUploaded = true;
  } catch (storageErr) {
    console.warn(
      'Cloud Storage upload unavailable (ensure Firebase Storage is enabled in Firebase Console); saving document metadata to Firestore.',
      storageErr
    );
  }

  const effectiveVisibility: 'program' | 'private' =
    isAdminAccount && meta.visibility === 'program' ? 'program' : 'private';

  const path = `clinicalDocuments/${docId}`;
  try {
    await setDoc(doc(db, 'clinicalDocuments', docId), {
      id: docId,
      ownerUid: safeUid,
      title: clampString(meta.title || safeFileName, 180),
      category: clampString(meta.category, 80, 'Protocol'),
      audience: clampString(meta.audience, 80, 'All Students'),
      siteId: clampString(meta.siteId, 64, 'ALL'),
      fileName: safeFileName,
      mimeType,
      fileSizeBytes: file.size,
      storagePath: clampString(storagePath, 360),
      downloadUrl: clampString(downloadUrl, 1024),
      visibility: effectiveVisibility,
      uploadedByName: clampString(uploadedByName, 120, 'Program User'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const docItem: SharedDocumentItem = {
    id: docId,
    name: clampString(meta.title || safeFileName, 180),
    audience: clampString(meta.audience, 80, 'All Students'),
    category: clampString(meta.category, 80, 'Protocol'),
    siteId: meta.siteId || 'ALL',
    uploadedBy: uploadedByName,
    uploadedDate: todayIso,
    fileName: safeFileName,
    mimeType,
    fileSizeBytes: file.size,
    downloadUrl: downloadUrl || undefined,
    storagePath,
  };

  return { docItem, storageUploaded };
}

export async function loadCloudClinicalDocuments(uid: string): Promise<SharedDocumentItem[]> {
  const safeUid = sanitizeDocId(uid, 128);
  const results = new Map<string, SharedDocumentItem>();

  try {
    const [programSnap, ownSnap] = await Promise.all([
      getDocs(
        query(collection(db, 'clinicalDocuments'), where('visibility', '==', 'program'), limit(50))
      ),
      getDocs(
        query(collection(db, 'clinicalDocuments'), where('ownerUid', '==', safeUid), limit(50))
      ),
    ]);

    const addSnap = (snap: typeof programSnap) => {
      snap.forEach((d) => {
        const raw = d.data();
        results.set(d.id, {
          id: d.id,
          name: String(raw.title || raw.fileName || 'Clinical Document'),
          audience: String(raw.audience || 'All Students'),
          category: String(raw.category || 'Protocol'),
          siteId: raw.siteId ? String(raw.siteId) : 'ALL',
          uploadedBy: String(raw.uploadedByName || 'Program Admin'),
          uploadedDate: 'Cloud Synced',
          fileName: raw.fileName ? String(raw.fileName) : undefined,
          mimeType: raw.mimeType ? String(raw.mimeType) : undefined,
          fileSizeBytes: typeof raw.fileSizeBytes === 'number' ? raw.fileSizeBytes : undefined,
          downloadUrl: raw.downloadUrl ? String(raw.downloadUrl) : undefined,
          storagePath: raw.storagePath ? String(raw.storagePath) : undefined,
        });
      });
    };

    addSnap(programSnap);
    addSnap(ownSnap);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'clinicalDocuments');
  }

  return Array.from(results.values());
}

/**
 * Persist mobile FCM push notification token under /users/{uid}/fcmTokens/{tokenId}.
 * Uses a deterministic token doc ID so repeat registrations update cleanly in place.
 */
export async function registerFcmTokenToCloud(
  uid: string,
  token: string,
  role: 'Student' | 'Proctor' | 'Admin',
  platform: 'android' | 'ios' | 'web' = 'android',
  appVersion = '1.0.0'
): Promise<void> {
  const safeUid = sanitizeDocId(uid, 128);
  const cleanToken = token.trim();
  if (cleanToken.length < 20 || cleanToken.length > 4096) return;

  // Deterministic alphanumeric ID from token prefix + length hash
  let hash = 2166136261;
  for (let i = 0; i < cleanToken.length; i++) {
    hash ^= cleanToken.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const tokenId = sanitizeDocId(`${platform}_${(hash >>> 0).toString(36)}`, 64);
  const path = `users/${safeUid}/fcmTokens/${tokenId}`;

  try {
    const tokenRef = doc(db, 'users', safeUid, 'fcmTokens', tokenId);
    const snap = await getDoc(tokenRef);
    const validRole: 'Student' | 'Proctor' | 'Admin' =
      role === 'Admin' || role === 'Proctor' ? role : 'Student';

    if (snap.exists()) {
      await updateDoc(tokenRef, {
        token: cleanToken,
        platform,
        role: validRole,
        appVersion: clampString(appVersion, 40, '1.0.0'),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(tokenRef, {
        id: tokenId,
        ownerUid: safeUid,
        token: cleanToken,
        platform,
        role: validRole,
        deviceLabel: platform === 'android' ? 'Android Capacitor App' : 'Mobile Device',
        appVersion: clampString(appVersion, 40, '1.0.0'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeFcmTokenFromCloud(uid: string, token: string): Promise<void> {
  const safeUid = sanitizeDocId(uid, 128);
  const cleanToken = token.trim();
  if (!cleanToken) return;
  let hash = 2166136261;
  for (let i = 0; i < cleanToken.length; i++) {
    hash ^= cleanToken.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const tokenId = sanitizeDocId(`android_${(hash >>> 0).toString(36)}`, 64);
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'fcmTokens', tokenId));
  } catch {
    // Non-fatal on sign-out
  }
}

// ============================================================================
// ARRT REGISTRY QUIZ — CLOUD PERSISTENCE (/quizQuestions & /quizAttempts)
// ============================================================================

const VALID_QUIZ_CATEGORIES = new Set<QuizCategory>([
  'Patient Care',
  'Safety',
  'Image Production',
  'Procedures',
]);

export async function loadQuizQuestionsFromCloud(): Promise<QuizQuestion[]> {
  try {
    const snap = await getDocs(query(collection(db, 'quizQuestions'), limit(300)));
    const items: QuizQuestion[] = [];
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      const cat = String(raw.category || 'Patient Care') as QuizCategory;
      const options = Array.isArray(raw.options) ? raw.options.map((o) => String(o)) : [];
      if (options.length < 2) return;
      items.push({
        id: String(raw.id || docSnap.id),
        questionNumber: typeof raw.questionNumber === 'number' ? raw.questionNumber : undefined,
        category: VALID_QUIZ_CATEGORIES.has(cat) ? cat : 'Patient Care',
        subcategory: String(raw.subcategory || 'General'),
        question: String(raw.question || ''),
        options,
        correctAnswer: String(raw.correctAnswer || options[0]),
        explanation: String(raw.explanation || ''),
        active: raw.active !== false,
        source:
          raw.source === 'ARRT Baseline' ||
          raw.source === 'Clinical Expansion' ||
          raw.source === 'Admin Custom'
            ? raw.source
            : 'Admin Custom',
        updatedBy: raw.updatedByName ? String(raw.updatedByName) : undefined,
        updatedAt:
          raw.updatedAt && typeof (raw.updatedAt as { toDate?: () => Date }).toDate === 'function'
            ? (raw.updatedAt as { toDate: () => Date }).toDate().toISOString()
            : undefined,
      });
    });
    return items;
  } catch (error) {
    console.warn('Unable to load shared quizQuestions from Firestore; falling back to local bank.', error);
    return [];
  }
}

export async function saveQuizQuestionToCloud(
  uid: string,
  actorName: string,
  q: QuizQuestion
): Promise<void> {
  const safeUid = sanitizeDocId(uid, 128);
  const questionId = sanitizeDocId(q.id, 64);
  const path = `quizQuestions/${questionId}`;
  const docRef = doc(db, 'quizQuestions', questionId);
  const cleanOptions = q.options.map((opt) => clampString(opt, 600)).filter(Boolean).slice(0, 6);
  const validCat: QuizCategory = VALID_QUIZ_CATEGORIES.has(q.category) ? q.category : 'Patient Care';
  const validSource =
    q.source === 'ARRT Baseline' || q.source === 'Clinical Expansion' || q.source === 'Admin Custom'
      ? q.source
      : 'Admin Custom';
  const payload = stripUndefinedDeep({
    id: questionId,
    questionNumber:
      typeof q.questionNumber === 'number' && Number.isInteger(q.questionNumber) && q.questionNumber >= 1
        ? Math.min(10000, q.questionNumber)
        : undefined,
    category: validCat,
    subcategory: clampString(q.subcategory, 120, 'General'),
    question: clampString(q.question, 2000),
    options: cleanOptions,
    correctAnswer: clampString(q.correctAnswer, 600, cleanOptions[0] || ''),
    explanation: clampString(q.explanation, 3000, 'Refer to ARRT clinical guidelines.'),
    active: q.active !== false,
    source: validSource,
    updatedByUid: safeUid,
    updatedByName: clampString(actorName, 120, 'Program Admin'),
    updatedAt: serverTimestamp(),
  });

  try {
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      await updateDoc(docRef, payload);
    } else {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteQuizQuestionFromCloud(questionId: string): Promise<void> {
  const safeId = sanitizeDocId(questionId, 64);
  const path = `quizQuestions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'quizQuestions', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadQuizAttemptsFromCloud(
  uid: string,
  isAdminAccount: boolean
): Promise<QuizAttempt[]> {
  const safeUid = sanitizeDocId(uid, 128);
  try {
    const qRef = isAdminAccount
      ? query(collection(db, 'quizAttempts'), limit(500))
      : query(collection(db, 'quizAttempts'), where('ownerUid', '==', safeUid), limit(200));
    const snap = await getDocs(qRef);
    const results: QuizAttempt[] = [];
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      const modeVal = String(raw.mode || 'Practice');
      const mode: QuizAttempt['mode'] =
        modeVal === 'Mock Exam' || modeVal === 'Domain Focus' ? modeVal : 'Practice';
      const catFilterRaw = String(raw.categoryFilter || 'All');
      const categoryFilter: QuizAttempt['categoryFilter'] =
        catFilterRaw === 'All' || VALID_QUIZ_CATEGORIES.has(catFilterRaw as QuizCategory)
          ? (catFilterRaw as QuizAttempt['categoryFilter'])
          : 'All';
      results.push({
        id: String(raw.id || docSnap.id),
        ownerUid: raw.ownerUid ? String(raw.ownerUid) : undefined,
        studentId: String(raw.studentId || ''),
        studentName: String(raw.studentName || 'Student'),
        cohort: raw.cohort ? String(raw.cohort) : undefined,
        mode,
        categoryFilter,
        totalQuestions: Number(raw.totalQuestions) || 0,
        correctCount: Number(raw.correctCount) || 0,
        scorePercent: Number(raw.scorePercent) || 0,
        passed: Boolean(raw.passed),
        durationSeconds: Number(raw.durationSeconds) || 0,
        domainBreakdown: Array.isArray(raw.domainBreakdown)
          ? (raw.domainBreakdown as QuizAttempt['domainBreakdown'])
          : [],
        answers: Array.isArray(raw.answers) ? (raw.answers as QuizAttempt['answers']) : [],
        completedAt: String(raw.completedAt || new Date().toISOString()),
      });
    });
    return results.sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  } catch (error) {
    console.warn('Unable to load quizAttempts from Firestore; falling back to local attempts.', error);
    return [];
  }
}

export async function saveQuizAttemptToCloud(uid: string, attempt: QuizAttempt): Promise<void> {
  const safeUid = sanitizeDocId(uid, 128);
  const attemptId = sanitizeDocId(attempt.id, 64);
  const path = `quizAttempts/${attemptId}`;
  const totalQuestions = Math.max(1, Math.min(200, Math.round(attempt.totalQuestions)));
  const correctCount = Math.max(0, Math.min(totalQuestions, Math.round(attempt.correctCount)));
  const scorePercent = Math.max(0, Math.min(100, Number(attempt.scorePercent.toFixed(1))));
  const durationSeconds = Math.max(0, Math.min(86400, Math.round(attempt.durationSeconds)));

  const payload = stripUndefinedDeep({
    id: attemptId,
    ownerUid: safeUid,
    studentId: clampString(attempt.studentId, 64, safeUid),
    studentName: clampString(attempt.studentName, 120, 'Student'),
    cohort: attempt.cohort ? clampString(attempt.cohort, 80) : undefined,
    mode: attempt.mode,
    categoryFilter: attempt.categoryFilter,
    totalQuestions,
    correctCount,
    scorePercent,
    passed: Boolean(attempt.passed),
    durationSeconds,
    domainBreakdown: attempt.domainBreakdown.slice(0, 6),
    answers: attempt.answers.slice(0, 200),
    completedAt: clampString(attempt.completedAt, 64, new Date().toISOString()),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'quizAttempts', attemptId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
