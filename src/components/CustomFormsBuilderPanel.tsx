import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import {
  ClinicalSite,
  CustomClinicalForm,
  CustomFormField,
  CustomFormFieldType,
  CustomFormSubmission,
} from '../types';

interface AdminCustomFormsBuilderPanelProps {
  clinicalSites: ClinicalSite[];
  customForms: CustomClinicalForm[];
  submissions: CustomFormSubmission[];
  onCreateCustomForm: (payload: {
    title: string;
    category: CustomClinicalForm['category'];
    targetAudience: CustomClinicalForm['targetAudience'];
    siteCode: string;
    description: string;
    fields: CustomFormField[];
  }) => void;
  onToggleFormActive: (formId: string) => void;
}

export const AdminCustomFormsBuilderPanel: React.FC<AdminCustomFormsBuilderPanelProps> = ({
  clinicalSites,
  customForms,
  submissions,
  onCreateCustomForm,
  onToggleFormActive,
}) => {
  const activeSites = clinicalSites.filter((s) => !s.archived);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CustomClinicalForm['category']>('Safety Screening');
  const [targetAudience, setTargetAudience] =
    useState<CustomClinicalForm['targetAudience']>('Student');
  const [siteCode, setSiteCode] = useState('ALL');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<CustomFormField[]>([
    {
      id: 'fld-draft-1',
      label: 'I confirm all clinical safety screening items have been verified prior to entering the suite.',
      type: 'checkbox',
      required: true,
    },
    {
      id: 'fld-draft-2',
      label: 'Electronic Signature (Full Name)',
      type: 'signature',
      required: true,
    },
  ]);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<CustomFormFieldType>('checkbox');
  const [newFieldRequired, setNewFieldRequired] = useState(true);
  const [createdBanner, setCreatedBanner] = useState(false);

  const handleAddField = () => {
    if (!newFieldLabel.trim()) return;
    setFields((prev) => [
      ...prev,
      {
        id: `fld-${Date.now()}-${prev.length + 1}`,
        label: newFieldLabel.trim(),
        type: newFieldType,
        required: newFieldRequired,
      },
    ]);
    setNewFieldLabel('');
  };

  const handleRemoveField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
  };

  const handlePublishForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || fields.length === 0) return;
    onCreateCustomForm({
      title: title.trim(),
      category,
      targetAudience,
      siteCode,
      description: description.trim() || 'Program-issued electronic clinical checklist.',
      fields,
    });
    setTitle('');
    setDescription('');
    setCreatedBanner(true);
    setTimeout(() => setCreatedBanner(false), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Builder Card */}
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <FilePlus2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Custom Electronic Checklist &amp; Form Builder
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Build MRI Safety Screenings, Site Orientation Checklists, or Fluoroscopy Observation
              Sign-Offs and push them directly to Student and/or Proctor portals.
            </p>
          </div>
          <span className="text-xs font-bold text-sky-700 dark:text-sky-300 tabular-nums">
            {customForms.length} Forms · {submissions.length} Submissions
          </span>
        </div>

        <form onSubmit={handlePublishForm} className="space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Checklist / Form Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Interventional Radiology Sterile Field Orientation"
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CustomClinicalForm['category'])}
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="Safety Screening">Safety Screening</option>
                <option value="Site Orientation">Site Orientation</option>
                <option value="Observation Sign-Off">Observation Sign-Off</option>
                <option value="Compliance">Compliance</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Push To Role
              </label>
              <select
                value={targetAudience}
                onChange={(e) =>
                  setTargetAudience(e.target.value as CustomClinicalForm['targetAudience'])
                }
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="Student">Students</option>
                <option value="Proctor">Proctors</option>
                <option value="Both">Students &amp; Proctors</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Site Scope
              </label>
              <select
                value={siteCode}
                onChange={(e) => setSiteCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="ALL">All Clinical Sites</option>
                {activeSites.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.code} — {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Instructions / Purpose
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief instructions shown above the electronic checklist..."
                className="w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Dynamic Fields Builder */}
          <div className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3 space-y-2.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Form Fields ({fields.length})
            </div>

            <div className="space-y-1.5">
              {fields.map((fld, idx) => (
                <div
                  key={fld.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-500 dark:text-slate-400 mr-1.5 tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {fld.label}
                    </span>
                    <span className="ml-2 text-[10px] font-bold uppercase text-sky-700 dark:text-sky-300">
                      [{fld.type.replace('_', '/')}]
                    </span>
                    {fld.required && (
                      <span className="ml-1 text-[10px] text-rose-600 dark:text-rose-400 font-bold">
                        *Required
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveField(fld.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    title="Remove field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
              <input
                type="text"
                value={newFieldLabel}
                onChange={(e) => setNewFieldLabel(e.target.value)}
                placeholder="Add checklist prompt or question..."
                className="sm:col-span-6 rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-3 py-1.5 text-xs text-slate-900 dark:text-white"
              />
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as CustomFormFieldType)}
                className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-sky-500/30 bg-white dark:bg-[#071c46] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              >
                <option value="checkbox">Checkbox</option>
                <option value="yes_no">Yes / No</option>
                <option value="text">Text Field</option>
                <option value="signature">E-Signature</option>
              </select>
              <label className="sm:col-span-1 flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={newFieldRequired}
                  onChange={(e) => setNewFieldRequired(e.target.checked)}
                />
                Req
              </label>
              <button
                type="button"
                onClick={handleAddField}
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-slate-800 dark:bg-sky-700 hover:bg-slate-900 dark:hover:bg-sky-600 text-white px-2.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Field
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {createdBanner ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Custom form published and pushed to target portals.
              </span>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Published forms appear immediately in Student More Modules &amp; Proctor Comps
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Publish &amp; Push Form
            </button>
          </div>
        </form>
      </div>

      {/* Published Forms & Live Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Published Electronic Forms ({customForms.length})
          </h4>
          <div className="space-y-2">
            {customForms.map((form) => {
              const count = submissions.filter((s) => s.formId === form.id).length;
              return (
                <div
                  key={form.id}
                  className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {form.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {form.category} · Audience: <strong>{form.targetAudience}</strong> · Site:{' '}
                      {form.siteCode} · {form.fields.length} fields · {count} submitted
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFormActive(form.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      form.active
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30'
                        : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                    }`}
                  >
                    {form.active ? 'Active' : 'Paused'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Recent Completed Form Submissions ({submissions.length})
          </h4>
          <div className="space-y-2">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/75 dark:bg-[#041434]/60 p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {sub.formTitle}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    Signed &amp; Verified
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {sub.submittedByName} ({sub.submittedByRole}) · {sub.submittedAt}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface AssignedCustomFormsPanelProps {
  role: 'Student' | 'Proctor';
  userId: string;
  userName: string;
  customForms: CustomClinicalForm[];
  submissions: CustomFormSubmission[];
  onSubmitCustomForm: (payload: {
    formId: string;
    formTitle: string;
    submittedByRole: 'Student' | 'Proctor';
    submittedById: string;
    submittedByName: string;
    responses: Record<string, string | boolean>;
  }) => void;
}

export const AssignedCustomFormsPanel: React.FC<AssignedCustomFormsPanelProps> = ({
  role,
  userId,
  userName,
  customForms,
  submissions,
  onSubmitCustomForm,
}) => {
  const targetedForms = customForms.filter(
    (f) => f.active && (f.targetAudience === role || f.targetAudience === 'Both')
  );
  const [selectedFormId, setSelectedFormId] = useState<string>(targetedForms[0]?.id ?? '');
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [justSubmittedId, setJustSubmittedId] = useState<string | null>(null);

  const activeForm = targetedForms.find((f) => f.id === selectedFormId) || targetedForms[0];

  const mySubmissions = submissions.filter((s) => s.submittedById === userId);
  const isCompleted = (formId: string) => mySubmissions.some((s) => s.formId === formId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeForm) return;
    onSubmitCustomForm({
      formId: activeForm.id,
      formTitle: activeForm.title,
      submittedByRole: role,
      submittedById: userId,
      submittedByName: userName,
      responses: { ...answers },
    });
    setJustSubmittedId(activeForm.id);
    setAnswers({});
    setTimeout(() => setJustSubmittedId(null), 3000);
  };

  if (targetedForms.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-5 text-center text-xs text-slate-500 dark:text-slate-400">
        No active custom electronic checklists assigned to your portal.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Assigned Clinical Electronic Checklists &amp; Forms ({targetedForms.length})
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {targetedForms.map((form) => {
            const done = isCompleted(form.id);
            const selected = activeForm?.id === form.id;
            return (
              <button
                key={form.id}
                type="button"
                onClick={() => {
                  setSelectedFormId(form.id);
                  setAnswers({});
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                  selected
                    ? 'bg-sky-600 border-sky-600 text-white'
                    : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/25 text-slate-700 dark:text-slate-300'
                }`}
              >
                {done ? '✓ ' : ''}
                {form.title}
              </button>
            );
          })}
        </div>
      </div>

      {activeForm && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="rounded-xl bg-slate-50/80 dark:bg-[#041434]/60 border border-slate-200 dark:border-sky-500/20 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {activeForm.title}
              </div>
              <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                {activeForm.category} · Site: {activeForm.siteCode}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {activeForm.description}
            </p>
          </div>

          <div className="space-y-2.5">
            {activeForm.fields.map((fld) => (
              <div
                key={fld.id}
                className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-white dark:bg-[#071c46]/60 p-3"
              >
                {fld.type === 'checkbox' && (
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-800 dark:text-slate-200">
                    <input
                      type="checkbox"
                      required={fld.required}
                      checked={Boolean(answers[fld.id])}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [fld.id]: e.target.checked }))
                      }
                      className="mt-0.5"
                    />
                    <span>
                      {fld.label}{' '}
                      {fld.required && <span className="text-rose-500 font-bold">*</span>}
                    </span>
                  </label>
                )}

                {fld.type === 'yes_no' && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {fld.label}{' '}
                      {fld.required && <span className="text-rose-500 font-bold">*</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      {['Yes', 'No'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswers((prev) => ({ ...prev, [fld.id]: opt }))}
                          className={`px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                            answers[fld.id] === opt
                              ? 'bg-sky-600 border-sky-600 text-white'
                              : 'bg-slate-50 dark:bg-[#041434] border-slate-300 dark:border-sky-500/30 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {(fld.type === 'text' || fld.type === 'signature') && (
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {fld.label}{' '}
                      {fld.required && <span className="text-rose-500 font-bold">*</span>}
                    </label>
                    <input
                      type="text"
                      required={fld.required}
                      value={String(answers[fld.id] ?? '')}
                      onChange={(e) =>
                        setAnswers((prev) => ({ ...prev, [fld.id]: e.target.value }))
                      }
                      placeholder={
                        fld.type === 'signature'
                          ? `Type full legal name (${userName}) to electronically sign`
                          : 'Enter response...'
                      }
                      className={`w-full rounded-lg border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] px-3 py-2 text-xs text-slate-900 dark:text-white ${
                        fld.type === 'signature' ? 'font-serif italic' : ''
                      }`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {justSubmittedId === activeForm.id ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Checklist signed and recorded in Admin compliance log.
              </span>
            ) : isCompleted(activeForm.id) ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                Previously completed — you may submit a fresh update if required.
              </span>
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Electronic signature timestamped on submission
              </span>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Sign &amp; Submit Checklist
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
