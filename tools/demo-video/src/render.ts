import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compositeMp4WithAudio,
  extractPosterAndQaFrames,
  writeCaptionFiles,
} from './ffmpeg.js';
import { recordStoryboardVideo } from './recorder.js';
import { adminStoryboard } from './storyboards/admin.js';
import { proctorStoryboard } from './storyboards/proctor.js';
import { studentStoryboard } from './storyboards/student.js';
import { synthesizeStoryboardAudio } from './tts.js';
import type { Storyboard, WalkthroughId } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TOOL_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(TOOL_DIR, '..', '..');
const OUTPUT_DIR = path.join(TOOL_DIR, 'output');
const AUDIO_CACHE_DIR = path.join(OUTPUT_DIR, 'audio-cache');
const RAW_VIDEO_DIR = path.join(OUTPUT_DIR, 'raw-video');
const FINAL_DIR = path.join(OUTPUT_DIR, 'final');
const QA_DIR = path.join(OUTPUT_DIR, 'qa-frames');

// Load optional tools/demo-video/.env without requiring dotenv
function loadLocalEnv() {
  const envPath = path.join(TOOL_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && val && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function waitForServer(url: string, timeoutMs = 45000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
      if (res.ok) return;
    } catch {
      // Retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for local Vite dev server at ${url}`);
}

async function startIsolatedViteServer(port: number): Promise<{ url: string; proc: ChildProcess }> {
  const url = `http://127.0.0.1:${port}`;
  const viteScript = path.join(REPO_ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const proc = spawn(
    process.execPath,
    [viteScript, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: REPO_ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env, DISABLE_HMR: 'true' },
    }
  );

  proc.stdout?.on('data', () => {
    // Drain stdout so Windows pipe buffer never blocks Vite
  });
  proc.stderr?.on('data', (chunk) => {
    const s = chunk.toString();
    if (!s.includes('VITE_CONFIG_NATIVE_IGNORE_WARNING') && !s.includes('configLoader')) {
      process.stderr.write(`[vite] ${s}`);
    }
  });

  await waitForServer(url);
  // Pre-warm Vite module transform for main.tsx and App.tsx before Chrome recording begins
  try {
    const r1 = await fetch(`${url}/src/main.tsx`, { signal: AbortSignal.timeout(30000) });
    const r2 = await fetch(`${url}/src/App.tsx`, { signal: AbortSignal.timeout(30000) });
    if (!r1.ok || !r2.ok) {
      console.warn(`  [Vite Warmup] main=${r1.status} App=${r2.status}`);
    }
  } catch (err) {
    console.warn(`  [Vite Warmup] skipped:`, err);
  }
  return { url, proc };
}

const STORYBOARDS: Record<WalkthroughId, Storyboard> = {
  student: studentStoryboard,
  proctor: proctorStoryboard,
  admin: adminStoryboard,
};

async function renderOne(storyboard: Storyboard, baseUrl: string) {
  console.log(`\n============================================================`);
  console.log(`Rendering Walkthrough: ${storyboard.title}`);
  console.log(`Voice: ${storyboard.voice} | Beats: ${storyboard.beats.length}`);
  console.log(`============================================================`);

  fs.mkdirSync(FINAL_DIR, { recursive: true });
  fs.mkdirSync(QA_DIR, { recursive: true });

  // 1. Audio-first synthesis & exact WAV duration measurement
  const synthBeats = await synthesizeStoryboardAudio(
    storyboard.beats,
    storyboard.voice,
    AUDIO_CACHE_DIR
  );

  const totalSpeechSec = synthBeats.reduce((acc, b) => acc + b.durationSec, 0);
  console.log(`Total narration audio: ${totalSpeechSec.toFixed(1)}s`);

  // 2. Beat-synced Playwright 1280x720 Chrome recording
  const { rawVideoPath, timings, totalSec } = await recordStoryboardVideo(
    storyboard,
    synthBeats,
    baseUrl,
    RAW_VIDEO_DIR
  );
  console.log(`Recorded raw WebM: ${rawVideoPath} (${totalSec.toFixed(1)}s)`);

  // 3. Composite H.264 MP4 + broadcast -16 LUFS audio + SRT/VTT captions + Poster & QA keyframes
  const mp4Path = path.join(FINAL_DIR, `${storyboard.outputBaseName}.mp4`);
  const srtPath = path.join(FINAL_DIR, `${storyboard.outputBaseName}.srt`);
  const vttPath = path.join(FINAL_DIR, `${storyboard.outputBaseName}.vtt`);
  const posterPath = path.join(FINAL_DIR, `${storyboard.outputBaseName}-poster.png`);

  writeCaptionFiles(timings, srtPath, vttPath);
  compositeMp4WithAudio(rawVideoPath, timings, mp4Path);

  const posterTiming = timings[Math.min(storyboard.posterBeatIndex, timings.length - 1)];
  const posterSec = posterTiming ? posterTiming.videoStartSec + 1.8 : Math.min(8, totalSec * 0.2);
  const qaFrames = extractPosterAndQaFrames(mp4Path, posterPath, QA_DIR, posterSec, totalSec);

  const sizeMb = (fs.statSync(mp4Path).size / (1024 * 1024)).toFixed(2);
  console.log(`\n[DONE] ${storyboard.outputBaseName}.mp4 (${sizeMb} MB, ${totalSec.toFixed(1)}s)`);
  console.log(`  MP4:    ${mp4Path}`);
  console.log(`  SRT:    ${srtPath}`);
  console.log(`  VTT:    ${vttPath}`);
  console.log(`  Poster: ${posterPath}`);
  console.log(`  QA PNGs: ${qaFrames.join(', ')}`);
}

async function main() {
  loadLocalEnv();
  const arg = (process.argv[2] || 'all').toLowerCase();
  const targets: WalkthroughId[] =
    arg === 'all'
      ? ['student', 'proctor', 'admin']
      : arg === 'student' || arg === 'proctor' || arg === 'admin'
      ? [arg]
      : (() => {
          throw new Error(`Unknown target "${arg}". Use student | proctor | admin | all.`);
        })();

  const port = 4179;
  console.log(`Starting isolated local Vite dev server on http://127.0.0.1:${port} ...`);
  const { url, proc } = await startIsolatedViteServer(port);

  try {
    for (const id of targets) {
      await renderOne(STORYBOARDS[id], url);
    }
  } finally {
    proc.kill();
  }
}

main().catch((err) => {
  console.error('Demo video render failed:', err);
  process.exit(1);
});
