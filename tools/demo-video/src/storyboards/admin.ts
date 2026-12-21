import type { Storyboard } from '../types.js';

export const adminStoryboard: Storyboard = {
  id: 'admin',
  outputBaseName: 'radteaching-admin-walkthrough',
  title: 'RadTeaching Program Admin & Coordinator Walkthrough',
  subtitle: 'Scheduling, Quiz Reports, Dashboards, Sites, Users, Holidays, Rules & Setup Guide',
  roleQueryParam: 'admin',
  voice: 'Charon',
  theme: 'dark',
  posterBeatIndex: 3,
  beats: [
    {
      id: 'adm-01-intro',
      stepBadge: 'INTRO',
      caption: 'Welcome to the RadTeaching Program Admin Command Center',
      narration:
        'Welcome to the RadTeaching Program Administrator walkthrough. In this guide, we will tour clinical scheduling and ratio alerts, ARRT quiz readiness reports, multi-level dashboards, site and user provisioning, holiday exclusions, and the built-in training handbook.',
      slate: {
        eyebrow: 'RADMANAGEMENT LLC · RADTEACHING',
        title: 'Program Admin Command Center',
        subtitle:
          'Scheduling · ARRT Quiz Analytics · Dashboards · Sites, Users & Holidays · Governance',
        variant: 'intro',
      },
      tailPadSec: 0.6,
    },
    {
      id: 'adm-02-assignments',
      stepBadge: 'STEP 1 OF 8',
      caption: 'Assignments, Projected Rotation Schedule & 4:1 Ratio Alerts',
      narration:
        'Starting in Assignments, the Schedule calendar projects every active student rotation across all clinical sites while automatically skipping national holidays and archived students. Any shift exceeding the four-to-one supervision ratio or missing a proctor triggers a banner at the top with one-click proctor assignment, alongside the Fair Cohort Auto-Scheduler and Ad-Hoc Shifts.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.sleep(700);
        await ctx.smoothScroll(340);
        await ctx.sleep(1300);
        await ctx.scrollToTop();
      },
    },
    {
      id: 'adm-03-quiz-reports',
      stepBadge: 'STEP 2 OF 8',
      caption: 'Student Review — ARRT Quiz Results & Readiness Reports',
      narration:
        'Under Student Review, you can audit competencies, GPS attendance flags, evaluations, ALARA remediation, and incident reports. Open Quiz Results and Reports to inspect cohort accuracy across all four ARRT domains, identify the most missed questions for didactic review, expand individual student attempts, and export CSV or printable PDF reports.',
      action: async (ctx) => {
        await ctx.clickVisual('button:Student Review');
        await ctx.sleep(600);
        await ctx.clickVisual('button:Quiz Results & Reports');
        await ctx.sleep(900);
        await ctx.smoothScroll(360);
        await ctx.sleep(1500);
        await ctx.smoothScroll(300);
      },
    },
    {
      id: 'adm-04-dashboard',
      stepBadge: 'STEP 3 OF 8',
      caption: '4-Level Dashboards, Module Filters, Credentials & Outcomes',
      narration:
        'Click the Dashboard tab directly beside App Configuration for executive oversight. Filter every KPI tile by All, Cohort, Site, or Student—and narrow tiles by module or Alerts Only. From the Dashboard sub-tabs, you also run PDF packets, verify NYS DOH, ARRT, and BLS credentials, manage site contracts, and track JRCERT outcomes and the partner job board.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.clickVisual('button:Dashboard');
        await ctx.sleep(900);
        await ctx.smoothScroll(320);
        await ctx.sleep(1400);
        await ctx.scrollToTop();
      },
    },
    {
      id: 'adm-05-sites',
      stepBadge: 'STEP 4 OF 8',
      caption: 'App Configuration — Clinical Sites, Facility Types, Modalities & Geofences',
      narration:
        'Now open App Configuration. Under Sites, add or edit clinical affiliates with discrete Facility Type and Available Modality selections, exact street address, student capacity, and GPS geofence radius in feet—plus generate slot availability request links for site coordinators.',
      action: async (ctx) => {
        await ctx.clickVisual('button:App Configuration');
        await ctx.sleep(700);
        await ctx.smoothScroll(300);
        await ctx.sleep(1400);
        await ctx.scrollToTop();
      },
    },
    {
      id: 'adm-06-users-holidays',
      stepBadge: 'STEP 5 OF 8',
      caption: 'User Creation (5 User Roles), Historical Archiving & Holidays Builder',
      narration:
        'Use User Creation to add, edit, archive as historical, or remove Students—including Student ID, phone, address, and site or pending placement—along with multi-site Proctors, Admins, Clinical Instructors, and covering Site Staff Techs. Next door in Holidays, US National Holidays are auto-excluded by default, and the Holiday Builder lets you add custom breaks or days off.',
      action: async (ctx) => {
        await ctx.clickVisual('button:User Creation');
        await ctx.sleep(900);
        await ctx.smoothScroll(260);
        await ctx.sleep(1100);
        await ctx.scrollToTop();
        await ctx.clickVisual('button:Holidays');
        await ctx.sleep(1100);
        await ctx.smoothScroll(240);
      },
    },
    {
      id: 'adm-07-quiz-bank',
      stepBadge: 'STEP 6 OF 8',
      caption: 'Manage the 120-Question ARRT Quiz Bank, Notifications & Forms',
      narration:
        'Open ARRT Quiz Bank to search, add, edit, or archive questions across Patient Care, Safety, Image Production, and Procedures—syncing live to every student. You can also broadcast targeted alerts in Notifications Center, build clinical rules and email templates, publish custom electronic forms, and manage granular role permissions.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.clickVisual('button:ARRT Quiz Bank');
        await ctx.sleep(1000);
        await ctx.smoothScroll(320);
        await ctx.sleep(1300);
      },
    },
    {
      id: 'adm-08-testing-help-audit',
      stepBadge: 'STEP 7 OF 8',
      caption: 'Admin View-As Testing Switcher, Setup & Help Guide & Audit Trail',
      narration:
        'In the top header, authenticated Admins can switch cleanly between Admin, Proctor, and Student views to verify any workflow before students see it. Click Setup and Help anytime for Android and iPhone download links, an interactive setup checklist, and printable training manuals—while the Audit tab logs every action for accreditation.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.moveCursorTo('View As:');
        await ctx.sleep(900);
        await ctx.clickVisual('button:Setup & Help');
        await ctx.sleep(1000);
        await ctx.smoothScroll(320);
        await ctx.sleep(1300);
        await ctx.scrollToTop();
        await ctx.clickVisual('button:Audit');
        await ctx.sleep(1000);
      },
    },
    {
      id: 'adm-09-outro',
      stepBadge: 'COMPLETE',
      caption: 'Complete Program Governance with RadTeaching',
      narration:
        'That completes the RadTeaching Program Admin walkthrough. Everything syncs in real time across web, Android, and iPhone with strict role-based security.',
      slate: {
        eyebrow: 'RADMANAGEMENT LLC · RADTEACHING',
        title: 'Program Admin Training Complete',
        subtitle:
          'radteaching.org · Unified Clinical Competency, Scheduling, Quiz Analytics & Compliance',
        variant: 'closing',
      },
      tailPadSec: 0.8,
    },
  ],
};
