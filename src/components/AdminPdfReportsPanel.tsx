import React, { useMemo, useState } from 'react';
import {
  Download,
  FileText,
  Printer,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { CLINICAL_SITES } from '../data/clinicalData';
import {
  ClinicalSite,
  CompetencyLog,
  DosimetryReading,
  ProctorProfile,
  ShiftAttendanceRecord,
  SiteRotationAssignment,
  StudentProfile,
} from '../types';
import { formatDistanceLabel } from '../utils/geofence';

type ReportScope = 'student' | 'cohort' | 'proctor' | 'master';

interface AdminPdfReportsPanelProps {
  variant: 'desktop' | 'mobile';
  adminName: string;
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites?: ClinicalSite[];
  assignments: SiteRotationAssignment[];
  attendanceRecords: ShiftAttendanceRecord[];
  logs: CompetencyLog[];
  dosimetryReadings: DosimetryReading[];
  onAuditReportGenerated: (reportTitle: string, scopeSummary: string) => void;
}

export const AdminPdfReportsPanel: React.FC<AdminPdfReportsPanelProps> = ({
  variant,
  adminName,
  students,
  proctors,
  clinicalSites = CLINICAL_SITES,
  assignments,
  attendanceRecords,
  logs,
  dosimetryReadings,
  onAuditReportGenerated,
}) => {
  const isMobile = variant === 'mobile';
  const cohorts = useMemo(
    () => Array.from(new Set(students.map((s) => s.cohort))),
    [students]
  );

  const [scope, setScope] = useState<ReportScope>('student');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'STU-2027-04');
  const [selectedCohort, setSelectedCohort] = useState(cohorts[0] || 'Class of 2027 - Cohort A');
  const [selectedProctorId, setSelectedProctorId] = useState(proctors[0]?.id || 'PRC-109');
  const [previewOpen, setPreviewOpen] = useState(false);

  const siteMap = useMemo(() => {
    const map: Record<string, ClinicalSite> = {};
    clinicalSites.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [clinicalSites]);

  const scopedData = useMemo(() => {
    if (scope === 'student') {
      const stu = students.find((s) => s.id === selectedStudentId) || students[0];
      return {
        title: `Individual Student Clinical Compliance Report`,
        subtitle: stu ? `${stu.name} (${stu.id}) · ${stu.cohort}` : 'Student Report',
        assignments: assignments.filter((a) => a.studentId === stu?.id),
        attendance: attendanceRecords.filter((r) => r.studentId === stu?.id),
        competencies: logs.filter((l) => l.studentId === stu?.id),
        dosimetry: dosimetryReadings.filter((d) => d.studentId === stu?.id),
      };
    }

    if (scope === 'cohort') {
      const cohortStudentIds = new Set(
        students.filter((s) => s.cohort === selectedCohort).map((s) => s.id)
      );
      return {
        title: `Student Cohort Clinical Compliance Report`,
        subtitle: `${selectedCohort} · ${cohortStudentIds.size} Enrolled Students`,
        assignments: assignments.filter((a) => cohortStudentIds.has(a.studentId)),
        attendance: attendanceRecords.filter((r) => cohortStudentIds.has(r.studentId)),
        competencies: logs.filter((l) => cohortStudentIds.has(l.studentId)),
        dosimetry: dosimetryReadings.filter((d) => cohortStudentIds.has(d.studentId)),
      };
    }

    if (scope === 'proctor') {
      const prc = proctors.find((p) => p.id === selectedProctorId) || proctors[0];
      const assignedStuIds = new Set(
        assignments.filter((a) => a.proctorId === prc?.id).map((a) => a.studentId)
      );
      return {
        title: `Clinical Proctor Oversight & Verification Report`,
        subtitle: prc ? `${prc.name} (${prc.id}) · ${prc.assignedSite}` : 'Proctor Report',
        assignments: assignments.filter((a) => a.proctorId === prc?.id),
        attendance: attendanceRecords.filter((r) => r.proctorId === prc?.id),
        competencies: logs.filter(
          (l) => l.proctorId === prc?.id || l.assignedProctorId === prc?.id
        ),
        dosimetry: dosimetryReadings.filter((d) => assignedStuIds.has(d.studentId)),
      };
    }

    return {
      title: `Proctors & Students Master Clinical Roster Report`,
      subtitle: `Program-Wide Combined Report · ${students.length} Students · ${proctors.length} Lead Proctors`,
      assignments,
      attendance: attendanceRecords,
      competencies: logs,
      dosimetry: dosimetryReadings,
    };
  }, [
    scope,
    selectedStudentId,
    selectedCohort,
    selectedProctorId,
    students,
    proctors,
    assignments,
    attendanceRecords,
    logs,
    dosimetryReadings,
  ]);

  const repeatSummary = useMemo(() => {
    const total = scopedData.competencies.length;
    const repeatLogs = scopedData.competencies.filter((l) => l.repeatRequired);
    const repeatCount = repeatLogs.length;
    const repeatRate = total > 0 ? Number(((repeatCount / total) * 100).toFixed(1)) : 0;
    const firstTimePassRate = total > 0 ? Number((((total - repeatCount) / total) * 100).toFixed(1)) : 100;
    const byReason: Record<string, number> = {};
    repeatLogs.forEach((l) => {
      const reason = l.repeatReason || 'Unspecified';
      byReason[reason] = (byReason[reason] || 0) + 1;
    });
    return { total, repeatLogs, repeatCount, repeatRate, firstTimePassRate, byReason };
  }, [scopedData.competencies]);

  const generatedTimestamp = useMemo(() => {
    return new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [previewOpen]);

  const handleGenerateAndPrint = () => {
    setPreviewOpen(true);
    onAuditReportGenerated(scopedData.title, scopedData.subtitle);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleDownloadPrintableHtml = () => {
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${scopedData.title} — RadTeaching</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 32px; line-height: 1.45; }
  .header { border-bottom: 3px solid #041434; padding-bottom: 14px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
  .brand { font-size: 20px; font-weight: 800; color: #041434; letter-spacing: 0.04em; }
  .subbrand { font-size: 11px; color: #0284c7; font-weight: 700; }
  h1 { font-size: 18px; margin: 0 0 4px 0; color: #041434; }
  h2 { font-size: 14px; margin: 24px 0 8px 0; color: #041434; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 18px; }
  th { background: #f1f5f9; color: #041434; text-align: left; padding: 7px 8px; border: 1px solid #cbd5e1; font-weight: 700; }
  td { padding: 7px 8px; border: 1px solid #e2e8f0; vertical-align: top; }
  .meta { font-size: 11px; color: #475569; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">RADMANAGEMENT LLC · RadTeaching</div>
      <div class="subbrand">Clinical Competency &amp; Geolocation Attendance Report</div>
    </div>
    <div class="meta" style="text-align:right">
      <div>Generated: ${generatedTimestamp}</div>
      <div>Authorized By: ${adminName}</div>
    </div>
  </div>
  <h1>${scopedData.title}</h1>
  <div class="meta">${scopedData.subtitle}</div>
  <h2>1. Clinical Site &amp; Proctor Assignments (${scopedData.assignments.length})</h2>
  <table>
    <thead><tr><th>ID</th><th>Student</th><th>Clinical Site</th><th>Lead Proctor</th><th>Days</th><th>Shift Hours</th></tr></thead>
    <tbody>
      ${scopedData.assignments
        .map(
          (a) =>
            `<tr><td>${a.id}</td><td>${a.studentName} (${a.studentId})</td><td>${a.siteName}</td><td>${a.proctorName}</td><td>${a.assignedDays.join(', ')}</td><td>${a.shiftStart} – ${a.shiftEnd}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
  <h2>2. Geolocation Attendance &amp; Punctuality Flags (${scopedData.attendance.length})</h2>
  <table>
    <thead><tr><th>Date</th><th>Student</th><th>Site</th><th>Sched / Actual</th><th>GPS Verification</th><th>Flags</th><th>Proctor Sign-Off</th></tr></thead>
    <tbody>
      ${scopedData.attendance
        .map(
          (r) =>
            `<tr><td>${r.date} (${r.dayOfWeek})</td><td>${r.studentName}</td><td>${r.siteName}</td><td>${r.scheduledStart}-${r.scheduledEnd} / In ${r.checkInTime || '—'} Out ${r.checkOutTime || '—'}</td><td>${r.gpsStatus} (${formatDistanceLabel(r.checkInDistanceMeters)})</td><td>${r.flags.length ? r.flags.join('; ') : 'On-Time'}</td><td>${r.proctorVerified ? `Verified (${r.proctorVerifiedAt})` : 'Pending'}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
  <h2>3. Verified Clinical Competencies &amp; Attestations (${scopedData.competencies.length})</h2>
  <table>
    <thead><tr><th>Log ID</th><th>Date</th><th>Student</th><th>Procedure</th><th>Site</th><th>Status &amp; Rating</th><th>Attestations</th></tr></thead>
    <tbody>
      ${scopedData.competencies
        .map(
          (l) =>
            `<tr><td>${l.id}</td><td>${l.datePerformed}</td><td>${l.studentName}</td><td>${l.procedureName} (${l.region})</td><td>${l.siteName}</td><td>${l.status}${l.competencyLevel ? ` — ${l.competencyLevel}` : ''}</td><td>Student: ${l.studentAttested ? 'Signed' : 'No'} | Proctor: ${l.proctorAttested ? `Signed (${l.proctorName})` : 'Pending'}</td></tr>`
        )
        .join('')}
    </tbody>
  </table>
  <h2>4. Repeat / Reject Exposure Summary (JRCERT Analysis) — Repeat Rate: ${repeatSummary.repeatRate}% (${repeatSummary.repeatCount}/${repeatSummary.total})</h2>
  <table>
    <thead><tr><th>Log ID</th><th>Date</th><th>Student</th><th>Procedure</th><th>JRCERT Repeat Category</th><th>De-Identified Critique Reference</th></tr></thead>
    <tbody>
      ${
        repeatSummary.repeatLogs.length === 0
          ? `<tr><td colspan="6">0 repeat exposures recorded in this scope (First-Time Pass Rate: ${repeatSummary.firstTimePassRate}%).</td></tr>`
          : repeatSummary.repeatLogs
              .map(
                (l) =>
                  `<tr><td>${l.id}</td><td>${l.datePerformed}</td><td>${l.studentName}</td><td>${l.procedureName}</td><td>${l.repeatReason || 'Unspecified'}</td><td>${l.deIdCritiqueRef || '—'}</td></tr>`
              )
              .join('')
      }
    </tbody>
  </table>
  <h2>5. Radiation Dosimetry (TLD / Luxel Badge) Compliance (${scopedData.dosimetry.length})</h2>
  <table>
    <thead><tr><th>Quarter</th><th>Student</th><th>Badge Serial</th><th>Clinical Site</th><th>Deep (mrem)</th><th>Lens (mrem)</th><th>Shallow (mrem)</th><th>ALARA Status</th></tr></thead>
    <tbody>
      ${
        scopedData.dosimetry.length === 0
          ? `<tr><td colspan="8">No quarterly TLD / Luxel badge readings recorded for this scope.</td></tr>`
          : scopedData.dosimetry
              .map(
                (d) =>
                  `<tr><td>${d.quarter}</td><td>${d.studentName} (${d.studentId})</td><td>${d.badgeSerial}</td><td>${d.siteName}</td><td>${d.deepMrem}</td><td>${d.lensMrem}</td><td>${d.shallowMrem}</td><td>${d.alaraLevel1Flag ? 'ALARA Level I Alert (>125 mrem)' : 'Compliant'}</td></tr>`
              )
              .join('')
      }
    </tbody>
  </table>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RadTeaching_Report_${scope}_${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const scopeOptions: {
    id: ReportScope;
    title: string;
    desc: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'student',
      title: 'Individual Student Report',
      desc: 'Site rotation, geolocation shifts, and competency attestations for one student.',
      icon: FileText,
    },
    {
      id: 'cohort',
      title: 'Group / Cohort of Students',
      desc: 'Aggregated rotations, attendance flags, and competencies for a full cohort.',
      icon: Users,
    },
    {
      id: 'proctor',
      title: 'Clinical Proctor Report',
      desc: 'Assigned students, signed shifts, and verified exams under one lead proctor.',
      icon: UserCheck,
    },
    {
      id: 'master',
      title: 'Proctors & Students Master Roster',
      desc: 'Program-wide combined clinical compliance packet for accreditation review.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Scope Builder Card */}
      <div
        className={`${
          isMobile ? 'p-4 rounded-2xl' : 'p-6 rounded-xl'
        } bg-white dark:bg-[#071c46]/95 border border-slate-200 dark:border-sky-400/30 shadow-sm dark:shadow-none space-y-5 no-print`}
      >
        <div>
          <h2
            className={`${
              isMobile ? 'text-base' : 'text-lg'
            } font-bold text-slate-900 dark:text-white flex items-center gap-2`}
          >
            <Printer className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
            <span>Custom Printable PDF Report Generator</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select a report scope to compile a print-ready RADMANAGEMENT LLC / RadTeaching clinical packet containing site assignments, geolocation attendance flags, verified competencies, JRCERT repeat exposure analysis, and TLD/Luxel radiation dosimetry compliance.
          </p>
        </div>

        {/* 4 Selectable Report Scopes */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {scopeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = scope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-50 dark:bg-sky-950/70 border-sky-500 dark:border-sky-400 shadow-sm'
                    : 'bg-slate-50/70 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20 hover:border-sky-400'
                }`}
              >
                <Icon
                  className={`w-5 h-5 mb-2.5 ${
                    active ? 'text-sky-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <div className="text-sm font-bold text-slate-900 dark:text-white">{opt.title}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Dynamic Scope Target Picker */}
        <div className="pt-4 border-t border-slate-200 dark:border-sky-500/20 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-6">
            {scope === 'student' && (
              <>
                <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white font-medium"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id}) · {s.cohort}
                    </option>
                  ))}
                </select>
              </>
            )}

            {scope === 'cohort' && (
              <>
                <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                  Select Student Cohort
                </label>
                <select
                  value={selectedCohort}
                  onChange={(e) => setSelectedCohort(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white font-medium"
                >
                  {cohorts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </>
            )}

            {scope === 'proctor' && (
              <>
                <label className="block text-xs font-semibold text-sky-800 dark:text-sky-300 mb-1.5">
                  Select Clinical Proctor
                </label>
                <select
                  value={selectedProctorId}
                  onChange={(e) => setSelectedProctorId(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white font-medium"
                >
                  {proctors.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id}) · {p.assignedSite}
                    </option>
                  ))}
                </select>
              </>
            )}

            {scope === 'master' && (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-xs text-slate-700 dark:text-slate-300">
                Includes all <strong className="text-slate-900 dark:text-white">{students.length}</strong> enrolled students and{' '}
                <strong className="text-slate-900 dark:text-white">{proctors.length}</strong> clinical proctors across all 4 affiliated hospital sites.
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className={`${
                isMobile ? 'flex-1 min-h-[44px]' : 'px-4 py-2.5'
              } rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-[#041434] dark:hover:bg-sky-950/70 dark:border-sky-500/30 dark:text-sky-300 text-xs font-bold cursor-pointer whitespace-nowrap`}
            >
              Preview Report
            </button>
            <button
              type="button"
              onClick={handleGenerateAndPrint}
              className={`${
                isMobile ? 'w-full h-12' : 'px-5 py-2.5'
              } rounded-lg bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white dark:from-sky-400 dark:to-blue-600 dark:hover:from-sky-300 dark:hover:to-blue-500 dark:text-[#041434] font-extrabold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer whitespace-nowrap`}
            >
              <Printer className="w-4 h-4" />
              <span>Generate &amp; Print PDF Report</span>
            </button>
          </div>
        </div>

        {/* Live Scope Contents Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 tabular-nums">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Table 1 · Site Assignments
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {scopedData.assignments.length}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Table 2 · Shift Attendance
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {scopedData.attendance.length}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Table 3 · Competencies
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {scopedData.competencies.length}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Table 4 · Repeat Rate
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {repeatSummary.repeatRate}%
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-lg bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Table 5 · TLD Dosimetry
            </div>
            <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {scopedData.dosimetry.length}
            </div>
          </div>
        </div>
      </div>

      {/* Print-Ready White-Paper Report Modal / Print Sheet */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm overflow-y-auto p-3 sm:p-6 print:static print:bg-white print:p-0 print:overflow-visible">
          <div className="max-w-5xl mx-auto space-y-3 print:max-w-none print:space-y-0">
            {/* Non-Printing Action Bar */}
            <div className="no-print flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-400/35 shadow-lg">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Print-Ready RADMANAGEMENT LLC Report Preview
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPrintableHtml}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-[#041434] dark:border-sky-500/30 dark:text-sky-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close report preview"
                  className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-[#041434] dark:text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* White-Paper Formatted Print Sheet (Always Crisp Black on White) */}
            <article className="print-report-sheet bg-white text-slate-900 rounded-xl border border-slate-200 shadow-2xl p-6 sm:p-10 space-y-6">
              {/* Official RadTeaching / RADMANAGEMENT LLC Header */}
              <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#041434] pb-4">
                <div>
                  <div className="text-xl font-extrabold tracking-wide text-[#041434]">
                    RADMANAGEMENT LLC <span className="text-sky-600">· RadTeaching</span>
                  </div>
                  <div className="text-xs font-semibold text-sky-700 mt-0.5">
                    Clinical Competency Compliance, Geofence Attendance &amp; Accreditation Report
                  </div>
                </div>
                <div className="text-right text-xs text-slate-600 tabular-nums">
                  <div>
                    <strong>Generated:</strong> {generatedTimestamp}
                  </div>
                  <div>
                    <strong>Program Director:</strong> {adminName}
                  </div>
                </div>
              </div>

              <div>
                <h1 className="text-xl font-extrabold text-[#041434]">{scopedData.title}</h1>
                <p className="text-xs text-slate-600 mt-0.5">{scopedData.subtitle}</p>
              </div>

              {/* TABLE 1: Clinical Site & Proctor Assignments */}
              <section className="space-y-2">
                <h2 className="text-sm font-bold text-[#041434] border-b border-slate-300 pb-1">
                  1. Clinical Site &amp; Proctor Assignments ({scopedData.assignments.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 text-[#041434]">
                        <th className="p-2 border border-slate-300">Rotation ID</th>
                        <th className="p-2 border border-slate-300">Student</th>
                        <th className="p-2 border border-slate-300">Clinical Site &amp; Geofence</th>
                        <th className="p-2 border border-slate-300">Lead Proctor</th>
                        <th className="p-2 border border-slate-300">Assigned Days</th>
                        <th className="p-2 border border-slate-300">Shift Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedData.assignments.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-3 border border-slate-200 text-slate-500">
                            No clinical site rotation assignments for this scope.
                          </td>
                        </tr>
                      ) : (
                        scopedData.assignments.map((a) => {
                          const site = siteMap[a.siteId];
                          return (
                            <tr key={a.id}>
                              <td className="p-2 border border-slate-200 font-mono">{a.id}</td>
                              <td className="p-2 border border-slate-200 font-semibold">
                                {a.studentName} ({a.studentId})
                              </td>
                              <td className="p-2 border border-slate-200">
                                {a.siteName}
                                {site ? ` (${site.geofenceRadiusMeters}m)` : ''}
                              </td>
                              <td className="p-2 border border-slate-200">{a.proctorName}</td>
                              <td className="p-2 border border-slate-200">
                                {a.assignedDays.join(', ')}
                              </td>
                              <td className="p-2 border border-slate-200 font-mono">
                                {a.shiftStart} – {a.shiftEnd}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* TABLE 2: Geolocation Attendance & Punctuality Flags */}
              <section className="space-y-2">
                <h2 className="text-sm font-bold text-[#041434] border-b border-slate-300 pb-1">
                  2. Geolocation Attendance &amp; Punctuality Flags ({scopedData.attendance.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 text-[#041434]">
                        <th className="p-2 border border-slate-300">Date</th>
                        <th className="p-2 border border-slate-300">Student</th>
                        <th className="p-2 border border-slate-300">Site</th>
                        <th className="p-2 border border-slate-300">Scheduled / Actual</th>
                        <th className="p-2 border border-slate-300">GPS Verification</th>
                        <th className="p-2 border border-slate-300">Punctuality Flags</th>
                        <th className="p-2 border border-slate-300">Proctor Sign-Off</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedData.attendance.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-3 border border-slate-200 text-slate-500">
                            No geolocation shift records for this scope.
                          </td>
                        </tr>
                      ) : (
                        scopedData.attendance.map((r) => (
                          <tr key={r.id}>
                            <td className="p-2 border border-slate-200 font-mono whitespace-nowrap">
                              {r.date} ({r.dayOfWeek})
                            </td>
                            <td className="p-2 border border-slate-200 font-semibold">
                              {r.studentName}
                            </td>
                            <td className="p-2 border border-slate-200">{r.siteName}</td>
                            <td className="p-2 border border-slate-200 font-mono">
                              {r.scheduledStart}–{r.scheduledEnd} / In {r.checkInTime || '—'} · Out{' '}
                              {r.checkOutTime || '—'}
                            </td>
                            <td className="p-2 border border-slate-200">
                              {r.gpsStatus} ({formatDistanceLabel(r.checkInDistanceMeters)})
                            </td>
                            <td className="p-2 border border-slate-200 font-semibold">
                              {r.flags.length === 0 ? 'On-Time' : r.flags.join('; ')}
                            </td>
                            <td className="p-2 border border-slate-200">
                              {r.proctorVerified
                                ? `Verified · ${r.proctorVerifiedAt}`
                                : 'Pending Proctor'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* TABLE 3: Verified Clinical Competencies & Attestations */}
              <section className="space-y-2">
                <h2 className="text-sm font-bold text-[#041434] border-b border-slate-300 pb-1">
                  3. Verified Clinical Competencies &amp; Attestations (
                  {scopedData.competencies.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 text-[#041434]">
                        <th className="p-2 border border-slate-300">Log ID</th>
                        <th className="p-2 border border-slate-300">Date</th>
                        <th className="p-2 border border-slate-300">Student</th>
                        <th className="p-2 border border-slate-300">Procedure &amp; Region</th>
                        <th className="p-2 border border-slate-300">Clinical Site</th>
                        <th className="p-2 border border-slate-300">Status &amp; Competency</th>
                        <th className="p-2 border border-slate-300">Dual Attestation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedData.competencies.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-3 border border-slate-200 text-slate-500">
                            No competency records for this scope.
                          </td>
                        </tr>
                      ) : (
                        scopedData.competencies.map((l) => (
                          <tr key={l.id}>
                            <td className="p-2 border border-slate-200 font-mono">{l.id}</td>
                            <td className="p-2 border border-slate-200 font-mono whitespace-nowrap">
                              {l.datePerformed}
                            </td>
                            <td className="p-2 border border-slate-200 font-semibold">
                              {l.studentName}
                            </td>
                            <td className="p-2 border border-slate-200">
                              {l.procedureName} ({l.region})
                            </td>
                            <td className="p-2 border border-slate-200">{l.siteName}</td>
                            <td className="p-2 border border-slate-200">
                              <strong>{l.status}</strong>
                              {l.competencyLevel ? ` · ${l.competencyLevel}` : ''}
                            </td>
                            <td className="p-2 border border-slate-200">
                              Student: {l.studentAttested ? 'Signed' : 'No'} · Proctor:{' '}
                              {l.proctorAttested ? `Signed (${l.proctorName.split(',')[0]})` : 'Pending'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* TABLE 4: Repeat / Reject Exposure Summary (JRCERT Analysis) */}
              <section className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300 pb-1">
                  <h2 className="text-sm font-bold text-[#041434]">
                    4. Repeat / Reject Exposure Summary (JRCERT Analysis)
                  </h2>
                  <span className="text-xs font-mono text-slate-700 tabular-nums">
                    First-Time Pass: <strong>{repeatSummary.firstTimePassRate}%</strong> · Repeat Rate:{' '}
                    <strong>
                      {repeatSummary.repeatRate}% ({repeatSummary.repeatCount}/{repeatSummary.total})
                    </strong>
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 text-[#041434]">
                        <th className="p-2 border border-slate-300">Log ID</th>
                        <th className="p-2 border border-slate-300">Date</th>
                        <th className="p-2 border border-slate-300">Student</th>
                        <th className="p-2 border border-slate-300">Procedure</th>
                        <th className="p-2 border border-slate-300">JRCERT Repeat Category</th>
                        <th className="p-2 border border-slate-300">De-Identified Critique Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {repeatSummary.repeatLogs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-3 border border-slate-200 text-slate-500">
                            No repeat exposures logged in this report scope (100% first-time diagnostic imaging).
                          </td>
                        </tr>
                      ) : (
                        repeatSummary.repeatLogs.map((l) => (
                          <tr key={l.id}>
                            <td className="p-2 border border-slate-200 font-mono">{l.id}</td>
                            <td className="p-2 border border-slate-200 font-mono whitespace-nowrap">
                              {l.datePerformed}
                            </td>
                            <td className="p-2 border border-slate-200 font-semibold">
                              {l.studentName}
                            </td>
                            <td className="p-2 border border-slate-200">{l.procedureName}</td>
                            <td className="p-2 border border-slate-200 font-semibold text-amber-800">
                              {l.repeatReason || 'Unspecified'}
                            </td>
                            <td className="p-2 border border-slate-200">
                              {l.deIdCritiqueRef || '—'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* TABLE 5: Radiation Dosimetry (TLD / Luxel Badge) Compliance */}
              <section className="space-y-2">
                <h2 className="text-sm font-bold text-[#041434] border-b border-slate-300 pb-1">
                  5. Radiation Dosimetry (TLD / Luxel Badge) Compliance (
                  {scopedData.dosimetry.length})
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="bg-slate-100 text-[#041434]">
                        <th className="p-2 border border-slate-300">Quarter</th>
                        <th className="p-2 border border-slate-300">Student</th>
                        <th className="p-2 border border-slate-300">Badge Serial</th>
                        <th className="p-2 border border-slate-300">Clinical Site</th>
                        <th className="p-2 border border-slate-300">Deep (mrem)</th>
                        <th className="p-2 border border-slate-300">Lens (mrem)</th>
                        <th className="p-2 border border-slate-300">Shallow (mrem)</th>
                        <th className="p-2 border border-slate-300">ALARA Compliance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scopedData.dosimetry.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="p-3 border border-slate-200 text-slate-500">
                            No quarterly TLD / Luxel dosimetry records for this scope.
                          </td>
                        </tr>
                      ) : (
                        scopedData.dosimetry.map((d) => (
                          <tr key={d.id}>
                            <td className="p-2 border border-slate-200 font-mono whitespace-nowrap">
                              {d.quarter}
                            </td>
                            <td className="p-2 border border-slate-200 font-semibold">
                              {d.studentName} ({d.studentId})
                            </td>
                            <td className="p-2 border border-slate-200 font-mono">{d.badgeSerial}</td>
                            <td className="p-2 border border-slate-200">{d.siteName}</td>
                            <td className="p-2 border border-slate-200 font-mono font-bold">
                              {d.deepMrem}
                            </td>
                            <td className="p-2 border border-slate-200 font-mono">{d.lensMrem}</td>
                            <td className="p-2 border border-slate-200 font-mono">{d.shallowMrem}</td>
                            <td className="p-2 border border-slate-200 font-semibold">
                              {d.alaraLevel1Flag ? 'ALARA Level I Alert (>125 mrem)' : 'Compliant'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Official Signature Footer */}
              <div className="pt-6 border-t border-slate-300 grid grid-cols-2 gap-8 text-xs text-slate-600">
                <div>
                  <div className="border-b border-slate-400 h-7" />
                  <div className="mt-1 font-semibold text-slate-800">
                    Program Director Verification Signature ({adminName})
                  </div>
                </div>
                <div>
                  <div className="border-b border-slate-400 h-7" />
                  <div className="mt-1 font-semibold text-slate-800">
                    Date · RADMANAGEMENT LLC Official Record
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      )}
    </div>
  );
};
