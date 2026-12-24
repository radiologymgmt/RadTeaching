import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Load Firebase client config as defaults so project/database/bucket always match
let firebaseConfigJson = {};
try {
  const cfgPath = path.join(ROOT_DIR, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    firebaseConfigJson = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  }
} catch (err) {
  console.warn('Could not read firebase-applet-config.json:', err?.message);
}

const PORT = Number(process.env.PORT || 8080);
const GCP_PROJECT =
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCLOUD_PROJECT ||
  firebaseConfigJson.projectId ||
  'project-27d0acd7-e23c-4513-907';
const FIRESTORE_DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID ||
  firebaseConfigJson.firestoreDatabaseId ||
  'ai-studio-radteachingclini-c81d6017-6465-493d-a740-dd950dcf1067';
const STORAGE_BUCKET =
  process.env.FIREBASE_STORAGE_BUCKET ||
  firebaseConfigJson.storageBucket ||
  `${GCP_PROJECT}.firebasestorage.app`;
const VERTEX_LOCATION = process.env.VERTEX_AI_LOCATION || 'us-central1';
const VERTEX_MODEL = process.env.VERTEX_AI_MODEL || 'gemini-2.5-flash';

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'radiologymgmt@gmail.com',
  'mayeline.griffin@gmail.com',
]);

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

// Initialize Firebase Admin SDK via Application Default Credentials (modular v13 ESM)
const firebaseApp =
  getApps().length === 0
    ? initializeApp({
        projectId: GCP_PROJECT,
        storageBucket: STORAGE_BUCKET,
      })
    : getApps()[0];

const adminAuth = getAuth(firebaseApp);
const adminDb = getFirestore(firebaseApp, FIRESTORE_DATABASE_ID);
const adminBucket = getStorage(firebaseApp).bucket(STORAGE_BUCKET);

// Vertex AI Gemini client (uses Cloud Run ADC; zero browser API keys; BAA-eligible on GCP)
let vertexClient = null;
function getVertexClient() {
  if (!vertexClient) {
    if (process.env.GEMINI_API_KEY && process.env.USE_VERTEX_AI === 'false') {
      vertexClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    } else {
      vertexClient = new GoogleGenAI({
        vertexai: true,
        project: GCP_PROJECT,
        location: VERTEX_LOCATION,
      });
    }
  }
  return vertexClient;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '38mb' }));

// Security & Firebase Auth popup compatibility headers (avoid strict COOP blocking popup.closed)
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'unsafe-none');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

function sanitizeFileName(raw) {
  const base = path.basename(String(raw || 'document.pdf')).replace(/[^a-zA-Z0-9._\-]/g, '_');
  return base.slice(0, 140) || 'document.pdf';
}

function sanitizeId(raw, maxLen = 64) {
  return String(raw || '')
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, maxLen);
}

/**
 * Verifies the caller's Firebase ID token and resolves their authoritative role
 * from bootstrapped admins + Firestore `/provisionedUsers/{email}` and `/users/{uid}`.
 */
async function authenticateCaller(req, res) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing Authorization Bearer token.' });
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Empty Authorization token.' });
    return null;
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(token);
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired Firebase Auth token.' });
    return null;
  }

  const uid = decoded.uid;
  const email = (decoded.email || '').trim().toLowerCase();
  const isBootstrappedAdmin =
    Boolean(decoded.email_verified) && BOOTSTRAPPED_ADMIN_EMAILS.has(email);

  let provData = null;
  if (email) {
    try {
      const provSnap = await adminDb.collection('provisionedUsers').doc(email).get();
      if (provSnap.exists) {
        provData = provSnap.data();
      }
    } catch (err) {
      console.warn('provisionedUsers lookup error:', err?.message);
    }
  }

  let userData = null;
  try {
    const userSnap = await adminDb.collection('users').doc(uid).get();
    if (userSnap.exists) {
      userData = userSnap.data();
    }
  } catch (err) {
    console.warn('users lookup error:', err?.message);
  }

  const isAdminBoundDirectAuth =
    Boolean(provData) &&
    provData.status === 'active' &&
    typeof provData.authUid === 'string' &&
    provData.authUid === uid;

  if (!isBootstrappedAdmin) {
    if (!decoded.email_verified && !isAdminBoundDirectAuth) {
      res.status(403).json({ error: 'Account requires email verification or admin direct binding.' });
      return null;
    }
    if (!provData || provData.status !== 'active') {
      res.status(403).json({ error: 'Account is not actively provisioned in this organization.' });
      return null;
    }
  }

  const role = isBootstrappedAdmin
    ? 'Admin'
    : provData?.role || userData?.role || 'Student';
  const clinicalRole = isBootstrappedAdmin
    ? 'ADMIN'
    : provData?.clinicalRole ||
      userData?.clinicalRole ||
      (role === 'Admin' ? 'ADMIN' : role === 'Proctor' ? 'SITE_PROCTOR' : 'STUDENT');
  const portalRecordId =
    provData?.portalRecordId || userData?.portalRecordId || (isBootstrappedAdmin ? 'ADM-001' : uid);
  const displayName =
    provData?.displayName || userData?.displayName || decoded.name || email || 'RadTeaching User';
  const isFaculty = role === 'Admin' || clinicalRole === 'CLINICAL_INSTRUCTOR';

  return {
    uid,
    email,
    role,
    clinicalRole,
    portalRecordId,
    displayName,
    isFaculty,
    isAdmin: role === 'Admin',
  };
}

const AI_REVIEW_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    documentTypeDetected: {
      type: Type.STRING,
      description:
        'Detected compliance document type (e.g., AHA BLS Provider eCard, Immunization Record, QuantiFERON-TB Result, N95 Respirator Fit Test, Background/Drug Screen, Site Orientation).',
    },
    holderNameDetected: {
      type: Type.STRING,
      nullable: true,
      description: 'Full name of the student/recipient printed on the document, or null if unreadable.',
    },
    matchesStudentName: {
      type: Type.BOOLEAN,
      nullable: true,
      description: 'Whether the detected recipient name reasonably matches the expected student name.',
    },
    issuingOrganization: {
      type: Type.STRING,
      nullable: true,
      description: 'Issuing authority, certifying body, clinic, or hospital name.',
    },
    isAccreditedAuthority: {
      type: Type.BOOLEAN,
      nullable: true,
      description:
        'Whether the issuing body appears to be an accredited/recognized authority (e.g., AHA, American Red Cross, licensed hospital/clinic, occupational health provider, or accredited lab).',
    },
    completionDate: {
      type: Type.STRING,
      nullable: true,
      description: 'Completion/issue date formatted as YYYY-MM-DD, or null if not found.',
    },
    expirationDate: {
      type: Type.STRING,
      nullable: true,
      description: 'Expiration/renewal date formatted as YYYY-MM-DD, or null if not found.',
    },
    isCurrentlyExpired: {
      type: Type.BOOLEAN,
      nullable: true,
      description: 'True if the document expiration date is before today.',
    },
    signatureOrApprovalPresent: {
      type: Type.BOOLEAN,
      nullable: true,
      description:
        'True if an authorized signature, instructor approval, clinic stamp, official seal, or digital eCard verification code/QR is visible.',
    },
    signatureEvidence: {
      type: Type.STRING,
      nullable: true,
      description: 'Brief note describing the signature, stamp, or verification code observed.',
    },
    confidence: {
      type: Type.STRING,
      enum: ['high', 'medium', 'low'],
      description: 'Confidence level based on document legibility and completeness.',
    },
    summary: {
      type: Type.STRING,
      description: 'Concise 1-2 sentence advisory summary for Faculty review.',
    },
    reviewFlags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'List of discrepancies or items Faculty should verify (e.g., expired date, missing signature, blurry text, name mismatch, missing expiration date).',
    },
  },
  required: [
    'documentTypeDetected',
    'confidence',
    'summary',
    'reviewFlags',
  ],
};

/**
 * Server-side multimodal AI pre-screening.
 * Reads the exact stored bytes directly from Cloud Storage so the client cannot spoof document contents.
 */
async function runVertexCredentialReview({ storagePath, mimeType, expectedStudentName, expectedCategory }) {
  const [fileBuffer] = await adminBucket.file(storagePath).download();
  const base64Data = fileBuffer.toString('base64');
  const todayIso = new Date().toISOString().slice(0, 10);

  const prompt = [
    'You are a clinical compliance verification assistant reviewing a Radiologic Technology student compliance document for Faculty (Admin / Clinical Instructor) pre-screening.',
    `Today's date is ${todayIso}.`,
    `Expected Student Name: ${expectedStudentName}`,
    `Declared Category: ${expectedCategory}`,
    'Inspect the uploaded document carefully and extract:',
    '1. The exact document type.',
    '2. The recipient/student name printed on the document and whether it matches the expected student name.',
    '3. The issuing organization and whether it is a recognized/accredited authority (e.g., American Heart Association, American Red Cross, accredited hospital, licensed healthcare clinic, occupational health/N95 fit-testing service, or accredited lab).',
    '4. The completion/issue date and expiration/renewal date (ISO YYYY-MM-DD when visible) and whether it is expired as of today.',
    '5. Whether an authorized signature, official clinic stamp, instructor sign-off, or eCard verification ID/QR is present.',
    '6. Any clear review flags Faculty must verify before approving and locking this credential.',
    'Be factual and conservative: if a field is unreadable or absent, return null and add a specific review flag.',
  ].join('\n');

  const ai = getVertexClient();
  const response = await ai.models.generateContent({
    model: VERTEX_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          { text: prompt },
        ],
      },
    ],
    config: {
      temperature: 0.1,
      responseMimeType: 'application/json',
      responseSchema: AI_REVIEW_SCHEMA,
    },
  });

  const rawText = response.text || '{}';
  const parsed = JSON.parse(rawText);

  return {
    reviewedAt: new Date().toISOString(),
    model: VERTEX_MODEL,
    documentTypeDetected: String(parsed.documentTypeDetected || expectedCategory),
    holderNameDetected: parsed.holderNameDetected ?? null,
    matchesStudentName:
      typeof parsed.matchesStudentName === 'boolean' ? parsed.matchesStudentName : null,
    issuingOrganization: parsed.issuingOrganization ?? null,
    isAccreditedAuthority:
      typeof parsed.isAccreditedAuthority === 'boolean' ? parsed.isAccreditedAuthority : null,
    completionDate: parsed.completionDate ?? null,
    expirationDate: parsed.expirationDate ?? null,
    isCurrentlyExpired:
      typeof parsed.isCurrentlyExpired === 'boolean' ? parsed.isCurrentlyExpired : null,
    signatureOrApprovalPresent:
      typeof parsed.signatureOrApprovalPresent === 'boolean'
        ? parsed.signatureOrApprovalPresent
        : null,
    signatureEvidence: parsed.signatureEvidence ?? null,
    confidence: ['high', 'medium', 'low'].includes(parsed.confidence) ? parsed.confidence : 'medium',
    summary: String(parsed.summary || 'AI pre-screening completed. Faculty verification required.'),
    reviewFlags: Array.isArray(parsed.reviewFlags)
      ? parsed.reviewFlags.map((f) => String(f)).slice(0, 12)
      : [],
  };
}

// ============================================================================
// API ROUTES: STUDENT COMPLIANCE CREDENTIALS + SERVER-SIDE AI PRE-SCREENING
// ============================================================================

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    project: GCP_PROJECT,
    databaseId: FIRESTORE_DATABASE_ID,
    vertexLocation: VERTEX_LOCATION,
    vertexModel: VERTEX_MODEL,
  });
});

app.get('/api/credentials', async (req, res) => {
  const caller = await authenticateCaller(req, res);
  if (!caller) return;

  try {
    const colRef = adminDb.collection('studentCredentials');
    const snap = await colRef.limit(300).get();
    const records = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        caller.isFaculty ||
        data.studentUid === caller.uid ||
        data.studentId === caller.portalRecordId
      ) {
        records.push({ id: docSnap.id, ...data });
      }
    });
    records.sort((a, b) => String(b.uploadedAt || '').localeCompare(String(a.uploadedAt || '')));
    res.json({ credentials: records });
  } catch (err) {
    console.error('GET /api/credentials failed:', err);
    res.status(500).json({ error: 'Unable to load student credentials.' });
  }
});

app.post('/api/credentials/upload', async (req, res) => {
  const caller = await authenticateCaller(req, res);
  if (!caller) return;

  try {
    const body = req.body || {};
    const mimeType = String(body.mimeType || '').trim();
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return res.status(400).json({
        error: 'Unsupported file type. Upload a PDF, PNG, JPEG, or WEBP document.',
      });
    }

    const fileBase64 = String(body.fileBase64 || '');
    if (!fileBase64) {
      return res.status(400).json({ error: 'Missing file payload.' });
    }

    const buffer = Buffer.from(fileBase64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      return res.status(400).json({
        error: 'File must be between 1 byte and 25 MB.',
      });
    }

    const targetStudentId = caller.isFaculty
      ? sanitizeId(body.studentId || caller.portalRecordId, 64)
      : sanitizeId(caller.portalRecordId, 64);
    const targetStudentName = String(
      caller.isFaculty ? body.studentName || caller.displayName : caller.displayName
    )
      .trim()
      .slice(0, 120);
    const targetCohort = String(body.cohort || '').trim().slice(0, 80);

    const credId = `CRED-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const safeFileName = sanitizeFileName(body.fileName);
    const storagePath = `clinical-vault/${caller.uid}/${credId}/${safeFileName}`;

    // Write-once Cloud Storage upload
    const fileRef = adminBucket.file(storagePath);
    await fileRef.save(buffer, {
      resumable: false,
      contentType: mimeType,
      metadata: {
        metadata: {
          credId,
          studentId: targetStudentId,
          uploadedByUid: caller.uid,
        },
      },
    });

    const uploadedAt = new Date().toISOString();
    const record = {
      id: credId,
      studentId: targetStudentId,
      studentUid: caller.uid,
      studentName: targetStudentName,
      cohort: targetCohort || undefined,
      category: String(body.category || 'BLS / ACLS Certification').slice(0, 64),
      title: String(body.title || safeFileName).trim().slice(0, 160),
      providerOrSite: String(body.providerOrSite || 'Clinical Compliance').trim().slice(0, 160),
      completedDate: String(body.completedDate || '').trim().slice(0, 32),
      expirationDate: String(body.expirationDate || '').trim().slice(0, 32),
      credentialRef: String(body.credentialRef || '').trim().slice(0, 80),
      fileName: safeFileName,
      mimeType,
      fileSizeBytes: buffer.length,
      storagePath,
      status: 'UPLOADED',
      uploadedAt,
      aiReview: null,
    };

    // Strip undefined before Firestore write
    const cleanRecord = Object.fromEntries(
      Object.entries(record).filter(([, v]) => v !== undefined)
    );
    await adminDb.collection('studentCredentials').doc(credId).set(cleanRecord);

    // Run server-side Vertex AI review directly against the stored Cloud Storage bytes
    let aiWarning = null;
    if (body.runAiReview !== false) {
      try {
        const aiReview = await runVertexCredentialReview({
          storagePath,
          mimeType,
          expectedStudentName: targetStudentName,
          expectedCategory: record.category,
        });
        const updateFields = {
          aiReview,
          status: 'AI_REVIEWED',
        };
        if (!cleanRecord.completedDate && aiReview.completionDate) {
          updateFields.completedDate = aiReview.completionDate;
        }
        if (!cleanRecord.expirationDate && aiReview.expirationDate) {
          updateFields.expirationDate = aiReview.expirationDate;
        }
        await adminDb.collection('studentCredentials').doc(credId).update(updateFields);
        Object.assign(cleanRecord, updateFields);
      } catch (aiErr) {
        console.error('Vertex AI credential review failed (upload preserved):', aiErr);
        aiWarning =
          'Document uploaded safely, but AI pre-screening could not run right now. Faculty can review manually or click Re-Run AI Review.';
      }
    }

    res.status(201).json({ credential: cleanRecord, aiWarning });
  } catch (err) {
    console.error('POST /api/credentials/upload failed:', err);
    res.status(500).json({ error: 'Unable to upload compliance document.' });
  }
});

app.get('/api/credentials/:credId/file', async (req, res) => {
  const caller = await authenticateCaller(req, res);
  if (!caller) return;

  const credId = sanitizeId(req.params.credId, 80);
  try {
    const snap = await adminDb.collection('studentCredentials').doc(credId).get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Credential not found.' });
    }
    const data = snap.data();
    const isOwner =
      data.studentUid === caller.uid || data.studentId === caller.portalRecordId;
    if (!caller.isFaculty && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to view this document.' });
    }

    const [buffer] = await adminBucket.file(data.storagePath).download();
    res.setHeader('Content-Type', data.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${sanitizeFileName(data.fileName)}"`
    );
    res.send(buffer);
  } catch (err) {
    console.error('GET /api/credentials/:credId/file failed:', err);
    res.status(500).json({ error: 'Unable to retrieve stored document.' });
  }
});

app.post('/api/credentials/:credId/ai-review', async (req, res) => {
  const caller = await authenticateCaller(req, res);
  if (!caller) return;

  const credId = sanitizeId(req.params.credId, 80);
  try {
    const docRef = adminDb.collection('studentCredentials').doc(credId);
    const snap = await docRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Credential not found.' });
    }
    const data = snap.data();
    const isOwner =
      data.studentUid === caller.uid || data.studentId === caller.portalRecordId;
    if (!caller.isFaculty && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to review this document.' });
    }
    if (!caller.isFaculty && data.status === 'APPROVED') {
      return res.status(403).json({ error: 'Approved documents are locked by Faculty.' });
    }

    const aiReview = await runVertexCredentialReview({
      storagePath: data.storagePath,
      mimeType: data.mimeType,
      expectedStudentName: data.studentName || caller.displayName,
      expectedCategory: data.category || 'Compliance Document',
    });

    const nextStatus = data.status === 'APPROVED' ? 'APPROVED' : 'AI_REVIEWED';
    const patch = { aiReview, status: nextStatus };
    await docRef.update(patch);

    res.json({ credential: { id: credId, ...data, ...patch } });
  } catch (err) {
    console.error('POST /api/credentials/:credId/ai-review failed:', err);
    res.status(500).json({
      error: 'AI pre-screening failed. Confirm Vertex AI API is enabled for this GCP project.',
    });
  }
});

app.post('/api/credentials/:credId/faculty-decision', async (req, res) => {
  const caller = await authenticateCaller(req, res);
  if (!caller) return;
  if (!caller.isFaculty) {
    return res
      .status(403)
      .json({ error: 'Only Program Admins and Clinical Instructors can approve credentials.' });
  }

  const credId = sanitizeId(req.params.credId, 80);
  const body = req.body || {};
  const decision = body.decision === 'APPROVED' ? 'APPROVED' : 'NEEDS_REVISION';

  try {
    const docRef = adminDb.collection('studentCredentials').doc(credId);
    const snap = await docRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Credential not found.' });
    }
    const data = snap.data();

    const patch = {
      status: decision,
      facultyReviewedBy: caller.displayName,
      facultyReviewedByRole: caller.isAdmin ? 'ADMIN' : 'CLINICAL_INSTRUCTOR',
      facultyReviewedAt: new Date().toISOString(),
      facultyNotes: String(body.facultyNotes || '').trim().slice(0, 1000),
    };
    if (typeof body.completedDate === 'string' && body.completedDate.trim()) {
      patch.completedDate = body.completedDate.trim().slice(0, 32);
    }
    if (typeof body.expirationDate === 'string' && body.expirationDate.trim()) {
      patch.expirationDate = body.expirationDate.trim().slice(0, 32);
    }

    await docRef.update(patch);
    res.json({ credential: { id: credId, ...data, ...patch } });
  } catch (err) {
    console.error('POST /api/credentials/:credId/faculty-decision failed:', err);
    res.status(500).json({ error: 'Unable to record faculty decision.' });
  }
});

app.delete('/api/credentials/:credId', async (req, res) => {
  const caller = await authenticateCaller(req, res);
  if (!caller) return;

  const credId = sanitizeId(req.params.credId, 80);
  try {
    const docRef = adminDb.collection('studentCredentials').doc(credId);
    const snap = await docRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: 'Credential not found.' });
    }
    const data = snap.data();
    const isOwner =
      data.studentUid === caller.uid || data.studentId === caller.portalRecordId;

    if (!isOwner && !caller.isAdmin) {
      return res.status(403).json({ error: 'Not authorized to delete this document.' });
    }

    // Hard immutability lock: approved documents CANNOT be deleted by students
    if (data.status === 'APPROVED' && !caller.isAdmin) {
      return res.status(403).json({
        error: 'This document has been approved by Faculty and is permanently locked from deletion.',
      });
    }

    // Atomic removal: delete Cloud Storage object first (ignore already-missing), then Firestore doc
    if (data.storagePath) {
      try {
        await adminBucket.file(data.storagePath).delete({ ignoreNotFound: true });
      } catch (storageErr) {
        console.warn('Storage delete warning:', storageErr?.message);
      }
    }
    await docRef.delete();

    res.json({ deleted: true, id: credId });
  } catch (err) {
    console.error('DELETE /api/credentials/:credId failed:', err);
    res.status(500).json({ error: 'Unable to delete credential.' });
  }
});

// ============================================================================
// STATIC VITE SPA HOSTING (Matches previous Nginx behavior cleanly)
// ============================================================================

if (fs.existsSync(DIST_DIR)) {
  app.use(
    '/assets',
    express.static(path.join(DIST_DIR, 'assets'), {
      maxAge: '1y',
      immutable: true,
    })
  );
  app.use(
    express.static(DIST_DIR, {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );

  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API route not found.' });
    }
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `RadTeaching server listening on port ${PORT} (project=${GCP_PROJECT}, db=${FIRESTORE_DATABASE_ID}, vertex=${VERTEX_LOCATION}/${VERTEX_MODEL})`
  );
});
