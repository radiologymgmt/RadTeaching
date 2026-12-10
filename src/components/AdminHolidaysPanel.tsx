import React, { useMemo, useState } from 'react';
import {
  CalendarOff,
  CheckCircle2,
  Flag,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { ProgramHoliday } from '../types';

/**
 * Default US Federal / National Holidays (2026–2027) automatically excluded
 * from scheduled clinical rotation days unless toggled off by an Admin.
 */
export const DEFAULT_NATIONAL_HOLIDAYS: ProgramHoliday[] = [
  // 2026
  { id: 'HOL-2026-NYD', name: "New Year's Day", date: '2026-01-01', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-MLK', name: 'Martin Luther King Jr. Day', date: '2026-01-19', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-PRES', name: "Presidents' Day", date: '2026-02-16', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-MEM', name: 'Memorial Day', date: '2026-05-25', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-JUNE', name: 'Juneteenth National Independence Day', date: '2026-06-19', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-IND', name: 'Independence Day (Observed)', date: '2026-07-03', endDate: '2026-07-04', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-LAB', name: 'Labor Day', date: '2026-09-07', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-COL', name: 'Columbus Day / Indigenous Peoples’ Day', date: '2026-10-12', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-VET', name: 'Veterans Day', date: '2026-11-11', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-THX', name: 'Thanksgiving Day', date: '2026-11-26', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2026-XMAS', name: 'Christmas Day', date: '2026-12-25', category: 'Federal / National Holiday', enabled: true, isNational: true },
  // 2027
  { id: 'HOL-2027-NYD', name: "New Year's Day", date: '2027-01-01', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-MLK', name: 'Martin Luther King Jr. Day', date: '2027-01-18', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-PRES', name: "Presidents' Day", date: '2027-02-15', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-MEM', name: 'Memorial Day', date: '2027-05-31', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-JUNE', name: 'Juneteenth National Independence Day', date: '2027-06-18', endDate: '2027-06-19', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-IND', name: 'Independence Day (Observed)', date: '2027-07-05', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-LAB', name: 'Labor Day', date: '2027-09-06', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-COL', name: 'Columbus Day / Indigenous Peoples’ Day', date: '2027-10-11', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-VET', name: 'Veterans Day', date: '2027-11-11', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-THX', name: 'Thanksgiving Day', date: '2027-11-25', category: 'Federal / National Holiday', enabled: true, isNational: true },
  { id: 'HOL-2027-XMAS', name: 'Christmas Day (Observed)', date: '2027-12-24', endDate: '2027-12-25', category: 'Federal / National Holiday', enabled: true, isNational: true },
];

interface AdminHolidaysPanelProps {
  holidays: ProgramHoliday[];
  onCreateHoliday: (payload: {
    name: string;
    date: string;
    endDate?: string;
    category: ProgramHoliday['category'];
    notes?: string;
  }) => void;
  onToggleHoliday: (holidayId: string) => void;
  onDeleteHoliday: (holidayId: string) => void;
}

export const AdminHolidaysPanel: React.FC<AdminHolidaysPanelProps> = ({
  holidays,
  onCreateHoliday,
  onToggleHoliday,
  onDeleteHoliday,
}) => {
  const [name, setName] = useState('');
  const [date, setDate] = useState('2026-12-24');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState<ProgramHoliday['category']>('Academic Break');
  const [notes, setNotes] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('ALL');

  const years = useMemo(
    () => Array.from(new Set(holidays.map((h) => h.date.slice(0, 4)))).sort(),
    [holidays]
  );

  const visibleHolidays = useMemo(
    () =>
      holidays
        .filter((h) => yearFilter === 'ALL' || h.date.startsWith(yearFilter))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [holidays, yearFilter]
  );

  const nationalList = visibleHolidays.filter((h) => h.isNational);
  const customList = visibleHolidays.filter((h) => !h.isNational);
  const activeExcludedCount = holidays.filter((h) => h.enabled).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;
    const cleanEnd = endDate && endDate >= date ? endDate : undefined;
    onCreateHoliday({
      name: name.trim(),
      date,
      endDate: cleanEnd,
      category,
      notes: notes.trim() || undefined,
    });
    setName('');
    setEndDate('');
    setNotes('');
  };

  const inputClass =
    'w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs text-slate-900 dark:text-white';
  const labelClass = 'block text-[11px] font-bold text-slate-700 dark:text-sky-300 mb-1';

  return (
    <div className="space-y-5">
      {/* Custom Holiday / Day-Off Builder */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarOff className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Holiday &amp; Schedule Exclusion Builder</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Enabled National Holidays and custom days off are automatically excluded from student &amp; proctor clinical schedules.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 text-xs font-extrabold text-emerald-800 dark:text-emerald-200 inline-flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{activeExcludedCount} Excluded Date(s) Active</span>
          </span>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className={labelClass}>Holiday / Day-Off Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Winter Clinical Recess, Spring Break, In-Service Day"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Start Date *</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className={labelClass}>End Date (Optional Multi-Day)</label>
            <input
              type="date"
              min={date}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className={labelClass}>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ProgramHoliday['category'])}
              className={inputClass}
            >
              <option value="Academic Break">Academic Break</option>
              <option value="Clinical Site Closure">Clinical Site Closure</option>
              <option value="Custom Day Off">Custom Day Off</option>
              <option value="Federal / National Holiday">Federal / National Holiday</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g. No clinical attendance required across all affiliate sites"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full min-h-[38px] px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Day Off</span>
            </button>
          </div>
        </form>
      </div>

      {/* Year Filter + Custom Days Off + National Holidays */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Flag className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>Configured Holidays &amp; Program Days Off ({visibleHolidays.length})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setYearFilter('ALL')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                yearFilter === 'ALL'
                  ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                  : 'bg-slate-100 text-slate-600 dark:bg-[#041434] dark:text-slate-300'
              }`}
            >
              All Years
            </button>
            {years.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setYearFilter(yr)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  yearFilter === yr
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                    : 'bg-slate-100 text-slate-600 dark:bg-[#041434] dark:text-slate-300'
                }`}
              >
                {yr}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Added Holidays */}
        {customList.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Custom Days Off &amp; Academic Breaks ({customList.length})
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
              {customList.map((hol) => (
                <div
                  key={hol.id}
                  className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-200 dark:border-indigo-400/30 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {hol.name}
                    </div>
                    <div className="font-mono text-[11px] text-indigo-800 dark:text-indigo-300 font-bold">
                      {hol.date}
                      {hol.endDate && hol.endDate !== hol.date ? ` → ${hol.endDate}` : ''} ·{' '}
                      {hol.category}
                    </div>
                    {hol.notes && (
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                        {hol.notes}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleHoliday(hol.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] cursor-pointer ${
                        hol.enabled
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                          : 'bg-slate-200 text-slate-600 dark:bg-[#041434] dark:text-slate-400'
                      }`}
                    >
                      {hol.enabled ? 'Excluded' : 'Included'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteHoliday(hol.id)}
                      aria-label={`Delete ${hol.name}`}
                      className="p-1.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-slate-500 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* National Holidays */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            US National / Federal Holidays ({nationalList.length})
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
            {nationalList.map((hol) => (
              <div
                key={hol.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white truncate">
                    {hol.name}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {hol.date}
                    {hol.endDate && hol.endDate !== hol.date ? ` → ${hol.endDate}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleHoliday(hol.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer shrink-0 ${
                    hol.enabled
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                      : 'bg-slate-200 text-slate-600 dark:bg-[#071c46] dark:text-slate-400'
                  }`}
                >
                  {hol.enabled && <CheckCircle2 className="w-3 h-3" />}
                  <span>{hol.enabled ? 'Excluded' : 'Included'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
