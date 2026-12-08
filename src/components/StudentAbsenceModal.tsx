import React, { useState } from 'react';
import { AlertTriangle, Bell, Mail, X } from 'lucide-react';
import { ScheduleEvent } from '../types';

interface StudentAbsenceModalProps {
  event: ScheduleEvent | null;
  onClose: () => void;
  onConfirmAbsence: (eventId: string, reason: string, notes: string) => void;
}

const ABSENCE_REASONS = [
  'Illness / Medical Absence',
  'Family / Personal Emergency',
  'Transportation / Weather Disruption',
  'Approved Program Excused Leave',
];

export const StudentAbsenceModal: React.FC<StudentAbsenceModalProps> = ({
  event,
  onClose,
  onConfirmAbsence,
}) => {
  const [reason, setReason] = useState(ABSENCE_REASONS[0]);
  const [notes, setNotes] = useState('');

  if (!event) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmAbsence(event.id, reason, notes.trim());
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-400/35 shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-sky-500/20 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Report Unable to Attend</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {event.dayLabel} · <strong>{event.siteCode}</strong> ({event.shiftTime})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#041434] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-500/35 text-xs text-amber-900 dark:text-amber-100 space-y-1.5">
          <div className="font-bold flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span>Automated Clinical Notifications &amp; Hour Bank Sync</span>
          </div>
          <ul className="list-disc pl-4 space-y-0.5 text-[11px] opacity-90">
            <li>Marks your shift as <strong>Absent</strong> on the rotation schedule.</li>
            <li>Triggers an immediate in-app alert in the Proctor Portal.</li>
            <li className="flex items-center gap-1">
              <Mail className="w-3 h-3 inline shrink-0" /> Dispatches <strong>STUDENT_ABSENCE_ALERT</strong> email via Admin rules.
            </li>
            <li>Logs a <strong>Missed Assigned Day</strong> so you can request a Make-Up Shift in your Clinical Hour Bank.</li>
          </ul>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
            Absence Reason
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-semibold text-slate-900 dark:text-white"
          >
            {ABSENCE_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
            Optional Details for Proctor &amp; Coordinator
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Notified charge tech at 06:30; requesting weekend make-up..."
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white"
          />
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-rose-600 hover:bg-rose-700 cursor-pointer shadow-sm"
          >
            Confirm Absence &amp; Notify
          </button>
        </div>
      </form>
    </div>
  );
};
