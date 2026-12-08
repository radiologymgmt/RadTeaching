import React, { useMemo, useState } from 'react';
import { Calendar, Filter, History, RotateCcw, Search } from 'lucide-react';
import { AuditEvent } from '../types';

interface AdminAuditTrailPanelProps {
  variant: 'desktop' | 'mobile';
  auditLogs: AuditEvent[];
}

/** Extract YYYY-MM-DD from either 'YYYY-MM-DD HH:MM:SS EST' or 'MM/DD/YYYY, HH:MM:SS EST' */
function extractAuditIsoDate(timestamp: string): string {
  const isoMatch = timestamp.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];
  const usMatch = timestamp.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (usMatch) {
    const mm = usMatch[1].padStart(2, '0');
    const dd = usMatch[2].padStart(2, '0');
    return `${usMatch[3]}-${mm}-${dd}`;
  }
  return '';
}

export const AdminAuditTrailPanel: React.FC<AdminAuditTrailPanelProps> = ({
  variant,
  auditLogs,
}) => {
  const isMobile = variant === 'mobile';
  const [userFilter, setUserFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [keyword, setKeyword] = useState('');

  const uniqueActors = useMemo(
    () => Array.from(new Set(auditLogs.map((a) => a.actor))).sort(),
    [auditLogs]
  );

  const uniqueActions = useMemo(
    () => Array.from(new Set(auditLogs.map((a) => a.action))).sort(),
    [auditLogs]
  );

  const filteredLogs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return auditLogs.filter((a) => {
      if (userFilter !== 'ALL' && a.actor !== userFilter) return false;
      if (actionFilter !== 'ALL' && a.action !== actionFilter) return false;

      if (startDate || endDate) {
        const logDate = extractAuditIsoDate(a.timestamp);
        if (!logDate) return false;
        if (startDate && logDate < startDate) return false;
        if (endDate && logDate > endDate) return false;
      }

      if (q) {
        const hay = `${a.actor} ${a.role} ${a.action} ${a.target} ${a.details}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [auditLogs, userFilter, actionFilter, startDate, endDate, keyword]);

  const hasFilters =
    userFilter !== 'ALL' ||
    actionFilter !== 'ALL' ||
    Boolean(startDate) ||
    Boolean(endDate) ||
    Boolean(keyword.trim());

  const resetFilters = () => {
    setUserFilter('ALL');
    setActionFilter('ALL');
    setStartDate('');
    setEndDate('');
    setKeyword('');
  };

  return (
    <div
      className={`${
        isMobile ? 'p-4 rounded-2xl' : 'p-5 rounded-2xl'
      } bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none space-y-4`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <History className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <span>
              System Audit Trail ({filteredLogs.length}
              {filteredLogs.length !== auditLogs.length ? ` of ${auditLogs.length}` : ''})
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Immutable compliance event log — filter by user, action type, or date range
          </p>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Filter Controls: User, Action, Date From, Date To, Keyword */}
      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434]/80 border border-slate-200 dark:border-sky-500/20 space-y-2.5 text-xs">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-sky-300">
          <Filter className="w-3.5 h-3.5" />
          <span>Audit Filters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
              User / Actor
            </label>
            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
            >
              <option value="ALL">All Users ({uniqueActors.length})</option>
              {uniqueActors.map((actor) => (
                <option key={actor} value={actor}>
                  {actor}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
              Action
            </label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="w-full min-h-[38px] px-2.5 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
            >
              <option value="ALL">All Actions ({uniqueActions.length})</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
              Date From
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[38px] pl-8 pr-2 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
              Date To
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full min-h-[38px] pl-8 pr-2 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
              Keyword
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Target, details..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="w-full min-h-[38px] pl-8 pr-2.5 rounded-xl bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Audit Records */}
      {filteredLogs.length === 0 ? (
        <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-sky-500/25 text-center text-xs text-slate-500 dark:text-slate-400">
          No audit events match your current user, action, or date filters.
        </div>
      ) : isMobile ? (
        <div className="space-y-2">
          {filteredLogs.map((a) => (
            <div
              key={a.id}
              className="p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-1 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-sky-700 dark:text-sky-300 truncate">
                  {a.action}
                </span>
                <span className="font-mono tabular-nums text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                  {a.timestamp}
                </span>
              </div>
              <div className="text-slate-900 dark:text-white font-semibold">
                {a.actor}{' '}
                <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                  ({a.role})
                </span>{' '}
                → <span className="font-normal text-slate-600 dark:text-slate-300">{a.target}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{a.details}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-sky-500/20">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#041434]/90 text-sky-800 dark:text-sky-300 border-b border-slate-200 dark:border-sky-500/20">
                <th className="py-2.5 px-3.5 whitespace-nowrap">Timestamp</th>
                <th className="py-2.5 px-3.5">User / Role</th>
                <th className="py-2.5 px-3.5">Action</th>
                <th className="py-2.5 px-3.5">Target</th>
                <th className="py-2.5 px-3.5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-sky-500/15">
              {filteredLogs.map((a) => (
                <tr
                  key={a.id}
                  className="hover:bg-slate-50 dark:hover:bg-sky-950/20 transition-colors"
                >
                  <td className="py-2.5 px-3.5 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {a.timestamp}
                  </td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <div className="font-bold text-slate-900 dark:text-white">{a.actor}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{a.role}</div>
                  </td>
                  <td className="py-2.5 px-3.5 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-400/25 font-mono text-[11px] font-bold text-sky-800 dark:text-sky-300">
                      {a.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 font-semibold text-slate-800 dark:text-slate-200">
                    {a.target}
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300 max-w-md">
                    {a.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
