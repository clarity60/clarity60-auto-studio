import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __tplDir = path.dirname(fileURLToPath(import.meta.url));
let OFFICIAL_LOGO_URI = '';
try {
  const logoPath = path.resolve(__tplDir, '../web/logo-circle.png');
  if (fs.existsSync(logoPath)) {
    OFFICIAL_LOGO_URI = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');
  }
} catch {}

/**
 * Clarity60 Auto-Studio v3.0 Cinema Pro — Editorial Overlay & Magazine Infographic Templates
 * - Infographics (4:5, 1080x1350): Embeds bespoke AI editorial hero artwork + 3 layouts ('editorial' | 'myth_vs_fact' | 'timeline')
 * - Cinema Video Overlays (9:16, 1080x1920): Transparent PNG composited directly over REAL HD B-Roll video or AI Cinema Artwork!
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLogoSvg(mode, size = 44) {
  if (OFFICIAL_LOGO_URI) {
    return `<img src="${OFFICIAL_LOGO_URI}" width="${size}" height="${size}" alt="Clarity60" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block;flex-shrink:0;box-shadow:0 2px 10px rgba(0,0,0,0.22);" />`;
  }
  const strokeMain = mode === 'dark' ? '#FFFFFF' : '#18181B';
  const accent = mode === 'dark' ? '#F59E0B' : '#EA580C';
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="29" stroke="${strokeMain}" stroke-width="3.2"/>
      <polygon points="32,12 50,45 14,45" stroke="${accent}" stroke-width="3.4" fill="none" stroke-linejoin="round"/>
      <polygon points="32,20 42,40 22,40" stroke="${accent}" stroke-width="1.8" fill="none" opacity="0.75"/>
      <line x1="16" y1="30" x2="48" y2="26" stroke="${strokeMain}" stroke-width="1.6" opacity="0.65"/>
    </svg>
  `;
}

/**
 * Render 4:5 Magazine-Grade Infographic Card (1080 x 1350) with optional bespoke AI Hero Banner
 */

function buildEditorialHeroSvg(mode, layoutStyle) {
  const isDark = mode === 'dark';
  const bg1 = isDark ? '#111A3A' : '#FFF1DC';
  const bg2 = isDark ? '#1D2B58' : '#FFE4C4';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const cyan = isDark ? '#38BDF8' : '#0284C7';
  const mint = isDark ? '#34D399' : '#059669';
  const ink = isDark ? '#0F172A' : '#1E293B';
  const stroke = isDark ? '#FFFFFF' : '#1E293B';

  const artCore = layoutStyle === 'myth_vs_fact'
    ? `
      <g transform="translate(260,125)">
        <rect x="-150" y="-70" width="240" height="140" rx="26" fill="${isDark ? '#2B1528' : '#FFE4E6'}" stroke="#F43F5E" stroke-width="5"/>
        <circle cx="-85" cy="0" r="34" fill="#F43F5E"/>
        <path d="M-98 -13 L-72 13 M-72 -13 L-98 13" stroke="#FFF" stroke-width="7" stroke-linecap="round"/>
        <rect x="-35" y="-22" width="102" height="16" rx="8" fill="#F43F5E" opacity="0.7"/>
        <rect x="-35" y="10" width="76" height="14" rx="7" fill="#F43F5E" opacity="0.4"/>
      </g>
      <circle cx="480" cy="125" r="36" fill="${accent}" stroke="${stroke}" stroke-width="5"/>
      <text x="480" y="136" text-anchor="middle" font-size="28" font-weight="900" fill="#FFF" font-family="sans-serif">VS</text>
      <g transform="translate(700,125)">
        <rect x="-90" y="-70" width="240" height="140" rx="26" fill="${isDark ? '#0D2E2A' : '#DCFCE7'}" stroke="${mint}" stroke-width="5"/>
        <circle cx="-25" cy="0" r="34" fill="${mint}"/>
        <path d="M-40 0 L-29 12 L-8 -12" stroke="#FFF" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="25" y="-22" width="102" height="16" rx="8" fill="${mint}" opacity="0.8"/>
        <rect x="25" y="10" width="84" height="14" rx="7" fill="${mint}" opacity="0.45"/>
      </g>`
    : layoutStyle === 'timeline'
    ? `
      <line x1="160" y1="130" x2="800" y2="130" stroke="${cyan}" stroke-width="8" stroke-dasharray="16 12" stroke-linecap="round"/>
      <g transform="translate(220,130)">
        <circle r="44" fill="${cyan}" stroke="${stroke}" stroke-width="5"/>
        <text y="12" text-anchor="middle" font-size="34" font-weight="900" fill="#FFF" font-family="sans-serif">1</text>
      </g>
      <g transform="translate(480,130)">
        <circle r="54" fill="${accent}" stroke="${stroke}" stroke-width="5"/>
        <text y="13" text-anchor="middle" font-size="38" font-weight="900" fill="#FFF" font-family="sans-serif">2</text>
      </g>
      <g transform="translate(740,130)">
        <circle r="44" fill="${mint}" stroke="${stroke}" stroke-width="5"/>
        <path d="M-16 0 L-4 14 L18 -14" stroke="#FFF" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`
    : `
      <!-- Cute Mascot + Glowing Brain & Lightbulb Editorial Art -->
      <g transform="translate(290,140)">
        <circle cx="0" cy="-12" r="56" fill="#FDE0C1" stroke="${ink}" stroke-width="5"/>
        <path d="M-56 -24 A58 58 0 0 1 56 -24 Q20 -58 -12 -46 Q-36 -58 -56 -24 Z" fill="#1E293B"/>
        <circle cx="-20" cy="-12" r="7" fill="#1E293B"/><circle cx="20" cy="-12" r="7" fill="#1E293B"/>
        <path d="M-14 10 Q0 24 14 10" stroke="#1E293B" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M-52 88 Q-54 36 0 36 Q54 36 52 88 Z" fill="${cyan}" stroke="${ink}" stroke-width="5"/>
      </g>
      <g transform="translate(530,122)">
        <circle r="72" fill="${accent}" opacity="0.22"/>
        <circle r="46" fill="#FEF08A" stroke="${ink}" stroke-width="5"/>
        <rect x="-18" y="42" width="36" height="20" rx="7" fill="#94A3B8" stroke="${ink}" stroke-width="4"/>
        <path d="M-14 26 L-8 -6 L0 6 L8 -6 L14 26" stroke="#EA580C" stroke-width="5" fill="none" stroke-linejoin="round"/>
        <line x1="0" y1="-64" x2="0" y2="-84" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
        <line x1="-58" y1="-34" x2="-74" y2="-46" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
        <line x1="58" y1="-34" x2="74" y2="-46" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
      </g>
      <g transform="translate(745,130)">
        <rect x="-78" y="18" width="36" height="58" rx="10" fill="${cyan}" stroke="${ink}" stroke-width="4"/>
        <rect x="-24" y="-12" width="36" height="88" rx="10" fill="#A78BFA" stroke="${ink}" stroke-width="4"/>
        <rect x="30" y="-48" width="36" height="124" rx="10" fill="${mint}" stroke="${ink}" stroke-width="4"/>
      </g>`;

  return `<svg viewBox="0 0 960 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="960" height="240" fill="url(#hg)"/>
    <circle cx="95" cy="48" r="18" fill="${accent}" opacity="0.25"/>
    <circle cx="875" cy="52" r="24" fill="${cyan}" opacity="0.25"/>
    <circle cx="845" cy="195" r="14" fill="${mint}" opacity="0.35"/>
    ${artCore}
  </svg>`;
}

export function renderInfographicHtml({
  mode = 'dark',
  layoutStyle = 'editorial',
  badge,
  headline,
  subtitle,
  points = [],
  takeaway,
  heroImageDataUrl = '',
  brandLabel = 'Clarity60 TH',
}) {
  const isDark = mode === 'dark';
  const bg = isDark ? '#090D16' : '#FAF7F2';
  const gridColor = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(24,24,27,0.045)';
  const textMain = isDark ? '#F8FAFC' : '#18181B';
  const textSub = isDark ? '#94A3B8' : '#52525B';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const cardBg = isDark ? 'rgba(15,23,42,0.82)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(245,158,11,0.28)' : '#18181B';
  const hasHero = true; // Always show either AI artwork OR rich custom vector editorial illustration!

  let bodyMarkup = '';
  if (layoutStyle === 'myth_vs_fact') {
    const p1 = points[0] || { title: 'ความเชื่อที่พบบ่อย', desc: '' };
    const p2 = points[1] || { title: 'ความจริงทางวิทยาศาสตร์', desc: '' };
    const p3 = points[2] || { title: 'วิธีปรับใช้ทันที', desc: '' };
    bodyMarkup = `
      <div class="stack">
        <div class="mvf-card mvf-myth">
          <div class="mvf-tag myth-tag">✕ ความเชื่อที่ผิด (MYTH)</div>
          <div class="point-title">${escapeHtml(p1.title)}</div>
          <div class="point-desc">${escapeHtml(p1.desc)}</div>
        </div>
        <div class="mvf-card mvf-fact">
          <div class="mvf-tag fact-tag">✓ ความจริงที่ถูกต้อง (FACT)</div>
          <div class="point-title">${escapeHtml(p2.title)}</div>
          <div class="point-desc">${escapeHtml(p2.desc)}</div>
        </div>
        <div class="mvf-card mvf-action">
          <div class="mvf-tag action-tag">⚡ เริ่มทำได้ทันที (ACTION)</div>
          <div class="point-title">${escapeHtml(p3.title)}</div>
          <div class="point-desc">${escapeHtml(p3.desc)}</div>
        </div>
      </div>
    `;
  } else if (layoutStyle === 'timeline') {
    bodyMarkup = `
      <div class="timeline-wrap">
        <div class="timeline-line"></div>
        ${points.slice(0, 3).map((pt, idx) => `
          <div class="timeline-row">
            <div class="timeline-dot">${idx + 1}</div>
            <div class="timeline-card">
              <div class="point-title">${escapeHtml(pt.title || '')}</div>
              <div class="point-desc">${escapeHtml(pt.desc || '')}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } else {
    bodyMarkup = `
      <div class="stack">
        ${points.slice(0, 3).map((pt, idx) => `
          <div class="point-card">
            <div class="point-num">0${idx + 1}</div>
            <div>
              <div class="point-title">${escapeHtml(pt.title || '')}</div>
              <div class="point-desc">${escapeHtml(pt.desc || '')}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1350px;
    background-color: ${bg};
    background-image:
      ${isDark ? 'radial-gradient(circle at 84% 12%, rgba(245,158,11,0.16), transparent 45%),' : ''}
      linear-gradient(${gridColor} 1px, transparent 1px),
      linear-gradient(90deg, ${gridColor} 1px, transparent 1px);
    background-size: ${isDark ? '100% 100%, 48px 48px, 48px 48px' : '48px 48px, 48px 48px'};
    color: ${textMain};
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 48px 58px; overflow: hidden;
  }
  .top-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  .brand { display: flex; align-items: center; gap: 12px; font-size: 26px; font-weight: 800; }
  .brand span { color: ${accent}; }
  .badge {
    padding: 8px 20px; border-radius: 999px; border: 2px solid ${accent};
    color: ${accent}; font-size: 20px; font-weight: 800;
    background: ${isDark ? 'rgba(245,158,11,0.12)' : 'rgba(234,88,12,0.08)'};
  }
  .hero-art {
    width: 100%; height: 245px; border-radius: 22px; overflow: hidden;
    margin-bottom: 18px; position: relative;
    border: ${isDark ? '1.5px solid rgba(255,255,255,0.14)' : '2.5px solid #18181B'};
    ${isDark ? 'box-shadow: 0 18px 40px rgba(0,0,0,0.45);' : 'box-shadow: 6px 6px 0px #18181B;'}
  }
  .hero-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .headline { font-size: ${hasHero ? '48px' : '58px'}; font-weight: 900; line-height: 1.18; color: ${textMain}; }
  .accent-line { width: 96px; height: 6px; background: ${accent}; border-radius: 99px; margin: 14px 0 12px; }
  .subtitle { font-size: ${hasHero ? '24px' : '28px'}; line-height: 1.42; color: ${textSub}; font-weight: 500; }

  .stack { display: flex; flex-direction: column; gap: ${hasHero ? '14px' : '20px'}; margin: 16px 0; }
  .point-card {
    display: flex; align-items: flex-start; gap: 20px;
    background: ${cardBg};
    border: ${isDark ? '1.5px' : '2.5px'} solid ${cardBorder};
    border-radius: ${isDark ? '20px' : '16px'};
    padding: ${hasHero ? '18px 24px' : '24px 28px'};
    ${isDark ? '' : 'box-shadow: 5px 5px 0px #18181B;'}
  }
  .point-num { font-size: 30px; font-weight: 900; color: ${accent}; min-width: 48px; }
  .point-title { font-size: ${hasHero ? '26px' : '30px'}; font-weight: 800; color: ${textMain}; margin-bottom: 4px; line-height: 1.28; }
  .point-desc { font-size: ${hasHero ? '22px' : '25px'}; color: ${textSub}; line-height: 1.42; }

  .mvf-card {
    background: ${cardBg}; border-radius: 18px; padding: ${hasHero ? '16px 22px' : '22px 26px'};
    border-left: 8px solid ${accent};
    border-top: ${isDark ? '1.5px' : '2.5px'} solid ${isDark ? 'rgba(255,255,255,0.1)' : '#18181B'};
    border-right: ${isDark ? '1.5px' : '2.5px'} solid ${isDark ? 'rgba(255,255,255,0.1)' : '#18181B'};
    border-bottom: ${isDark ? '1.5px' : '2.5px'} solid ${isDark ? 'rgba(255,255,255,0.1)' : '#18181B'};
    ${isDark ? '' : 'box-shadow: 5px 5px 0px #18181B;'}
  }
  .mvf-myth { border-left-color: #EF4444; }
  .mvf-fact { border-left-color: #10B981; }
  .mvf-action { border-left-color: ${accent}; }
  .mvf-tag { font-size: 18px; font-weight: 800; margin-bottom: 4px; }
  .myth-tag { color: #EF4444; }
  .fact-tag { color: #10B981; }
  .action-tag { color: ${accent}; }

  .timeline-wrap { position: relative; display: flex; flex-direction: column; gap: ${hasHero ? '14px' : '20px'}; margin: 16px 0; }
  .timeline-line { position: absolute; left: 26px; top: 30px; bottom: 30px; width: 4px; background: ${accent}; opacity: 0.35; }
  .timeline-row { display: flex; align-items: flex-start; gap: 18px; position: relative; z-index: 1; }
  .timeline-dot {
    width: 54px; height: 54px; min-width: 54px; border-radius: 50%;
    background: ${accent}; color: ${isDark ? '#090D16' : '#FFFFFF'};
    display: flex; align-items: center; justify-content: center;
    font-size: 26px; font-weight: 900; box-shadow: 0 0 0 6px ${bg};
  }
  .timeline-card {
    flex: 1; background: ${cardBg};
    border: ${isDark ? '1.5px' : '2.5px'} solid ${cardBorder};
    border-radius: 18px; padding: ${hasHero ? '16px 22px' : '22px 26px'};
    ${isDark ? '' : 'box-shadow: 5px 5px 0px #18181B;'}
  }

  .takeaway {
    background: ${accent}; color: ${isDark ? '#090D16' : '#FFFFFF'};
    border-radius: 18px; padding: 18px 26px;
    font-size: 25px; font-weight: 800; line-height: 1.38; text-align: center;
  }
  .footer {
    display: flex; justify-content: space-between; align-items: center;
    padding-top: 14px; margin-top: 12px;
    border-top: 1.5px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(24,24,27,0.15)'};
    font-size: 21px; color: ${textSub}; font-weight: 600;
  }
</style>
</head>
<body>
  <div>
    <div class="top-bar">
      <div class="brand">${getLogoSvg(mode, 40)} <div>${escapeHtml(brandLabel.replace('60', ''))}<span>60</span></div></div>
      <div class="badge">${escapeHtml(badge || '60-SEC INSIGHT')}</div>
    </div>
    ${heroImageDataUrl ? `<div class="hero-art"><img src="${heroImageDataUrl}" alt="Editorial Artwork" /></div>` : `<div class="hero-art">${buildEditorialHeroSvg(mode, layoutStyle)}</div>`}
    <div class="headline">${escapeHtml(headline)}</div>
    <div class="accent-line"></div>
    <div class="subtitle">${escapeHtml(subtitle || '')}</div>
  </div>
  ${bodyMarkup}
  <div>
    <div class="takeaway">${escapeHtml(takeaway || '')}</div>
    
<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:18px;padding-top:16px;border-top:2px solid rgba(148,163,184,0.22);font-size:20px;font-weight:800;">
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#1877F2;color:#FFF;font-size:18px;font-weight:900;">f</span><span>Clarity60 TH</span></div>
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#F58529,#DD2A7B,#8134AF);color:#FFF;font-size:15px;font-weight:900;">IG</span><span>@clarity60th</span></div>
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#0F172A;border:2px solid #25F4EE;color:#FFF;font-size:16px;font-weight:900;">♪</span><span>@clarity60th</span></div>
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:34px;height:24px;border-radius:6px;background:#FF0000;color:#FFF;font-size:13px;font-weight:900;">▶</span><span>Clarity60 TH</span></div>
</div>
  </div>
</body>
</html>`;
}

/**
 * Render TRANSPARENT 9:16 Cinema Documentary Overlay (1080 x 1920)
 * Composited ON TOP of real HD Pexels moving video OR bespoke AI Cinema Artwork!
 * Center of frame stays wide open so real visuals shine through with Netflix/Vox polish.
 */
export function renderCinemaOverlayHtml({
  mode = 'dark',
  lang = 'th',
  sceneIndex = 0,
  totalScenes = 7,
  kicker = '',
  heading = '',
  metric = '',
  body = '',
  brandHandle = '@clarity60th',
  isSolidFallback = false,
}) {
  const accent = mode === 'dark' ? '#F59E0B' : '#FB923C';
  const progressPct = Math.round(((sceneIndex + 1) / Math.max(totalScenes, 1)) * 100);
  const isHook = sceneIndex === 0;
  const isOutro = sceneIndex === totalScenes - 1;

  const bgCss = isSolidFallback
    ? `background: radial-gradient(circle at 50% 30%, #1E293B 0%, #090D16 70%);`
    : `background: linear-gradient(180deg, rgba(6,10,18,0.82) 0%, rgba(6,10,18,0.28) 24%, rgba(6,10,18,0.06) 46%, rgba(6,10,18,0.38) 68%, rgba(6,10,18,0.88) 100%);`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1080px; height: 1920px; background: transparent; overflow: hidden; }
  body {
    ${bgCss}
    color: #F8FAFC;
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    padding: 86px 68px 470px 68px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .top-hud { display: flex; flex-direction: column; gap: 18px; }
  .hud-row { display: flex; align-items: center; justify-content: space-between; }
  .brand-chip {
    display: inline-flex; align-items: center; gap: 12px;
    background: rgba(9, 13, 22, 0.65); border: 1.5px solid rgba(255,255,255,0.18);
    padding: 10px 22px; border-radius: 999px;
    font-size: 26px; font-weight: 800; color: #FFFFFF;
  }
  .step-chip {
    font-size: 22px; font-weight: 800; color: ${accent};
    background: rgba(9, 13, 22, 0.72); border: 1.5px solid ${accent};
    padding: 10px 22px; border-radius: 999px;
  }
  .progress-track {
    width: 100%; height: 8px; background: rgba(255,255,255,0.22);
    border-radius: 99px; overflow: hidden;
  }
  .progress-fill {
    width: ${progressPct}%; height: 100%;
    background: linear-gradient(90deg, ${accent}, #FDE047);
    border-radius: 99px;
  }

  .story-box {
    display: flex; flex-direction: column;
    align-items: ${isHook || isOutro ? 'center' : 'flex-start'};
    text-align: ${isHook || isOutro ? 'center' : 'left'};
    gap: 18px;
    margin-bottom: 24px;
  }
  .kicker-pill {
    display: inline-block;
    background: ${accent}; color: #090D16;
    font-size: 22px; font-weight: 900; letter-spacing: 0.06em; text-transform: uppercase;
    padding: 8px 20px; border-radius: 10px;
  }
  .headline {
    font-size: ${isHook ? '70px' : '56px'};
    font-weight: 900; line-height: 1.18; color: #FFFFFF;
    text-shadow: 0 6px 28px rgba(0,0,0,0.85), 0 2px 6px rgba(0,0,0,0.95);
    max-width: 940px;
  }
  .metric-pop {
    display: inline-block;
    background: rgba(9, 13, 22, 0.82);
    border: 2.5px solid ${accent};
    color: #FDE047;
    font-size: 40px; font-weight: 900;
    padding: 12px 30px; border-radius: 16px;
    box-shadow: 0 14px 36px rgba(0,0,0,0.55);
  }
  .glass-caption {
    background: rgba(9, 13, 22, 0.72);
    border: 1.5px solid rgba(255,255,255,0.18);
    border-left: 6px solid ${accent};
    border-radius: 20px;
    padding: 22px 28px;
    font-size: 32px; font-weight: 600; line-height: 1.44; color: #F1F5F9;
    max-width: 920px;
    box-shadow: 0 18px 44px rgba(0,0,0,0.5);
  }
  .cta-pill {
    margin-top: 8px;
    background: ${accent}; color: #090D16;
    font-size: 26px; font-weight: 900;
    padding: 14px 32px; border-radius: 999px;
    box-shadow: 0 12px 30px rgba(245,158,11,0.4);
  }
</style>
</head>
<body>
  <div class="top-hud">
    <div class="hud-row">
      <div class="brand-chip">${getLogoSvg('dark', 34)} <span>${escapeHtml(brandHandle)}</span></div>
      <div class="step-chip">0${sceneIndex + 1} / 0${totalScenes}</div>
    </div>
    <div class="progress-track"><div class="progress-fill"></div></div>
  </div>

  <div class="story-box">
    ${kicker ? `<div class="kicker-pill">${escapeHtml(kicker)}</div>` : ''}
    ${heading ? `<div class="headline">${escapeHtml(heading)}</div>` : ''}
    ${metric ? `<div class="metric-pop">${escapeHtml(metric)}</div>` : ''}
    ${body ? `<div class="glass-caption">${escapeHtml(body)}</div>` : ''}
    ${isOutro ? `<div class="cta-pill">${lang === 'th' ? 'กดบันทึกไว้ดูซ้ำ • ติดตาม ' + escapeHtml(brandHandle) : 'Save & Follow ' + escapeHtml(brandHandle)}</div>` : ''}
  </div>
</body>
</html>`;
}


/**
 * Render High-CTR 9:16 Viral Video Cover Thumbnail (1080 x 1920)
 * Designed for TikTok / Facebook Reels / YouTube Shorts profile grid & cover selection!
 */
export function renderVideoCoverHtml({
  mode = 'dark',
  title = '',
  hookLine = '',
  durationLabel = '1:45',
  badge = 'Clarity60 TH',
}) {
  const isDark = mode === 'dark';
  const bg = isDark
    ? 'radial-gradient(circle at 50% 24%, #1E2E68 0%, #0A0F24 58%, #050712 100%)'
    : 'radial-gradient(circle at 50% 24%, #FFF6E5 0%, #F7ECD6 62%, #EFE0C2 100%)';
  const textMain = isDark ? '#FFFFFF' : '#18181B';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const accent2 = isDark ? '#38BDF8' : '#0284C7';
  const cardBg = isDark ? 'rgba(15,23,42,0.88)' : '#FFFFFF';
  const border = isDark ? 'rgba(245,158,11,0.55)' : '#18181B';

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1920px;
    background: ${bg};
    font-family: 'Noto Sans Thai', 'Noto Looped Thai', sans-serif;
    color: ${textMain};
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 130px 72px 260px;
    position: relative; overflow: hidden;
  }
  .top-row {
    display: flex; align-items: center; justify-content: space-between;
  }
  .brand-pill {
    display: inline-flex; align-items: center; gap: 16px;
    background: ${cardBg}; border: 3px solid ${border};
    padding: 14px 30px; border-radius: 999px;
    font-size: 32px; font-weight: 800;
  }
  .dur-pill {
    background: ${accent}; color: #FFFFFF;
    padding: 14px 28px; border-radius: 999px;
    font-size: 30px; font-weight: 900;
  }
  .center-hero {
    display: flex; flex-direction: column; align-items: center; gap: 44px;
    text-align: center;
  }
  .art-box {
    width: 920px; height: 270px;
    border-radius: 40px; overflow: hidden;
    border: 5px solid ${border};
    box-shadow: 0 24px 60px rgba(0,0,0,0.35);
  }
  .title-box {
    background: ${cardBg};
    border: 5px solid ${accent};
    border-radius: 44px;
    padding: 52px 46px;
    box-shadow: 0 28px 65px rgba(0,0,0,0.38);
    width: 100%;
  }
  .kicker {
    display: inline-block;
    background: ${accent}; color: #FFFFFF;
    padding: 10px 28px; border-radius: 999px;
    font-size: 30px; font-weight: 900; margin-bottom: 26px;
  }
  .main-title {
    font-size: 74px; font-weight: 900; line-height: 1.24;
    color: ${textMain};
  }
  .hook-sub {
    margin-top: 26px;
    font-size: 40px; font-weight: 700; line-height: 1.4;
    color: ${accent2};
  }
  .bottom-cta {
    text-align: center;
    font-size: 34px; font-weight: 800;
    color: ${accent};
    letter-spacing: 0.5px;
  }
</style>
</head>
<body>
  <div class="top-row">
    <div class="brand-pill">${getLogoSvg(mode, 42)} <span>${escapeHtml(badge)}</span></div>
    <div class="dur-pill">▶ ${escapeHtml(durationLabel)}</div>
  </div>
  <div class="center-hero">
    <div class="art-box">${buildEditorialHeroSvg(mode, 'editorial')}</div>
    <div class="title-box">
      <div class="kicker">รู้ให้ชัดใน 2 นาที</div>
      <div class="main-title">${escapeHtml(title)}</div>
      ${hookLine ? `<div class="hook-sub">${escapeHtml(hookLine)}</div>` : ''}
    </div>
  </div>
  <div class="bottom-cta" style="font-size:24px;">
<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:0;padding-top:14px;border-top:2px solid rgba(148,163,184,0.22);font-size:20px;font-weight:800;">
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#1877F2;color:#FFF;font-size:18px;font-weight:900;">f</span><span>Clarity60 TH</span></div>
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#F58529,#DD2A7B,#8134AF);color:#FFF;font-size:15px;font-weight:900;">IG</span><span>@clarity60th</span></div>
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#0F172A;border:2px solid #25F4EE;color:#FFF;font-size:16px;font-weight:900;">♪</span><span>@clarity60th</span></div>
  <div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-grid;place-items:center;width:34px;height:24px;border-radius:6px;background:#FF0000;color:#FFF;font-size:13px;font-weight:900;">▶</span><span>Clarity60 TH</span></div>
</div></div>
</body>
</html>`;
}
