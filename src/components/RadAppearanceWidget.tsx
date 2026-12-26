'use client';

import { useEffect, useState } from 'react';

type RadThemeMode = 'dark' | 'reading' | 'light';
type RadAccentKey = 'cyan' | 'blue' | 'emerald' | 'indigo' | 'slate';

interface RadCustomColors {
  backgroundColor?: string;
  textColor?: string;
  secondaryColor?: string;
}

const ACCENT_SWATCHES: Array<{ key: RadAccentKey; label: string; primary: string; glow: string }> = [
  { key: 'cyan', label: 'Cyan', primary: '#1CA3B8', glow: '#2BD9E8' },
  { key: 'blue', label: 'Ocean Blue', primary: '#2563EB', glow: '#60A5FA' },
  { key: 'emerald', label: 'Emerald', primary: '#059669', glow: '#34D399' },
  { key: 'indigo', label: 'Indigo', primary: '#4F46E5', glow: '#818CF8' },
  { key: 'slate', label: 'Slate', primary: '#475569', glow: '#94A3B8' },
];

const LS_THEME = 'radhome_theme';
const LS_ACCENT = 'radhome_accent';
const LS_COLORS = 'radhome_custom_colors';
const LS_FONT = 'radhome_font_scale';

function readTheme(): RadThemeMode {
  try {
    const v = localStorage.getItem(LS_THEME);
    if (v === 'dark' || v === 'reading' || v === 'light') return v;
  } catch {
    // ignore
  }
  return 'dark';
}

function readAccent(): RadAccentKey {
  try {
    const v = localStorage.getItem(LS_ACCENT);
    if (v === 'cyan' || v === 'blue' || v === 'emerald' || v === 'indigo' || v === 'slate') return v;
  } catch {
    // ignore
  }
  return 'cyan';
}

function readCustomColors(): RadCustomColors {
  try {
    const raw = localStorage.getItem(LS_COLORS);
    if (raw) return JSON.parse(raw) as RadCustomColors;
  } catch {
    // ignore
  }
  return {};
}

function readFontScale(): number {
  try {
    const n = Number(localStorage.getItem(LS_FONT));
    if (Number.isFinite(n) && n >= 85 && n <= 125) return n;
  } catch {
    // ignore
  }
  return 100;
}

export function RadAppearanceWidget() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<RadThemeMode>('dark');
  const [accent, setAccent] = useState<RadAccentKey>('cyan');
  const [customColors, setCustomColors] = useState<RadCustomColors>({});
  const [fontScale, setFontScale] = useState<number>(100);

  useEffect(() => {
    setTheme(readTheme());
    setAccent(readAccent());
    setCustomColors(readCustomColors());
    setFontScale(readFontScale());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    const body = document.body;

    root.classList.remove('rad-theme-dark', 'rad-theme-reading', 'rad-theme-light');
    body.classList.remove('rad-theme-dark', 'rad-theme-reading', 'rad-theme-light');
    const cls =
      theme === 'light'
        ? 'rad-theme-light'
        : theme === 'reading'
          ? 'rad-theme-reading'
          : 'rad-theme-dark';
    root.classList.add(cls);
    body.classList.add(cls);
    root.classList.toggle('dark', theme !== 'light');
    body.setAttribute('data-app-theme', theme === 'light' ? 'light' : 'navy');

    const swatch = ACCENT_SWATCHES.find((s) => s.key === accent) ?? ACCENT_SWATCHES[0];
    root.style.setProperty('--rm-accent-primary', swatch.primary);
    root.style.setProperty('--rm-accent-glow', swatch.glow);
    root.style.setProperty('--color-rm-cyan', swatch.primary);
    root.style.setProperty('--color-rm-glow', swatch.glow);

    if (customColors.backgroundColor) {
      root.style.setProperty('--rh-custom-bg', customColors.backgroundColor);
      body.classList.add('has-custom-bg');
    } else {
      root.style.removeProperty('--rh-custom-bg');
      body.classList.remove('has-custom-bg');
    }

    if (customColors.textColor) {
      root.style.setProperty('--rh-custom-text', customColors.textColor);
      body.classList.add('has-custom-text');
    } else {
      root.style.removeProperty('--rh-custom-text');
      body.classList.remove('has-custom-text');
    }

    if (customColors.secondaryColor) {
      root.style.setProperty('--rh-custom-secondary', customColors.secondaryColor);
      body.classList.add('has-custom-secondary');
    } else {
      root.style.removeProperty('--rh-custom-secondary');
      body.classList.remove('has-custom-secondary');
    }

    root.style.fontSize = `${fontScale}%`;
  }, [mounted, theme, accent, customColors, fontScale]);

  const updateTheme = (next: RadThemeMode) => {
    setTheme(next);
    try { localStorage.setItem(LS_THEME, next); } catch { /* ignore */ }
  };

  const updateAccent = (next: RadAccentKey) => {
    setAccent(next);
    try { localStorage.setItem(LS_ACCENT, next); } catch { /* ignore */ }
  };

  const updateColors = (next: RadCustomColors) => {
    setCustomColors(next);
    try { localStorage.setItem(LS_COLORS, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const resetColors = () => {
    setCustomColors({});
    try { localStorage.removeItem(LS_COLORS); } catch { /* ignore */ }
  };

  const updateFont = (next: number) => {
    const clamped = Math.max(85, Math.min(125, next));
    setFontScale(clamped);
    try { localStorage.setItem(LS_FONT, String(clamped)); } catch { /* ignore */ }
  };

  if (!mounted) return null;

  const isLight = theme === 'light';
  const activeSwatch = ACCENT_SWATCHES.find((s) => s.key === accent) ?? ACCENT_SWATCHES[0];
  const hasCustom = Boolean(
    customColors.backgroundColor || customColors.textColor || customColors.secondaryColor
  );

  const defaultBg = isLight ? '#f3f6fb' : theme === 'reading' ? '#06090f' : '#0b162e';
  const defaultText = isLight ? '#0f172a' : theme === 'reading' ? '#cbd5e1' : '#e2e8f0';
  const defaultSecondary = isLight ? '#475569' : theme === 'reading' ? '#94a3b8' : '#cbd5e1';

  return (
    <div
      className="rad-appearance-widget"
      style={{
        position: 'fixed',
        right: '14px',
        bottom: '14px',
        zIndex: 9990,
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {open && (
        <div
          role="dialog"
          aria-label="Appearance & Display Settings"
          style={{
            marginBottom: '10px',
            width: '296px',
            maxWidth: 'calc(100vw - 28px)',
            borderRadius: '16px',
            padding: '14px',
            border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(103,232,249,0.28)',
            backgroundColor: isLight ? '#ffffff' : theme === 'reading' ? '#0c111b' : '#0e1e38',
            color: isLight ? '#0f172a' : '#f1f5f9',
            boxShadow: isLight
              ? '0 20px 45px rgba(15,23,42,0.16)'
              : '0 20px 45px rgba(0,0,0,0.55)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '8px',
              marginBottom: '12px',
              borderBottom: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255,255,255,0.1)',
              fontSize: '12px',
              fontWeight: 800,
            }}
          >
            <span>Appearance &amp; Display</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close appearance settings"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                opacity: 0.7,
                cursor: 'pointer',
                fontSize: '16px',
                lineHeight: 1,
                padding: '2px 6px',
              }}
            >
              ×
            </button>
          </div>

          <div style={{ fontSize: '10px', fontWeight: 800, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
            Theme Mode
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
            {(['dark', 'reading', 'light'] as RadThemeMode[]).map((mode) => {
              const active = theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateTheme(mode)}
                  style={{
                    padding: '7px 6px',
                    borderRadius: '10px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: active ? `1px solid ${activeSwatch.primary}` : isLight ? '1px solid #cbd5e1' : '1px solid rgba(255,255,255,0.12)',
                    backgroundColor: active ? activeSwatch.primary : isLight ? '#f1f5f9' : 'rgba(255,255,255,0.06)',
                    color: active ? '#ffffff' : 'inherit',
                  }}
                >
                  {mode === 'reading' ? 'Reading' : mode === 'light' ? 'Light' : 'Dark'}
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: '10px', fontWeight: 800, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px' }}>
            Accent Color
          </div>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
            {ACCENT_SWATCHES.map((swatch) => {
              const active = accent === swatch.key;
              return (
                <button
                  key={swatch.key}
                  type="button"
                  title={swatch.label}
                  aria-label={`${swatch.label} accent`}
                  onClick={() => updateAccent(swatch.key)}
                  style={{
                    flex: 1,
                    height: '28px',
                    borderRadius: '9px',
                    backgroundColor: swatch.primary,
                    cursor: 'pointer',
                    border: active ? (isLight ? '2px solid #0f172a' : '2px solid #ffffff') : '2px solid transparent',
                  }}
                />
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '10px', fontWeight: 800, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Custom Colors
            </span>
            {hasCustom && (
              <button
                type="button"
                onClick={resetColors}
                style={{ background: 'none', border: 'none', color: activeSwatch.primary, fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
              >
                Reset
              </button>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="color"
                value={customColors.backgroundColor || defaultBg}
                onChange={(e) => updateColors({ ...customColors, backgroundColor: e.target.value })}
                style={{ width: '100%', height: '26px', borderRadius: '6px', border: '1px solid rgba(148,163,184,0.4)', background: 'transparent', cursor: 'pointer' }}
              />
              <span>Background</span>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="color"
                value={customColors.textColor || defaultText}
                onChange={(e) => updateColors({ ...customColors, textColor: e.target.value })}
                style={{ width: '100%', height: '26px', borderRadius: '6px', border: '1px solid rgba(148,163,184,0.4)', background: 'transparent', cursor: 'pointer' }}
              />
              <span>Main Text</span>
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="color"
                value={customColors.secondaryColor || defaultSecondary}
                onChange={(e) => updateColors({ ...customColors, secondaryColor: e.target.value })}
                style={{ width: '100%', height: '26px', borderRadius: '6px', border: '1px solid rgba(148,163,184,0.4)', background: 'transparent', cursor: 'pointer' }}
              />
              <span>Secondary</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '10px', fontWeight: 800, opacity: 0.65, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Font Size
            </span>
            <span style={{ fontSize: '11px', fontWeight: 700, fontFamily: 'ui-monospace, monospace' }}>{fontScale}%</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              disabled={fontScale <= 85}
              onClick={() => updateFont(fontScale - 5)}
              aria-label="Decrease font size"
              style={{
                padding: '3px 9px',
                borderRadius: '8px',
                border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255,255,255,0.14)',
                background: isLight ? '#f1f5f9' : 'rgba(255,255,255,0.06)',
                color: 'inherit',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              −
            </button>
            <input
              type="range"
              min={85}
              max={125}
              step={5}
              value={fontScale}
              onChange={(e) => updateFont(Number(e.target.value))}
              aria-label="Proportional font size percentage"
              style={{ flex: 1, accentColor: activeSwatch.primary, cursor: 'pointer' }}
            />
            <button
              type="button"
              disabled={fontScale >= 125}
              onClick={() => updateFont(fontScale + 5)}
              aria-label="Increase font size"
              style={{
                padding: '3px 9px',
                borderRadius: '8px',
                border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255,255,255,0.14)',
                background: isLight ? '#f1f5f9' : 'rgba(255,255,255,0.06)',
                color: 'inherit',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              +
            </button>
          </div>
          {fontScale !== 100 && (
            <button
              type="button"
              onClick={() => updateFont(100)}
              style={{ marginTop: '6px', background: 'none', border: 'none', color: activeSwatch.primary, fontSize: '10px', fontWeight: 700, cursor: 'pointer', padding: 0 }}
            >
              Reset to 100%
            </button>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="Appearance: Dark, Reading Room, Light, Accent & Font Size"
        aria-expanded={open}
        style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '8px 12px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 700,
          cursor: 'pointer',
          border: open ? `1px solid ${activeSwatch.primary}` : isLight ? '1px solid #cbd5e1' : '1px solid rgba(103,232,249,0.32)',
          backgroundColor: open ? activeSwatch.primary : isLight ? 'rgba(255,255,255,0.92)' : 'rgba(14,30,56,0.9)',
          color: open ? '#ffffff' : isLight ? '#0f172a' : '#e2e8f0',
          backdropFilter: 'blur(12px)',
          boxShadow: isLight ? '0 8px 24px rgba(15,23,42,0.12)' : '0 8px 24px rgba(0,0,0,0.4)',
        }}
      >
        <span
          style={{
            width: '9px',
            height: '9px',
            borderRadius: '999px',
            backgroundColor: open ? '#ffffff' : activeSwatch.glow,
          }}
        />
        <span>{theme === 'reading' ? 'Reading' : theme === 'light' ? 'Light' : 'Dark'}</span>
      </button>
    </div>
  );
}
