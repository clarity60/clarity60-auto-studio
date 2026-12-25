/**
 * Clarity60 Auto-Studio v2.0 Pro — Multi-Layout Visual Template Engine
 * Visual Modes:
 *   1) 'dark'   -> Dark-Mode Editorial (#0B0F17 + #F59E0B Amber Gold) for Science / Brain / How Things Work
 *   2) 'sketch' -> Minimalist Sketch / Whiteboard (#F7F4EE Warm Paper + #EA580C Burnt Orange) for Psychology / Habits / Finance
 *
 * Infographic Layouts (4:5, 1080x1350):
 *   - 'editorial'    : 3-point numbered editorial cards
 *   - 'myth_vs_fact' : High-contrast Myth (✕) vs Fact (✓) viral save/share comparison
 *   - 'timeline'     : Connected 3-step vertical spine process
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLogoSvg(mode, size = 46) {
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

function getSceneIconSvg(iconName, mode, size = 128) {
  const accent = mode === 'dark' ? '#F59E0B' : '#EA580C';
  const stroke = mode === 'dark' ? '#E2E8F0' : '#18181B';
  const icons = {
    brain: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><path d="M24 14c-6 0-10 4-10 10 0 2 .6 3.8 1.6 5.2C13.4 31 12 33.8 12 37c0 6 4.5 10.5 10.5 10.5H28V14h-4z" stroke="${accent}" stroke-width="2.8" stroke-linecap="round"/><path d="M40 14c6 0 10 4 10 10 0 2-.6 3.8-1.6 5.2 2.2 1.8 3.6 4.6 3.6 7.8 0 6-4.5 10.5-10.5 10.5H36V14h4z" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/><path d="M22 26c3 0 5 2 5 5M42 26c-3 0-5 2-5 5M20 38c3 0 6-1.5 7-4M44 38c-3 0-6-1.5-7-4" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    clock: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="34" r="21" stroke="${stroke}" stroke-width="2.8"/><circle cx="32" cy="34" r="16" stroke="${accent}" stroke-width="2" stroke-dasharray="4 4"/><path d="M32 22v12l8 5" stroke="${accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 9h12M32 9v4" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    spark: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><path d="M32 8l5.5 16.5L54 30l-16.5 5.5L32 52l-5.5-16.5L10 30l16.5-5.5L32 8z" stroke="${accent}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="32" cy="30" r="5" fill="${stroke}"/></svg>`,
    chart: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><path d="M12 50h40" stroke="${stroke}" stroke-width="2.8" stroke-linecap="round"/><rect x="16" y="34" width="8" height="16" rx="2" stroke="${stroke}" stroke-width="2.5"/><rect x="28" y="24" width="8" height="26" rx="2" stroke="${stroke}" stroke-width="2.5"/><rect x="40" y="14" width="8" height="36" rx="2" stroke="${accent}" stroke-width="2.8"/><path d="M16 26l12-8 14-8" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    check: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" stroke="${accent}" stroke-width="2.8"/><path d="M22 33l7 7 14-16" stroke="${stroke}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    globe: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" stroke="${stroke}" stroke-width="2.8"/><ellipse cx="32" cy="32" rx="10" ry="22" stroke="${accent}" stroke-width="2.4"/><path d="M11 26h42M11 38h42" stroke="${stroke}" stroke-width="2"/></svg>`,
    heart: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><path d="M32 52S12 39.5 12 24.5C12 17.6 17.4 12 24 12c3.8 0 7.2 1.9 8 4.8.8-2.9 4.2-4.8 8-4.8 6.6 0 12 5.6 12 12.5C52 39.5 32 52 32 52z" stroke="${accent}" stroke-width="2.8" stroke-linejoin="round"/><path d="M20 30h6l3-6 4 11 3-5h8" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bolt: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><polygon points="35,8 14,36 31,36 28,56 50,27 33,27" stroke="${accent}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="32" cy="32" r="24" stroke="${stroke}" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.5"/></svg>`,
    shield: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><path d="M32 10l18 7v14c0 12-7.5 19.5-18 23-10.5-3.5-18-11-18-23V17l18-7z" stroke="${stroke}" stroke-width="2.8" stroke-linejoin="round"/><path d="M24 32l5 5 11-11" stroke="${accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    coin: `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" stroke="${accent}" stroke-width="2.8"/><circle cx="32" cy="32" r="16" stroke="${stroke}" stroke-width="1.8" stroke-dasharray="4 4"/><path d="M32 20v24M37 25c0-2.5-2.2-4-5-4s-5 1.5-5 4 2.2 3.8 5 4.5 5 2 5 4.5-2.2 4-5 4-5-1.5-5-4" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  };
  return icons[iconName] || icons.spark;
}

/**
 * Render 4:5 Infographic Image Card (1080 x 1350) for Facebook & Instagram
 * Supports layoutStyle: 'editorial' | 'myth_vs_fact' | 'timeline'
 */
export function renderInfographicHtml({
  mode = 'dark',
  layoutStyle = 'editorial',
  badge,
  headline,
  subtitle,
  points = [],
  takeaway,
  brandLabel = 'Clarity60 TH',
}) {
  const isDark = mode === 'dark';
  const bg = isDark ? '#080C14' : '#F7F4EE';
  const gridColor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(24,24,27,0.05)';
  const textMain = isDark ? '#F8FAFC' : '#18181B';
  const textSub = isDark ? '#94A3B8' : '#52525B';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const cardBg = isDark ? 'rgba(15,23,42,0.78)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(245,158,11,0.28)' : '#18181B';

  let bodyMarkup = '';

  if (layoutStyle === 'myth_vs_fact') {
    const p1 = points[0] || { title: 'ความเชื่อที่พบบ่อย', desc: '' };
    const p2 = points[1] || { title: 'ความจริงทางวิทยาศาสตร์', desc: '' };
    const p3 = points[2] || { title: 'วิธีปรับใช้ทันที', desc: '' };
    bodyMarkup = `
      <div class="mvf-grid">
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
      <div class="points">
        ${points.slice(0, 3).map((pt, idx) => `
          <div class="point-card">
            <div class="point-num">0${idx + 1}</div>
            <div class="point-body">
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
    width: 1080px;
    height: 1350px;
    background-color: ${bg};
    background-image:
      ${isDark ? 'radial-gradient(circle at 82% 14%, rgba(245,158,11,0.14), transparent 46%), radial-gradient(circle at 12% 88%, rgba(56,189,248,0.08), transparent 45%),' : ''}
      linear-gradient(${gridColor} 1px, transparent 1px),
      linear-gradient(90deg, ${gridColor} 1px, transparent 1px);
    background-size: ${isDark ? '100% 100%, 100% 100%, 48px 48px, 48px 48px' : '48px 48px, 48px 48px'};
    color: ${textMain};
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 60px 66px;
    overflow: hidden;
  }
  .top-bar { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 14px; font-size: 28px; font-weight: 800; letter-spacing: -0.02em; }
  .brand span { color: ${accent}; }
  .badge {
    padding: 10px 22px; border-radius: 999px; border: 2px solid ${accent};
    color: ${accent}; font-size: 21px; font-weight: 800;
    background: ${isDark ? 'rgba(245,158,11,0.12)' : 'rgba(234,88,12,0.08)'};
  }
  .hero { margin-top: 24px; }
  .headline { font-size: 60px; font-weight: 900; line-height: 1.2; letter-spacing: -0.02em; color: ${textMain}; }
  .accent-line { width: 112px; height: 7px; background: ${accent}; border-radius: 99px; margin: 20px 0 16px; }
  .subtitle { font-size: 28px; line-height: 1.45; color: ${textSub}; font-weight: 500; }

  .points, .mvf-grid { display: flex; flex-direction: column; gap: 20px; margin: 24px 0; }
  .point-card {
    display: flex; align-items: flex-start; gap: 24px;
    background: ${cardBg};
    border: ${isDark ? '1.5px' : '2.5px'} solid ${cardBorder};
    border-radius: ${isDark ? '24px' : '18px'};
    padding: 25px 30px;
    ${isDark ? 'box-shadow: 0 12px 32px rgba(0,0,0,0.35);' : 'box-shadow: 6px 6px 0px #18181B;'}
  }
  .point-num { font-size: 34px; font-weight: 900; color: ${accent}; min-width: 54px; line-height: 1.2; }
  .point-title { font-size: 31px; font-weight: 800; color: ${textMain}; margin-bottom: 6px; line-height: 1.3; }
  .point-desc { font-size: 25px; color: ${textSub}; line-height: 1.45; }

  /* Myth vs Fact Layout */
  .mvf-card {
    background: ${cardBg};
    border-radius: ${isDark ? '22px' : '18px'};
    padding: 22px 28px;
    border-left: 8px solid ${accent};
    border-top: ${isDark ? '1.5px' : '2.5px'} solid ${isDark ? 'rgba(255,255,255,0.1)' : '#18181B'};
    border-right: ${isDark ? '1.5px' : '2.5px'} solid ${isDark ? 'rgba(255,255,255,0.1)' : '#18181B'};
    border-bottom: ${isDark ? '1.5px' : '2.5px'} solid ${isDark ? 'rgba(255,255,255,0.1)' : '#18181B'};
    ${isDark ? '' : 'box-shadow: 6px 6px 0px #18181B;'}
  }
  .mvf-myth { border-left-color: #EF4444; }
  .mvf-fact { border-left-color: #10B981; }
  .mvf-action { border-left-color: ${accent}; }
  .mvf-tag { font-size: 20px; font-weight: 800; letter-spacing: 0.04em; margin-bottom: 8px; }
  .myth-tag { color: #EF4444; }
  .fact-tag { color: #10B981; }
  .action-tag { color: ${accent}; }

  /* Timeline Layout */
  .timeline-wrap { position: relative; display: flex; flex-direction: column; gap: 22px; margin: 24px 0; }
  .timeline-line {
    position: absolute; left: 29px; top: 34px; bottom: 34px; width: 4px;
    background: ${isDark ? 'rgba(245,158,11,0.35)' : 'rgba(234,88,12,0.35)'};
    border-radius: 4px;
  }
  .timeline-row { display: flex; align-items: flex-start; gap: 22px; position: relative; z-index: 1; }
  .timeline-dot {
    width: 62px; height: 62px; min-width: 62px; border-radius: 50%;
    background: ${accent}; color: ${isDark ? '#080C14' : '#FFFFFF'};
    display: flex; align-items: center; justify-content: center;
    font-size: 30px; font-weight: 900;
    box-shadow: 0 0 0 8px ${bg};
  }
  .timeline-card {
    flex: 1; background: ${cardBg};
    border: ${isDark ? '1.5px' : '2.5px'} solid ${cardBorder};
    border-radius: 20px; padding: 22px 26px;
    ${isDark ? '' : 'box-shadow: 5px 5px 0px #18181B;'}
  }

  .takeaway {
    background: ${accent};
    color: ${isDark ? '#080C14' : '#FFFFFF'};
    border-radius: 20px; padding: 22px 28px;
    font-size: 27px; font-weight: 800; line-height: 1.4; text-align: center;
  }
  .footer {
    display: flex; justify-content: space-between; align-items: center;
    padding-top: 18px;
    border-top: 1.5px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(24,24,27,0.15)'};
    font-size: 22px; color: ${textSub}; font-weight: 600;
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
  ${bodyMarkup}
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
 * Render 9:16 Video Scene Slide (1080 x 1920) — v2.0 Pro Retention Design
 * Bottom 510px kept clear for burned-in synced subtitles + TikTok/Reels/Shorts UI safe zone.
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
  const bg = isDark ? '#080C14' : '#F7F4EE';
  const gridColor = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(24,24,27,0.05)';
  const textMain = isDark ? '#F8FAFC' : '#18181B';
  const textSub = isDark ? '#CBD5E1' : '#3F3F46';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const cardBg = isDark ? 'rgba(15, 23, 42, 0.84)' : '#FFFFFF';
  const cardBorder = isDark ? 'rgba(245, 158, 11, 0.45)' : '#18181B';
  const progressPct = Math.round(((sceneIndex + 1) / Math.max(totalScenes, 1)) * 100);
  const isHook = sceneIndex === 0;
  const isOutro = sceneIndex === totalScenes - 1;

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
      ${isDark ? 'radial-gradient(circle at 50% 28%, rgba(245,158,11,0.18), transparent 54%), radial-gradient(circle at 80% 72%, rgba(56,189,248,0.08), transparent 46%),' : ''}
      linear-gradient(${gridColor} 1px, transparent 1px),
      linear-gradient(90deg, ${gridColor} 1px, transparent 1px);
    background-size: ${isDark ? '100% 100%, 100% 100%, 54px 54px, 54px 54px' : '54px 54px, 54px 54px'};
    color: ${textMain};
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    padding: 92px 74px 520px 74px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .header { display: flex; align-items: center; justify-content: space-between; }
  .brand-pill { display: flex; align-items: center; gap: 14px; font-size: 28px; font-weight: 800; }
  .step-pill {
    font-size: 24px; font-weight: 800; color: ${accent};
    border: 2px solid ${accent}; padding: 8px 22px; border-radius: 999px;
    background: ${isDark ? 'rgba(245,158,11,0.1)' : 'rgba(234,88,12,0.08)'};
  }
  .progress-track {
    width: 100%; height: 10px;
    background: ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(24,24,27,0.12)'};
    border-radius: 99px; margin-top: 24px; overflow: hidden;
  }
  .progress-fill {
    width: ${progressPct}%; height: 100%;
    background: linear-gradient(90deg, ${accent}, ${isDark ? '#FDE047' : '#FB923C'});
    border-radius: 99px;
  }
  .center-stage {
    display: flex; flex-direction: column; align-items: center; text-align: center;
    margin-top: 32px;
  }
  .icon-box {
    width: 214px; height: 214px;
    border-radius: ${isDark ? '44px' : '32px'};
    background: ${cardBg};
    border: ${isDark ? '2px' : '3px'} solid ${cardBorder};
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 40px;
    ${isDark ? 'box-shadow: 0 24px 64px rgba(0,0,0,0.6), 0 0 36px rgba(245,158,11,0.14);' : 'box-shadow: 10px 10px 0px #18181B;'}
  }
  .kicker {
    display: inline-block;
    font-size: 26px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
    color: ${accent};
    margin-bottom: 18px;
  }
  .heading {
    font-size: ${isHook ? '72px' : '64px'};
    font-weight: 900; line-height: 1.2; color: ${textMain};
    max-width: 910px; margin-bottom: 26px;
  }
  .metric-badge {
    display: inline-block; background: ${accent};
    color: ${isDark ? '#080C14' : '#FFFFFF'};
    font-size: 40px; font-weight: 900;
    padding: 14px 36px; border-radius: 18px; margin-bottom: 26px;
  }
  .body-card {
    background: ${isOutro ? accent : cardBg};
    border: ${isDark ? '1.5px' : '2.5px'} solid ${isOutro ? accent : cardBorder};
    border-radius: 26px; padding: 32px 38px;
    width: 100%; max-width: 900px;
    font-size: 35px; font-weight: ${isOutro ? '800' : '600'}; line-height: 1.5;
    color: ${isOutro ? (isDark ? '#080C14' : '#FFFFFF') : textSub};
    ${isDark ? 'box-shadow: 0 18px 44px rgba(0,0,0,0.45);' : 'box-shadow: 8px 8px 0px #18181B;'}
  }
  .cta-pill {
    margin-top: 28px;
    font-size: 24px; font-weight: 700; color: ${accent};
    padding: 10px 24px; border-radius: 999px;
    border: 1.5px solid ${accent};
    background: ${isDark ? 'rgba(245,158,11,0.1)' : 'rgba(234,88,12,0.08)'};
  }
</style>
</head>
<body>
  <div>
    <div class="header">
      <div class="brand-pill">${getLogoSvg(mode)} <span>${escapeHtml(brandHandle)}</span></div>
      <div class="step-pill">0${sceneIndex + 1} / 0${totalScenes}</div>
    </div>
    <div class="progress-track"><div class="progress-fill"></div></div>
  </div>

  <div class="center-stage">
    <div class="icon-box">${getSceneIconSvg(icon, mode)}</div>
    ${kicker ? `<div class="kicker">${escapeHtml(kicker)}</div>` : ''}
    <div class="heading">${escapeHtml(heading)}</div>
    ${metric ? `<div class="metric-badge">${escapeHtml(metric)}</div>` : ''}
    ${body ? `<div class="body-card">${escapeHtml(body)}</div>` : ''}
    ${isOutro ? `<div class="cta-pill">${lang === 'th' ? 'กดบันทึกไว้ดูซ้ำ • ติดตาม ' + escapeHtml(brandHandle) : 'Save & Follow ' + escapeHtml(brandHandle)}</div>` : ''}
  </div>
</body>
</html>`;
}
