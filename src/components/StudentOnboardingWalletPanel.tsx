import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileUp,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { CLINICAL_SITES } from '../data/clinicalData';
import {
  deleteStudentCredentialApi,
  openCredentialDocumentInNewTab,
  uploadStudentCredentialApi,
} from '../lib/credentialsApi';
import {
  OnboardingCredential,
  StudentCredentialCategory,
  StudentCredentialRecord,
} from '../types';

interface StudentOnboardingWalletPanelProps {
  variant: 'desktop' | 'mobile';
  credentials: OnboardingCredential[];
  uploadedCredentials?: StudentCredentialRecord[];
  studentId?: string;
  studentName?: string;
  studentCohort?: string;
  aiPreScreeningEnabled?: boolean;
  onAddCredential: (payload: {
    category: OnboardingCredential['category'];
    title: string;
    providerOrSite: string;
    completedDate: string;
    expirationDate: string;
    credentialRef: string;
  }) => void;
  onCredentialUploaded?: (record: StudentCredentialRecord) => void;
  onCredentialDeleted?: (credId: string) => void;
  onNotify?: (msg: string, type?: 'success' | 'error') => void;
}

const CREDENTIAL_CATEGORIES: {
  value: StudentCredentialCategory;
  defaultTitle: string;
}[] = [
  { value: 'BLS / ACLS Certification', defaultTitle: 'AHA BLS Healthcare Provider eCard' },
  { value: 'Immunization Record', defaultTitle: 'Immunization Record (MMR / Varicella / Hep B / Flu)' },
  { value: 'TB Screening', defaultTitle: 'Annual PPD / QuantiFERON-TB Gold' },
  { value: 'N95 Mask Fit Test', defaultTitle: 'Annual N95 Respirator Quantitative Fit Test' },
  { value: 'Background & Drug Screen', defaultTitle: '10-Panel Criminal Background & Drug Screen' },
  { value: 'Clinical Site Safety', defaultTitle: 'Radiation & MRI Safety Orientation (Zone I–IV)' },
];

export function getDaysUntilExpiration(expirationDate: string): number {
  if (!expirationDate) return 999;
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = expirationDate.split('-').map((n) => parseInt(n, 10));
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return 999;
  const expMidnight = new Date(y, m - 1, d).getTime();
  return Math.ceil((expMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
}

export const StudentOnboardingWalletPanel: React.FC<StudentOnboardingWalletPanelProps> = ({
  variant,
  credentials,
  uploadedCredentials = [],
  studentId = 'STU-2027-04',
  studentName = 'Maya Lin, RT(S)',
  studentCohort = 'Class of 2027 - Cohort A',
  aiPreScreeningEnabled = true,
  onAddCredential,
  onCredentialUploaded,
  onCredentialDeleted,
  onNotify,
}) => {
  const isMobile = variant === 'mobile';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [category, setCategory] = useState<StudentCredentialCategory>('BLS / ACLS Certification');
  const [title, setTitle] = useState(CREDENTIAL_CATEGORIES[0].defaultTitle);
  const [providerOrSite, setProviderOrSite] = useState(CLINICAL_SITES[0]?.name || 'Clinical Site');
  const [completedDate, setCompletedDate] = useState(new Date().toISOString().slice(0, 10));
  const [expirationDate, setExpirationDate] = useState(() => {
    const dt = new Date();
    dt.setFullYear(dt.getFullYear() + 1);
    return dt.toISOString().slice(0, 10);
  });
  const [credentialRef, setCredentialRef] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [mobileFormOpen, setMobileFormOpen] = useState(false);

  const enrichedLegacy = useMemo(() => {
    return credentials.map((cred) => {
      const daysLeft = getDaysUntilExpiration(cred.expirationDate);
      const status: 'Expired' | 'Expiring Soon' | 'Active' =
        daysLeft < 0 ? 'Expired' : daysLeft <= 30 ? 'Expiring Soon' : 'Active';
      return { ...cred, daysLeft, status };
    });
  }, [credentials]);

  const approvedCount = uploadedCredentials.filter((c) => c.status === 'APPROVED').length;
  const expiringSoonCount =
    enrichedLegacy.filter((c) => c.status === 'Expiring Soon' || c.status === 'Expired').length +
    uploadedCredentials.filter((c) => {
      const exp = c.expirationDate || c.aiReview?.expirationDate || '';
      const d = getDaysUntilExpiration(exp);
      return exp && d <= 30;
    }).length;

  const handlePresetCategory = (cat: StudentCredentialCategory) => {
    setCategory(cat);
    const match = CREDENTIAL_CATEGORIES.find((item) => item.value === cat);
    if (match) setTitle(match.defaultTitle);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      onNotify?.('Please upload a PDF, PNG, JPG, or WEBP document.', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      onNotify?.('File exceeds the 25 MB upload limit.', 'error');
      e.target.value = '';
      return;
    }
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (selectedFile) {
      setUploading(true);
      try {
        const { credential, aiWarning } = await uploadStudentCredentialApi({
          studentId,
          studentName,
          cohort: studentCohort,
          category,
          title: title.trim(),
          providerOrSite: providerOrSite.trim() || CLINICAL_SITES[0]?.name || 'Clinical Site',
          completedDate,
          expirationDate,
          credentialRef: credentialRef.trim(),
          file: selectedFile,
          runAiReview: aiPreScreeningEnabled,
        });
        onCredentialUploaded?.(credential);
        setSelectedFile(null);
        setCredentialRef('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        if (isMobile) setMobileFormOpen(false);
        if (aiWarning) {
          onNotify?.(aiWarning, 'error');
        } else {
          onNotify?.(
            aiPreScreeningEnabled
              ? `Uploaded "${credential.title}" — AI pre-screening complete and sent to Faculty for approval.`
              : `Uploaded "${credential.title}" and sent to Faculty for approval.`
          );
        }
      } catch (err) {
        onNotify?.(
          err instanceof Error ? err.message : 'Unable to upload compliance document.',
          'error'
        );
      } finally {
        setUploading(false);
      }
      return;
    }

    // Fallback metadata-only record if no file was attached
    const legacyCat: OnboardingCredential['category'] =
      category === 'TB Screening'
        ? 'TB Screening'
        : category === 'Immunization Record'
        ? 'Immunization'
        : category === 'Background & Drug Screen'
        ? 'Background & Drug'
        : 'Site Safety';

    onAddCredential({
      category: legacyCat,
      title: title.trim(),
      providerOrSite: providerOrSite.trim() || CLINICAL_SITES[0]?.name || 'Clinical Site',
      completedDate,
      expirationDate,
      credentialRef: credentialRef.trim() || `ONB-REF-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setCredentialRef('');
    if (isMobile) setMobileFormOpen(false);
  };

  const handleDeleteUploaded = async (cred: StudentCredentialRecord) => {
    if (cred.status === 'APPROVED') {
      onNotify?.('Approved credentials are locked by Faculty and cannot be deleted.', 'error');
      return;
    }
    setDeletingId(cred.id);
    try {
      await deleteStudentCredentialApi(cred.id);
      onCredentialDeleted?.(cred.id);
      onNotify?.(`Removed unapproved document "${cred.title}".`);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Unable to delete document.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenFile = async (credId: string) => {
    try {
      await openCredentialDocumentInNewTab(credId);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Unable to open file.', 'error');
    }
  };

  const formCard = (
    <form
      onSubmit={handleSubmit}
      className={`${
        isMobile ? 'p-4 rounded-2xl' : 'p-6 rounded-xl sticky top-20'
      } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none space-y-4`}
    >
      <div className="flex items-center gap-2 text-sky-800 dark:text-sky-300 font-bold text-base">
        <ShieldCheck className="w-5 h-5" />
        <span>Upload Compliance Document</span>
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        Upload BLS/ACLS cards, immunization records, TB tests, or N95 mask fit tests.{' '}
        {aiPreScreeningEnabled
          ? 'Documents are automatically pre-screened by AI for dates, accredited authority, and signatures before Faculty approval.'
          : 'Documents are queued for Faculty review.'}{' '}
        Once approved by Faculty, documents are permanently locked.
      </p>

      {/* File Dropzone / Picker */}
      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Attach Document (PDF, PNG, JPG, WEBP · Max 25 MB) *
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
          id="radteaching-cred-file-input"
        />
        <label
          htmlFor="radteaching-cred-file-input"
          className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border-2 border-dashed border-sky-300 dark:border-sky-500/40 bg-sky-50/50 dark:bg-[#041434] hover:border-sky-500 cursor-pointer text-center transition"
        >
          <FileUp className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <span className="text-xs font-bold text-slate-800 dark:text-white">
            {selectedFile ? selectedFile.name : 'Click to choose PDF or photo (BLS, N95, Vaccine)'}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {selectedFile
              ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB · Ready for secure upload`
              : 'Write-once encrypted vault · Locked upon Faculty approval'}
          </span>
        </label>
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Compliance Category *
        </label>
        <select
          value={category}
          onChange={(e) => handlePresetCategory(e.target.value as StudentCredentialCategory)}
          className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        >
          {CREDENTIAL_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.value}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Document Title *
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          Issuing Authority / Clinic / Site
        </label>
        <input
          type="text"
          value={providerOrSite}
          onChange={(e) => setProviderOrSite(e.target.value)}
          className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Completed Date
          </label>
          <input
            type="date"
            value={completedDate}
            onChange={(e) => setCompletedDate(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
            Expiration Date
          </label>
          <input
            type="date"
            value={expirationDate}
            onChange={(e) => setExpirationDate(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs tabular-nums"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
          eCard / Verification Ref (Optional)
        </label>
        <input
          type="text"
          placeholder="e.g., AHA-2026-9910"
          value={credentialRef}
          onChange={(e) => setCredentialRef(e.target.value)}
          className="w-full min-h-[42px] px-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-xs font-mono"
        />
      </div>

      <button
        type="submit"
        disabled={uploading}
        className="w-full min-h-[44px] py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-xs cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
      >
        {selectedFile ? <Sparkles className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        <span>
          {uploading
            ? 'Uploading & Running AI Pre-Screening...'
            : selectedFile
            ? aiPreScreeningEnabled
              ? 'Upload & Run AI Document Review'
              : 'Upload Document for Faculty Review'
            : 'Save Metadata Entry'}
        </span>
      </button>
    </form>
  );

  return (
    <div className="w-full space-y-5">
      {expiringSoonCount > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/45 border border-amber-300 dark:border-amber-400/50 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-bold text-amber-950 dark:text-white">
              30-Day Renewal Alert: {expiringSoonCount} Credential
              {expiringSoonCount === 1 ? '' : 's'} Expired or Expiring Soon
            </div>
            <p className="text-xs text-amber-900 dark:text-amber-200 mt-0.5">
              Upload updated BLS, immunization, TB, or N95 fit-test documentation before expiration
              to maintain clinical site eligibility.
            </p>
          </div>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 tabular-nums">
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">
            Uploaded Documents
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {uploadedCredentials.length}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Faculty Approved &amp; Locked
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {approvedCount}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-amber-300 dark:border-amber-400/40 shadow-sm dark:shadow-none">
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            Expiring / Expired (&le; 30d)
          </div>
          <div className="text-2xl font-extrabold text-amber-800 dark:text-amber-300 mt-1">
            {expiringSoonCount}
          </div>
        </div>
      </div>

      {isMobile && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setMobileFormOpen((prev) => !prev)}
            className="w-full min-h-[46px] rounded-xl bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{mobileFormOpen ? 'Close Upload Form' : 'Upload Compliance Document'}</span>
          </button>
          {mobileFormOpen && formCard}
        </div>
      )}

      <div
        className={`w-full grid grid-cols-1 ${isMobile ? '' : 'xl:grid-cols-12'} gap-6 items-start`}
      >
        {!isMobile && <div className="xl:col-span-4">{formCard}</div>}

        <div className={`${isMobile ? '' : 'xl:col-span-8'} space-y-4`}>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Uploaded Compliance Documents &amp; AI Pre-Screening ({uploadedCredentials.length})
          </h2>

          {uploadedCredentials.length === 0 ? (
            <div className="p-6 rounded-xl bg-white dark:bg-[#071c46]/80 border border-dashed border-slate-300 dark:border-sky-500/25 text-center text-xs text-slate-500 dark:text-slate-400">
              No compliance documents uploaded yet. Upload your BLS card, immunization record, TB
              screening, or N95 fit test to start AI pre-screening and Faculty approval.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {uploadedCredentials.map((cred) => {
                const isApproved = cred.status === 'APPROVED';
                const ai = cred.aiReview;
                const expDate = cred.expirationDate || ai?.expirationDate || '';
                const daysLeft = getDaysUntilExpiration(expDate);
                return (
                  <div
                    key={cred.id}
                    className={`p-4 sm:p-5 rounded-xl bg-white dark:bg-[#071c46]/90 border shadow-sm dark:shadow-none space-y-3 ${
                      isApproved
                        ? 'border-emerald-300 dark:border-emerald-500/45'
                        : cred.status === 'NEEDS_REVISION'
                        ? 'border-rose-300 dark:border-rose-500/45'
                        : 'border-slate-200 dark:border-sky-500/25'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400">
                            {cred.category}
                          </span>
                          {isApproved ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold">
                              <Lock className="w-3 h-3" /> Approved &amp; Locked by Faculty
                            </span>
                          ) : cred.status === 'NEEDS_REVISION' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-extrabold">
                              <AlertTriangle className="w-3 h-3" /> Revision Requested
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-500/25 text-indigo-800 dark:text-indigo-200 text-[10px] font-extrabold">
                              <Clock className="w-3 h-3" />{' '}
                              {cred.status === 'AI_REVIEWED'
                                ? 'AI Reviewed · Pending Faculty'
                                : 'Pending Faculty Review'}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1">
                          {cred.title}
                        </h3>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {cred.providerOrSite} · {cred.fileName}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenFile(cred.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-[11px] font-bold text-slate-700 dark:text-sky-200 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>View</span>
                        </button>
                        {isApproved ? (
                          <span
                            title="Approved documents are permanently locked by Faculty"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-bold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1"
                          >
                            <Lock className="w-3 h-3" />
                            <span>Locked</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={deletingId === cred.id}
                            onClick={() => handleDeleteUploaded(cred)}
                            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#041434] border border-rose-200 dark:border-rose-500/35 text-[11px] font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>{deletingId === cred.id ? 'Removing...' : 'Delete'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* AI Pre-Screening Summary */}
                    {ai && (
                      <div className="p-3 rounded-lg bg-indigo-50/60 dark:bg-[#041434] border border-indigo-200/80 dark:border-indigo-500/25 text-[11px] space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-indigo-900 dark:text-indigo-200">
                          <span className="inline-flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5" />
                            AI Pre-Screening: {ai.documentTypeDetected}
                          </span>
                          <span className="font-mono text-[10px] uppercase">
                            {ai.confidence} confidence
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300">{ai.summary}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
                          <span>
                            Completed: <strong>{ai.completionDate || 'N/A'}</strong>
                          </span>
                          <span>
                            Expires: <strong>{ai.expirationDate || 'N/A'}</strong>
                          </span>
                          <span>
                            Authority: <strong>{ai.issuingOrganization || 'N/A'}</strong>{' '}
                            {ai.isAccreditedAuthority ? '(Accredited ✓)' : ''}
                          </span>
                          <span>
                            Signed/Approved:{' '}
                            <strong>
                              {ai.signatureOrApprovalPresent === true
                                ? 'Yes ✓'
                                : ai.signatureOrApprovalPresent === false
                                ? 'Not Found ⚠'
                                : 'Check'}
                            </strong>
                          </span>
                        </div>
                        {ai.reviewFlags.length > 0 && (
                          <div className="text-amber-800 dark:text-amber-300 font-semibold">
                            Flags: {ai.reviewFlags.join(' · ')}
                          </div>
                        )}
                      </div>
                    )}

                    {cred.facultyNotes && (
                      <div className="text-[11px] px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-200">
                        <strong>Faculty Note ({cred.facultyReviewedBy}):</strong>{' '}
                        {cred.facultyNotes}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-200 dark:border-sky-500/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span>Completed: {cred.completedDate || 'Pending'}</span>
                      <span>
                        Expires:{' '}
                        <strong
                          className={
                            expDate && daysLeft < 0
                              ? 'text-rose-700 dark:text-rose-300'
                              : expDate && daysLeft <= 30
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-slate-800 dark:text-slate-200'
                          }
                        >
                          {expDate || 'Pending'}
                        </strong>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Legacy Metadata Entries (if any) */}
          {enrichedLegacy.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Legacy Metadata Records ({enrichedLegacy.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {enrichedLegacy.map((cred) => (
                  <div
                    key={cred.id}
                    className="p-4 rounded-xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-sky-700 dark:text-sky-400">
                        {cred.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {cred.status}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {cred.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex justify-between">
                      <span>Ref: {cred.credentialRef}</span>
                      <span>Exp: {cred.expirationDate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
