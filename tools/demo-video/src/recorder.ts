import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Locator, type Page } from 'playwright-core';
import { DEMO_OVERLAY_INIT_SCRIPT } from './overlay.js';
import type {
  BeatActionContext,
  RecordedBeatTiming,
  Storyboard,
  SynthesizedBeat,
} from './types.js';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function resolveTarget(
  page: Page,
  selectorOrText: string,
  options?: { exact?: boolean; nth?: number }
): Promise<Locator | null> {
  const nth = options?.nth ?? 0;
  let loc: Locator;
  if (
    selectorOrText.startsWith('css=') ||
    selectorOrText.startsWith('#') ||
    selectorOrText.startsWith('.') ||
    selectorOrText.startsWith('[')
  ) {
    const clean = selectorOrText.startsWith('css=') ? selectorOrText.slice(4) : selectorOrText;
    loc = page.locator(clean).nth(nth);
  } else if (selectorOrText.startsWith('button:')) {
    const name = selectorOrText.slice('button:'.length);
    loc = page.getByRole('button', { name, exact: options?.exact ?? false }).nth(nth);
  } else {
    loc = page.getByText(selectorOrText, { exact: options?.exact ?? false }).nth(nth);
  }

  try {
    await loc.waitFor({ state: 'visible', timeout: 3500 });
    return loc;
  } catch {
    return null;
  }
}

export async function recordStoryboardVideo(
  storyboard: Storyboard,
  synthesizedBeats: SynthesizedBeat[],
  baseUrl: string,
  rawVideoDir: string
): Promise<{ rawVideoPath: string; timings: RecordedBeatTiming[]; totalSec: number }> {
  fs.mkdirSync(rawVideoDir, { recursive: true });

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--window-size=1280,720', '--disable-gpu-sandbox'],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    recordVideo: {
      dir: rawVideoDir,
      size: { width: 1280, height: 720 },
    },
  });

  await context.addInitScript(DEMO_OVERLAY_INIT_SCRIPT);
  const page = await context.newPage();
  page.on('pageerror', (err) => console.error('  [PageError]', err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('  [ConsoleError]', msg.text());
  });

  // Capture recording start reference timestamp immediately after page creation
  const recordOriginMs = Date.now();
  const targetUrl = `${baseUrl}/?demoVideoRole=${storyboard.roleQueryParam}&demoTheme=${storyboard.theme}`;

  await page.goto(targetUrl, { waitUntil: 'commit', timeout: 60000 });
  await page.waitForSelector('body', { state: 'attached', timeout: 30000 });

  // Immediately present intro slate while React hydrates so the video opens cleanly with zero flash
  const firstBeat = synthesizedBeats[0]?.beat;
  if (firstBeat?.slate) {
    await page
      .evaluate(
        ([eyebrow, title, subtitle]) => {
          (
            window as unknown as {
              __demoOverlay?: { showSlate: (e: string, t: string, s: string) => void };
            }
          ).__demoOverlay?.showSlate(eyebrow, title, subtitle);
        },
        [firstBeat.slate.eyebrow, firstBeat.slate.title, firstBeat.slate.subtitle]
      )
      .catch(() => {});
  }

  // Wait for portal shell & content to render before starting beat 1
  await page.waitForSelector('header', { timeout: 60000 });
  await page.waitForSelector('main', { timeout: 60000 });
  await sleep(600);

  const ctxHelpers: BeatActionContext = {
    page,
    sleep,
    async moveCursorTo(selectorOrText, options) {
      const loc = await resolveTarget(page, selectorOrText, options);
      if (!loc) return;
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      const box = await loc.boundingBox();
      if (!box) return;
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      await page.evaluate(
        ([x, y]) => {
          (window as unknown as { __demoOverlay?: { moveCursor: (a: number, b: number) => void } })
            .__demoOverlay?.moveCursor(x, y);
        },
        [cx, cy]
      );
      await sleep(460);
    },
    async clickVisual(selectorOrText, options) {
      const loc = await resolveTarget(page, selectorOrText, options);
      if (!loc) {
        console.warn(`  [Recorder] Skipping missing target: "${selectorOrText}"`);
        return;
      }
      await loc.scrollIntoViewIfNeeded().catch(() => {});
      const box = await loc.boundingBox();
      if (box) {
        const cx = box.x + box.width / 2;
        const cy = box.y + box.height / 2;
        await page.evaluate(
          ([x, y]) => {
            const ov = (
              window as unknown as {
                __demoOverlay?: {
                  moveCursor: (a: number, b: number) => void;
                  clickRipple: (a: number, b: number) => void;
                };
              }
            ).__demoOverlay;
            ov?.moveCursor(x, y);
          },
          [cx, cy]
        );
        await sleep(440);
        await page.evaluate(
          ([x, y]) => {
            const ov = (
              window as unknown as {
                __demoOverlay?: { clickRipple: (a: number, b: number) => void };
              }
            ).__demoOverlay;
            ov?.clickRipple(x, y);
          },
          [cx, cy]
        );
      }
      await loc.click({ timeout: 4000 }).catch(() => {});
      await sleep(320);
    },
    async smoothScroll(deltaY: number) {
      await page.evaluate((dy) => {
        window.scrollBy({ top: dy, behavior: 'smooth' });
      }, deltaY);
      await sleep(750);
    },
    async scrollToTop() {
      await page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      await sleep(450);
    },
  };

  const timings: RecordedBeatTiming[] = [];

  for (let idx = 0; idx < synthesizedBeats.length; idx++) {
    const item = synthesizedBeats[idx];
    const { beat, wavPath, durationSec } = item;
    const tailPadSec = beat.tailPadSec ?? 0.7;

    if (beat.slate) {
      await page.evaluate(
        ([eyebrow, title, subtitle]) => {
          const ov = (
            window as unknown as {
              __demoOverlay?: {
                hideCursor: () => void;
                setCaption: (b: string, t: string) => void;
                showSlate: (e: string, ti: string, s: string) => void;
              };
            }
          ).__demoOverlay;
          ov?.hideCursor();
          ov?.setCaption('', '');
          ov?.showSlate(eyebrow, title, subtitle);
        },
        [beat.slate.eyebrow, beat.slate.title, beat.slate.subtitle]
      );
      await sleep(360);
    } else {
      await page.evaluate(
        ([badge, caption]) => {
          const ov = (
            window as unknown as {
              __demoOverlay?: {
                hideSlate: () => void;
                setCaption: (b: string, t: string) => void;
              };
            }
          ).__demoOverlay;
          ov?.hideSlate();
          ov?.setCaption(badge, caption);
        },
        [beat.stepBadge, beat.caption]
      );
    }

    const beatStartMs = Date.now();
    const videoStartSec = (beatStartMs - recordOriginMs) / 1000;
    console.log(
      `  [Beat ${idx + 1}/${synthesizedBeats.length}] ${beat.id} @ ${videoStartSec.toFixed(2)}s (audio ${durationSec.toFixed(2)}s)`
    );

    if (beat.action) {
      try {
        await beat.action(ctxHelpers);
      } catch (err) {
        console.warn(`  [Recorder] Non-fatal action warning in ${beat.id}:`, err);
      }
    }

    // Hold until audio finishes + breathing room so audio & visual beats stay 100% synced
    const targetDurationMs = Math.round((durationSec + tailPadSec) * 1000);
    const elapsedMs = Date.now() - beatStartMs;
    if (elapsedMs < targetDurationMs) {
      await sleep(targetDurationMs - elapsedMs);
    }

    const videoEndSec = (Date.now() - recordOriginMs) / 1000;
    timings.push({
      beat,
      wavPath,
      durationSec,
      videoStartSec,
      videoEndSec,
    });
  }

  // Brief final hold before closing context to flush video buffers
  await sleep(600);
  const totalSec = (Date.now() - recordOriginMs) / 1000;

  const videoHandle = page.video();
  await page.close();
  await context.close();
  await browser.close();

  if (!videoHandle) {
    throw new Error('Playwright video handle was not initialized.');
  }
  const rawVideoPath = await videoHandle.path();
  return { rawVideoPath, timings, totalSec };
}
