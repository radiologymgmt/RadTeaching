import React, { useState } from 'react';
import {
  BellRing,
  CalendarClock,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Sliders,
  Trash2,
  UserCog,
} from 'lucide-react';
import {
  ClinicalAppRule,
  ClinicalRoleCode,
  ClinicalSite,
  ProctorProfile,
  RolePermissionConfig,
  ScheduledEvaluationAlert,
  StudentProfile,
} from '../types';

/* ============================================================================
 * 1. ADMIN RULES CREATION PANEL
 * ========================================================================== */
interface AdminRulesConfigPanelProps {
  rules: ClinicalAppRule[];
  onToggleRule: (ruleId: string) => void;
  onCreateRule: (payload: {
    name: string;
    category: ClinicalAppRule['category'];
    condition: string;
    action: string;
  }) => void;
}

export const AdminRulesConfigPanel: React.FC<AdminRulesConfigPanelProps> = ({
  rules,
  onToggleRule,
  onCreateRule,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ClinicalAppRule['category']>('Scheduling');
  const [condition, setCondition] = useState('');
  const [action, setAction] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !condition.trim() || !action.trim()) return;
    onCreateRule({
      name: name.trim(),
      category,
      condition: condition.trim(),
      action: action.trim(),
    });
    setName('');
    setCondition('');
    setAction('');
  };

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Create Clinical Automation Rule</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Define automated scheduling, GPS geofence, ALARA compliance, or evaluation rules.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
              Rule Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Repeat Rate >10% Coaching Trigger"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ClinicalAppRule['category'])}
              className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
            >
              <option value="Scheduling">Scheduling</option>
              <option value="Attendance & GPS">Attendance &amp; GPS</option>
              <option value="Compliance & ALARA">Compliance &amp; ALARA</option>
              <option value="Evaluations">Evaluations</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
              Trigger Condition (IF) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Student repeat exposure rate exceeds 10% across 5+ exams"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
              Automated Action (THEN) *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Flag student for remediation review & alert lead proctor"
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Rule</span>
            </button>
          </div>
        </form>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
        <div className="text-sm font-extrabold text-slate-900 dark:text-white">
          Configured Clinical Rules ({rules.filter((r) => r.enabled).length} Enabled / {rules.length}{' '}
          Total)
        </div>
        <div className="space-y-2.5 text-xs">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">{rule.name}</span>
                  <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-300 text-[10px] font-bold">
                    {rule.category}
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  <strong>IF:</strong> {rule.condition}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  <strong>THEN:</strong> {rule.action}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleRule(rule.id)}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs cursor-pointer shrink-0 ${
                  rule.enabled
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'bg-slate-200 text-slate-600 dark:bg-[#071c46] dark:text-slate-400'
                }`}
              >
                {rule.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. ADMIN USER ROLES PERMISSION MATRIX
 * ========================================================================== */
interface AdminRoleConfigPanelProps {
  rolePermissions: RolePermissionConfig[];
  onToggleRolePermission: (
    roleCode: ClinicalRoleCode,
    field: keyof Omit<RolePermissionConfig, 'roleCode' | 'label'>
  ) => void;
}

const PERMISSION_COLUMNS: Array<{
  key: keyof Omit<RolePermissionConfig, 'roleCode' | 'label'>;
  label: string;
}> = [
  { key: 'canVerifyComps', label: 'Verify Comps' },
  { key: 'canVerifyShifts', label: 'Verify Shifts' },
  { key: 'canDelegateCoveringTech', label: 'Delegate Tech' },
  { key: 'countsTowardRatio', label: '4:1 Ratio Credit' },
  { key: 'canSubmitEvaluations', label: 'Weekly Evals' },
  { key: 'canManageSchedules', label: 'Manage Schedules' },
];

export const AdminRoleConfigPanel: React.FC<AdminRoleConfigPanelProps> = ({
  rolePermissions,
  onToggleRolePermission,
}) => (
  <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-3">
    <div>
      <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
        <UserCog className="w-4 h-4 text-sky-600 dark:text-sky-400" />
        <span>Clinical User Roles &amp; Permissions Matrix ({rolePermissions.length} Roles)</span>
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
        Toggle clinical sign-off, delegation, 4:1 ratio credit, evaluation, and scheduling permissions per role.
      </p>
    </div>

    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-sky-500/20">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="bg-slate-50 dark:bg-[#041434] text-sky-800 dark:text-sky-300 border-b border-slate-200 dark:border-sky-500/20">
            <th className="py-2.5 px-3.5">Role</th>
            {PERMISSION_COLUMNS.map((col) => (
              <th key={col.key} className="py-2.5 px-2.5 text-center whitespace-nowrap">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-sky-500/15">
          {rolePermissions.map((rp) => (
            <tr
              key={rp.roleCode}
              className="hover:bg-slate-50 dark:hover:bg-sky-950/20 transition-colors"
            >
              <td className="py-2.5 px-3.5">
                <div className="font-bold text-slate-900 dark:text-white">{rp.label}</div>
                <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {rp.roleCode}
                </div>
              </td>
              {PERMISSION_COLUMNS.map((col) => {
                const enabled = rp[col.key];
                return (
                  <td key={col.key} className="py-2.5 px-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleRolePermission(rp.roleCode, col.key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                        enabled
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                          : 'bg-slate-100 text-slate-500 dark:bg-[#041434] dark:text-slate-400'
                      }`}
                    >
                      {enabled ? 'Yes' : 'No'}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

/* ============================================================================
 * 3. ADMIN-SCHEDULED PROCTOR CLINICAL EVALUATION ALERTS PANEL
 * ========================================================================== */
interface AdminScheduledEvalAlertsPanelProps {
  alerts: ScheduledEvaluationAlert[];
  clinicalSites: ClinicalSite[];
  students: StudentProfile[];
  proctors: ProctorProfile[];
  onCreateEvalAlert: (payload: {
    title: string;
    startDate: string;
    endDate: string;
    siteId: string;
    cohort: string;
    targetProctorId: string;
    instructions: string;
  }) => void;
  onToggleEvalAlert: (alertId: string) => void;
  onDeleteEvalAlert: (alertId: string) => void;
}

export const AdminScheduledEvalAlertsPanel: React.FC<AdminScheduledEvalAlertsPanelProps> = ({
  alerts,
  clinicalSites,
  students,
  proctors,
  onCreateEvalAlert,
  onToggleEvalAlert,
  onDeleteEvalAlert,
}) => {
  const cohorts = Array.from(new Set(students.map((s) => s.cohort)));
  const [title, setTitle] = useState('Mid-Rotation Clinical Evaluation Window');
  const [startDate, setStartDate] = useState('2026-12-08');
  const [endDate, setEndDate] = useState('2026-12-15');
  const [siteId, setSiteId] = useState('ALL');
  const [cohort, setCohort] = useState(cohorts[0] || 'All Cohorts');
  const [targetProctorId, setTargetProctorId] = useState('ALL');
  const [instructions, setInstructions] = useState(
    'Complete the 5-Point Likert Clinical & Affective Evaluation for all assigned students within this date window.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startDate || !endDate) return;
    onCreateEvalAlert({
      title: title.trim(),
      startDate,
      endDate,
      siteId,
      cohort,
      targetProctorId,
      instructions: instructions.trim(),
    });
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-indigo-200 dark:border-indigo-400/35 shadow-sm dark:shadow-none space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Schedule Proctor Clinical Evaluation Alerts</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Schedule timeframe-specific evaluation windows that immediately display an alert banner in the Proctor Portal.
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200 text-[11px] font-bold inline-flex items-center gap-1">
          <BellRing className="w-3.5 h-3.5" />
          <span>{alerts.filter((a) => a.active).length} Active Alert(s)</span>
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
        <div className="sm:col-span-2 lg:col-span-1">
          <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
            Evaluation Window Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
            Start Date *
          </label>
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
            Due / End Date *
          </label>
          <input
            type="date"
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
            Clinical Site
          </label>
          <select
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
          >
            <option value="ALL">All Clinical Sites</option>
            {clinicalSites
              .filter((s) => s.code !== 'NO_ASSIGNMENT')
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} — {s.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
            Student Cohort
          </label>
          <select
            value={cohort}
            onChange={(e) => setCohort(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
          >
            <option value="All Cohorts">All Cohorts</option>
            {cohorts.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 dark:text-sky-300 mb-1">
            Target Proctor
          </label>
          <select
            value={targetProctorId}
            onChange={(e) => setTargetProctorId(e.target.value)}
            className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
          >
            <option value="ALL">All Assigned Proctors</option>
            {proctors.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name.split(',')[0]} ({p.assignedSite})
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-3 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Evaluation instructions shown to proctors..."
            className="flex-1 min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="px-4 min-h-[38px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Proctor Alert</span>
          </button>
        </div>
      </form>

      {/* Active & Scheduled Windows List */}
      <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-sky-500/20 text-xs">
        {alerts.map((al) => (
          <div
            key={al.id}
            className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="space-y-0.5 min-w-0 flex-1">
              <div className="font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
                <span>{al.title}</span>
                <span className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 font-mono text-[10px] font-bold">
                  {al.startDate} → {al.endDate}
                </span>
                <span className="px-2 py-0.5 rounded bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-[10px] font-bold text-slate-600 dark:text-sky-300">
                  {al.siteCode} · {al.cohort}
                </span>
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300">{al.instructions}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-2">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  Ack&apos;d by {al.acknowledgedByProctorIds.length} proctor(s)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleEvalAlert(al.id)}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer inline-flex items-center gap-1 ${
                  al.active
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                    : 'bg-slate-200 text-slate-600 dark:bg-[#071c46] dark:text-slate-400'
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>{al.active ? 'Active' : 'Paused'}</span>
              </button>
              <button
                type="button"
                onClick={() => onDeleteEvalAlert(al.id)}
                aria-label="Delete alert"
                className="p-1.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
