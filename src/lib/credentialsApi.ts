import { auth } from './firebase';
import {
  StudentCredentialCategory,
  StudentCredentialRecord,
} from '../types';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in required to manage compliance documents.');
  }
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export async function listStudentCredentialsApi(): Promise<StudentCredentialRecord[]> {
  const headers = await getAuthHeaders();
  const resp = await fetch('/api/credentials', { headers });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error || `Failed to load credentials (HTTP ${resp.status})`);
  }
  const data = await resp.json();
  return Array.isArray(data.credentials) ? data.credentials : [];
}

export async function uploadStudentCredentialApi(payload: {
  studentId: string;
  studentName: string;
  cohort?: string;
  category: StudentCredentialCategory;
  title: string;
  providerOrSite: string;
  completedDate: string;
  expirationDate: string;
  credentialRef?: string;
  file: File;
  runAiReview: boolean;
}): Promise<{ credential: StudentCredentialRecord; aiWarning?: string | null }> {
  const headers = await getAuthHeaders();
  const fileBase64 = await fileToBase64(payload.file);
  const resp = await fetch('/api/credentials/upload', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      studentId: payload.studentId,
      studentName: payload.studentName,
      cohort: payload.cohort,
      category: payload.category,
      title: payload.title,
      providerOrSite: payload.providerOrSite,
      completedDate: payload.completedDate,
      expirationDate: payload.expirationDate,
      credentialRef: payload.credentialRef,
      fileName: payload.file.name,
      mimeType: payload.file.type || 'application/pdf',
      fileBase64,
      runAiReview: payload.runAiReview,
    }),
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || `Upload failed (HTTP ${resp.status})`);
  }
  return { credential: data.credential, aiWarning: data.aiWarning };
}

export async function runCredentialAiReviewApi(
  credId: string
): Promise<StudentCredentialRecord> {
  const headers = await getAuthHeaders();
  const resp = await fetch(`/api/credentials/${encodeURIComponent(credId)}/ai-review`, {
    method: 'POST',
    headers,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || `AI review failed (HTTP ${resp.status})`);
  }
  return data.credential;
}

export async function submitFacultyCredentialDecisionApi(
  credId: string,
  payload: {
    decision: 'APPROVED' | 'NEEDS_REVISION';
    completedDate?: string;
    expirationDate?: string;
    facultyNotes?: string;
  }
): Promise<StudentCredentialRecord> {
  const headers = await getAuthHeaders();
  const resp = await fetch(`/api/credentials/${encodeURIComponent(credId)}/faculty-decision`, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || `Faculty decision failed (HTTP ${resp.status})`);
  }
  return data.credential;
}

export async function deleteStudentCredentialApi(credId: string): Promise<void> {
  const headers = await getAuthHeaders();
  const resp = await fetch(`/api/credentials/${encodeURIComponent(credId)}`, {
    method: 'DELETE',
    headers,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(data.error || `Delete failed (HTTP ${resp.status})`);
  }
}

export async function openCredentialDocumentInNewTab(credId: string): Promise<void> {
  const headers = await getAuthHeaders();
  const resp = await fetch(`/api/credentials/${encodeURIComponent(credId)}/file`, {
    headers,
  });
  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err.error || `Unable to open document (HTTP ${resp.status})`);
  }
  const blob = await resp.blob();
  const objectUrl = URL.createObjectURL(blob);
  window.open(objectUrl, '_blank', 'noopener,noreferrer');
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
