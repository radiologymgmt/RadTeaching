import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  openCredentialDocumentInNewTab,
  runCredentialAiReviewApi,
  submitFacultyCredentialDecisionApi,
} from '../lib/credentialsApi';
import { StudentCredentialRecord } from '../types';

interface FacultyCredentialReviewPanelProps {
  credentials: StudentCredentialRecord[];
  aiPreScreeningEnabled: boolean;
  onToggleAiPreScreening?: (next: boolean) => void;
  onCredentialUpdated: (updated: StudentCredentialRecord) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

export const FacultyCredentialReviewPanel: React.FC<FacultyCredentialReviewPanelProps> = ({
  credentials,
  aiPreScreeningEnabled,
  onToggleAiPreScreening,
  onCredentialUpdated,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<'pending' | 'approved' | 'revision' | 'all'>(
    'pending'
  );
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [completedDraft, setCompletedDraft] = useState<Record<string, string>>({});
  const [expDraft, setExpDraft] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      pending: credentials.filter((c) => c.status === 'UPLOADED' || c.status === 'AI_REVIEWED')
        .length,
      approved: credentials.filter((c) => c.status === 'APPROVED').length,
      revision: credentials.filter((c) => c.status === 'NEEDS_REVISION').length,
    }),
    [credentials]
  );

  const filtered = useMemo(() => {
    return credentials.filter((c) => {
      if (statusFilter === 'pending') return c.status === 'UPLOADED' || c.status === 'AI_REVIEWED';
      if (statusFilter === 'approved') return c.status === 'APPROVED';
      if (statusFilter === 'revision') return c.status === 'NEEDS_REVISION';
      return true;
    });
  }, [credentials, statusFilter]);

  const handleDecision = async (
    cred: StudentCredentialRecord,
    decision: 'APPROVED' | 'NEEDS_REVISION'
  ) => {
    setBusyId(cred.id);
    try {
      const updated = await submitFacultyCredentialDecisionApi(cred.id, {
        decision,
        completedDate:
          completedDraft[cred.id] ?? cred.aiReview?.completionDate ?? cred.completedDate,
        expirationDate: expDraft[cred.id] ?? cred.aiReview?.expirationDate ?? cred.expirationDate,
        facultyNotes: notesDraft[cred.id] ?? cred.facultyNotes ?? '',
      });
      onCredentialUpdated(updated);
      onNotify?.(
        decision === 'APPROVED'
          ? `Approved & locked "${cred.title}" for ${cred.studentName}. Student can no longer delete this document.`
          : `Returned "${cred.title}" to ${cred.studentName} for revision.`
      );
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'Unable to save faculty decision.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRerunAi = async (cred: StudentCredentialRecord) => {
    setBusyId(cred.id);
    try {
      const updated = await runCredentialAiReviewApi(cred.id);
      onCredentialUpdated(updated);
      onNotify?.(`Server-side Vertex AI pre-screening refreshed for "${cred.title}".`);
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'AI pre-screening failed.',
        'error'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleViewDoc = async (credId: string) => {
    try {
      await openCredentialDocumentInNewTab(credId);
    } catch (err) {
      onNotify?.(
        err instanceof Error ? err.message : 'Unable to open document.',
        'error'
      );
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 dark:border-sky-400/25 bg-white dark:bg-[#071c46]/90 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-sky-500/20 bg-slate-50/80 dark:bg-[#041434]/70 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Faculty Student Compliance Document Review &amp; Approval Lock</span>
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Review student-uploaded BLS/ACLS cards, immunizations, TB results, and N95 fit tests.
            Approving permanently locks the document so students cannot delete it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onToggleAiPreScreening && (
            <button
              type="button"
              onClick={() => onToggleAiPreScreening(!aiPreScreeningEnabled)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition ${
                aiPreScreeningEnabled
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white dark:bg-[#041434] border-slate-300 dark:border-sky-500/30 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Pre-Screening: {aiPreScreeningEnabled ? 'ON (Vertex AI)' : 'OFF'}</span>
            </button>
          )}

          <div className="inline-flex p-0.5 rounded-lg bg-slate-200/80 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/25 text-[11px] font-bold">
            {(
              [
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'approved', label: `Approved (${counts.approved})` },
                { id: 'revision', label: `Revision (${counts.revision})` },
                { id: 'all', label: `All (${credentials.length})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-2.5 py-1 rounded-md cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Production BAA Notice */}
      <div className="px-5 py-2 bg-indigo-50/70 dark:bg-indigo-950/30 border-b border-indigo-200/80 dark:border-indigo-500/20 text-[11px] text-indigo-950 dark:text-indigo-200 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
        <span>
          <strong>Server-Side Vertex AI Pre-Screening:</strong> Runs strictly on the backend from
          write-once Cloud Storage bytes (students cannot tamper with AI JSON). For live client
          deployments handling real immunization/TB records, confirm Google Cloud HIPAA BAA coverage
          before enabling.
        </span>
      </div>

      <div className="p-5 space-y-4">
        {filtered.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-sky-500/25 text-center text-xs text-slate-500 dark:text-slate-400">
            No student compliance documents in this queue.
          </div>
        ) : (
          filtered.map((cred) => {
            const isApproved = cred.status === 'APPROVED';
            const isBusy = busyId === cred.id;
            const ai = cred.aiReview;
            return (
              <div
                key={cred.id}
                className={`p-4 rounded-xl border space-y-3 ${
                  isApproved
                    ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/30 dark:bg-emerald-950/15'
                    : cred.status === 'NEEDS_REVISION'
                    ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50/30 dark:bg-rose-950/15'
                    : 'border-slate-200 dark:border-sky-500/25 bg-slate-50/70 dark:bg-[#041434]/70'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {cred.studentName}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        ({cred.studentId})
                      </span>
                      <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 text-[10px] font-bold">
                        {cred.category}
                      </span>
                      {isApproved ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-extrabold inline-flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" />
                          APPROVED &amp; LOCKED
                        </span>
                      ) : cred.status === 'NEEDS_REVISION' ? (
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold">
                          NEEDS REVISION
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-extrabold">
                          {cred.status === 'AI_REVIEWED' ? 'AI REVIEWED · PENDING FACULTY' : 'PENDING REVIEW'}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {cred.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {cred.fileName} ({Math.max(1, Math.round(cred.fileSizeBytes / 1024))} KB)
                      </span>
                      <span>· {cred.providerOrSite}</span>
                      <span>· Uploaded {cred.uploadedAt.slice(0, 10)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleViewDoc(cred.id)}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-800 dark:text-sky-200 hover:border-sky-500 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View File</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRerunAi(cred)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-400/35 text-xs font-bold text-indigo-800 dark:text-indigo-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                      <span>{ai ? 'Re-Run AI' : 'Run AI Review'}</span>
                    </button>
                  </div>
                </div>

                {/* Server-Side AI Pre-Screening Findings */}
                {ai && (
                  <div className="p-3 rounded-xl bg-white dark:bg-[#071c46] border border-indigo-200 dark:border-indigo-500/30 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-indigo-800 dark:text-indigo-300 inline-flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI Document Pre-Screening ({ai.documentTypeDetected})</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 text-[10px] font-bold uppercase">
                        Confidence: {ai.confidence}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{ai.summary}</p>
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 text-[11px]">
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#041434]">
                        <div className="text-[10px] text-slate-500">Completion Date</div>
                        <div className="font-mono font-bold text-slate-900 dark:text-white">
                          {ai.completionDate || 'Not detected'}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#041434]">
                        <div className="text-[10px] text-slate-500">Expiration Date</div>
                        <div
                          className={`font-mono font-bold ${
                            ai.isCurrentlyExpired
                              ? 'text-rose-700 dark:text-rose-300'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {ai.expirationDate || 'Not detected'}
                          {ai.isCurrentlyExpired ? ' (EXPIRED)' : ''}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#041434]">
                        <div className="text-[10px] text-slate-500">Accredited Authority</div>
                        <div className="font-bold text-slate-900 dark:text-white truncate">
                          {ai.issuingOrganization || 'Unknown'}{' '}
                          {ai.isAccreditedAuthority === true
                            ? '✓'
                            : ai.isAccreditedAuthority === false
                            ? '⚠'
                            : ''}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#041434]">
                        <div className="text-[10px] text-slate-500">Signed / Approved</div>
                        <div
                          className={`font-bold ${
                            ai.signatureOrApprovalPresent
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {ai.signatureOrApprovalPresent === true
                            ? 'Yes'
                            : ai.signatureOrApprovalPresent === false
                            ? 'Not Found'
                            : 'Unclear'}
                        </div>
                      </div>
                      <div className="p-2 rounded-lg bg-slate-50 dark:bg-[#041434]">
                        <div className="text-[10px] text-slate-500">Name Match</div>
                        <div className="font-bold text-slate-900 dark:text-white truncate">
                          {ai.holderNameDetected || 'Not detected'}{' '}
                          {ai.matchesStudentName === true
                            ? '✓'
                            : ai.matchesStudentName === false
                            ? '⚠'
                            : ''}
                        </div>
                      </div>
                    </div>
                    {ai.signatureEvidence && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <strong>Signature / Auth Evidence:</strong> {ai.signatureEvidence}
                      </div>
                    )}
                    {ai.reviewFlags.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/35 space-y-1">
                        <div className="text-[11px] font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Items Flagged for Faculty Verification:</span>
                        </div>
                        <ul className="list-disc pl-4 text-[11px] text-amber-900 dark:text-amber-100 space-y-0.5">
                          {ai.reviewFlags.map((flag, i) => (
                            <li key={i}>{flag}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Faculty Verification Controls */}
                {isApproved ? (
                  <div className="pt-2 border-t border-emerald-200 dark:border-emerald-500/25 flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-900 dark:text-emerald-200">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approved &amp; Locked by <strong>{cred.facultyReviewedBy}</strong> (
                      {cred.facultyReviewedByRole}) on{' '}
                      {cred.facultyReviewedAt?.slice(0, 10) || 'Recorded'} · Completed:{' '}
                      {cred.completedDate || 'N/A'} · Exp: {cred.expirationDate || 'N/A'}
                    </span>
                    {cred.facultyNotes && <span>Notes: {cred.facultyNotes}</span>}
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-200 dark:border-sky-500/15 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                          Verified Completion Date
                        </label>
                        <input
                          type="date"
                          value={
                            completedDraft[cred.id] ??
                            cred.completedDate ??
                            ai?.completionDate ??
                            ''
                          }
                          onChange={(e) =>
                            setCompletedDraft((prev) => ({ ...prev, [cred.id]: e.target.value }))
                          }
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                          Verified Expiration Date
                        </label>
                        <input
                          type="date"
                          value={expDraft[cred.id] ?? cred.expirationDate ?? ai?.expirationDate ?? ''}
                          onChange={(e) =>
                            setExpDraft((prev) => ({ ...prev, [cred.id]: e.target.value }))
                          }
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                          Faculty Review Notes
                        </label>
                        <input
                          type="text"
                          placeholder="Verified AHA eCard / clinic stamp..."
                          value={notesDraft[cred.id] ?? cred.facultyNotes ?? ''}
                          onChange={(e) =>
                            setNotesDraft((prev) => ({ ...prev, [cred.id]: e.target.value }))
                          }
                          className="w-full min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDecision(cred, 'NEEDS_REVISION')}
                        className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#071c46] border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Request Revision</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDecision(cred, 'APPROVED')}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Approve &amp; Lock Document</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
