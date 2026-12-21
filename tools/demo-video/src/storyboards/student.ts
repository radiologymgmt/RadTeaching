import type { Storyboard } from '../types.js';

export const studentStoryboard: Storyboard = {
  id: 'student',
  outputBaseName: 'radteaching-student-walkthrough',
  title: 'RadTeaching Student Portal Walkthrough',
  subtitle: 'GPS Check-In, Competency Logging, QR Fast-Pass, Progress & ARRT Registry Prep',
  roleQueryParam: 'student',
  voice: 'Kore',
  theme: 'dark',
  posterBeatIndex: 1,
  beats: [
    {
      id: 'stu-01-intro',
      stepBadge: 'INTRO',
      caption: 'Welcome to RadTeaching Student Portal',
      narration:
        'Welcome to RadTeaching by RadManagement. In this quick walkthrough, you will learn how to check in for clinical shifts, log radiology competencies, display your QR Fast-Pass, track ARRT mandatory progress, and practice with the built-in 120-question registry exam bank.',
      slate: {
        eyebrow: 'RADMANAGEMENT LLC · RADTEACHING',
        title: 'Student Clinical Portal Walkthrough',
        subtitle:
          'Shift GPS Check-In · Competency Logging · QR Fast-Pass · 120-Question ARRT Registry Prep',
        variant: 'intro',
      },
      tailPadSec: 0.6,
    },
    {
      id: 'stu-02-schedule',
      stepBadge: 'STEP 1 OF 7',
      caption: 'Schedule, Clinical Hour Bank & GPS Geofence Shift Check-In',
      narration:
        'When you sign in with your verified Google account, you land directly on the Schedule tab. Your assigned hospital site, geofence check-in card, and live Clinical Hour Bank appear right at the top. Tap Check In once you arrive on site to record verified attendance automatically, even in lead-lined rooms with offline sync.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.moveCursorTo('Schedule');
        await ctx.sleep(900);
        await ctx.smoothScroll(340);
        await ctx.sleep(1200);
        await ctx.scrollToTop();
      },
    },
    {
      id: 'stu-03-cases',
      stepBadge: 'STEP 2 OF 7',
      caption: 'Log ARRT Radiology Competencies & Quick Practice Cases',
      narration:
        'Open the Cases tab to log either a graded ARRT competency or a quick practice case. Select an anatomical region, pick the exam, and RadTeaching pre-fills standard projections and technical factors like kVp and mAs so you only edit exceptions, document any repeats, and submit with your attestation.',
      action: async (ctx) => {
        await ctx.clickVisual('button:Cases');
        await ctx.sleep(700);
        await ctx.smoothScroll(320);
        await ctx.sleep(1400);
        await ctx.smoothScroll(280);
      },
    },
    {
      id: 'stu-04-qr-fastpass',
      stepBadge: 'STEP 3 OF 7',
      caption: 'QR Fast-Pass for Instant In-Person Proctor Sign-Off',
      narration:
        'Right after submitting a competency, click QR Fast-Pass in the top header. Your clinical proctor simply scans this code from their phone or enters their verification PIN to sign off on your exam on the spot—eliminating paper forms and delayed signatures.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.clickVisual('button:QR Fast-Pass');
        await ctx.sleep(2400);
        await ctx.page.keyboard.press('Escape');
        await ctx.sleep(400);
        const closeBtn = ctx.page.getByRole('button', { name: /close/i }).first();
        if (await closeBtn.isVisible().catch(() => false)) {
          await closeBtn.click().catch(() => {});
        }
      },
    },
    {
      id: 'stu-05-progress',
      stepBadge: 'STEP 4 OF 7',
      caption: 'Track Mandatory & Elective ARRT Competency Progress',
      narration:
        'Switch to the Progress tab anytime to see your real-time completion across all 37 mandatory and 15 elective ARRT procedures, repeat rate metrics, and recent verification logs. Filter to Needed Mandatory exams to see exactly what to target on your next rotation.',
      action: async (ctx) => {
        await ctx.clickVisual('button:Progress');
        await ctx.sleep(800);
        await ctx.smoothScroll(320);
        await ctx.sleep(1200);
        await ctx.scrollToTop();
      },
    },
    {
      id: 'stu-06-arrt-quiz',
      stepBadge: 'STEP 5 OF 7',
      caption: '120-Question ARRT Registry Prep Quiz (Study & Board Exam Modes)',
      narration:
        'Open the ARRT Quiz tab to prepare for your board exam across all four official domains: Patient Care, Safety, Image Production, and Procedures. Choose Study Mode for instant clinical rationales or Board Exam Mode for timed practice, and review your domain mastery bars after every attempt.',
      action: async (ctx) => {
        await ctx.clickVisual('button:ARRT Quiz');
        await ctx.sleep(900);
        await ctx.smoothScroll(240);
        await ctx.sleep(900);
        await ctx.clickVisual('button:Start Quiz');
        await ctx.sleep(1000);
        // Click first answer option visibly using studio cursor to show instant Clinical Rationale card
        const optBtn = ctx.page.locator('main div.space-y-2\\.5 button').first();
        if (await optBtn.isVisible().catch(() => false)) {
          const box = await optBtn.boundingBox().catch(() => null);
          if (box) {
            await ctx.page.evaluate(
              ({ x, y }) => {
                (window as any).__demoOverlay?.moveCursor(x, y);
                setTimeout(() => (window as any).__demoOverlay?.clickRipple(x, y), 220);
              },
              { x: box.x + Math.min(180, box.width / 2), y: box.y + box.height / 2 }
            );
            await ctx.sleep(280);
          }
          await optBtn.click().catch(() => {});
          await ctx.sleep(1600);
        }
        await ctx.smoothScroll(280);
      },
    },
    {
      id: 'stu-07-more-modules',
      stepBadge: 'STEP 6 OF 7',
      caption: 'Dosimetry, BLS/Onboarding Wallet, Handbooks & Job Board',
      narration:
        'Under More Modules, you have one-click access to radiation dosimetry readings, your BLS and immunization credential wallet, self-evaluations, confidential incident reporting, hospital protocols, and the partner hospital job board.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.clickVisual('button:More Modules');
        await ctx.sleep(900);
        await ctx.smoothScroll(280);
        await ctx.sleep(1200);
      },
    },
    {
      id: 'stu-08-notifications',
      stepBadge: 'STEP 7 OF 7',
      caption: 'Receive & Reply to Proctor and Program Alerts',
      narration:
        'Finally, check the Notifications tab to read and reply to messages from your clinical proctors and program coordinators. Every announcement and reply is tracked clearly so you never miss an evaluation window or schedule update.',
      action: async (ctx) => {
        await ctx.scrollToTop();
        await ctx.clickVisual('button:Notifications');
        await ctx.sleep(1000);
      },
    },
    {
      id: 'stu-09-outro',
      stepBadge: 'COMPLETE',
      caption: 'Ready for Clinical Rotations & ARRT Success',
      narration:
        'You are ready to use RadTeaching on both desktop and mobile—including offline inside radiology suites. Good luck on your clinical rotations and ARRT board preparation!',
      slate: {
        eyebrow: 'RADMANAGEMENT LLC · RADTEACHING',
        title: 'Ready for Clinical Success',
        subtitle:
          'Access anytime at radteaching.org · Install on iPhone Safari or Android App Tester',
        variant: 'closing',
      },
      tailPadSec: 0.8,
    },
  ],
};
