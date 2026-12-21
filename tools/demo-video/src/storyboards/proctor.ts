import type { Storyboard } from '../types.js';

export const proctorStoryboard: Storyboard = {
  id: 'proctor',
  outputBaseName: 'radteaching-proctor-walkthrough',
  title: 'RadTeaching Proctor & Clinical Preceptor Walkthrough',
  subtitle: 'Shift Verification, Competency Sign-Off, Evaluations, Site Schedule & 1-to-1 Messaging',
  roleQueryParam: 'proctor',
  voice: 'Charon',
  theme: 'dark',
  posterBeatIndex: 1,
  beats: [
    {
      id: 'prc-01-intro',
      stepBadge: 'INTRO',
      caption: 'Welcome to the RadTeaching Proctor Portal',
      narration:
        'Welcome to the RadTeaching Proctor and Clinical Preceptor training walkthrough. In the next three minutes, we will cover verifying daily student shifts, reviewing and signing off on radiology competencies, completing evaluations, checking your assigned site schedule, and sending one-to-one student alerts.',
      slate: {
        eyebrow: 'RADMANAGEMENT LLC · RADTEACHING',
        title: 'Proctor & Preceptor Training Guide',
        subtitle:
          'Attendance & GPS Verification · Competency Attestation · Evaluations · Site Schedule',
        variant: 'intro',
      },
      tailPadSec: 0.6,
    },
    {
      id: 'prc-02-shifts',
      stepBadge: 'STEP 1 OF 6',
      caption: 'Daily Shifts, GPS Flags & 1-Tap Batch Verification',
      narration:
        'After signing in, your workspace opens to the Shifts tab. At the top, you see your assigned hospital site and live supervision ratio compliance. Review student check-in and check-out times along with automated GPS, late arrival, or early departure flags—and use Batch Verify Clean Shifts to approve compliant attendance in a single click.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.moveCursorTo('Supervision Ratio');
        await ctx.sleep(900);
        await ctx.smoothScroll(340);
        await ctx.sleep(1400);
        await ctx.scrollToTop();
      },
    },
    {
      id: 'prc-03-comps-queue',
      stepBadge: 'STEP 2 OF 6',
      caption: 'Pending Competency Verification Queue & Filters',
      narration:
        'Click the Comps tab to review pending student competencies assigned to your clinical site. You can filter by student, site, or procedure name to quickly locate an exam logged by your student.',
      action: async (ctx) => {
        await ctx.clickVisual('button:Comps');
        await ctx.sleep(900);
        await ctx.smoothScroll(240);
        await ctx.sleep(1200);
      },
    },
    {
      id: 'prc-04-comps-review',
      stepBadge: 'STEP 3 OF 6',
      caption: 'Inspect Technical Factors, Site Tech Coverage & Attestation',
      narration:
        'Open a pending competency to inspect the exact views taken, kVp, mAs, SID, repeat documentation, and student notes. If a site staff technologist observed the exam while you were unavailable, select them in the covering technologist dropdown, choose Verify or Return for Revision, confirm your direct observation attestation, and submit.',
      action: async (ctx) => {
        const reviewBtn = ctx.page
          .getByRole('button', { name: /Review|Sign Off|Verify/i })
          .first();
        if (await reviewBtn.isVisible().catch(() => false)) {
          await ctx.clickVisual('button:Review');
          await ctx.sleep(1000);
          await ctx.smoothScroll(260);
          await ctx.sleep(1200);
        } else {
          await ctx.smoothScroll(300);
          await ctx.sleep(1200);
        }
      },
    },
    {
      id: 'prc-05-evaluations',
      stepBadge: 'STEP 4 OF 6',
      caption: 'Student Evaluations, Likert Rubric & Self-Eval Comparison',
      narration:
        'Scroll down inside Comps to access Scheduled Evaluation Windows and the standardized Likert clinical rubric. You can compare your scores side-by-side against the student’s self-evaluation and submit formal mid-semester or end-of-rotation assessments directly into their permanent record.',
      action: async (ctx) => {
        await ctx.smoothScroll(480);
        await ctx.sleep(1400);
        await ctx.smoothScroll(360);
        await ctx.sleep(1000);
      },
    },
    {
      id: 'prc-06-schedule',
      stepBadge: 'STEP 5 OF 6',
      caption: 'Site-Restricted Clinical Rotation Schedule',
      narration:
        'Open the Schedule tab to inspect today’s and this week’s rotations restricted strictly to your assigned clinical sites. National holidays and program days off are automatically excluded so you always see accurate clinical coverage.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.clickVisual('button:Schedule');
        await ctx.sleep(900);
        await ctx.smoothScroll(300);
        await ctx.sleep(1300);
      },
    },
    {
      id: 'prc-07-alerts-incidents',
      stepBadge: 'STEP 6 OF 6',
      caption: '1-to-1 Student Messaging & Confidential Incident Reporting',
      narration:
        'Use the Alerts tab to read program broadcasts and send direct one-to-one messages to assigned students or coordinators. If a needle-stick, patient fall, or radiation safety event ever occurs, click Report Incident in the top banner to submit a confidential urgent alert straight to the Program Director.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.clickVisual('button:Alerts');
        await ctx.sleep(1100);
        await ctx.moveCursorTo('button:Report Incident');
        await ctx.sleep(900);
      },
    },
    {
      id: 'prc-08-outro',
      stepBadge: 'COMPLETE',
      caption: 'Streamlined Clinical Supervision with RadTeaching',
      narration:
        'Thank you for precepting with RadTeaching. On mobile devices, you can also use the center Scan QR button for instant bedside competency sign-offs.',
      slate: {
        eyebrow: 'RADMANAGEMENT LLC · RADTEACHING',
        title: 'Proctor Workflow Complete',
        subtitle:
          'Fast Attendance Verification · Compliant Supervision Ratios · Instant QR Sign-Off',
        variant: 'closing',
      },
      tailPadSec: 0.8,
    },
  ],
};
