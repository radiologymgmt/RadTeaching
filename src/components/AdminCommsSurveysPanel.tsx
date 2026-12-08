import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Eye,
  FileText,
  FolderOpen,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  UserCog,
} from 'lucide-react';
import { CLINICAL_ROLE_OPTIONS } from '../data/clinicalData';
import {
  ClinicalRoleCode,
  ClinicalSite,
  DispatchedEmailRecord,
  EmailTemplateRule,
  EndOfSiteSurveyAssignment,
  ProctorProfile,
  SharedDocumentItem,
  SiteHonorariumConfig,
  SiteRotationAssignment,
  StudentProfile,
} from '../types';

const CURRENT_CLINICAL_DATE = '2026-12-08';

interface AdminEndOfSiteSurveysPanelProps {
  surveys: EndOfSiteSurveyAssignment[];
  students: StudentProfile[];
  clinicalSites: ClinicalSite[];
  rotationAssignments?: SiteRotationAssignment[];
  onToggleSurveyAssigned: (surveyId: string) => void;
  onAssignNewSurvey: (studentId: string, siteId: string) => void;
  onSyncAutoSurveys?: () => void;
}

export const AdminEndOfSiteSurveysPanel: React.FC<AdminEndOfSiteSurveysPanelProps> = ({
  surveys,
  students,
  clinicalSites,
  rotationAssignments = [],
  onToggleSurveyAssigned,
  onAssignNewSurvey,
  onSyncAutoSurveys,
}) => {
  const [newStudentId, setNewStudentId] = useState(students[0]?.id || '');
  const [newSiteId, setNewSiteId] = useState(
    clinicalSites.find((s) => s.code !== 'NO_ASSIGNMENT')?.id || clinicalSites[0]?.id || ''
  );

  const completedRotations = useMemo(
    () =>
      rotationAssignments.filter(
        (r) => r.endDate && r.endDate <= CURRENT_CLINICAL_DATE
      ),
    [rotationAssignments]
  );

  const upcomingRotations = useMemo(
    () =>
      rotationAssignments.filter(
        (r) => r.endDate && r.endDate > CURRENT_CLINICAL_DATE
      ),
    [rotationAssignments]
  );

  return (
    <div className="space-y-4 text-xs">
      {/* Automatic End-of-Rotation Survey Assignment Status Card */}
      <div className="p-3.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200 dark:border-indigo-400/35 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-extrabold text-indigo-900 dark:text-indigo-200">
            <CalendarCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Automatic End-of-Rotation Survey Assignment Enabled</span>
          </div>
          {onSyncAutoSurveys && (
            <button
              type="button"
              onClick={onSyncAutoSurveys}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Completed Rotations</span>
            </button>
          )}
        </div>
        <p className="text-slate-700 dark:text-slate-300">
          Site evaluation surveys are <strong>automatically assigned</strong> to students as soon as
          their assigned rotation End Date is reached (today: <span className="font-mono font-bold">{CURRENT_CLINICAL_DATE}</span>).
        </p>
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-indigo-200 dark:border-indigo-400/30 font-bold text-emerald-700 dark:text-emerald-300">
            {completedRotations.length} Rotation{completedRotations.length === 1 ? '' : 's'} Ended (Auto-Assigned)
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#041434] border border-indigo-200 dark:border-indigo-400/30 font-bold text-sky-700 dark:text-sky-300">
            {upcomingRotations.length} Upcoming Rotation End Date{upcomingRotations.length === 1 ? '' : 's'} Queued
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {surveys.map((srv) => (
          <div
            key={srv.id}
            className="p-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="space-y-0.5">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                <span>{srv.studentName}</span>
                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#071c46] text-[10px] font-extrabold text-sky-700 dark:text-sky-300">
                  {srv.siteCode}
                </span>
                {srv.autoAssigned && (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200 text-[10px] font-bold">
                    Auto-Assigned
                  </span>
                )}
                {srv.rotationEndDate && (
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    Rotation End: {srv.rotationEndDate}
                  </span>
                )}
                {srv.completed && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 text-[10px] font-bold">
                    Submitted
                  </span>
                )}
              </div>
              {srv.completed && srv.score && (
                <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                  Rating: <strong>{srv.score}</strong>
                  {srv.comment ? ` — "${srv.comment}"` : ''}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleSurveyAssigned(srv.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                srv.assigned
                  ? 'bg-emerald-100 hover:bg-rose-100 text-emerald-800 hover:text-rose-800 dark:bg-emerald-500/20 dark:text-emerald-200 dark:hover:bg-rose-500/25 dark:hover:text-rose-200'
                  : 'bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434]'
              }`}
            >
              {srv.assigned ? '✓ Assigned (Click to Revoke)' : 'Assign Survey to Student'}
            </button>
          </div>
        ))}
      </div>

      {/* Upcoming Rotation Schedule End Dates Queue */}
      {upcomingRotations.length > 0 && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434]/70 border border-slate-200 dark:border-sky-500/20 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Upcoming Auto-Assignments (Scheduled at Rotation End)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {upcomingRotations.map((r) => {
              const site = clinicalSites.find((s) => s.id === r.siteId);
              return (
                <div
                  key={r.id}
                  className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/15 flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {r.studentName} · <span className="text-sky-700 dark:text-sky-300">{site?.code || r.siteId}</span>
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0">
                    Ends {r.endDate}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Manual Override Assignment */}
      <div className="pt-2 border-t border-slate-200 dark:border-sky-500/20 flex flex-wrap gap-2 items-center">
        <select
          value={newStudentId}
          onChange={(e) => setNewStudentId(e.target.value)}
          className="min-h-[36px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
        >
          {students.map((st) => (
            <option key={st.id} value={st.id}>
              {st.shortName || st.name}
            </option>
          ))}
        </select>
        <select
          value={newSiteId}
          onChange={(e) => setNewSiteId(e.target.value)}
          className="min-h-[36px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-bold"
        >
          {clinicalSites
            .filter((s) => s.code !== 'NO_ASSIGNMENT')
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.name}
              </option>
            ))}
        </select>
        <button
          type="button"
          onClick={() => newStudentId && newSiteId && onAssignNewSurvey(newStudentId, newSiteId)}
          className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-sky-500/20 dark:border dark:border-sky-400/40 text-white dark:text-sky-200 font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Star className="w-3.5 h-3.5" />
          <span>Manual Assign Survey</span>
        </button>
      </div>
    </div>
  );
};

interface AdminEmailRulesPanelProps {
  templates: EmailTemplateRule[];
  dispatchedEmails: DispatchedEmailRecord[];
  onManualDispatchEmail: (recipientGroup: string, templateId: string) => void;
  onCreateEmailTemplate?: (payload: {
    code: string;
    trigger: string;
    subject: string;
    body: string;
  }) => void;
  onSimulateEmailOpen?: (emailId: string) => void;
}

export const AdminEmailRulesPanel: React.FC<AdminEmailRulesPanelProps> = ({
  templates,
  dispatchedEmails,
  onManualDispatchEmail,
  onCreateEmailTemplate,
  onSimulateEmailOpen,
}) => {
  const [recipientGroup, setRecipientGroup] = useState('Site: NYU (Students & Proctors)');
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || 'TPL-01');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newTrigger, setNewTrigger] = useState('Manual / Scheduled Event');
  const [newSubject, setNewSubject] = useState('');
  const [newBody, setNewBody] = useState('');

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId) || templates[0];

  const handleCreateTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateEmailTemplate || !newCode.trim() || !newSubject.trim() || !newBody.trim()) return;
    onCreateEmailTemplate({
      code: newCode.trim().toUpperCase().replace(/\s+/g, '_'),
      trigger: newTrigger.trim() || 'Manual Dispatch',
      subject: newSubject.trim(),
      body: newBody.trim(),
    });
    setNewCode('');
    setNewSubject('');
    setNewBody('');
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <select
            value={recipientGroup}
            onChange={(e) => setRecipientGroup(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-bold"
          >
            <option>Site: NYU (Students &amp; Proctors)</option>
            <option>Site: MSK (Students &amp; Proctors)</option>
            <option>Site: LHR (Students &amp; Proctors)</option>
            <option>Group: All Site &amp; Staff Proctors</option>
            <option>Cohort: Class of 2027 - Cohort A</option>
            <option>Cohort: Class of 2027 - Cohort B</option>
          </select>

          <select
            value={selectedTemplateId}
            onChange={(e) => setSelectedTemplateId(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.code} ({t.trigger})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onManualDispatchEmail(recipientGroup, selectedTemplateId)}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Dispatch</span>
          </button>
        </div>

        {onCreateEmailTemplate && (
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-sky-500/20 dark:border dark:border-sky-400/40 text-white dark:text-sky-200 font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showCreateForm ? 'Cancel' : 'New Email Template'}</span>
          </button>
        )}
      </div>

      {showCreateForm && onCreateEmailTemplate && (
        <form
          onSubmit={handleCreateTemplate}
          className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-[#041434] border border-sky-200 dark:border-sky-400/35 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
              Template Code *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. CLINICAL_EVAL_REMINDER"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="w-full min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
              Trigger Rule
            </label>
            <input
              type="text"
              placeholder="e.g. Scheduled 48h prior to eval deadline"
              value={newTrigger}
              onChange={(e) => setNewTrigger(e.target.value)}
              className="w-full min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
              Subject Line *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Action Required: Clinical Evaluation Window Open"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              className="w-full min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1">
              Email Body Template *
            </label>
            <textarea
              rows={2}
              required
              placeholder="Use placeholders like {{site}}, {{date}}, {{student}}..."
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold cursor-pointer"
            >
              Save Email Template
            </button>
          </div>
        </form>
      )}

      {selectedTemplate && (
        <div className="p-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-extrabold text-sky-700 dark:text-sky-300 font-mono">
              {selectedTemplate.code}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Trigger: {selectedTemplate.trigger}
            </span>
          </div>
          <div className="font-bold text-slate-900 dark:text-white">
            Subject: {selectedTemplate.subject}
          </div>
          <p className="text-slate-600 dark:text-slate-300">{selectedTemplate.body}</p>
        </div>
      )}

      {/* Live Automated & Manual Dispatched Email Log with Read/Open Receipts */}
      {(() => {
        const openedCount = dispatchedEmails.filter((e) => e.deliveryStatus === 'Opened').length;
        const deliveredCount = dispatchedEmails.filter(
          (e) => e.deliveryStatus === 'Delivered' || e.deliveryStatus === 'Opened'
        ).length;
        const openRate =
          dispatchedEmails.length > 0
            ? Math.round((openedCount / dispatchedEmails.length) * 100)
            : 0;

        return (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>Dispatched Alerts &amp; Read/Open Receipts ({dispatchedEmails.length})</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-bold tabular-nums">
                <span className="text-slate-600 dark:text-slate-300">
                  Sent: {dispatchedEmails.length}
                </span>
                <span className="text-sky-700 dark:text-sky-300">
                  Delivered: {deliveredCount}
                </span>
                <span className="text-emerald-700 dark:text-emerald-300">
                  Opened: {openedCount} ({openRate}%)
                </span>
              </div>
            </div>

            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {dispatchedEmails.map((em) => {
                const status = em.deliveryStatus || 'Delivered';
                return (
                  <div
                    key={em.id}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">{em.subject}</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            status === 'Opened'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                              : status === 'Delivered'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {status}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            em.templateCode === 'STUDENT_ABSENCE_ALERT' ||
                            em.templateCode === 'SUPERVISION_SHORTFALL_ALERT'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'
                              : 'bg-sky-50 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                          }`}
                        >
                          {em.templateCode} · {em.triggerSource}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        To: <strong>{em.recipient}</strong> · Sent {em.sentAt}
                        {em.deliveredAt ? ` · Delivered ${em.deliveredAt}` : ''}
                      </span>
                      {status === 'Opened' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                          <Eye className="w-3 h-3" />
                          Opened {em.openedAt || em.sentAt}
                          {em.openedBy ? ` (${em.openedBy})` : ''}
                        </span>
                      ) : (
                        onSimulateEmailOpen && (
                          <button
                            type="button"
                            onClick={() => onSimulateEmailOpen(em.id)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            Log Recipient Open
                          </button>
                        )
                      )}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">
                      {em.bodyPreview}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};

/* ============================================================================
 * UNIFIED SITE-FILTERABLE CONTRACTS, TERMINATION NOTICES, PROTOCOLS & REQUIREMENTS
 * ============================================================================ */
interface AdminContractsDocsPanelProps {
  clinicalSites: ClinicalSite[];
  documents: SharedDocumentItem[];
  onAddDocument: (payload: {
    name: string;
    audience: string;
    category: string;
    siteId?: string;
    file?: File;
  }) => void;
  onUpdateSiteHonorarium?: (siteId: string, honorarium: SiteHonorariumConfig) => void;
}

export const AdminContractsDocsPanel: React.FC<AdminContractsDocsPanelProps> = ({
  clinicalSites,
  documents,
  onAddDocument,
  onUpdateSiteHonorarium,
}) => {
  const [selectedSiteId, setSelectedSiteId] = useState<string>('ALL');
  const [docName, setDocName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [category, setCategory] = useState<'Site Protocol' | 'Student Requirements' | 'Policy'>(
    'Site Protocol'
  );
  const [targetSiteId, setTargetSiteId] = useState<string>('ALL');
  const [editingHonorariumSiteId, setEditingHonorariumSiteId] = useState<string | null>(null);
  const [honorariumDraft, setHonorariumDraft] = useState<SiteHonorariumConfig>({
    enabled: false,
    ratePerStudent: 0,
    billingCycle: 'Per Rotation',
    payeeContact: '',
    invoiceStatus: 'Not Applicable',
    lastInvoiceRef: '',
  });

  const activeSites = useMemo(
    () => clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT'),
    [clinicalSites]
  );

  const filteredSites = useMemo(() => {
    if (selectedSiteId === 'ALL') return activeSites;
    return activeSites.filter((s) => s.id === selectedSiteId);
  }, [activeSites, selectedSiteId]);

  const selectedSiteObj = useMemo(
    () => activeSites.find((s) => s.id === selectedSiteId),
    [activeSites, selectedSiteId]
  );

  const matchesSite = (doc: SharedDocumentItem) => {
    if (selectedSiteId === 'ALL') return true;
    if (doc.siteId === selectedSiteId) return true;
    if (doc.siteId === 'ALL' || doc.audience === 'All Cohorts') return true;
    if (selectedSiteObj && doc.audience.includes(selectedSiteObj.code)) return true;
    return false;
  };

  const protocolDocs = useMemo(
    () =>
      documents.filter(
        (d) =>
          matchesSite(d) &&
          d.category !== 'Student Requirements'
      ),
    [documents, selectedSiteId, selectedSiteObj]
  );

  const requirementDocs = useMemo(
    () =>
      documents.filter(
        (d) =>
          matchesSite(d) &&
          d.category === 'Student Requirements'
      ),
    [documents, selectedSiteId, selectedSiteObj]
  );

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const rawName = docName.trim() || selectedFile?.name || '';
    if (!rawName) return;
    const normalized =
      selectedFile || /\.(pdf|png|jpe?g|webp|txt)$/i.test(rawName)
        ? rawName
        : `${rawName}.pdf`;
    const site = activeSites.find((s) => s.id === targetSiteId);
    onAddDocument({
      name: normalized,
      audience: site ? `Site: ${site.code}` : 'All Cohorts',
      category,
      siteId: targetSiteId,
      file: selectedFile || undefined,
    });
    setDocName('');
    setSelectedFile(null);
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Master Site Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Site Contracts, Termination Notices, Protocols &amp; Student Requirements
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Filter affiliation contracts, termination notices, clinical protocols, and student requirements by clinical site.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[11px] font-bold text-slate-600 dark:text-sky-300 whitespace-nowrap">
            Filter by Site:
          </label>
          <select
            aria-label="Filter contracts, notices, protocols, and requirements by site"
            value={selectedSiteId}
            onChange={(e) => {
              setSelectedSiteId(e.target.value);
              setTargetSiteId(e.target.value);
            }}
            className="min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/35 text-xs font-extrabold text-slate-900 dark:text-white"
          >
            <option value="ALL">All Clinical Sites ({activeSites.length})</option>
            {activeSites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} — {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Section 1 & 2: Contracts + Termination Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Affiliation Contracts */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-2">
            <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Affiliation Contracts ({filteredSites.length})
            </span>
          </div>
          <div className="space-y-2.5">
            {filteredSites.map((site) => {
              const hon: SiteHonorariumConfig = site.honorarium ?? {
                enabled: false,
                ratePerStudent: 0,
                billingCycle: 'Per Rotation',
                payeeContact: site.siteCoordinatorEmail || '',
                invoiceStatus: 'Not Applicable',
                lastInvoiceRef: '',
              };
              const isEditing = editingHonorariumSiteId === site.id;
              const estTotal = hon.enabled ? hon.ratePerStudent * (site.studentCapacity ?? 4) : 0;

              return (
                <div
                  key={site.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {site.code} — {site.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {site.address || site.type}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-200 font-bold tabular-nums">
                      Contract Ends: {site.contractEnd || 'TBD'}
                    </span>
                  </div>

                  {/* Clinical Site Honorarium / Placement Stipend Tracking */}
                  <div className="pt-2 border-t border-slate-200/80 dark:border-sky-500/15">
                    {!isEditing ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <DollarSign className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                          {hon.enabled ? (
                            <span className="text-slate-700 dark:text-slate-200 tabular-nums">
                              <strong>
                                ${hon.ratePerStudent.toLocaleString()}/student
                              </strong>{' '}
                              ({hon.billingCycle}) · Est. Cap Stipend:{' '}
                              <strong className="text-teal-700 dark:text-teal-300">
                                ${estTotal.toLocaleString()}
                              </strong>
                              {hon.lastInvoiceRef ? ` · Ref: ${hon.lastInvoiceRef}` : ''}
                            </span>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-400">
                              Placement Fee / Preceptor Honorarium: Waived ($0)
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              hon.invoiceStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                                : hon.invoiceStatus === 'Invoiced'
                                ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                                : hon.invoiceStatus === 'Pending' || hon.invoiceStatus === 'Pending Invoice'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
                                : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {hon.invoiceStatus}
                          </span>
                          {onUpdateSiteHonorarium && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingHonorariumSiteId(site.id);
                                setHonorariumDraft({ ...hon });
                              }}
                              className="inline-flex items-center gap-1 font-bold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              Edit Stipend
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-lg bg-white dark:bg-[#071c46] border border-sky-200 dark:border-sky-500/30 p-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-800 dark:text-white cursor-pointer">
                            <input
                              type="checkbox"
                              checked={honorariumDraft.enabled}
                              onChange={(e) =>
                                setHonorariumDraft((prev) => ({
                                  ...prev,
                                  enabled: e.target.checked,
                                  invoiceStatus: e.target.checked
                                    ? prev.invoiceStatus === 'Not Applicable'
                                      ? 'Pending Invoice'
                                      : prev.invoiceStatus
                                    : 'Not Applicable',
                                }))
                              }
                            />
                            Enable Placement Fee / Preceptor Honorarium
                          </label>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                              Rate ($/Student)
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={honorariumDraft.ratePerStudent}
                              onChange={(e) =>
                                setHonorariumDraft((prev) => ({
                                  ...prev,
                                  ratePerStudent: Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              className="w-full rounded border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-2 py-1 tabular-nums text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                              Billing Cycle
                            </label>
                            <select
                              value={honorariumDraft.billingCycle}
                              onChange={(e) =>
                                setHonorariumDraft((prev) => ({
                                  ...prev,
                                  billingCycle: e.target
                                    .value as SiteHonorariumConfig['billingCycle'],
                                }))
                              }
                              className="w-full rounded border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-2 py-1 text-slate-900 dark:text-white"
                            >
                              <option value="Per Rotation">Per Rotation</option>
                              <option value="Per Semester">Per Semester</option>
                              <option value="Per Shift">Per Shift</option>
                              <option value="Annual">Annual</option>
                              <option value="Annual Flat">Annual Flat</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                              Invoice Status
                            </label>
                            <select
                              value={honorariumDraft.invoiceStatus}
                              onChange={(e) =>
                                setHonorariumDraft((prev) => ({
                                  ...prev,
                                  invoiceStatus: e.target
                                    .value as SiteHonorariumConfig['invoiceStatus'],
                                }))
                              }
                              className="w-full rounded border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-2 py-1 text-slate-900 dark:text-white"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Pending Invoice">Pending Invoice</option>
                              <option value="Invoiced">Invoiced</option>
                              <option value="Paid">Paid</option>
                              <option value="Waived">Waived</option>
                              <option value="Not Applicable">Not Applicable</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                              Invoice / PO Ref
                            </label>
                            <input
                              type="text"
                              value={honorariumDraft.lastInvoiceRef || ''}
                              onChange={(e) =>
                                setHonorariumDraft((prev) => ({
                                  ...prev,
                                  lastInvoiceRef: e.target.value,
                                }))
                              }
                              placeholder="INV-2026-..."
                              className="w-full rounded border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-2 py-1 text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <input
                            type="text"
                            value={honorariumDraft.payeeContact}
                            onChange={(e) =>
                              setHonorariumDraft((prev) => ({
                                ...prev,
                                payeeContact: e.target.value,
                              }))
                            }
                            placeholder="Payee / Accounts Payable contact email"
                            className="flex-1 rounded border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-2 py-1 text-[11px] text-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={() => setEditingHonorariumSiteId(null)}
                            className="px-2.5 py-1 rounded border border-slate-300 dark:border-sky-500/30 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onUpdateSiteHonorarium) {
                                onUpdateSiteHonorarium(site.id, honorariumDraft);
                              }
                              setEditingHonorariumSiteId(null);
                            }}
                            className="px-2.5 py-1 rounded bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Termination Notices & Rules */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-2.5">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-2">
            <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              Termination Notices &amp; Rules ({filteredSites.length})
            </span>
          </div>
          <div className="space-y-2">
            {filteredSites.map((site) => (
              <div
                key={site.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-slate-900 dark:text-white">
                  <span>{site.code} — {site.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 text-[10px] font-extrabold tabular-nums">
                    {site.terminationNoticeDays ?? 60}-Day Notice Required
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  {site.terminationRules || 'Standard clinical affiliation termination terms apply.'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 3 & 4: Site Protocols + Student Requirements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Site Protocols & Shared Docs */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-2">
            <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Site Protocols &amp; Policies ({protocolDocs.length})
            </span>
          </div>
          <div className="space-y-2">
            {protocolDocs.length === 0 ? (
              <div className="p-4 text-center text-slate-500 dark:text-slate-400">
                No protocols uploaded for this site filter yet.
              </div>
            ) : (
              protocolDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white truncate">{doc.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {doc.category} · {doc.uploadedBy} ({doc.uploadedDate})
                      {doc.fileSizeBytes ? ` · ${(doc.fileSizeBytes / 1024).toFixed(0)} KB` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {doc.downloadUrl && (
                      <a
                        href={doc.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 font-bold text-[10px] hover:underline"
                      >
                        Open File
                      </a>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-sky-700 dark:text-sky-300 font-bold text-[10px]">
                      {doc.audience}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Student Requirements per Site */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-2">
            <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Student Onboarding &amp; Site Requirements
            </span>
          </div>
          <div className="space-y-2.5">
            {filteredSites.map((site) => (
              <div
                key={site.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1.5"
              >
                <div className="font-bold text-slate-900 dark:text-white">
                  {site.code} — {site.name}
                </div>
                <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  {(site.studentRequirements && site.studentRequirements.length > 0
                    ? site.studentRequirements
                    : ['AHA BLS Certification', 'Annual Influenza & TB Clearance', 'Site ID Badge & Dosimeter']
                  ).map((req) => (
                    <li key={req} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {requirementDocs.length > 0 && (
              <div className="pt-1 space-y-1.5">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Uploaded Requirement Packets ({requirementDocs.length})
                </div>
                {requirementDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-between gap-2"
                  >
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {doc.name}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                      {doc.audience}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upload Site Protocol, Handbook, Image, or Student Requirement PDF to Cloud Vault */}
      <form
        onSubmit={handleAddDoc}
        className="p-4 rounded-2xl bg-slate-50 dark:bg-[#071c46]/80 border border-slate-200 dark:border-sky-500/25 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
      >
        <input
          type="text"
          placeholder="Document title (e.g., NYU Trauma Protocol 2026)..."
          value={docName}
          onChange={(e) => setDocName(e.target.value)}
          className="sm:col-span-4 min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
        />
        <label className="sm:col-span-3 min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#041434] border border-dashed border-sky-400 dark:border-sky-500/50 text-sky-700 dark:text-sky-300 font-bold text-[11px] flex items-center justify-center cursor-pointer truncate">
          <input
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0] || null;
              setSelectedFile(f);
              if (f && !docName.trim()) setDocName(f.name);
            }}
            className="hidden"
          />
          <span className="truncate">
            {selectedFile ? selectedFile.name : 'Attach PDF / Image'}
          </span>
        </label>
        <select
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as 'Site Protocol' | 'Student Requirements' | 'Policy')
          }
          className="sm:col-span-2 min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
        >
          <option value="Site Protocol">Site Protocol</option>
          <option value="Student Requirements">Student Requirements</option>
          <option value="Policy">Policy</option>
        </select>
        <select
          value={targetSiteId}
          onChange={(e) => setTargetSiteId(e.target.value)}
          className="sm:col-span-2 min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
        >
          <option value="ALL">All Sites</option>
          {activeSites.map((s) => (
            <option key={s.id} value={s.id}>
              Site: {s.code}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="sm:col-span-2 min-h-[38px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Share PDF</span>
        </button>
      </form>
    </div>
  );
};

interface AdminContractsPanelProps {
  clinicalSites: ClinicalSite[];
}

export const AdminContractsPanel: React.FC<AdminContractsPanelProps> = ({ clinicalSites }) => (
  <div className="space-y-2 text-xs">
    {clinicalSites
      .filter((s) => s.code !== 'NO_ASSIGNMENT')
      .map((site) => (
        <div
          key={site.id}
          className="p-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-slate-900 dark:text-white">
            <span className="inline-flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              {site.code} — {site.name}
            </span>
            <span className="text-sky-700 dark:text-sky-300 tabular-nums">
              Ends: {site.contractEnd || 'TBD'} ({site.terminationNoticeDays ?? 60}d Notice)
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            {site.terminationRules || 'Standard clinical affiliation termination terms apply.'}
          </p>
        </div>
      ))}
  </div>
);

interface AdminSharedDocsPanelProps {
  documents: SharedDocumentItem[];
  clinicalSites: ClinicalSite[];
  onAddDocument: (payload: { name: string; audience: string; category: string; siteId?: string }) => void;
}

export const AdminSharedDocsPanel: React.FC<AdminSharedDocsPanelProps> = ({
  documents,
  clinicalSites,
  onAddDocument,
}) => (
  <AdminContractsDocsPanel
    clinicalSites={clinicalSites}
    documents={documents}
    onAddDocument={onAddDocument}
  />
);

interface AdminExpandedRosterCredentialsPanelProps {
  students: StudentProfile[];
  proctors: ProctorProfile[];
  onUpdateProctorCredentials: (payload: {
    proctorId: string;
    role: ClinicalRoleCode;
    title: string;
    nysDohLicense: string;
    arrtId: string;
    blsExp: string;
  }) => void;
  onUpdateStudentDemographics: (payload: {
    studentId: string;
    phone: string;
    address: string;
    title: string;
  }) => void;
}

export const AdminExpandedRosterCredentialsPanel: React.FC<
  AdminExpandedRosterCredentialsPanelProps
> = ({ students, proctors, onUpdateProctorCredentials, onUpdateStudentDemographics }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftRole, setDraftRole] = useState<ClinicalRoleCode>('SITE_PROCTOR');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDoh, setDraftDoh] = useState('');
  const [draftArrt, setDraftArrt] = useState('');
  const [draftBls, setDraftBls] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftAddress, setDraftAddress] = useState('');

  const startEditProctor = (p: ProctorProfile) => {
    setEditingId(p.id);
    setDraftRole(p.role || 'SITE_PROCTOR');
    setDraftTitle(p.title);
    setDraftDoh(p.nysDohLicense || '');
    setDraftArrt(p.arrtId || '');
    setDraftBls(p.blsExp || '');
  };

  const startEditStudent = (s: StudentProfile) => {
    setEditingId(s.id);
    setDraftTitle(s.title || 'Radiography Student');
    setDraftPhone(s.phone || '');
    setDraftAddress(s.address || '');
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Staff / Proctors / Preceptors / Instructors with 8 Roles + NYS DOH / ARRT / BLS */}
      <div className="space-y-2">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Preceptors, Proctors &amp; Clinical Staff — Regulatory Credentials ({proctors.length})</span>
        </div>
        {proctors.map((p) => {
          const isEditing = editingId === p.id;
          return (
            <div
              key={p.id}
              className="p-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                    <span>{p.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-50 text-sky-800 border border-sky-200 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-400/35">
                      {p.role || 'SITE_PROCTOR'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Title: <strong>{p.title}</strong> · {p.assignedSite} · {p.email}
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>NYS DOH: {p.nysDohLicense || 'Pending'}</span>
                    <span>ARRT: {p.arrtId || 'Pending'}</span>
                    <span>BLS Exp: {p.blsExp || 'Pending'}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (isEditing ? setEditingId(null) : startEditProctor(p))}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-sky-700 dark:text-sky-300 font-bold text-[11px] cursor-pointer inline-flex items-center gap-1"
                >
                  <UserCog className="w-3 h-3" />
                  <span>{isEditing ? 'Cancel' : 'Edit Role & Creds'}</span>
                </button>
              </div>

              {isEditing && (
                <div className="pt-2 border-t border-slate-200 dark:border-sky-500/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  <select
                    value={draftRole}
                    onChange={(e) => setDraftRole(e.target.value as ClinicalRoleCode)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-bold"
                  >
                    {CLINICAL_ROLE_OPTIONS.filter((r) => r.code !== 'STUDENT').map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.code} ({r.label})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Title"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="NYS DOH License"
                    value={draftDoh}
                    onChange={(e) => setDraftDoh(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="ARRT Registry ID"
                    value={draftArrt}
                    onChange={(e) => setDraftArrt(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="BLS Expiration (YYYY-MM-DD)"
                    value={draftBls}
                    onChange={(e) => setDraftBls(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProctorCredentials({
                        proctorId: p.id,
                        role: draftRole,
                        title: draftTitle,
                        nysDohLicense: draftDoh,
                        arrtId: draftArrt,
                        blsExp: draftBls,
                      });
                      setEditingId(null);
                    }}
                    className="min-h-[36px] px-3 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Save Credentials</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Students with Demographics (Phone, Email, Home Address) */}
      <div className="space-y-2">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
          <FolderOpen className="w-3.5 h-3.5" />
          <span>Students — Demographics &amp; Commute Address ({students.length})</span>
        </div>
        {students.map((st) => {
          const isEditing = editingId === st.id;
          return (
            <div
              key={st.id}
              className="p-3 rounded-xl bg-white dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                    <span>{st.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 dark:bg-[#071c46] dark:text-sky-300">
                      {st.role || 'STUDENT'}
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {st.title || 'Radiography Student'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>{st.email}</span>
                    <span>{st.phone || '(No phone on file)'}</span>
                    <span>{st.address || '(No address on file)'}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (isEditing ? setEditingId(null) : startEditStudent(st))}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-sky-700 dark:text-sky-300 font-bold text-[11px] cursor-pointer"
                >
                  {isEditing ? 'Cancel' : 'Edit Demographics'}
                </button>
              </div>

              {isEditing && (
                <div className="pt-2 border-t border-slate-200 dark:border-sky-500/20 grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Student Title"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Home Address (for distance balancing)"
                    value={draftAddress}
                    onChange={(e) => setDraftAddress(e.target.value)}
                    className="min-h-[36px] px-2.5 rounded-lg bg-slate-50 dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStudentDemographics({
                        studentId: st.id,
                        phone: draftPhone,
                        address: draftAddress,
                        title: draftTitle,
                      });
                      setEditingId(null);
                    }}
                    className="min-h-[36px] px-3 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
