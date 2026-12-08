import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Building2,
  Check,
  CheckCheck,
  CornerDownRight,
  Eye,
  GraduationCap,
  MessageSquare,
  Reply,
  Send,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  ClinicalSite,
  CompetencyLog,
  ProctorInAppNotification,
  ProctorProfile,
  StudentProfile,
} from '../types';

export interface SendNotificationPayload {
  title: string;
  detail: string;
  type: ProctorInAppNotification['type'];
  recipientRole: 'Student' | 'Proctor' | 'Admin' | 'All';
  recipientScope: 'individual' | 'all' | 'site' | 'cohort' | 'multi';
  recipientId: string;
  recipientIds?: string[];
  recipientCohort?: string;
  recipientLabel: string;
  siteCode: string;
}

interface PortalNotificationsPanelProps {
  variant: 'desktop' | 'mobile';
  role: 'Student' | 'Proctor' | 'Admin';
  currentUserId: string;
  currentSiteCode: string;
  currentStudentCohort?: string;
  notifications: ProctorInAppNotification[];
  unreadPendingLogs?: CompetencyLog[];
  students?: StudentProfile[];
  proctors?: ProctorProfile[];
  clinicalSites?: ClinicalSite[];
  onMarkAllRead: () => void;
  onMarkNotificationRead?: (notificationId: string) => void;
  onReplyNotification?: (notificationId: string, body: string) => void;
  onDeleteNotification?: (notificationId: string) => void;
  onSendNotification?: (payload: SendNotificationPayload) => void;
}

export const PortalNotificationsPanel: React.FC<PortalNotificationsPanelProps> = ({
  variant,
  role,
  currentUserId,
  currentSiteCode,
  currentStudentCohort,
  notifications,
  unreadPendingLogs = [],
  students = [],
  proctors = [],
  clinicalSites = [],
  onMarkAllRead,
  onMarkNotificationRead,
  onReplyNotification,
  onDeleteNotification,
  onSendNotification,
}) => {
  const isMobile = variant === 'mobile';
  const [filterMode, setFilterMode] = useState<'all' | 'received' | 'sent' | 'unread'>('all');

  // Individual reply UI state
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Composer state (Proctor = individual only; Admin = all / site / cohort / multi)
  const activeSites = useMemo(
    () => clinicalSites.filter((s) => s.code !== 'NO_ASSIGNMENT'),
    [clinicalSites]
  );
  const cohorts = useMemo(
    () => Array.from(new Set(students.map((s) => s.cohort).filter(Boolean))),
    [students]
  );

  // Proctor individual recipient picker
  const [proctorRecipientValue, setProctorRecipientValue] = useState<string>(() => {
    if (students[0]) return `STUDENT:${students[0].id}`;
    return 'ADMIN:ADM-001';
  });

  // Admin target mode picker
  const [adminScope, setAdminScope] = useState<'all' | 'site' | 'cohort' | 'multi'>('all');
  const [adminSiteId, setAdminSiteId] = useState<string>(activeSites[0]?.id || 'SITE-NYU');
  const [adminCohort, setAdminCohort] = useState<string>(
    cohorts[0] || 'Class of 2027 - Cohort A'
  );
  const [selectedMultiUserIds, setSelectedMultiUserIds] = useState<string[]>([]);
  const [multiUserSearch, setMultiUserSearch] = useState('');

  const [notifType, setNotifType] = useState<ProctorInAppNotification['type']>('message');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');

  const allDirectoryUsers = useMemo(() => {
    const list: Array<{ id: string; name: string; role: 'Student' | 'Proctor'; meta: string }> = [
      ...students.map((s) => ({
        id: s.id,
        name: s.name,
        role: 'Student' as const,
        meta: `${s.cohort} · ${s.assignedSite}`,
      })),
      ...proctors.map((p) => ({
        id: p.id,
        name: p.name,
        role: 'Proctor' as const,
        meta: `${p.role === 'STAFF_PROCTOR' ? 'Staff Proctor' : 'Site Proctor'} · ${p.assignedSite}`,
      })),
    ];
    const q = multiUserSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.meta.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [students, proctors, multiUserSearch]);

  const toggleMultiUser = (userId: string) => {
    setSelectedMultiUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const isUnreadForCurrentUser = (n: ProctorInAppNotification): boolean => {
    const isSentByMe = n.senderId === currentUserId || (n.senderRole === role && !n.senderId);
    if (isSentByMe) return false;
    if (n.readByUserIds && n.readByUserIds[currentUserId]) return false;
    return n.unread;
  };

  const visibleNotifications = useMemo(() => {
    const scoped = notifications.filter((n) => {
      // Exclude items individually deleted by this user (audit trail preserves sent/viewed/deleted dates)
      if (n.deletedByUserIds && n.deletedByUserIds[currentUserId]) {
        return false;
      }

      if (role === 'Admin') {
        return true;
      }

      const isSentByMe = n.senderId === currentUserId || (n.senderRole === role && !n.senderId);
      if (isSentByMe) return true;

      // Multi-select match
      if (n.recipientScope === 'multi' && n.recipientIds) {
        return n.recipientIds.includes(currentUserId);
      }

      // Broadcast to all users
      if (n.recipientScope === 'all' || n.recipientRole === 'All') {
        if (n.recipientScope === 'cohort' && n.recipientCohort && role === 'Student') {
          return !currentStudentCohort || currentStudentCohort === n.recipientCohort;
        }
        return true;
      }

      // Site-wide match
      if (n.recipientScope === 'site') {
        if (n.siteCode === 'ALL' || !currentSiteCode || currentSiteCode === 'ALL') return true;
        return n.siteCode === currentSiteCode || n.recipientId === currentUserId;
      }

      // Cohort match
      if (n.recipientScope === 'cohort') {
        if (role === 'Student') {
          return !currentStudentCohort || n.recipientCohort === currentStudentCohort;
        }
        return true;
      }

      if (role === 'Student') {
        return (
          n.recipientRole === 'Student' &&
          (!n.recipientId || n.recipientId === currentUserId || n.recipientId === 'ALL')
        );
      }

      // Proctor
      return (
        !n.recipientRole ||
        (n.recipientRole === 'Proctor' &&
          (!n.recipientId || n.recipientId === currentUserId || n.recipientId === 'ALL'))
      );
    });

    if (filterMode === 'received') {
      return scoped.filter(
        (n) => !(n.senderId === currentUserId || (n.senderRole === role && !n.senderId))
      );
    }
    if (filterMode === 'sent') {
      return scoped.filter(
        (n) => n.senderId === currentUserId || (n.senderRole === role && !n.senderId)
      );
    }
    if (filterMode === 'unread') {
      return scoped.filter((n) => isUnreadForCurrentUser(n));
    }
    return scoped;
  }, [notifications, role, currentUserId, currentSiteCode, currentStudentCohort, filterMode]);

  const unreadCount =
    visibleNotifications.filter((n) => isUnreadForCurrentUser(n)).length +
    (role === 'Proctor' ? unreadPendingLogs.length : 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSendNotification || role === 'Student') return;
    if (!title.trim() || !detail.trim()) return;

    if (role === 'Proctor') {
      // Strictly individual notifications only
      if (proctorRecipientValue.startsWith('STUDENT:')) {
        const sId = proctorRecipientValue.replace('STUDENT:', '');
        const stu = students.find((s) => s.id === sId);
        if (!stu) return;
        onSendNotification({
          title: title.trim(),
          detail: detail.trim(),
          type: notifType,
          recipientRole: 'Student',
          recipientScope: 'individual',
          recipientId: stu.id,
          recipientIds: [stu.id],
          recipientLabel: `${stu.name} (Student)`,
          siteCode: currentSiteCode || 'NYU',
        });
      } else if (proctorRecipientValue.startsWith('PROCTOR:')) {
        const pId = proctorRecipientValue.replace('PROCTOR:', '');
        const prc = proctors.find((p) => p.id === pId);
        if (!prc) return;
        onSendNotification({
          title: title.trim(),
          detail: detail.trim(),
          type: notifType,
          recipientRole: 'Proctor',
          recipientScope: 'individual',
          recipientId: prc.id,
          recipientIds: [prc.id],
          recipientLabel: `${prc.name.split(',')[0]} (Proctor)`,
          siteCode: currentSiteCode || 'NYU',
        });
      } else {
        onSendNotification({
          title: title.trim(),
          detail: detail.trim(),
          type: notifType,
          recipientRole: 'Admin',
          recipientScope: 'individual',
          recipientId: 'ADM-001',
          recipientIds: ['ADM-001'],
          recipientLabel: 'Program Admin (Dr. Elena Rostova)',
          siteCode: currentSiteCode || 'NYU',
        });
      }
    } else if (role === 'Admin') {
      if (adminScope === 'all') {
        onSendNotification({
          title: title.trim(),
          detail: detail.trim(),
          type: notifType,
          recipientRole: 'All',
          recipientScope: 'all',
          recipientId: 'ALL',
          recipientLabel: 'All Users (Students & Proctors)',
          siteCode: 'ALL',
        });
      } else if (adminScope === 'site') {
        const site = activeSites.find((s) => s.id === adminSiteId) || activeSites[0];
        if (!site) return;
        onSendNotification({
          title: title.trim(),
          detail: detail.trim(),
          type: notifType,
          recipientRole: 'All',
          recipientScope: 'site',
          recipientId: site.id,
          recipientLabel: `All Users at Site: ${site.code} (${site.name})`,
          siteCode: site.code,
        });
      } else if (adminScope === 'cohort') {
        onSendNotification({
          title: title.trim(),
          detail: detail.trim(),
          type: notifType,
          recipientRole: 'All',
          recipientScope: 'cohort',
          recipientId: adminCohort,
          recipientCohort: adminCohort,
          recipientLabel: `All in Cohort: ${adminCohort}`,
          siteCode: 'ALL',
        });
      } else {
        if (selectedMultiUserIds.length === 0) return;
        const selectedLabels = selectedMultiUserIds
          .map((uid) => {
            const st = students.find((s) => s.id === uid);
            if (st) return st.shortName || st.name.split(',')[0];
            const pr = proctors.find((p) => p.id === uid);
            return pr ? pr.shortName || pr.name.split(',')[0] : uid;
          })
          .join(', ');
        onSendNotification({
          title: title.trim(),
          detail: detail.trim(),
          type: notifType,
          recipientRole: 'All',
          recipientScope: 'multi',
          recipientId: selectedMultiUserIds.join(','),
          recipientIds: selectedMultiUserIds,
          recipientLabel: `Selected (${selectedMultiUserIds.length}): ${selectedLabels}`,
          siteCode: 'ALL',
        });
        setSelectedMultiUserIds([]);
      }
    }

    setTitle('');
    setDetail('');
  };

  const handleOpenReply = (item: ProctorInAppNotification) => {
    const nextOpen = replyingId === item.id ? null : item.id;
    setReplyingId(nextOpen);
    if (nextOpen && isUnreadForCurrentUser(item) && onMarkNotificationRead) {
      onMarkNotificationRead(item.id);
    }
  };

  const handleSendReply = (e: React.FormEvent, notificationId: string) => {
    e.preventDefault();
    const text = (replyDrafts[notificationId] || '').trim();
    if (!text || !onReplyNotification) return;
    onReplyNotification(notificationId, text);
    setReplyDrafts((prev) => ({ ...prev, [notificationId]: '' }));
    setReplyingId(null);
  };

  const cardShell = isMobile
    ? 'p-3.5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none'
    : 'p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-400/25 shadow-sm dark:shadow-none';

  const canCompose = role === 'Proctor' || role === 'Admin';

  return (
    <div
      className={`grid grid-cols-1 ${
        canCompose && !isMobile ? 'xl:grid-cols-12 gap-5 items-start' : 'gap-3.5'
      }`}
    >
      {/* Send Notification Composer — ONLY for Proctor (Individual Only) and Admin (All / Site / Cohort / Multi-Select) */}
      {canCompose && (
        <form
          onSubmit={handleSubmit}
          className={`${isMobile ? '' : 'xl:col-span-5'} ${cardShell} space-y-3 text-xs`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-2.5">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
              <Send className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>
                {role === 'Admin'
                  ? 'Send Program Notification'
                  : 'Send Individual Notification'}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[10px] font-bold">
              {role === 'Admin' ? 'Multi-Target' : '1-to-1 Direct'}
            </span>
          </div>

          {role === 'Proctor' ? (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-[11px] text-slate-600 dark:text-slate-300">
                Proctors send individual direct notifications to a single Student, Proctor, or Program Admin.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                    Individual Recipient
                  </label>
                  <select
                    aria-label="Select individual recipient"
                    value={proctorRecipientValue}
                    onChange={(e) => setProctorRecipientValue(e.target.value)}
                    className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                  >
                    <optgroup label="Individual Students">
                      {students.map((s) => (
                        <option key={s.id} value={`STUDENT:${s.id}`}>
                          Student: {s.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Program Administration">
                      <option value="ADMIN:ADM-001">Program Admin (Dr. Elena Rostova)</option>
                    </optgroup>
                    {proctors.filter((p) => p.id !== currentUserId).length > 0 && (
                      <optgroup label="Individual Proctors">
                        {proctors
                          .filter((p) => p.id !== currentUserId)
                          .map((p) => (
                            <option key={p.id} value={`PROCTOR:${p.id}`}>
                              Proctor: {p.name.split(',')[0]}
                            </option>
                          ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                    Alert Category
                  </label>
                  <select
                    aria-label="Alert category"
                    value={notifType}
                    onChange={(e) =>
                      setNotifType(e.target.value as ProctorInAppNotification['type'])
                    }
                    className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="message">Direct Message</option>
                    <option value="shift">Shift / Room Update</option>
                    <option value="competency">Competency Follow-Up</option>
                    <option value="evaluation">Evaluation Notice</option>
                    <option value="absence">Urgent Attendance / Coverage</option>
                  </select>
                </div>
              </div>
            </div>
          ) : (
            /* Admin Multi-Mode Targeting: All, Site, Cohort, or Multi-Select Users */
            <div className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                  Target Audience Scope
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { id: 'all' as const, label: 'All Users', icon: Users },
                    { id: 'site' as const, label: 'By Site', icon: Building2 },
                    { id: 'cohort' as const, label: 'By Cohort', icon: GraduationCap },
                    { id: 'multi' as const, label: 'Multi-Select', icon: UserCheck },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const active = adminScope === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAdminScope(opt.id)}
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                          active
                            ? 'bg-sky-600 border-sky-600 text-white dark:bg-sky-400 dark:border-sky-400 dark:text-[#041434]'
                            : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/25 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {adminScope === 'site' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                    Select Clinical Site (All Students &amp; Proctors at Site)
                  </label>
                  <select
                    aria-label="Select target clinical site"
                    value={adminSiteId}
                    onChange={(e) => setAdminSiteId(e.target.value)}
                    className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                  >
                    {activeSites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {adminScope === 'cohort' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                    Select Student Cohort
                  </label>
                  <select
                    aria-label="Select target cohort"
                    value={adminCohort}
                    onChange={(e) => setAdminCohort(e.target.value)}
                    className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                  >
                    {cohorts.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {adminScope === 'multi' && (
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/25 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-700 dark:text-sky-300">
                      Multi-Select Users ({selectedMultiUserIds.length} selected)
                    </span>
                    {selectedMultiUserIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedMultiUserIds([])}
                        className="text-[10px] font-bold text-rose-600 dark:text-rose-300 hover:underline cursor-pointer"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Filter students or proctors by name, site, or cohort..."
                    value={multiUserSearch}
                    onChange={(e) => setMultiUserSearch(e.target.value)}
                    className="w-full min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white text-[11px]"
                  />
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {allDirectoryUsers.map((u) => {
                      const checked = selectedMultiUserIds.includes(u.id);
                      return (
                        <label
                          key={u.id}
                          className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg cursor-pointer transition-colors ${
                            checked
                              ? 'bg-sky-50 dark:bg-sky-500/20 border border-sky-300 dark:border-sky-400/40'
                              : 'hover:bg-slate-100 dark:hover:bg-[#071c46]/60 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleMultiUser(u.id)}
                              className="rounded accent-sky-600"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white truncate text-[11px]">
                                {u.name}
                              </div>
                              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {u.meta}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 ${
                              u.role === 'Student'
                                ? 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200'
                                : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200'
                            }`}
                          >
                            {u.role}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
                  Alert Category
                </label>
                <select
                  aria-label="Admin alert category"
                  value={notifType}
                  onChange={(e) =>
                    setNotifType(e.target.value as ProctorInAppNotification['type'])
                  }
                  className="w-full min-h-[38px] px-2.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white font-semibold"
                >
                  <option value="message">Program Announcement</option>
                  <option value="shift">Clinical Schedule / Site Update</option>
                  <option value="evaluation">Evaluation / Survey Reminder</option>
                  <option value="competency">ARRT Competency Notice</option>
                  <option value="alert">Urgent Compliance Alert</option>
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
              Subject *
            </label>
            <input
              type="text"
              required
              placeholder={
                role === 'Admin'
                  ? 'e.g., Spring Rotation Compliance & Badge Deadline'
                  : 'e.g., Follow-up on C-Spine Positioning Critique'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full min-h-[38px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-sky-300 mb-1">
              Message Details *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Write your notification..."
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={role === 'Admin' && adminScope === 'multi' && selectedMultiUserIds.length === 0}
            className="w-full min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 disabled:cursor-not-allowed text-white dark:bg-sky-400 dark:hover:bg-sky-300 dark:text-[#041434] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {role === 'Admin' && adminScope === 'multi'
                ? `Send to ${selectedMultiUserIds.length} Selected User${
                    selectedMultiUserIds.length === 1 ? '' : 's'
                  }`
                : 'Send Notification'}
            </span>
          </button>
        </form>
      )}

      {/* Received & Sent Notification Feed (Individual Read, Reply & Delete with Audit Trail) */}
      <div className={`${canCompose && !isMobile ? 'xl:col-span-7' : ''} ${cardShell} space-y-3 text-xs`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-sky-500/20 pb-2.5">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {role === 'Student'
                  ? 'Notifications Inbox (Receive & Reply)'
                  : role === 'Admin'
                  ? 'Program Notifications Center'
                  : 'Proctor Alerts & Notification Feed'}
              </h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {role === 'Student'
                ? 'Read, reply to, or delete notifications individually. All send, view, and deletion dates are retained in the audit log.'
                : 'Read, reply to, or delete each notification individually. Sent, viewed, and deleted timestamps are recorded in the Audit Trail.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#041434] p-0.5 border border-slate-200 dark:border-sky-500/20">
              {(role === 'Student'
                ? (['all', 'unread'] as const)
                : (['all', 'received', 'sent', 'unread'] as const)
              ).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilterMode(m)}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold capitalize cursor-pointer ${
                    filterMode === m
                      ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-[#041434]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark All Read</span>
              </button>
            )}
          </div>
        </div>

        {/* Unread Competency Sign-Off Alerts for Proctor */}
        {role === 'Proctor' && unreadPendingLogs.length > 0 && filterMode !== 'sent' && (
          <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 space-y-1.5">
            <div className="font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{unreadPendingLogs.length} New Competency Sign-Off Alert(s)</span>
            </div>
            {unreadPendingLogs.map((l) => (
              <div
                key={l.id}
                className="text-[11px] text-amber-900 dark:text-amber-100 flex flex-wrap justify-between gap-1"
              >
                <span>
                  <strong>{l.studentName}</strong> · {l.procedureName} ({l.siteCode || l.siteName})
                </span>
                <span className="font-mono text-[10px]">{l.datePerformed}</span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
          {visibleNotifications.length === 0 && (
            <div className="py-8 text-center text-slate-500 dark:text-slate-400">
              No notifications in this view.
            </div>
          )}
          {visibleNotifications.map((item) => {
            const isSentByMe =
              item.senderId === currentUserId || (item.senderRole === role && !item.senderId);
            const unreadForMe = isUnreadForCurrentUser(item);
            const viewedTimestamp = item.readByUserIds?.[currentUserId];
            const isUrgent = item.type === 'absence' || item.type === 'alert';
            const isReplying = replyingId === item.id;
            const replies = item.replies || [];

            return (
              <div
                key={item.id}
                className={`p-3.5 rounded-xl border space-y-2 transition-colors ${
                  isUrgent && unreadForMe
                    ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-500/40'
                    : unreadForMe
                    ? 'bg-sky-50/70 dark:bg-sky-950/35 border-sky-300 dark:border-sky-400/40'
                    : 'bg-slate-50/80 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isSentByMe ? (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-500/25 dark:text-indigo-200 text-[10px] font-extrabold">
                        Sent
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 text-[10px] font-extrabold inline-flex items-center gap-1">
                        {item.senderRole === 'Admin' ? (
                          <UserCheck className="w-2.5 h-2.5" />
                        ) : (
                          <Users className="w-2.5 h-2.5" />
                        )}
                        {item.senderRole || 'System'}
                      </span>
                    )}
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-[#071c46] text-[10px] font-bold text-slate-700 dark:text-sky-300">
                      {item.siteCode}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    Sent: {item.sentAt || item.time}
                  </span>
                </div>

                {/* Body */}
                <p className="text-slate-700 dark:text-slate-200 leading-snug">{item.detail}</p>

                {/* Sender / Recipient & View Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 shrink-0" />
                    <span>
                      From: <strong>{item.senderName || item.senderRole || 'System'}</strong>
                      {item.recipientLabel ? ` → To: ${item.recipientLabel}` : ''}
                    </span>
                  </span>

                  <div className="flex items-center gap-2">
                    {unreadForMe ? (
                      <span className="font-bold text-sky-700 dark:text-sky-300">● Unread</span>
                    ) : viewedTimestamp ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold font-mono">
                        <Eye className="w-3 h-3" />
                        Viewed: {viewedTimestamp}
                      </span>
                    ) : !isSentByMe ? (
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                        Read
                      </span>
                    ) : null}
                  </div>
                </div>

                {/* Existing Reply Thread */}
                {replies.length > 0 && (
                  <div className="pl-3 border-l-2 border-sky-300 dark:border-sky-500/40 space-y-1.5 pt-1">
                    {replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="p-2 rounded-lg bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-[11px] space-y-0.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                          <span className="font-extrabold text-sky-700 dark:text-sky-300 inline-flex items-center gap-1">
                            <CornerDownRight className="w-3 h-3" />
                            {rep.senderName} ({rep.senderRole})
                          </span>
                          <span className="font-mono text-slate-400">{rep.sentAt}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-200">{rep.body}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Individual Action Bar: Read / Reply / Delete */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-sky-500/15">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {unreadForMe && onMarkNotificationRead && (
                      <button
                        type="button"
                        onClick={() => onMarkNotificationRead(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Mark Read</span>
                      </button>
                    )}

                    {onReplyNotification && (
                      <button
                        type="button"
                        onClick={() => handleOpenReply(item)}
                        className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 border border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Reply className="w-3 h-3" />
                        <span>
                          {isReplying
                            ? 'Cancel Reply'
                            : replies.length > 0
                            ? `Reply (${replies.length})`
                            : 'Reply'}
                        </span>
                      </button>
                    )}
                  </div>

                  {onDeleteNotification && (
                    <button
                      type="button"
                      onClick={() => onDeleteNotification(item.id)}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      title="Delete notification (Send, View & Deletion dates remain recorded in Audit Trail)"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>

                {/* Inline Reply Composer */}
                {isReplying && onReplyNotification && (
                  <form
                    onSubmit={(e) => handleSendReply(e, item.id)}
                    className="flex flex-col sm:flex-row gap-2 pt-1.5"
                  >
                    <input
                      type="text"
                      required
                      placeholder={`Reply to ${item.senderName || 'this notification'}...`}
                      value={replyDrafts[item.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      className="flex-1 min-h-[36px] px-3 rounded-lg bg-white dark:bg-[#071c46] border border-slate-300 dark:border-sky-500/35 text-slate-900 dark:text-white text-xs"
                    />
                    <button
                      type="submit"
                      className="px-3.5 min-h-[36px] rounded-lg bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-400 dark:text-[#041434] font-extrabold text-xs inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send Reply</span>
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
