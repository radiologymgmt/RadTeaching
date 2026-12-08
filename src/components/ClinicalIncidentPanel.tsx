import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ClinicalIncidentReport,
  ClinicalSite,
  IncidentCategory,
} from '../types';

const INCIDENT_CATEGORIES: IncidentCategory[] = [
  'Needle-Stick / Bodily Fluid Exposure',
  'Accidental Radiation Overexposure',
  'Patient Fall / Safety Event',
  'Contrast Reaction',
];

interface ConfidentialIncidentFormProps {
  reporterRole: 'Student' | 'Proctor';
  reporterId: string;
  reporterName: string;
  clinicalSites: ClinicalSite[];
  defaultSiteId?: string;
  myReports: ClinicalIncidentReport[];
  onSubmitIncident: (payload: {
    category: IncidentCategory;
    severity: 'Urgent' | 'High' | 'Moderate';
    reportedByRole: 'Student' | 'Proctor';
    reportedById: string;
    reportedByName: string;
    siteId: string;
    incidentDate: string;
    involvedPreceptor: string;
    immediateActionTaken: string;
    description: string;
  }) => void;
  onSuccessClose?: () => void;
  compact?: boolean;
}

export const ConfidentialIncidentForm: React.FC<ConfidentialIncidentFormProps> = ({
  reporterRole,
  reporterId,
  reporterName,
  clinicalSites,
  defaultSiteId,
  myReports,
  onSubmitIncident,
  onSuccessClose,
  compact = false,
}) => {
  const activeSites = clinicalSites.filter((s) => !s.archived);
  const [category, setCategory] = useState<IncidentCategory>(
    'Needle-Stick / Bodily Fluid Exposure'
  );
  const [severity, setSeverity] = useState<'Urgent' | 'High' | 'Moderate'>('Urgent');
  const [siteId, setSiteId] = useState(defaultSiteId || activeSites[0]?.id || '');
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().slice(0, 10));
  const [involvedPreceptor, setInvolvedPreceptor] = useState('');
  const [immediateActionTaken, setImmediateActionTaken] = useState('');
  const [description, setDescription] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteId || !immediateActionTaken.trim() || !description.trim()) return;
    onSubmitIncident({
      category,
      severity,
      reportedByRole: reporterRole,
      reportedById: reporterId,
      reportedByName: reporterName,
      siteId,
      incidentDate,
      involvedPreceptor: involvedPreceptor.trim() || 'Not specified',
      immediateActionTaken: immediateActionTaken.trim(),
      description: description.trim(),
    });
    setInvolvedPreceptor('');
    setImmediateActionTaken('');
    setDescription('');
    setSubmittedNotice(true);
    if (onSuccessClose) {
      setTimeout(() => onSuccessClose(), 700);
    } else {
      setTimeout(() => setSubmittedNotice(false), 4000);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-rose-200 dark:border-rose-500/35 p-4 md:p-5 space-y-4">
        <div className="flex items-start gap-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-3">
          <Lock className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs text-rose-900 dark:text-rose-200">
            <span className="font-bold">Confidential Program Director / RSO Escalation:</span>{' '}
            Reports submitted here route immediately to the Clinical Coordinator &amp; Radiation
            Safety Officer. Do not include patient names or MRNs (HIPAA de-identified).
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'} gap-3`}>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Incident Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IncidentCategory)}
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {INCIDENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Urgency Level
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as 'Urgent' | 'High' | 'Moderate')}
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="Urgent">Urgent — Immediate Medical / RSO Review</option>
                <option value="High">High — Same-Day Clinical Coordinator Follow-Up</option>
                <option value="Moderate">Moderate — Safety Documentation &amp; Review</option>
              </select>
            </div>
          </div>

          <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'} gap-3`}>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Clinical Site
              </label>
              <select
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {activeSites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Incident Date
              </label>
              <input
                type="date"
                required
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Involved Preceptor / Staff
              </label>
              <input
                type="text"
                value={involvedPreceptor}
                onChange={(e) => setInvolvedPreceptor(e.target.value)}
                placeholder="e.g., Marcus Vance, RT(R)"
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              Immediate Medical / ALARA Action Taken
            </label>
            <input
              type="text"
              required
              value={immediateActionTaken}
              onChange={(e) => setImmediateActionTaken(e.target.value)}
              placeholder="e.g., Washed site, notified Charge Tech, reported to Employee Health / pulled OSL dosimeter..."
              className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
              De-Identified Event Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe room/modality, sequence of events, and safety equipment involved (no patient identifiers)..."
              className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {submittedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Confidential incident report filed and Program Director alerted.
              </span>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Filing as {reporterName} ({reporterRole})
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold transition cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Submit Confidential Incident Report
            </button>
          </div>
        </form>
      </div>

      {/* Reporter's Own Confidential History */}
      {!onSuccessClose && myReports.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            My Submitted Confidential Reports ({myReports.length})
          </h4>
          <div className="space-y-2">
            {myReports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3 flex flex-wrap items-start justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {rep.category} · {rep.siteCode}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Incident Date: {rep.incidentDate} · Preceptor: {rep.involvedPreceptor}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                    {rep.immediateActionTaken}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    rep.status === 'Open — Urgent Review'
                      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/30'
                      : rep.status === 'Under Investigation'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30'
                  }`}
                >
                  {rep.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface IncidentReportModalProps {
  open: boolean;
  onClose: () => void;
  reporterRole: 'Student' | 'Proctor';
  reporterId: string;
  reporterName: string;
  clinicalSites: ClinicalSite[];
  defaultSiteId?: string;
  onSubmitIncident: ConfidentialIncidentFormProps['onSubmitIncident'];
}

export const IncidentReportModal: React.FC<IncidentReportModalProps> = ({
  open,
  onClose,
  reporterRole,
  reporterId,
  reporterName,
  clinicalSites,
  defaultSiteId,
  onSubmitIncident,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#071c46] border border-rose-300 dark:border-rose-500/35 shadow-2xl overflow-hidden my-auto">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-sky-500/20 bg-rose-50/75 dark:bg-rose-950/35 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Report Confidential Clinical / Radiation / Needle-Stick Incident
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 max-h-[82vh] overflow-y-auto">
          <ConfidentialIncidentForm
            reporterRole={reporterRole}
            reporterId={reporterId}
            reporterName={reporterName}
            clinicalSites={clinicalSites}
            defaultSiteId={defaultSiteId}
            myReports={[]}
            onSubmitIncident={onSubmitIncident}
            onSuccessClose={onClose}
          />
        </div>
      </div>
    </div>
  );
};

interface AdminUrgentIncidentBannerProps {
  incidents: ClinicalIncidentReport[];
  onOpenIncidentsTab: () => void;
}

export const AdminUrgentIncidentBanner: React.FC<AdminUrgentIncidentBannerProps> = ({
  incidents,
  onOpenIncidentsTab,
}) => {
  const urgentOpen = incidents.filter((inc) => inc.status === 'Open — Urgent Review');
  if (urgentOpen.length === 0) return null;

  const latest = urgentOpen[0];
  return (
    <div className="rounded-xl border border-rose-300 dark:border-rose-500/45 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
        <div className="text-xs text-rose-900 dark:text-rose-100">
          <span className="font-extrabold uppercase tracking-wide">
            Urgent Confidential Incident Alert ({urgentOpen.length}):
          </span>{' '}
          {latest.category} at <strong>{latest.siteCode}</strong> ({latest.incidentDate}) — reported
          by {latest.reportedByName} ({latest.reportedByRole})
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenIncidentsTab}
        className="shrink-0 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-bold transition cursor-pointer"
      >
        Review Confidential Queue
      </button>
    </div>
  );
};

interface AdminIncidentReportsPanelProps {
  incidents: ClinicalIncidentReport[];
  onUpdateIncidentStatus: (
    incidentId: string,
    status: ClinicalIncidentReport['status'],
    adminReviewNotes: string
  ) => void;
}

export const AdminIncidentReportsPanel: React.FC<AdminIncidentReportsPanelProps> = ({
  incidents,
  onUpdateIncidentStatus,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | ClinicalIncidentReport['status']>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | IncidentCategory>('ALL');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const filtered = incidents.filter((inc) => {
    if (statusFilter !== 'ALL' && inc.status !== statusFilter) return false;
    if (categoryFilter !== 'ALL' && inc.category !== categoryFilter) return false;
    return true;
  });

  const openUrgentCount = incidents.filter((i) => i.status === 'Open — Urgent Review').length;
  const investigatingCount = incidents.filter((i) => i.status === 'Under Investigation').length;
  const resolvedCount = incidents.filter((i) => i.status === 'Resolved & Closed').length;

  return (
    <div className="space-y-4">
      {/* Header & Metrics */}
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Confidential Incident, Needle-Stick &amp; Radiation Exposure Queue
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Restricted to Program Director, Clinical Coordinator &amp; Radiation Safety Officer
              (ALARA / OSHA compliance log).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold tabular-nums">
            <span className="text-rose-600 dark:text-rose-400">{openUrgentCount} Urgent Open</span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-amber-600 dark:text-amber-400">
              {investigatingCount} Investigating
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-emerald-600 dark:text-emerald-400">{resolvedCount} Resolved</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'ALL' | ClinicalIncidentReport['status'])
            }
            className="rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <option value="ALL">All Statuses</option>
            <option value="Open — Urgent Review">Open — Urgent Review</option>
            <option value="Under Investigation">Under Investigation</option>
            <option value="Resolved & Closed">Resolved &amp; Closed</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | IncidentCategory)}
            className="rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
          >
            <option value="ALL">All Incident Categories</option>
            {INCIDENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Incident Cards */}
      <div className="space-y-3">
        {filtered.map((inc) => {
          const draftNote = noteDrafts[inc.id] ?? inc.adminReviewNotes ?? '';
          return (
            <div
              key={inc.id}
              className={`rounded-2xl bg-white dark:bg-[#071c46]/90 border p-4 space-y-3 ${
                inc.status === 'Open — Urgent Review'
                  ? 'border-rose-300 dark:border-rose-500/45'
                  : 'border-slate-200 dark:border-sky-400/25'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                      {inc.id}
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {inc.category}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#041434] text-[11px] font-bold text-sky-700 dark:text-sky-300">
                      {inc.siteCode}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    Date: {inc.incidentDate} · Reported by {inc.reportedByName} (
                    {inc.reportedByRole}) · Preceptor: {inc.involvedPreceptor}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                    inc.status === 'Open — Urgent Review'
                      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/35'
                      : inc.status === 'Under Investigation'
                      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/35'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/35'
                  }`}
                >
                  {inc.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-[#041434]/70 border border-slate-200/80 dark:border-sky-500/20 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Immediate Medical / ALARA Action Taken
                  </div>
                  <p className="text-slate-800 dark:text-slate-200">{inc.immediateActionTaken}</p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#041434]/70 border border-slate-200/80 dark:border-sky-500/20 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Confidential Event Description
                  </div>
                  <p className="text-slate-800 dark:text-slate-200">{inc.description}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) =>
                    setNoteDrafts((prev) => ({ ...prev, [inc.id]: e.target.value }))
                  }
                  placeholder="Enter Program Director / RSO follow-up notes..."
                  className="flex-1 rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateIncidentStatus(inc.id, 'Under Investigation', draftNote)
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 text-[11px] font-bold cursor-pointer"
                  >
                    Investigate
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateIncidentStatus(inc.id, 'Resolved & Closed', draftNote)
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                  >
                    Resolve &amp; Close
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No confidential incident reports match the current filters.
          </div>
        )}
      </div>
    </div>
  );
};
