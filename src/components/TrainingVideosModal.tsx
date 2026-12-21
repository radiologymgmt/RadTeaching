import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Film,
  GraduationCap,
  PlayCircle,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';

export type WalkthroughVideoId = 'student' | 'proctor' | 'admin';

export interface WalkthroughVideoItem {
  id: WalkthroughVideoId;
  role: 'Student' | 'Proctor' | 'Admin';
  title: string;
  subtitle: string;
  voiceLabel: string;
  mp4Url: string;
  vttUrl: string;
  posterUrl: string;
  highlights: string[];
}

export const WALKTHROUGH_VIDEOS: WalkthroughVideoItem[] = [
  {
    id: 'student',
    role: 'Student',
    title: 'Student Clinical Portal Walkthrough',
    subtitle: 'GPS Check-In, Competency Logging, QR Fast-Pass, Progress & 120-Question ARRT Quiz',
    voiceLabel: 'Narrated HD 720p · Closed Captions',
    mp4Url: '/videos/radteaching-student-walkthrough.mp4',
    vttUrl: '/videos/radteaching-student-walkthrough.vtt',
    posterUrl: '/videos/radteaching-student-walkthrough-poster.png',
    highlights: [
      'Schedule, Clinical Hour Bank & GPS Geofence Shift Check-In',
      'Logging Radiology Competencies & Quick Practice Cases',
      'Instant QR Fast-Pass for Bedside Proctor Sign-Off',
      '37 Mandatory / 15 Elective ARRT Progress Tracking',
      '120-Question ARRT Registry Prep Quiz (Study & Board Exam)',
      'Dosimetry, BLS/Onboarding Wallet, Handbooks & Inbox',
    ],
  },
  {
    id: 'proctor',
    role: 'Proctor',
    title: 'Proctor & Clinical Preceptor Walkthrough',
    subtitle: 'Shift Verification, Competency Sign-Off, Evaluations, Site Schedule & 1-to-1 Alerts',
    voiceLabel: 'Narrated HD 720p · Closed Captions',
    mp4Url: '/videos/radteaching-proctor-walkthrough.mp4',
    vttUrl: '/videos/radteaching-proctor-walkthrough.vtt',
    posterUrl: '/videos/radteaching-proctor-walkthrough-poster.png',
    highlights: [
      'Daily Shifts, GPS Flags & 1-Tap Batch Verification',
      'Pending Competency Queue & Technical Factor Review',
      'Covering Site Staff Technologist Selection & Attestation',
      'Likert Rubric Evaluations & Self-Eval Comparison',
      'Site-Restricted Clinical Schedule & Holiday Exclusions',
      '1-to-1 Student Messaging & Confidential Incident Reporting',
    ],
  },
  {
    id: 'admin',
    role: 'Admin',
    title: 'Program Admin & Coordinator Walkthrough',
    subtitle: 'Scheduling, ARRT Quiz Reports, Level Dashboards, Sites, Users, Holidays & Governance',
    voiceLabel: 'Narrated HD 720p · Closed Captions',
    mp4Url: '/videos/radteaching-admin-walkthrough.mp4',
    vttUrl: '/videos/radteaching-admin-walkthrough.vtt',
    posterUrl: '/videos/radteaching-admin-walkthrough-poster.png',
    highlights: [
      'Projected Rotation Schedule, 4:1 Ratio Alerts & Auto-Scheduler',
      'ARRT Quiz Results, Domain Mastery & CSV/PDF Reports',
      '4-Level Dashboards (All · Cohort · Site · Student) & Module Filters',
      'Site Creation (Facility Type, Modalities & Geofence ft)',
      '5-Role User Provisioning, Historical Archiving & Holidays Builder',
      'ARRT Quiz Bank Editor, Admin View-As Testing & Audit Trail',
    ],
  },
];

function roleToVideoId(role: 'Student' | 'Proctor' | 'Admin'): WalkthroughVideoId {
  if (role === 'Admin') return 'admin';
  if (role === 'Proctor') return 'proctor';
  return 'student';
}

interface TrainingVideosModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: 'Student' | 'Proctor' | 'Admin';
  isAdminAccount?: boolean;
  initialVideoId?: WalkthroughVideoId;
}

export const TrainingVideosModal: React.FC<TrainingVideosModalProps> = ({
  isOpen,
  onClose,
  currentRole,
  isAdminAccount = false,
  initialVideoId,
}) => {
  const defaultId = initialVideoId || roleToVideoId(currentRole);
  const [selectedId, setSelectedId] = useState<WalkthroughVideoId>(defaultId);

  useEffect(() => {
    if (isOpen) {
      setSelectedId(initialVideoId || roleToVideoId(currentRole));
    }
  }, [isOpen, currentRole, initialVideoId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const visibleVideos =
    isAdminAccount || currentRole === 'Admin'
      ? WALKTHROUGH_VIDEOS
      : currentRole === 'Proctor'
      ? WALKTHROUGH_VIDEOS.filter((v) => v.id === 'proctor' || v.id === 'student')
      : WALKTHROUGH_VIDEOS.filter((v) => v.id === 'student');

  const activeVideo =
    visibleVideos.find((v) => v.id === selectedId) || visibleVideos[0] || WALKTHROUGH_VIDEOS[0];

  const roleIcon = (id: WalkthroughVideoId) => {
    if (id === 'admin') return ShieldCheck;
    if (id === 'proctor') return UserCheck;
    return GraduationCap;
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/30 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-slate-50 dark:bg-[#041434] border-b border-slate-200 dark:border-sky-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                RadTeaching Training &amp; Walkthrough Videos
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Guided HD tutorials with closed captions for your clinical portal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close training videos"
            className="w-9 h-9 rounded-xl bg-white dark:bg-[#071c46] border border-slate-200 dark:border-sky-500/25 text-slate-600 dark:text-slate-300 hover:border-sky-400 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Role Switcher Tabs (shown when user has access to multiple guides) */}
          {visibleVideos.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {visibleVideos.map((vid) => {
                const Icon = roleIcon(vid.id);
                const active = activeVideo.id === vid.id;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setSelectedId(vid.id)}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition ${
                      active
                        ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434] dark:border-sky-400'
                        : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-sky-500/25 hover:border-sky-400'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{vid.role} Walkthrough</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Native HTML5 Video Player (lazy metadata preload + poster + default WebVTT CC) */}
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-sky-500/30 bg-slate-950 shadow-inner">
            <video
              key={activeVideo.id}
              controls
              preload="metadata"
              playsInline
              poster={activeVideo.posterUrl}
              className="w-full aspect-video block bg-slate-950"
            >
              <source src={activeVideo.mp4Url} type="video/mp4" />
              <track
                kind="captions"
                src={activeVideo.vttUrl}
                srcLang="en"
                label="English"
                default
              />
              Your browser does not support HTML5 video playback.
            </video>
          </div>

          {/* Metadata & Highlights */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                {activeVideo.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {activeVideo.subtitle} · {activeVideo.voiceLabel}
              </p>
            </div>
            <a
              href={activeVideo.mp4Url}
              download
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-sky-200 hover:border-sky-500 inline-flex items-center gap-1.5 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Download MP4
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-sky-500/15">
            {activeVideo.highlights.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AdminWalkthroughVideosSection: React.FC = () => {
  const [activeId, setActiveId] = useState<WalkthroughVideoId>('admin');
  const activeVideo =
    WALKTHROUGH_VIDEOS.find((v) => v.id === activeId) || WALKTHROUGH_VIDEOS[2];

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-[#071c46]/90 border border-slate-200 dark:border-sky-500/25 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <PlayCircle className="w-4 h-4 text-sky-500" />
            Narrated HD Walkthrough Videos (Admin, Proctor &amp; Student)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Watch or share role-specific HD training videos with built-in English closed captions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {WALKTHROUGH_VIDEOS.map((vid) => {
            const active = activeVideo.id === vid.id;
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => setActiveId(vid.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 dark:bg-sky-400 dark:text-[#041434] dark:border-sky-400'
                    : 'bg-slate-50 dark:bg-[#041434] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-sky-500/25 hover:border-sky-400'
                }`}
              >
                {vid.role} Guide
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 rounded-xl overflow-hidden border border-slate-200 dark:border-sky-500/30 bg-slate-950">
          <video
            key={activeVideo.id}
            controls
            preload="metadata"
            playsInline
            poster={activeVideo.posterUrl}
            className="w-full aspect-video block bg-slate-950"
          >
            <source src={activeVideo.mp4Url} type="video/mp4" />
            <track
              kind="captions"
              src={activeVideo.vttUrl}
              srcLang="en"
              label="English"
              default
            />
          </video>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {activeVideo.title}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {activeVideo.subtitle}
            </div>
          </div>

          <div className="space-y-1.5">
            {activeVideo.highlights.map((h) => (
              <div
                key={h}
                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <a
              href={activeVideo.mp4Url}
              download
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Download {activeVideo.role} MP4
            </a>
            <a
              href={activeVideo.vttUrl}
              download
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#041434] border border-slate-300 dark:border-sky-500/30 text-xs font-bold text-slate-700 dark:text-sky-200 inline-flex items-center gap-1.5"
            >
              Captions (.vtt)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
