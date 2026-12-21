import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import type { StoryboardBeat, SynthesizedBeat, VoicePersona } from './types.js';

const DEFAULT_GCP_PROJECT = process.env.GCP_PROJECT_ID || 'project-27d0acd7-e23c-4513-907';
const DEFAULT_GCLOUD_ACCOUNT = process.env.GCLOUD_ACCOUNT || 'radiologymgmt@gmail.com';

let cachedGcloudToken: { token: string; fetchedAt: number } | null = null;
let geminiBlocked = false;

function findGcloudCmd(): string {
  const candidates = [
    path.join(
      process.env.LOCALAPPDATA || '',
      'Google',
      'Cloud SDK',
      'google-cloud-sdk',
      'bin',
      'gcloud.cmd'
    ),
    'gcloud.cmd',
    'gcloud',
  ];
  for (const c of candidates) {
    if (c && (c === 'gcloud' || c === 'gcloud.cmd' || fs.existsSync(c))) {
      return c;
    }
  }
  return 'gcloud.cmd';
}

function getGcloudAccessToken(): string {
  const now = Date.now();
  if (cachedGcloudToken && now - cachedGcloudToken.fetchedAt < 25 * 60 * 1000) {
    return cachedGcloudToken.token;
  }
  const gcloudPath = findGcloudCmd();
  const env = {
    ...process.env,
    CLOUDSDK_METRICS_REQUEST_ATTRIBUTION:
      'agent-skills/1.0 (skill:gcloud; plugin:google-cloud-developer)',
  };
  const out = execFileSync(
    'cmd.exe',
    [
      '/c',
      gcloudPath,
      'auth',
      'print-access-token',
      `--account=${DEFAULT_GCLOUD_ACCOUNT}`,
      '--quiet',
    ],
    { encoding: 'utf8', env }
  ).trim();
  if (!out) {
    throw new Error('Failed to obtain gcloud access token for Cloud TTS.');
  }
  cachedGcloudToken = { token: out, fetchedAt: now };
  return out;
}

/**
 * Parse exact WAV duration directly from the RIFF/WAVE header (fmt + data chunks).
 */
export function getWavDurationSec(wavPath: string): number {
  const buf = fs.readFileSync(wavPath);
  if (buf.length < 44 || buf.toString('ascii', 0, 4) !== 'RIFF') {
    throw new Error(`Invalid WAV file: ${wavPath}`);
  }
  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString('ascii', offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);
    if (chunkId === 'fmt ') {
      byteRate = buf.readUInt32LE(offset + 8 + 8);
    } else if (chunkId === 'data') {
      dataSize = chunkSize;
      break;
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }
  if (!byteRate || !dataSize) {
    // Fallback assuming 24kHz 16-bit mono PCM
    return Math.max(0.5, (buf.length - 44) / (24000 * 2));
  }
  return dataSize / byteRate;
}

/**
 * Wrap raw 24 kHz 16-bit mono PCM into a standard RIFF WAV container if needed.
 */
function ensureWavBuffer(raw: Buffer): Buffer {
  if (raw.length >= 12 && raw.toString('ascii', 0, 4) === 'RIFF') {
    return raw;
  }
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + raw.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(raw.length, 40);
  return Buffer.concat([header, raw]);
}

async function synthesizeWithGeminiTts(text: string, voice: VoicePersona): Promise<Buffer | null> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey || geminiBlocked) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const interaction = await ai.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: text,
      response_modalities: ['audio'],
      generation_config: {
        speech_config: [{ voice, language: 'en-US' }],
      },
    });
    const audioOut = (interaction as unknown as { output_audio?: { data?: string } }).output_audio;
    if (audioOut?.data) {
      return ensureWavBuffer(Buffer.from(audioOut.data, 'base64'));
    }
    return null;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[TTS] Gemini 3.8 Flash TTS unavailable (${msg}); falling back to Cloud TTS Chirp 3 HD.`);
    geminiBlocked = true;
    return null;
  }
}

async function synthesizeWithCloudChirp3Hd(text: string, voice: VoicePersona): Promise<Buffer> {
  const token = getGcloudAccessToken();
  const voiceName = voice === 'Kore' ? 'en-US-Chirp3-HD-Kore' : 'en-US-Chirp3-HD-Charon';

  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'X-Goog-User-Project': DEFAULT_GCP_PROJECT,
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify({
      input: { text },
      voice: {
        languageCode: 'en-US',
        name: voiceName,
      },
      audioConfig: {
        audioEncoding: 'LINEAR16',
        sampleRateHertz: 24000,
        speakingRate: 1.0,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Cloud TTS Chirp 3 HD error (${res.status}): ${body}`);
  }

  const json = (await res.json()) as { audioContent?: string };
  if (!json.audioContent) {
    throw new Error('Cloud TTS response missing audioContent.');
  }
  return ensureWavBuffer(Buffer.from(json.audioContent, 'base64'));
}

export async function synthesizeStoryboardAudio(
  beats: StoryboardBeat[],
  voice: VoicePersona,
  cacheDir: string
): Promise<SynthesizedBeat[]> {
  fs.mkdirSync(cacheDir, { recursive: true });
  const results: SynthesizedBeat[] = [];

  for (const beat of beats) {
    const hash = crypto
      .createHash('sha256')
      .update(`${voice}|v1|${beat.narration.trim()}`)
      .digest('hex')
      .slice(0, 16);
    const wavPath = path.join(cacheDir, `${beat.id}_${voice.toLowerCase()}_${hash}.wav`);

    let engine: SynthesizedBeat['engine'] = 'cloud-tts-chirp3-hd';

    if (fs.existsSync(wavPath) && fs.statSync(wavPath).size > 44) {
      const dur = getWavDurationSec(wavPath);
      console.log(`  [TTS Cache Hit] ${beat.id} (${dur.toFixed(2)}s)`);
      results.push({ beat, wavPath, durationSec: dur, engine });
      continue;
    }

    let wavBuf = await synthesizeWithGeminiTts(beat.narration, voice);
    if (wavBuf) {
      engine = 'gemini-3.8-flash-tts';
    } else {
      wavBuf = await synthesizeWithCloudChirp3Hd(beat.narration, voice);
      engine = 'cloud-tts-chirp3-hd';
    }

    fs.writeFileSync(wavPath, wavBuf);
    const durationSec = getWavDurationSec(wavPath);
    console.log(`  [TTS Synthesized] ${beat.id} via ${engine} (${voice}, ${durationSec.toFixed(2)}s)`);
    results.push({ beat, wavPath, durationSec, engine });
  }

  return results;
}
