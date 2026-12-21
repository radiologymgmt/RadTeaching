/**
 * Studio Visual Choreography Overlay injected ONLY into the Playwright demo recording browser.
 * Provides:
 * - Animated cursor with cyan glow + click ripple rings
 * - Lower-third step badge + caption pill
 * - Branded intro / transition / closing slates
 * - Dev-toast suppression rules
 */
export const DEMO_OVERLAY_INIT_SCRIPT = `
(() => {
  if (window.__demoOverlayInstalled) return;
  window.__demoOverlayInstalled = true;

  const ensureMounted = () => {
    if (!document.body) return false;
    if (document.getElementById('rad-demo-overlay-root')) return true;

    const style = document.createElement('style');
    style.id = 'rad-demo-overlay-style';
    style.textContent = \`
      nextjs-portal, [data-nextjs-toast], [data-nextjs-dialog-overlay] {
        display: none !important;
      }
      #rad-demo-overlay-root {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 2147483640;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      }
      #rad-demo-cursor {
        position: fixed;
        top: 0;
        left: 0;
        width: 24px;
        height: 24px;
        transform: translate3d(-100px, -100px, 0);
        transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
        z-index: 2147483647;
        filter: drop-shadow(0 2px 8px rgba(0, 229, 255, 0.7));
        opacity: 0;
      }
      .rad-demo-ripple {
        position: fixed;
        width: 18px;
        height: 18px;
        margin-left: -9px;
        margin-top: -9px;
        border-radius: 9999px;
        border: 3px solid #38e8ff;
        background: rgba(56, 232, 255, 0.25);
        z-index: 2147483646;
        animation: radDemoRipple 650ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes radDemoRipple {
        0% { transform: scale(0.4); opacity: 0.95; }
        100% { transform: scale(3.2); opacity: 0; }
      }
      #rad-demo-lower-third {
        position: fixed;
        left: 24px;
        bottom: 20px;
        max-width: 780px;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 18px;
        border-radius: 9999px;
        background: rgba(4, 20, 52, 0.92);
        border: 1px solid rgba(56, 232, 255, 0.45);
        box-shadow: 0 12px 32px rgba(2, 11, 24, 0.55);
        backdrop-filter: blur(12px);
        color: #f8fafc;
        opacity: 0;
        transform: translateY(10px);
        transition: opacity 260ms ease, transform 260ms ease;
        z-index: 2147483644;
      }
      #rad-demo-lower-third.visible {
        opacity: 1;
        transform: translateY(0);
      }
      #rad-demo-step-badge {
        padding: 4px 10px;
        border-radius: 9999px;
        background: linear-gradient(135deg, #0284c7, #06b6d4);
        color: #ffffff;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        white-space: nowrap;
      }
      #rad-demo-caption-text {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: -0.01em;
        color: #f1f5f9;
      }
      #rad-demo-slate {
        position: fixed;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 48px;
        background:
          radial-gradient(circle at 65% 25%, rgba(14, 165, 233, 0.28), transparent 55%),
          radial-gradient(circle at 25% 80%, rgba(6, 182, 212, 0.18), transparent 50%),
          linear-gradient(135deg, #020b18 0%, #041434 55%, #071c46 100%);
        color: #ffffff;
        opacity: 0;
        transition: opacity 380ms ease;
        z-index: 2147483645;
      }
      #rad-demo-slate.visible {
        opacity: 1;
      }
      #rad-demo-slate-brand {
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.26em;
        text-transform: uppercase;
        color: #38e8ff;
        margin-bottom: 18px;
        padding: 6px 16px;
        border-radius: 9999px;
        border: 1px solid rgba(56, 232, 255, 0.35);
        background: rgba(6, 29, 51, 0.65);
      }
      #rad-demo-slate-title {
        font-size: 46px;
        font-weight: 900;
        letter-spacing: -0.025em;
        line-height: 1.12;
        max-width: 960px;
        margin: 0 0 16px;
        background: linear-gradient(90deg, #ffffff 0%, #bae6fd 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      #rad-demo-slate-sub {
        font-size: 20px;
        font-weight: 500;
        color: #cbd5e1;
        max-width: 760px;
        line-height: 1.45;
      }
      #rad-demo-slate-footer {
        position: absolute;
        bottom: 28px;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: rgba(186, 230, 253, 0.72);
      }
    \`;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'rad-demo-overlay-root';
    root.innerHTML = \`
      <div id="rad-demo-slate">
        <div id="rad-demo-slate-brand">RADMANAGEMENT LLC · RADTEACHING</div>
        <div id="rad-demo-slate-title"></div>
        <div id="rad-demo-slate-sub"></div>
        <div id="rad-demo-slate-footer">radteaching.org · Clinical Competency &amp; Registry Platform</div>
      </div>
      <div id="rad-demo-lower-third">
        <span id="rad-demo-step-badge"></span>
        <span id="rad-demo-caption-text"></span>
      </div>
      <svg id="rad-demo-cursor" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 2L20 12.2L12.6 13.8L9.6 21.2L4 2Z" fill="#ffffff" stroke="#0284c7" stroke-width="2" stroke-linejoin="round"/>
      </svg>
    \`;
    document.body.appendChild(root);
    return true;
  };

  window.__demoOverlay = {
    moveCursor(x, y) {
      if (!ensureMounted()) return;
      const el = document.getElementById('rad-demo-cursor');
      if (!el) return;
      el.style.opacity = '1';
      el.style.transform = \`translate3d(\${Math.round(x)}px, \${Math.round(y)}px, 0)\`;
    },
    hideCursor() {
      if (!ensureMounted()) return;
      const el = document.getElementById('rad-demo-cursor');
      if (el) el.style.opacity = '0';
    },
    clickRipple(x, y) {
      if (!ensureMounted()) return;
      const root = document.getElementById('rad-demo-overlay-root');
      if (!root) return;
      const r = document.createElement('div');
      r.className = 'rad-demo-ripple';
      r.style.left = \`\${Math.round(x)}px\`;
      r.style.top = \`\${Math.round(y)}px\`;
      root.appendChild(r);
      setTimeout(() => r.remove(), 700);
    },
    setCaption(badge, text) {
      if (!ensureMounted()) return;
      const pill = document.getElementById('rad-demo-lower-third');
      const b = document.getElementById('rad-demo-step-badge');
      const t = document.getElementById('rad-demo-caption-text');
      if (!pill || !b || !t) return;
      if (!text) {
        pill.classList.remove('visible');
        return;
      }
      b.textContent = badge || '';
      t.textContent = text;
      pill.classList.add('visible');
    },
    showSlate(eyebrow, title, subtitle) {
      if (!ensureMounted()) return;
      const slate = document.getElementById('rad-demo-slate');
      const b = document.getElementById('rad-demo-slate-brand');
      const t = document.getElementById('rad-demo-slate-title');
      const s = document.getElementById('rad-demo-slate-sub');
      if (!slate || !b || !t || !s) return;
      b.textContent = eyebrow || 'RADMANAGEMENT LLC · RADTEACHING';
      t.textContent = title || '';
      s.textContent = subtitle || '';
      slate.classList.add('visible');
    },
    hideSlate() {
      if (!ensureMounted()) return;
      const slate = document.getElementById('rad-demo-slate');
      if (slate) slate.classList.remove('visible');
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureMounted, { once: true });
  } else {
    ensureMounted();
  }
})();
`;
