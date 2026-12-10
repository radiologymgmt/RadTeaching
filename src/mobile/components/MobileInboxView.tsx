import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { SendNotificationPayload } from '../../components/PortalNotificationsPanel';
import {
  ClinicalSite,
  ProctorInAppNotification,
  ProctorProfile,
  StudentProfile,
} from '../../types';
import { MobileBottomSheet } from './MobileBottomSheet';

interface MobileInboxViewProps {
  role: 'Student' | 'Proctor' | 'Admin';
  currentUserId: string;
  notifications: ProctorInAppNotification[];
  students: StudentProfile[];
  proctors: ProctorProfile[];
  clinicalSites: ClinicalSite[];
  onMarkRead: (notificationId: string) => void;
  onReply: (notificationId: string, body: string) => void;
  onDelete: (notificationId: string) => void;
  onSend?: (payload: SendNotificationPayload) => void;
}

export const MobileInboxView: React.FC<MobileInboxViewProps> = ({
  role,
  currentUserId,
  notifications,
  students,
  proctors,
  clinicalSites,
  onMarkRead,
  onReply,
  onDelete,
  onSend,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [composeOpen, setComposeOpen] = useState(false);

  // Compose state
  const [scope, setScope] = useState<'individual' | 'all' | 'site' | 'cohort' | 'multi'>(
    role === 'Admin' ? 'all' : 'individual'
  );
  const [targetUserKey, setTargetUserKey] = useState<string>(() =>
    students[0] ? `STUDENT:${students[0].id}` : proctors[0] ? `PROCTOR:${proctors[0].id}` : ''
  );
  const [multiUserIds, setMultiUserIds] = useState<string[]>([]);
  const [siteCode, setSiteCode] = useState<string>(clinicalSites[0]?.code || 'NYU');
  const [cohort, setCohort] = useState<string>(students[0]?.cohort || 'Class of 2027 - Cohort A');
  const [msgType, setMsgType] = useState<'message' | 'alert' | 'evaluation'>('message');
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');

  const cohorts = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.cohort) set.add(s.cohort);
    });
    if (set.size === 0) set.add('Class of 2027 - Cohort A');
    return Array.from(set);
  }, [students]);

  const visibleNotifications = useMemo(
    () => notifications.filter((n) => !n.deletedByUserIds?.[currentUserId]),
    [notifications, currentUserId]
  );

  const activeNotification = useMemo(
    () => visibleNotifications.find((n) => n.id === selectedId) || null,
    [visibleNotifications, selectedId]
  );

  const canCompose = role === 'Admin' || role === 'Proctor';

  const handleOpenNotification = (n: ProctorInAppNotification) => {
    setSelectedId(n.id);
    if (!n.readByUserIds?.[currentUserId]) {
      onMarkRead(n.id);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNotification || !replyText.trim()) return;
    onReply(activeNotification.id, replyText.trim());
    setReplyText('');
  };

  const toggleMultiUser = (id: string) => {
    setMultiUserIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSend || !title.trim() || !detail.trim()) return;

    const effectiveScope = role === 'Proctor' ? 'individual' : scope;
    let payload: SendNotificationPayload;

    if (effectiveScope === 'individual') {
      const [kind, id] = targetUserKey.split(':');
      if (kind === 'PROCTOR') {
        const p = proctors.find((x) => x.id === id);
        payload = {
          recipientScope: 'individual',
          recipientRole: 'Proctor',
          recipientId: id,
          recipientLabel: p ? `${p.name} (Proctor)` : 'Proctor',
          siteCode: clinicalSites.find((s) => s.id === p?.assignedSiteId)?.code || 'ALL',
          type: msgType,
          title: title.trim(),
          detail: detail.trim(),
        };
      } else {
        const s = students.find((x) => x.id === id);
        payload = {
          recipientScope: 'individual',
          recipientRole: 'Student',
          recipientId: id,
          recipientLabel: s ? `${s.name} (Student)` : 'Student',
          siteCode: clinicalSites.find((c) => c.id === s?.assignedSiteId)?.code || 'ALL',
          type: msgType,
          title: title.trim(),
          detail: detail.trim(),
        };
      }
    } else if (effectiveScope === 'site') {
      payload = {
        recipientScope: 'site',
        recipientRole: 'All',
        recipientId: `SITE:${siteCode}`,
        siteCode,
        recipientLabel: `Site: ${siteCode}`,
        type: msgType,
        title: title.trim(),
        detail: detail.trim(),
      };
    } else if (effectiveScope === 'cohort') {
      payload = {
        recipientScope: 'cohort',
        recipientRole: 'Student',
        recipientId: `COHORT:${cohort}`,
        recipientCohort: cohort,
        siteCode: 'ALL',
        recipientLabel: `Cohort: ${cohort}`,
        type: msgType,
        title: title.trim(),
        detail: detail.trim(),
      };
    } else if (effectiveScope === 'multi') {
      const ids = multiUserIds.length > 0 ? multiUserIds : students.map((s) => s.id);
      payload = {
        recipientScope: 'multi',
        recipientRole: 'All',
        recipientId: ids.join(','),
        recipientIds: ids,
        siteCode: 'ALL',
        recipientLabel: `Selected Users (${ids.length})`,
        type: msgType,
        title: title.trim(),
        detail: detail.trim(),
      };
    } else {
      payload = {
        recipientScope: 'all',
        recipientRole: 'All',
        recipientId: 'ALL',
        siteCode: 'ALL',
        recipientLabel: 'All Program Users',
        type: msgType,
        title: title.trim(),
        detail: detail.trim(),
      };
    }

    onSend(payload);
    setTitle('');
    setDetail('');
    setMultiUserIds([]);
    setComposeOpen(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
            {role === 'Admin' ? 'Broadcast & Inbox' : 'Notifications Inbox'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {role === 'Student'
              ? 'Read, reply, or remove individually (audit logged)'
              : role === 'Proctor'
              ? 'Send 1-to-1 individual messages & reply to threads'
              : 'Broadcast to All, Site, Cohort, or Selected Users'}
          </p>
        </div>
        {canCompose && onSend && (
          <button
            type="button"
            onClick={() => setComposeOpen(true)}
            className="min-h-[48px] px-4 rounded-2xl bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:text-[#041434] text-white font-extrabold text-xs inline-flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{role === 'Proctor' ? '1-to-1' : 'Send'}</span>
          </button>
        )}
      </div>

      {visibleNotifications.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/20 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-400 mx-auto" />
          <div className="text-sm font-bold text-slate-900 dark:text-white">Inbox is Clear</div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            New clinical notifications, evaluation reminders, and replies appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleNotifications.map((n) => {
            const readAt = n.readByUserIds?.[currentUserId];
            const isUnread = !readAt && n.unread;
            return (
              <div
                key={n.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isUnread
                    ? 'bg-sky-50/80 dark:bg-sky-950/35 border-sky-300 dark:border-sky-400/45'
                    : 'bg-white dark:bg-[#071c46] border-slate-200 dark:border-sky-500/20'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenNotification(n)}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                      )}
                      <span className="uppercase tracking-wider">{n.type}</span>
                      <span>·</span>
                      <span className="truncate">{n.sentAt || n.time}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {n.title}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1">
                      {n.detail}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {(n.replies || []).length} replies
                      </span>
                      {readAt && (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <Check className="w-3 h-3" />
                          Viewed
                        </span>
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-label="Delete notification"
                    onClick={() => onDelete(n.id)}
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Notification Thread Bottom Sheet */}
      <MobileBottomSheet
        isOpen={Boolean(activeNotification)}
        onClose={() => setSelectedId(null)}
        title={activeNotification?.title || 'Notification'}
        subtitle={
          activeNotification
            ? `From ${activeNotification.senderName || 'Program'} · ${activeNotification.sentAt || activeNotification.time}`
            : undefined
        }
        footer={
          activeNotification && (
            <form onSubmit={handleSendReply} className="flex items-center gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 min-h-[48px] px-4 rounded-2xl bg-slate-100 dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/30 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={!replyText.trim()}
                className="w-12 h-12 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )
        }
      >
        {activeNotification && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#041434] border border-slate-200 dark:border-sky-500/20 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {activeNotification.detail}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
              <span>Sent: {activeNotification.sentAt || activeNotification.time}</span>
              {activeNotification.readByUserIds?.[currentUserId] && (
                <span>Viewed: {activeNotification.readByUserIds[currentUserId]}</span>
              )}
              {activeNotification.recipientLabel && (
                <span>To: {activeNotification.recipientLabel}</span>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Replies ({(activeNotification.replies || []).length})
              </div>
              {(activeNotification.replies || []).length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No replies yet. Use the field below to respond.
                </p>
              ) : (
                (activeNotification.replies || []).map((r) => (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-[#041434] border border-sky-200/70 dark:border-sky-500/25 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-sky-800 dark:text-sky-300">
                        {r.senderName} ({r.senderRole})
                      </span>
                      <span className="text-slate-400">{r.sentAt}</span>
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200">{r.body}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </MobileBottomSheet>

      {/* Compose Sheet (Proctor 1-to-1 / Admin Broadcast) */}
      <MobileBottomSheet
        isOpen={composeOpen}
        onClose={() => setComposeOpen(false)}
        title={role === 'Proctor' ? 'Send Individual Message' : 'Send Program Notification'}
        subtitle={
          role === 'Proctor'
            ? 'Proctors can send 1-to-1 individual notifications only'
            : 'All delivery, view, and delete events are audit logged'
        }
        footer={
          <button
            type="submit"
            form="mobile-compose-notification-form"
            className="w-full min-h-[50px] rounded-2xl bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:text-[#041434] text-white font-extrabold text-sm cursor-pointer"
          >
            Send Notification
          </button>
        }
      >
        <form id="mobile-compose-notification-form" onSubmit={handleComposeSubmit} className="space-y-4">
          {role === 'Admin' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-2">
                Audience Scope
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { key: 'all', label: 'All Users' },
                    { key: 'site', label: 'By Site' },
                    { key: 'cohort', label: 'By Cohort' },
                    { key: 'multi', label: 'Multi-Select' },
                    { key: 'individual', label: '1-to-1 User' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setScope(opt.key)}
                    className={`min-h-[48px] px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      scope === opt.key
                        ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434] dark:border-sky-400'
                        : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-sky-500/25'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {(role === 'Proctor' || scope === 'individual') && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                Recipient
              </label>
              <select
                value={targetUserKey}
                onChange={(e) => setTargetUserKey(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
              >
                {students.map((s) => (
                  <option key={s.id} value={`STUDENT:${s.id}`}>
                    Student · {s.name}
                  </option>
                ))}
                {proctors.map((p) => (
                  <option key={p.id} value={`PROCTOR:${p.id}`}>
                    Proctor · {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {role === 'Admin' && scope === 'site' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                Clinical Site
              </label>
              <select
                value={siteCode}
                onChange={(e) => setSiteCode(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
              >
                {clinicalSites.map((s) => (
                  <option key={s.id} value={s.code}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {role === 'Admin' && scope === 'cohort' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
                Cohort
              </label>
              <select
                value={cohort}
                onChange={(e) => setCohort(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
              >
                {cohorts.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}

          {role === 'Admin' && scope === 'multi' && (
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-sky-300">
                Select Recipients ({multiUserIds.length})
              </label>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {[
                  ...students.map((s) => ({ id: s.id, label: `${s.name} (Student)` })),
                  ...proctors.map((p) => ({ id: p.id, label: `${p.name} (Proctor)` })),
                ].map((u) => {
                  const checked = multiUserIds.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => toggleMultiUser(u.id)}
                      className={`w-full min-h-[48px] px-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between cursor-pointer ${
                        checked
                          ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-500 text-sky-900 dark:text-sky-200'
                          : 'bg-slate-50 dark:bg-[#041434] border-slate-200 dark:border-sky-500/20 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span>{u.label}</span>
                      {checked && <Check className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['message', 'alert', 'evaluation'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMsgType(t)}
                  className={`min-h-[48px] rounded-xl text-xs font-bold uppercase border cursor-pointer ${
                    msgType === t
                      ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434]'
                      : 'bg-slate-50 dark:bg-[#041434] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-sky-500/25'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
              Subject *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Clinical Room Assignment Update"
              className="w-full min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-sky-300 mb-1.5">
              Message *
            </label>
            <textarea
              required
              rows={3}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Enter notification details (No PHI)..."
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-sm"
            />
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
};
