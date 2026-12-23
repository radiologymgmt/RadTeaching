import { getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfigFile from '../../firebase-applet-config.json';

/**
 * Multi-organization standalone database configuration:
 * Each organization can supply its own Firebase project / Firestore database /
 * Storage bucket / Admin email list via Vite environment variables (see `.env.org.example`)
 * or by replacing `firebase-applet-config.json` in its standalone deployment.
 */
const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

const firebaseConfig = {
  projectId: env.VITE_FIREBASE_PROJECT_ID?.trim() || firebaseConfigFile.projectId,
  appId: env.VITE_FIREBASE_APP_ID?.trim() || firebaseConfigFile.appId,
  apiKey: env.VITE_FIREBASE_API_KEY?.trim() || firebaseConfigFile.apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || firebaseConfigFile.authDomain,
  firestoreDatabaseId:
    env.VITE_FIREBASE_DATABASE_ID?.trim() || firebaseConfigFile.firestoreDatabaseId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || firebaseConfigFile.storageBucket,
  messagingSenderId:
    env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || firebaseConfigFile.messagingSenderId,
  oAuthClientId: env.VITE_FIREBASE_OAUTH_CLIENT_ID?.trim() || firebaseConfigFile.oAuthClientId,
};

export const ORG_NAME = env.VITE_ORG_NAME?.trim() || 'RADMANAGEMENT LLC';
export const ORG_BASE_URL = (env.VITE_ORG_BASE_URL?.trim() || 'https://radteaching.org').replace(
  /\/+$/,
  ''
);

export const app = initializeApp(firebaseConfig);

// CRITICAL: Explicitly pass firestoreDatabaseId for this organization's standalone Firestore database
// Enable Firestore Offline Persistence (IndexedDB multi-tab cache) so students
// can check in and log exams inside lead-lined radiology suites with weak signal.
function createOfflineReadyFirestore(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createOfflineReadyFirestore();
export const auth = getAuth(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;
export const FIREBASE_DATABASE_ID = firebaseConfig.firestoreDatabaseId;
export const FIREBASE_STORAGE_BUCKET = firebaseConfig.storageBucket;
export const FIREBASE_OAUTH_CLIENT_ID = firebaseConfig.oAuthClientId;

const envAdmins = (env.VITE_BOOTSTRAPPED_ADMIN_EMAILS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export const BOOTSTRAPPED_ADMIN_EMAILS: readonly string[] =
  envAdmins.length > 0 ? envAdmins : ['radiologymgmt@gmail.com', 'mayeline.griffin@gmail.com'];
export const BOOTSTRAPPED_ADMIN_EMAIL = BOOTSTRAPPED_ADMIN_EMAILS[0];

export function isBootstrappedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return BOOTSTRAPPED_ADMIN_EMAILS.some((adminEmail) => adminEmail.toLowerCase() === normalized);
}

/**
 * Synthetic internal domain used for testing accounts created without an email address.
 * Testers can type just their username (e.g. "student1") at login; it expands to
 * "student1@test.radteaching.local".
 */
export const TEST_LOGIN_DOMAIN = 'test.radteaching.local';

export function slugifyTestUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '.')
    .replace(/\.+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 48);
}

/**
 * Resolves either a real email or a plain test username (no "@") to a normalized login email.
 */
export function resolveLoginIdentifier(rawInput: string): string {
  const cleaned = rawInput.trim().toLowerCase();
  if (!cleaned) return '';
  if (cleaned.includes('@')) return cleaned;
  const slug = slugifyTestUsername(cleaned);
  return slug ? `${slug}@${TEST_LOGIN_DOMAIN}` : '';
}

/**
 * Builds a clean synthetic test login email when an Admin creates a user without an email address.
 */
export function buildSyntheticTestEmail(usernameOrName: string, fallbackId: string): string {
  const raw = usernameOrName.trim();
  if (raw.includes('@')) return raw.toLowerCase();
  const baseSlug = slugifyTestUsername(raw) || slugifyTestUsername(fallbackId) || `user${Date.now()}`;
  return `${baseSlug}@${TEST_LOGIN_DOMAIN}`;
}

export function formatDisplayLogin(email?: string): string {
  if (!email) return '—';
  const lower = email.trim().toLowerCase();
  const suffix = `@${TEST_LOGIN_DOMAIN}`;
  if (lower.endsWith(suffix)) {
    return `Username: ${lower.slice(0, -suffix.length)}`;
  }
  return email;
}

/**
 * Creates a Firebase Auth Email/Password login using an isolated secondary FirebaseApp
 * so the signed-in Admin is NEVER signed out of their primary session.
 * No verification email is sent; the returned UID is bound in `/provisionedUsers/{email}.authUid`.
 */
export async function provisionDirectPasswordAuthAccount(
  loginEmail: string,
  password: string,
  displayName?: string
): Promise<string> {
  const normalized = resolveLoginIdentifier(loginEmail);
  if (!normalized) {
    throw new Error('Provide either a valid email address or a test username.');
  }
  if (password.length < 6) {
    throw new Error('Initial password must be at least 6 characters.');
  }

  const secondaryName = 'radteaching-admin-provisioner';
  const secondaryApp =
    getApps().find((a) => a.name === secondaryName) ||
    initializeApp(firebaseConfig, secondaryName);
  const secondaryAuth = getAuth(secondaryApp);

  try {
    const cred = await createUserWithEmailAndPassword(secondaryAuth, normalized, password);
    if (displayName?.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 120) }).catch(
        () => {}
      );
    }
    const createdUid = cred.user.uid;
    await firebaseSignOut(secondaryAuth).catch(() => {});
    return createdUid;
  } catch (err) {
    await firebaseSignOut(secondaryAuth).catch(() => {});
    throw err;
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connectivity verification against live Firestore backend
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore operating in offline cache mode — writes will sync when reconnected.');
    }
  }
}

void testConnection();
