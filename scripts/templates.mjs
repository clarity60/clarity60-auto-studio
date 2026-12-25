/**
 * Clarity60 Auto-Studio — High-Craft HTML/SVG Visual Templates
 * Supports 2 Signature Visual Modes:
 *   1) 'dark'   -> Dark-Mode Editorial (#0B0F17 + #F59E0B Amber Gold) for Science/Brain/How Things Work
 *   2) 'sketch' -> Minimalist Sketch / Whiteboard (#F7F4EE Warm Paper + #EA580C Burnt Orange) for Psychology/Habits/Finance
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLogoSvg(mode) {
  const strokeMain = mode === 'dark' ? '#FFFFFF' : '#18181B';
  const accent = mode === 'dark' ? '#F59E0B' : '#EA580C';
  return `
    <svg width="46" height="46" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="29" stroke="${strokeMain}" stroke-width="3.2"/>
      <polygon points="32,12 50,45 14,45" stroke="${accent}" stroke-width="3.4" fill="none" stroke-linejoin="round"/>
      <polygon points="32,20 42,40 22,40" stroke="${accent}" stroke-width="1.8" fill="none" opacity="0.75"/>
      <line x1="16" y1="30" x2="48" y2="26" stroke="${strokeMain}" stroke-width="1.6" opacity="0.65"/>
    </svg>
  `;
}

function getSceneIconSvg(iconName, mode) {
  const accent = mode === 'dark' ? '#F59E0B' : '#EA580C';
  const stroke = mode === 'dark' ? '#E2E8F0' : '#18181B';
  const icons = {
    brain: `<svg width="130" height="130" viewBox="0 0 64 64" fill="none"><path d="M24 14c-6 0-10 4-10 10 0 2 .6 3.8 1.6 5.2C13.4 31 12 33.8 12 37c0 6 4.5 10.5 10.5 10.5H28V14h-4z" stroke="${accent}" stroke-width="2.8" stroke-linecap="round"/><path d="M40 14c6 0 10 4 10 10 0 2-.6 3.8-1.6 5.2 2.2 1.8 3.6 4.6 3.6 7.8 0 6-4.5 10.5-10.5 10.5H36V14h4z" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/><path d="M22 26c3 0 5 2 5 5M42 26c-3 0-5 2-5 5M20 38c3 0 6-1.5 7-4M44 38c-3 0-6-1.5-7-4" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    clock: `<svg width="130" height="130" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="21" stroke="${stroke}" stroke-width="2.8"/><circle cx="32" cy="34" r="16" stroke="${accent}" stroke-width="2" stroke-dasharray="4 4"/><path d="M32 22v12l8 5" stroke="${accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 9h12M32 9v4" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    spark: `<svg width="130" height="130" viewBox="0 0 64 64" fill="none"><path d="M32 8l5.5 16.5L54 30l-16.5 5.5L32 52l-5.5-16.5L10 30l16.5-5.5L32 8z" stroke="${accent}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="32" cy="30" r="5" fill="${stroke}"/></svg>`,
    chart: `<svg width="130" height="130" viewBox="0 0 64 64" fill="none"><path d="M12 50h40" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/><rect x="16" y="34" width="8" height="16" rx="2" stroke="${stroke}" stroke-width="2.5"/><rect x="28" y="24" width="8" height="26" rx="2" stroke="${stroke}" stroke-width="2.5"/><rect x="40" y="14" width="8" height="36" rx="2" stroke="${accent}" stroke-width="2.8"/><path d="M16 26l12-8 14-8" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    check: `<svg width="130" height="130" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" stroke="${accent}" stroke-width="2.8"/><path d="M22 33l7 7 14-16" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    globe: `<svg width="130" height="130" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" stroke="${stroke}" stroke-width="2.8"/><ellipse cx="32" cy="32" rx="10" ry="22" stroke="${accent}" stroke-width="2.4"/><path d="M11 26h42M11 38h42" stroke="${stroke}" stroke-width="2"/></svg>`
  };
  return icons[iconName] || icons.spark;
}

/**
 * Render 4:5 Infographic Image Card (1080 x 1350) for Facebook & Instagram
 */
export function renderInfographicHtml({ mode = 'dark', badge, headline, subtitle, points = [], takeaway, brandLabel = 'Clarity60 TH' }) {
  const isDark = mode === 'dark';
  const bg = isDark ? '#0B0F17' : '#F7F4EE';
  const gridColor = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(24,24,27,0.05)';
  const textMain = isDark ? '#F8FAFC' : '#18181B';
  const textSub = isDark ? '#94A3B8' : '#52525B';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const cardBg = isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(245,158,11,0.28)' : '#18181B';

  const pointsHtml = points.slice(0, 3).map((pt, idx) => `
    <div class="point-card">
      <div class="point-num">0${idx + 1}</div>
      <div class="point-body">
        <div class="point-title">${escapeHtml(pt.title || '')}</div>
        <div class="point-desc">${escapeHtml(pt.desc || '')}</div>
      </div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px;
    height: 1350px;
    background-color: ${bg};
    background-image:
      linear-gradient(${gridColor} 1px, transparent 1px),
      linear-gradient(90deg, ${gridColor} 1px, transparent 1px);
    background-size: 48px 48px;
    color: ${textMain};
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 64px 68px;
    overflow: hidden;
  }
  .top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 28px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .brand span { color: ${accent}; }
  .badge {
    padding: 10px 22px;
    border-radius: 999px;
    border: 2px solid ${accent};
    color: ${accent};
    font-size: 22px;
    font-weight: 700;
    background: ${isDark ? 'rgba(245,158,11,0.1)' : 'rgba(234,88,12,0.08)'};
  }
  .hero {
    margin-top: 28px;
  }
  .headline {
    font-size: 62px;
    font-weight: 900;
    line-height: 1.2;
    letter-spacing: -0.02em;
    color: ${textMain};
  }
  .accent-line {
    width: 110px;
    height: 7px;
    background: ${accent};
    border-radius: 99px;
    margin: 22px 0 18px;
  }
  .subtitle {
    font-size: 30px;
    line-height: 1.45;
    color: ${textSub};
    font-weight: 500;
  }
  .points {
    display: flex;
    flex-direction: column;
    gap: 22px;
    margin: 28px 0;
  }
  .point-card {
    display: flex;
    align-items: flex-start;
    gap: 24px;
    background: ${cardBg};
    border: ${isDark ? '1.5px' : '2.5px'} solid ${cardBorder};
    border-radius: ${isDark ? '24px' : '18px'};
    padding: 26px 30px;
    ${isDark ? '' : 'box-shadow: 6px 6px 0px #18181B;'}
  }
  .point-num {
    font-size: 34px;
    font-weight: 900;
    color: ${accent};
    min-width: 52px;
    line-height: 1.2;
  }
  .point-title {
    font-size: 32px;
    font-weight: 800;
    color: ${textMain};
    margin-bottom: 6px;
    line-height: 1.3;
  }
  .point-desc {
    font-size: 26px;
    color: ${textSub};
    line-height: 1.45;
  }
  .takeaway {
    background: ${accent};
    color: ${isDark ? '#0B0F17' : '#FFFFFF'};
    border-radius: 20px;
    padding: 24px 30px;
    font-size: 28px;
    font-weight: 800;
    line-height: 1.4;
    text-align: center;
  }
  .footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 20px;
    border-top: 1.5px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(24,24,27,0.15)'};
    font-size: 22px;
    color: ${textSub};
    font-weight: 600;
  }
</style>
</head>
<body>
  <div>
    <div class="top-bar">
      <div class="brand">${getLogoSvg(mode)} <div>${escapeHtml(brandLabel.replace('60', ''))}<span>60</span></div></div>
      <div class="badge">${escapeHtml(badge || '60-SEC INSIGHT')}</div>
    </div>
    <div class="hero">
      <div class="headline">${escapeHtml(headline)}</div>
      <div class="accent-line"></div>
      <div class="subtitle">${escapeHtml(subtitle || '')}</div>
    </div>
  </div>
  <div class="points">${pointsHtml}</div>
  <div>
    <div class="takeaway">${escapeHtml(takeaway || '')}</div>
    <div class="footer">
      <div>เซฟเก็บไว้ใช้วันนี้ • Save for later</div>
      <div>@clarity60th</div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Render 9:16 Video Scene Slide (1080 x 1920)
 * Leaves bottom 500px clear for burned-in synced subtitles + TikTok/Reels/Shorts UI safe zone.
 */
export function renderVideoSlideHtml({
  mode = 'dark',
  lang = 'th',
  sceneIndex = 0,
  totalScenes = 5,
  kicker = '',
  heading = '',
  body = '',
  metric = '',
  icon = 'spark',
  brandHandle = '@clarity60th',
}) {
  const isDark = mode === 'dark';
  const bg = isDark ? '#0B0F17' : '#F7F4EE';
  const gridColor = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(24,24,27,0.055)';
  const textMain = isDark ? '#F8FAFC' : '#18181B';
  const textSub = isDark ? '#CBD5E1' : '#3F3F46';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const cardBg = isDark ? 'rgba(15, 23, 42, 0.82)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(245, 158, 11, 0.45)' : '#18181B';
  const progressPct = Math.round(((sceneIndex + 1) / Math.max(totalScenes, 1)) * 100);

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px;
    height: 1920px;
    background-color: ${bg};
    background-image:
      ${isDark ? 'radial-gradient(circle at 50% 32%, rgba(245,158,11,0.16), transparent 55%),' : ''}
      linear-gradient(${gridColor} 1px, transparent 1px),
      linear-gradient(90deg, ${gridColor} 1px, transparent 1px);
    background-size: ${isDark ? '100% 100%, 54px 54px, 54px 54px' : '54px 54px, 54px 54px'};
    color: ${textMain};
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    padding: 96px 76px 520px 76px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand-pill {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 28px;
    font-weight: 800;
  }
  .step-pill {
    font-size: 24px;
    font-weight: 800;
    color: ${accent};
    border: 2px solid ${accent};
    padding: 8px 20px;
    border-radius: 999px;
  }
  .progress-track {
    width: 100%;
    height: 8px;
    background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(24,24,27,0.12)'};
    border-radius: 99px;
    margin-top: 26px;
    overflow: hidden;
  }
  .progress-fill {
    width: ${progressPct}%;
    height: 100%;
    background: ${accent};
    border-radius: 99px;
  }
  .center-stage {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin-top: 40px;
  }
  .icon-box {
    width: 220px;
    height: 220px;
    border-radius: ${isDark ? '44px' : '32px'};
    background: ${cardBg};
    border: ${isDark ? '2px' : '3px'} solid ${cardBorder};
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 44px;
    ${isDark ? 'box-shadow: 0 24px 60px rgba(0,0,0,0.55);' : 'box-shadow: 10px 10px 0px #18181B;'}
  }
  .kicker {
    font-size: 28px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${accent};
    margin-bottom: 18px;
  }
  .heading {
    font-size: 66px;
    font-weight: 900;
    line-height: 1.22;
    color: ${textMain};
    max-width: 900px;
    margin-bottom: 28px;
  }
  .metric-badge {
    display: inline-block;
    background: ${accent};
    color: ${isDark ? '#0B0F17' : '#FFFFFF'};
    font-size: 40px;
    font-weight: 900;
    padding: 14px 36px;
    border-radius: 18px;
    margin-bottom: 28px;
  }
  .body-card {
    background: ${cardBg};
    border: ${isDark ? '1.5px' : '2.5px'} solid ${cardBorder};
    border-radius: 26px;
    padding: 34px 40px;
    width: 100%;
    max-width: 900px;
    font-size: 36px;
    font-weight: 600;
    line-height: 1.5;
    color: ${textSub};
    ${isDark ? '' : 'box-shadow: 8px 8px 0px #18181B;'}
  }
</style>
</head>
<body>
  <div>
    <div class="header">
      <div class="brand-pill">${getLogoSvg(mode)} <span>${escapeHtml(brandHandle)}</span></div>
      <div class="step-pill">${sceneIndex + 1} / ${totalScenes}</div>
    </div>
    <div class="progress-track"><div class="progress-fill"></div></div>
  </div>

  <div class="center-stage">
    <div class="icon-box">${getSceneIconSvg(icon, mode)}</div>
    ${kicker ? `<div class="kicker">${escapeHtml(kicker)}</div>` : ''}
    <div class="heading">${escapeHtml(heading)}</div>
    ${metric ? `<div class="metric-badge">${escapeHtml(metric)}</div>` : ''}
    ${body ? `<div class="body-card">${escapeHtml(body)}</div>` : ''}
  </div>
</body>
</html>`;
}
