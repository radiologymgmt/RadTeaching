import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  Users,
} from 'lucide-react';
import { ARRT_PASSING_PERCENT, QUIZ_CATEGORIES } from '../data/arrtQuizQuestions';
import { QuizAttempt, QuizCategory, QuizQuestion, StudentProfile } from '../types';

interface AdminQuizReportsPanelProps {
  attempts: QuizAttempt[];
  questions: QuizQuestion[];
  students: StudentProfile[];
}

function escapeCsvCell(value: string | number | boolean | undefined): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

export const AdminQuizReportsPanel: React.FC<AdminQuizReportsPanelProps> = ({
  attempts,
  questions,
  students,
}) => {
  const [studentFilter, setStudentFilter] = useState<string>('ALL');
  const [cohortFilter, setCohortFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'All' | QuizCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PASS' | 'REVIEW'>('ALL');
  const [dateRange, setDateRange] = useState<'all' | '7d' | '30d'>('all');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);

  const cohorts = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => s.cohort && set.add(s.cohort));
    attempts.forEach((a) => a.cohort && set.add(a.cohort));
    return Array.from(set).sort();
  }, [students, attempts]);

  const studentChoices = useMemo(() => {
    const map = new Map<string, string>();
    students.forEach((s) => map.set(s.id, s.name));
    attempts.forEach((a) => {
      if (!map.has(a.studentId)) map.set(a.studentId, a.studentName);
    });
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [students, attempts]);

  const filteredAttempts = useMemo(() => {
    const now = Date.now();
    const cutoffMs =
      dateRange === '7d'
        ? now - 7 * 24 * 60 * 60 * 1000
        : dateRange === '30d'
        ? now - 30 * 24 * 60 * 60 * 1000
        : 0;

    return attempts
      .filter((att) => {
        if (studentFilter !== 'ALL' && att.studentId !== studentFilter) return false;
        if (cohortFilter !== 'ALL' && (att.cohort || '') !== cohortFilter) return false;
        if (categoryFilter !== 'ALL' && att.categoryFilter !== categoryFilter) return false;
        if (statusFilter === 'PASS' && !att.passed) return false;
        if (statusFilter === 'REVIEW' && att.passed) return false;
        if (cutoffMs > 0) {
          const ts = Date.parse(att.completedAt);
          if (!Number.isNaN(ts) && ts < cutoffMs) return false;
        }
        return true;
      })
      .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  }, [attempts, studentFilter, cohortFilter, categoryFilter, statusFilter, dateRange]);

  const summary = useMemo(() => {
    const totalAttempts = filteredAttempts.length;
    const uniqueStudents = new Set(filteredAttempts.map((a) => a.studentId)).size;
    const avgScore =
      totalAttempts > 0
        ? Math.round(
            filteredAttempts.reduce((acc, a) => acc + a.scorePercent, 0) / totalAttempts
          )
        : 0;
    const passedCount = filteredAttempts.filter((a) => a.passed).length;
    const passRate = totalAttempts > 0 ? Math.round((passedCount / totalAttempts) * 100) : 0;

    const domainTotals: Record<QuizCategory, { correct: number; total: number }> = {
      'Patient Care': { correct: 0, total: 0 },
      Safety: { correct: 0, total: 0 },
      'Image Production': { correct: 0, total: 0 },
      Procedures: { correct: 0, total: 0 },
    };

    filteredAttempts.forEach((att) => {
      att.domainBreakdown.forEach((d) => {
        if (domainTotals[d.category]) {
          domainTotals[d.category].correct += d.correct;
          domainTotals[d.category].total += d.total;
        }
      });
    });

    const domains = QUIZ_CATEGORIES.map((category) => {
      const { correct, total } = domainTotals[category];
      return {
        category,
        correct,
        total,
        percentage: total > 0 ? Math.round((correct / total) * 100) : null,
      };
    });

    const scoredDomains = domains.filter((d) => d.percentage !== null);
    const weakestDomain =
      scoredDomains.length > 0
        ? scoredDomains.reduce((min, cur) =>
            (cur.percentage ?? 100) < (min.percentage ?? 100) ? cur : min
          )
        : null;

    return { totalAttempts, uniqueStudents, avgScore, passRate, domains, weakestDomain };
  }, [filteredAttempts]);

  // Per-student rollup
  const studentRollups = useMemo(() => {
    const map = new Map<
      string,
      {
        studentId: string;
        studentName: string;
        cohort: string;
        attempts: QuizAttempt[];
      }
    >();

    filteredAttempts.forEach((att) => {
      const existing = map.get(att.studentId);
      if (existing) {
        existing.attempts.push(att);
      } else {
        map.set(att.studentId, {
          studentId: att.studentId,
          studentName: att.studentName,
          cohort: att.cohort || 'Unassigned',
          attempts: [att],
        });
      }
    });

    return Array.from(map.values())
      .map((entry) => {
        const count = entry.attempts.length;
        const avg = Math.round(
          entry.attempts.reduce((acc, a) => acc + a.scorePercent, 0) / count
        );
        const best = Math.round(Math.max(...entry.attempts.map((a) => a.scorePercent)));
        const latest = entry.attempts[0];
        const passRate = Math.round(
          (entry.attempts.filter((a) => a.passed).length / count) * 100
        );
        const domainMap: Record<QuizCategory, { c: number; t: number }> = {
          'Patient Care': { c: 0, t: 0 },
          Safety: { c: 0, t: 0 },
          'Image Production': { c: 0, t: 0 },
          Procedures: { c: 0, t: 0 },
        };
        entry.attempts.forEach((a) =>
          a.domainBreakdown.forEach((d) => {
            if (domainMap[d.category]) {
              domainMap[d.category].c += d.correct;
              domainMap[d.category].t += d.total;
            }
          })
        );
        return {
          ...entry,
          count,
          avg,
          best,
          latest,
          passRate,
          domainMap,
        };
      })
      .sort((a, b) => a.avg - b.avg); // Lowest avg first so instructors immediately spot students needing support
  }, [filteredAttempts]);

  // Most missed questions analytics
  const mostMissedQuestions = useMemo(() => {
    const stats = new Map<string, { missed: number; total: number }>();
    filteredAttempts.forEach((att) => {
      att.answers.forEach((ans) => {
        const cur = stats.get(ans.questionId) || { missed: 0, total: 0 };
        cur.total += 1;
        if (!ans.isCorrect) cur.missed += 1;
        stats.set(ans.questionId, cur);
      });
    });

    const qLookup = new Map<string, QuizQuestion>();
    questions.forEach((q) => qLookup.set(q.id, q));

    return Array.from(stats.entries())
      .filter(([, s]) => s.missed > 0)
      .map(([questionId, s]) => ({
        questionId,
        question: qLookup.get(questionId),
        missed: s.missed,
        total: s.total,
        missRate: Math.round((s.missed / s.total) * 100),
      }))
      .sort((a, b) => b.missRate - a.missRate || b.missed - a.missed)
      .slice(0, 8);
  }, [filteredAttempts, questions]);

  const handleExportCsv = () => {
    const headers = [
      'Attempt ID',
      'Student Name',
      'Student ID',
      'Cohort',
      'Completed At',
      'Mode',
      'Domain Filter',
      'Correct',
      'Total Questions',
      'Score (%)',
      'Status',
      'Duration (s)',
      'Patient Care (%)',
      'Safety (%)',
      'Image Production (%)',
      'Procedures (%)',
    ];

    const rows = filteredAttempts.map((att) => {
      const pct = (cat: QuizCategory) => {
        const found = att.domainBreakdown.find((d) => d.category === cat);
        return found ? found.percentage : '';
      };
      return [
        att.id,
        att.studentName,
        att.studentId,
        att.cohort || '',
        att.completedAt,
        att.mode,
        att.categoryFilter,
        att.correctCount,
        att.totalQuestions,
        att.scorePercent,
        att.passed ? 'Pass' : 'Needs Review',
        att.durationSeconds,
        pct('Patient Care'),
        pct('Safety'),
        pct('Image Production'),
        pct('Procedures'),
      ]
        .map(escapeCsvCell)
        .join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `radteaching-arrt-quiz-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdfReport = () => {
    const win = window.open('', '_blank', 'width=960,height=780');
    if (!win) {
      window.print();
      return;
    }
    const rowsHtml = studentRollups
      .map(
        (s) => `
      <tr>
        <td><strong>${s.studentName}</strong><br/><span style="color:#64748b;font-size:11px">${s.studentId} · ${s.cohort}</span></td>
        <td>${s.count}</td>
        <td><strong>${s.avg}%</strong></td>
        <td>${s.best}%</td>
        <td>${s.latest.scorePercent}%</td>
        <td>${s.passRate}%</td>
        <td>${QUIZ_CATEGORIES.map((c) => {
          const d = s.domainMap[c];
          return `${c.split(' ')[0]}: ${d.t > 0 ? Math.round((d.c / d.t) * 100) + '%' : '—'}`;
        }).join(' · ')}</td>
      </tr>`
      )
      .join('');

    win.document.write(`<!doctype html>
<html>
<head>
  <title>RadTeaching ARRT Quiz Readiness Report</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 28px; }
    h1 { margin: 0 0 4px; font-size: 20px; }
    .sub { color: #475569; font-size: 12px; margin-bottom: 18px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; }
    .kpi-val { font-size: 20px; font-weight: 700; color: #0284c7; }
    .kpi-lbl { font-size: 11px; color: #475569; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
    th { background: #f1f5f9; font-weight: 700; }
  </style>
</head>
<body>
  <h1>RADMANAGEMENT LLC · RadTeaching ARRT Registry Quiz Report</h1>
  <div class="sub">Generated ${new Date().toLocaleString()} · Passing Benchmark ≥ ${ARRT_PASSING_PERCENT}% · Filtered Attempts: ${summary.totalAttempts}</div>
  <div class="kpis">
    <div class="kpi"><div class="kpi-val">${summary.totalAttempts}</div><div class="kpi-lbl">Quiz Attempts</div></div>
    <div class="kpi"><div class="kpi-val">${summary.uniqueStudents}</div><div class="kpi-lbl">Students Tested</div></div>
    <div class="kpi"><div class="kpi-val">${summary.avgScore}%</div><div class="kpi-lbl">Program Average</div></div>
    <div class="kpi"><div class="kpi-val">${summary.passRate}%</div><div class="kpi-lbl">Benchmark Pass Rate</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Student</th><th>Attempts</th><th>Avg Score</th><th>Best</th><th>Latest</th><th>Pass Rate</th><th>Domain Mastery</th>
      </tr>
    </thead>
    <tbody>${rowsHtml || '<tr><td colspan="7">No quiz attempts match the current filters.</td></tr>'}</tbody>
  </table>
</body>
</html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="space-y-5">
      {/* Header & Export Actions */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-500" />
              ARRT Quiz Results &amp; Student Readiness Reports
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Analyze student quiz performance across all 4 ARRT domains, identify commonly missed items, and export CSV or PDF reports.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[40px] px-3.5 rounded-xl border border-slate-300 dark:border-sky-500/30 bg-slate-50 dark:bg-[#041434] text-xs font-extrabold text-slate-800 dark:text-sky-200 inline-flex items-center gap-1.5 hover:border-sky-500 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handlePrintPdfReport}
              className="min-h-[40px] px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF Report
            </button>
          </div>
        </div>

        {/* Report Filters */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100 dark:border-sky-500/15">
          <select
            value={studentFilter}
            onChange={(e) => setStudentFilter(e.target.value)}
            className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All Students ({studentChoices.length})</option>
            {studentChoices.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={cohortFilter}
            onChange={(e) => setCohortFilter(e.target.value)}
            className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All Cohorts</option>
            {cohorts.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | 'All' | QuizCategory)}
            className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">Any Quiz Scope</option>
            <option value="All">Full Multi-Domain</option>
            {QUIZ_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c} Only
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'PASS' | 'REVIEW')}
            className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">Pass &amp; Needs Review</option>
            <option value="PASS">Passed (≥ {ARRT_PASSING_PERCENT}%)</option>
            <option value="REVIEW">Needs Review (&lt; {ARRT_PASSING_PERCENT}%)</option>
          </select>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as 'all' | '7d' | '30d')}
            className="min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Time</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Total Attempts
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {summary.totalAttempts}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Students Tested
            </div>
            <div className="text-2xl font-extrabold text-sky-600 dark:text-sky-400 mt-0.5">
              {summary.uniqueStudents}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Program Average
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {summary.totalAttempts > 0 ? `${summary.avgScore}%` : '—'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Pass Rate (≥ {ARRT_PASSING_PERCENT}%)
            </div>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {summary.totalAttempts > 0 ? `${summary.passRate}%` : '—'}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 col-span-2 lg:col-span-1">
            <div className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Lowest Domain
            </div>
            <div className="text-sm font-extrabold text-amber-600 dark:text-amber-400 mt-1">
              {summary.weakestDomain
                ? `${summary.weakestDomain.category} (${summary.weakestDomain.percentage}%)`
                : 'No data yet'}
            </div>
          </div>
        </div>
      </div>

      {/* Cohort ARRT Domain Accuracy Bars */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-3">
        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Cohort Accuracy by Official ARRT Domain
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {summary.domains.map((d) => (
            <div
              key={d.category}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="text-slate-800 dark:text-white">{d.category}</span>
                <span
                  className={
                    d.percentage === null
                      ? 'text-slate-400'
                      : d.percentage >= ARRT_PASSING_PERCENT
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }
                >
                  {d.percentage !== null ? `${d.percentage}%` : '—'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${
                    d.percentage !== null && d.percentage >= ARRT_PASSING_PERCENT
                      ? 'bg-emerald-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${d.percentage ?? 0}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {d.total > 0 ? `${d.correct} / ${d.total} responses correct` : 'No responses yet'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Student Results Table */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-3">
        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-sky-500" />
          Student Quiz Performance Breakdown ({studentRollups.length} Students)
        </h4>

        {studentRollups.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-slate-50 dark:bg-[#041434] border border-dashed border-slate-300 dark:border-sky-500/25 text-xs text-slate-500 dark:text-slate-400">
            No student quiz attempts match the selected filters yet. Once students submit quizzes in the ARRT Quiz tab, their scores and domain analytics appear here immediately.
          </div>
        ) : (
          <div className="space-y-2.5">
            {studentRollups.map((row) => {
              const isOpen = expandedStudentId === row.studentId;
              return (
                <div
                  key={row.studentId}
                  className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/70 dark:bg-[#041434]/80 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedStudentId(isOpen ? null : row.studentId)}
                    className="w-full p-4 text-left flex flex-wrap items-center justify-between gap-3 hover:bg-slate-100/70 dark:hover:bg-sky-500/10 cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {row.studentName}
                        </span>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {row.studentId}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300">
                          {row.cohort}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {QUIZ_CATEGORIES.map((c) => {
                          const d = row.domainMap[c];
                          const pct = d.t > 0 ? Math.round((d.c / d.t) * 100) : null;
                          return (
                            <span
                              key={c}
                              className="text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                            >
                              {c}:{' '}
                              <strong
                                className={
                                  pct === null
                                    ? 'text-slate-400'
                                    : pct >= ARRT_PASSING_PERCENT
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-amber-600 dark:text-amber-400'
                                }
                              >
                                {pct !== null ? `${pct}%` : '—'}
                              </strong>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <div className="text-base font-extrabold text-slate-900 dark:text-white">
                          Avg {row.avg}%
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {row.count} attempts · Best {row.best}% · Pass {row.passRate}%
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-sky-500/15 space-y-2">
                      {row.attempts.map((att) => (
                        <div
                          key={att.id}
                          className="p-3 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 flex flex-wrap items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <span className="font-extrabold text-slate-900 dark:text-white mr-2">
                              {att.scorePercent}% ({att.correctCount}/{att.totalQuestions})
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase mr-2 ${
                                att.passed
                                  ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {att.passed ? 'Pass' : 'Needs Review'}
                            </span>
                            <span className="text-sky-700 dark:text-sky-300 font-semibold">
                              {att.mode} · {att.categoryFilter}
                            </span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            {new Date(att.completedAt).toLocaleString()} · {formatDuration(att.durationSeconds)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Most Missed Questions */}
      {mostMissedQuestions.length > 0 && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-3">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Most Missed Questions (Didactic Review Targets)
          </h4>
          <div className="space-y-2">
            {mostMissedQuestions.map((item) => (
              <div
                key={item.questionId}
                className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/15 border border-amber-200/80 dark:border-amber-500/25 flex flex-wrap items-start justify-between gap-3"
              >
                <div className="space-y-1 flex-1 min-w-[220px]">
                  <div className="text-[11px] font-extrabold text-amber-800 dark:text-amber-300">
                    {item.question?.category || 'ARRT'} · {item.question?.subcategory || item.questionId}
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {item.question?.question || item.questionId}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-xs font-extrabold shrink-0">
                  {item.missRate}% missed ({item.missed}/{item.total})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
