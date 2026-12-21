import type { Page } from 'playwright-core';

export type VoicePersona = 'Kore' | 'Charon';

export type WalkthroughId = 'student' | 'proctor' | 'admin';

export interface BeatActionContext {
  page: Page;
  moveCursorTo: (selectorOrText: string, options?: { exact?: boolean; nth?: number }) => Promise<void>;
  clickVisual: (selectorOrText: string, options?: { exact?: boolean; nth?: number }) => Promise<void>;
  smoothScroll: (deltaY: number) => Promise<void>;
  scrollToTop: () => Promise<void>;
  sleep: (ms: number) => Promise<void>;
}

export interface StoryboardBeat {
  id: string;
  stepBadge: string;
  caption: string;
  narration: string;
  /** Optional full-screen slate displayed for this beat (intro / transition / closing) */
  slate?: {
    eyebrow: string;
    title: string;
    subtitle: string;
    variant: 'intro' | 'section' | 'closing';
  };
  /** Extra breathing room after narration finishes (default 0.65s) */
  tailPadSec?: number;
  /** Async UI choreography executed during this beat */
  action?: (ctx: BeatActionContext) => Promise<void>;
}

export interface Storyboard {
  id: WalkthroughId;
  outputBaseName: string;
  title: string;
  subtitle: string;
  roleQueryParam: 'student' | 'proctor' | 'admin';
  voice: VoicePersona;
  theme: 'dark' | 'light';
  posterBeatIndex: number;
  beats: StoryboardBeat[];
}

export interface SynthesizedBeat {
  beat: StoryboardBeat;
  wavPath: string;
  durationSec: number;
  engine: 'gemini-3.8-flash-tts' | 'cloud-tts-chirp3-hd';
}

export interface RecordedBeatTiming {
  beat: StoryboardBeat;
  wavPath: string;
  durationSec: number;
  videoStartSec: number;
  videoEndSec: number;
}
