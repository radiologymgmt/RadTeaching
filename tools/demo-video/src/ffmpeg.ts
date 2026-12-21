import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffmpegPathImport from 'ffmpeg-static';
import type { RecordedBeatTiming } from './types.js';

function getFfmpegBin(): string {
  const bin = ffmpegPathImport as unknown as string | null;
  if (!bin || !fs.existsSync(bin)) {
    throw new Error('ffmpeg-static binary not found.');
  }
  return bin;
}

function formatSrtTime(sec: number): string {
  const safe = Math.max(0, sec);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function formatVttTime(sec: number): string {
  return formatSrtTime(sec).replace(',', '.');
}

/**
 * Split long beat narration into readable ~12-word subtitle cues proportional to character count.
 */
function splitNarrationIntoCues(
  text: string,
  startSec: number,
  durationSec: number
): Array<{ start: number; end: number; text: string }> {
  const sentences = text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  const chunks: string[] = [];
  for (const s of sentences) {
    if (s.length <= 92) {
      chunks.push(s);
    } else {
      const words = s.split(' ');
      let cur = '';
      for (const w of words) {
        if ((cur + ' ' + w).trim().length > 84 && cur) {
          chunks.push(cur.trim());
          cur = w;
        } else {
          cur = (cur + ' ' + w).trim();
        }
      }
      if (cur) chunks.push(cur.trim());
    }
  }

  const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1;
  let cursor = startSec;
  return chunks.map((chunk, idx) => {
    const share = (chunk.length / totalChars) * durationSec;
    const end = idx === chunks.length - 1 ? startSec + durationSec : cursor + share;
    const out = { start: cursor, end, text: chunk };
    cursor = end;
    return out;
  });
}

export function writeCaptionFiles(
  timings: RecordedBeatTiming[],
  srtPath: string,
  vttPath: string
): void {
  const srtLines: string[] = [];
  const vttLines: string[] = ['WEBVTT', ''];
  let idx = 1;

  for (const item of timings) {
    const cues = splitNarrationIntoCues(
      item.beat.narration,
      item.videoStartSec,
      item.durationSec
    );
    for (const cue of cues) {
      srtLines.push(String(idx));
      srtLines.push(`${formatSrtTime(cue.start)} --> ${formatSrtTime(cue.end)}`);
      srtLines.push(cue.text);
      srtLines.push('');

      vttLines.push(`${formatVttTime(cue.start)} --> ${formatVttTime(cue.end)}`);
      vttLines.push(cue.text);
      vttLines.push('');
      idx += 1;
    }
  }

  fs.writeFileSync(srtPath, srtLines.join('\n'), 'utf8');
  fs.writeFileSync(vttPath, vttLines.join('\n'), 'utf8');
}

/**
 * Composite recorded Playwright WebM + exact-millisecond beat WAVs with -16 LUFS broadcast loudnorm
 * into a crisp 1280x720 H.264 (+faststart) AAC 192k MP4.
 */
export function compositeMp4WithAudio(
  rawVideoPath: string,
  timings: RecordedBeatTiming[],
  outputMp4Path: string
): void {
  const ffmpeg = getFfmpegBin();
  const mixedAudioPath = outputMp4Path.replace(/\.mp4$/i, '.mixed.wav');

  // Pass 1 (Audio-only, ~1-2s): delay each beat WAV to exact videoStartSec, mix & normalize to -16 LUFS
  const audioArgs: string[] = ['-y'];
  for (const t of timings) {
    audioArgs.push('-i', t.wavPath);
  }

  const filterParts: string[] = [];
  const delayedLabels: string[] = [];

  timings.forEach((t, i) => {
    const delayMs = Math.max(0, Math.round(t.videoStartSec * 1000));
    const label = `a${i}`;
    filterParts.push(
      `[${i}:a]adelay=${delayMs}|${delayMs},aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[${label}]`
    );
    delayedLabels.push(`[${label}]`);
  });

  filterParts.push(
    `${delayedLabels.join('')}amix=inputs=${timings.length}:duration=longest:dropout_transition=0:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[aout]`
  );

  audioArgs.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[aout]',
    '-c:a',
    'pcm_s16le',
    '-ar',
    '48000',
    '-ac',
    '2',
    mixedAudioPath
  );

  execFileSync(ffmpeg, audioArgs, { stdio: 'inherit' });

  // Pass 2 (Fast H.264 crf 19 + AAC 192k + faststart mux)
  const videoArgs: string[] = [
    '-y',
    '-i',
    rawVideoPath,
    '-i',
    mixedAudioPath,
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-vf',
    'scale=1280:720:flags=bilinear,fps=30',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '19',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-shortest',
    outputMp4Path,
  ];

  execFileSync(ffmpeg, videoArgs, { stdio: 'inherit' });
  try {
    fs.unlinkSync(mixedAudioPath);
  } catch {
    // Cleanup best-effort
  }
}

export function extractPosterAndQaFrames(
  mp4Path: string,
  posterPath: string,
  qaDir: string,
  posterSec: number,
  totalSec: number
): string[] {
  const ffmpeg = getFfmpegBin();
  fs.mkdirSync(qaDir, { recursive: true });

  // Poster PNG
  execFileSync(
    ffmpeg,
    [
      '-y',
      '-ss',
      String(Math.max(1, posterSec).toFixed(2)),
      '-i',
      mp4Path,
      '-frames:v',
      '1',
      '-q:v',
      '2',
      posterPath,
    ],
    { stdio: 'pipe' }
  );

  // 4 QA Keyframes across the timeline
  const ratios = [0.16, 0.42, 0.68, 0.88];
  const base = path.basename(mp4Path, '.mp4');
  const qaPaths: string[] = [];

  ratios.forEach((ratio, idx) => {
    const ts = Math.max(1, Math.min(totalSec - 1, totalSec * ratio));
    const framePath = path.join(qaDir, `${base}_qa_${idx + 1}.png`);
    execFileSync(
      ffmpeg,
      [
        '-y',
        '-ss',
        ts.toFixed(2),
        '-i',
        mp4Path,
        '-frames:v',
        '1',
        '-q:v',
        '2',
        framePath,
      ],
      { stdio: 'pipe' }
    );
    qaPaths.push(framePath);
  });

  return qaPaths;
}
