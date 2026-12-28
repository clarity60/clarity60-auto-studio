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

const CREATOR_AVATARS = { happy: '', thinking: '', shocked: '', stressed: '', eureka: '' };
for (const [k, rel] of Object.entries({
  happy: '../web/creator-avatar.png',
  thinking: '../web/creator-thinking.png',
  shocked: '../web/creator-shocked.png',
  stressed: '../web/creator-stressed.png',
  eureka: '../web/creator-eureka.png',
})) {
  try {
    const p = path.resolve(__tplDir, rel);
    if (fs.existsSync(p)) CREATOR_AVATARS[k] = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
  } catch {}
}
let CREATOR_AVATAR_URI = CREATOR_AVATARS.happy || '';

/**
 * Clarity60 Auto-Studio v11.0 Master Pro — Multi-Style Social Post Infographic Engine
 * - 6 distinct agency-grade layouts:
 *   'magazine_cover' | 'myth_vs_fact' | 'step_roadmap' | 'bento_grid' | 'creator_quote_poster' | 'checklist_cheatsheet'
 * - 6 rotating studio color palettes
 * - Custom 2D Creator Cartoon Mascot (web/creator-avatar.png) embedded in EVERY post image (zero generic stick-figures)
 * - Verified 4-channel footer (TikTok: @clarity60.th, zero LINE OA)
 */

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLogoHtml(size = 42) {
  if (OFFICIAL_LOGO_URI) {
    return `<img src="${OFFICIAL_LOGO_URI}" width="${size}" height="${size}" alt="Clarity60" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block;flex-shrink:0;box-shadow:0 3px 12px rgba(0,0,0,0.28);" />`;
  }
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:#0F172A;border:2px solid #F59E0B;display:grid;place-items:center;color:#F59E0B;font-weight:900;font-size:${Math.round(size * 0.45)}px;">▲</div>`;
}

function getCreatorImgTag(styleStr = '', mood = 'happy') {
  const uri = CREATOR_AVATARS[mood] || CREATOR_AVATAR_URI;
  if (!uri) return '';
  return `<img src="${uri}" alt="Clarity60 Host" style="${styleStr}" />`;
}

const POST_PALETTES = {
  midnight_gold: {
    isDark: true,
    bg: '#080D1A',
    bgGlow: 'radial-gradient(circle at 85% 12%, rgba(245,158,11,0.20), transparent 48%), radial-gradient(circle at 12% 85%, rgba(56,189,248,0.12), transparent 44%)',
    grid: 'rgba(255,255,255,0.035)',
    surface: 'rgba(15,23,42,0.88)',
    surfaceAlt: 'rgba(30,41,59,0.75)',
    border: 'rgba(245,158,11,0.32)',
    textMain: '#F8FAFC',
    textSub: '#CBD5E1',
    accent: '#F59E0B',
    accent2: '#38BDF8',
    accentText: '#090D16',
    shadow: '0 16px 38px rgba(0,0,0,0.42)',
  },
  warm_editorial: {
    isDark: false,
    bg: '#FAF5EC',
    bgGlow: 'radial-gradient(circle at 88% 10%, rgba(234,88,12,0.12), transparent 46%)',
    grid: 'rgba(24,24,27,0.045)',
    surface: '#FFFFFF',
    surfaceAlt: '#FFF7ED',
    border: '#18181B',
    textMain: '#18181B',
    textSub: '#475569',
    accent: '#EA580C',
    accent2: '#0284C7',
    accentText: '#FFFFFF',
    shadow: '6px 6px 0px #18181B',
  },
  emerald_studio: {
    isDark: true,
    bg: '#051614',
    bgGlow: 'radial-gradient(circle at 80% 15%, rgba(16,185,129,0.22), transparent 50%), radial-gradient(circle at 15% 88%, rgba(45,212,191,0.12), transparent 45%)',
    grid: 'rgba(52,211,153,0.05)',
    surface: 'rgba(9,34,30,0.90)',
    surfaceAlt: 'rgba(13,52,46,0.80)',
    border: 'rgba(52,211,153,0.34)',
    textMain: '#ECFDF5',
    textSub: '#A7F3D0',
    accent: '#10B981',
    accent2: '#FBBF24',
    accentText: '#042F2E',
    shadow: '0 16px 38px rgba(0,0,0,0.45)',
  },
  royal_violet: {
    isDark: true,
    bg: '#0E0A1F',
    bgGlow: 'radial-gradient(circle at 82% 14%, rgba(167,139,250,0.24), transparent 48%), radial-gradient(circle at 18% 82%, rgba(244,114,182,0.14), transparent 46%)',
    grid: 'rgba(196,181,253,0.045)',
    surface: 'rgba(23,16,48,0.88)',
    surfaceAlt: 'rgba(38,26,76,0.78)',
    border: 'rgba(167,139,250,0.36)',
    textMain: '#F5F3FF',
    textSub: '#DDD6FE',
    accent: '#A78BFA',
    accent2: '#F472B6',
    accentText: '#1E1B4B',
    shadow: '0 16px 38px rgba(0,0,0,0.45)',
  },
  sunset_terracotta: {
    isDark: false,
    bg: '#FFF6F0',
    bgGlow: 'radial-gradient(circle at 85% 15%, rgba(244,63,94,0.12), transparent 45%)',
    grid: 'rgba(190,18,60,0.04)',
    surface: '#FFFFFF',
    surfaceAlt: '#FFF1F2',
    border: '#1F2937',
    textMain: '#111827',
    textSub: '#4B5563',
    accent: '#E11D48',
    accent2: '#F59E0B',
    accentText: '#FFFFFF',
    shadow: '6px 6px 0px #1F2937',
  },
  arctic_pro: {
    isDark: false,
    bg: '#F1F5F9',
    bgGlow: 'radial-gradient(circle at 86% 10%, rgba(37,99,235,0.12), transparent 48%)',
    grid: 'rgba(15,23,42,0.045)',
    surface: '#FFFFFF',
    surfaceAlt: '#EFF6FF',
    border: '#0F172A',
    textMain: '#0F172A',
    textSub: '#475569',
    accent: '#2563EB',
    accent2: '#0EA5E9',
    accentText: '#FFFFFF',
    shadow: '6px 6px 0px #0F172A',
  },
};

const PALETTE_KEYS = Object.keys(POST_PALETTES);

function pickPalette(mode, layoutStyle, paletteKey) {
  if (paletteKey && POST_PALETTES[paletteKey]) return POST_PALETTES[paletteKey];
  const map = {
    magazine_cover: mode === 'dark' ? 'midnight_gold' : 'warm_editorial',
    myth_vs_fact: mode === 'dark' ? 'royal_violet' : 'sunset_terracotta',
    step_roadmap: mode === 'dark' ? 'emerald_studio' : 'arctic_pro',
    bento_grid: mode === 'dark' ? 'midnight_gold' : 'arctic_pro',
    creator_quote_poster: mode === 'dark' ? 'royal_violet' : 'warm_editorial',
    checklist_cheatsheet: mode === 'dark' ? 'emerald_studio' : 'sunset_terracotta',
    editorial: mode === 'dark' ? 'midnight_gold' : 'warm_editorial',
    timeline: mode === 'dark' ? 'emerald_studio' : 'arctic_pro',
  };
  return POST_PALETTES[map[layoutStyle] || PALETTE_KEYS[0]];
}

function buildFooterHtml(P) {
  const borderCol = P.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.15)';
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;padding-top:14px;border-top:2px solid ${borderCol};font-size:19px;font-weight:800;color:${P.textMain};">
      <div style="display:flex;align-items:center;gap:7px;">
        <span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#1877F2;color:#FFF;font-size:16px;font-weight:900;">f</span>
        <span>Clarity60 TH</span>
      </div>
      <div style="display:flex;align-items:center;gap:7px;">
        <span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#F58529,#DD2A7B,#8134AF);color:#FFF;font-size:13px;font-weight:900;">IG</span>
        <span>@clarity60th</span>
      </div>
      <div style="display:flex;align-items:center;gap:7px;">
        <span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#0F172A;border:2px solid #25F4EE;color:#FFF;font-size:14px;font-weight:900;">♪</span>
        <span>@clarity60.th</span>
      </div>
      <div style="display:flex;align-items:center;gap:7px;">
        <span style="display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;background:#FF0000;color:#FFF;font-size:13px;font-weight:900;">▶</span>
        <span>Clarity60 TH</span>
      </div>
    </div>
  `;
}

/**
 * Render 4:5 (1080x1350) Agency-Grade Social Infographic with 6 Distinct Layouts
 * and the user's custom 2D cartoon mascot featured in EVERY single style!
 */
export function renderInfographicHtml({
  mode = 'dark',
  layoutStyle = 'magazine_cover',
  paletteKey = '',
  badge = '60-SEC INSIGHT',
  headline = '',
  subtitle = '',
  points = [],
  takeaway = '',
  heroImageDataUrl = '',
  brandLabel = 'Clarity60 TH',
}) {
  const styleId = layoutStyle === 'editorial' ? 'magazine_cover'
    : layoutStyle === 'timeline' ? 'step_roadmap'
    : layoutStyle;
  const P = pickPalette(mode, styleId, paletteKey);
  const borderW = P.isDark ? '1.5px' : '2.5px';
  const pts = [
    points[0] || { title: 'ประเด็นสำคัญที่ 1', desc: '' },
    points[1] || { title: 'ประเด็นสำคัญที่ 2', desc: '' },
    points[2] || { title: 'ประเด็นสำคัญที่ 3', desc: '' },
  ];

  // Top Header shared cleanly across styles
  const topBar = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
      <div style="display:flex;align-items:center;gap:12px;font-size:25px;font-weight:900;letter-spacing:-0.3px;">
        ${getLogoHtml(42)}
        <div>${escapeHtml(brandLabel.replace('60', ''))}<span style="color:${P.accent};">60</span></div>
      </div>
      <div style="padding:8px 22px;border-radius:999px;border:2px solid ${P.accent};color:${P.accent};font-size:19px;font-weight:800;background:${P.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)'};">
        ${escapeHtml(badge || '60-SEC INSIGHT')}
      </div>
    </div>
  `;

  let mainContent = '';

  // ── STYLE 1: MAGAZINE COVER (Hero Banner + Creator Presenter + Crisp Numbered Cards) ──
  if (styleId === 'magazine_cover') {
    const heroBox = heroImageDataUrl
      ? `
        <div style="position:relative;width:100%;height:260px;border-radius:24px;overflow:hidden;border:${borderW} solid ${P.border};box-shadow:${P.shadow};margin-bottom:18px;">
          <img src="${heroImageDataUrl}" style="width:100%;height:100%;object-fit:cover;display:block;" />
          <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(8,13,26,0.72) 0%, rgba(8,13,26,0.12) 55%, rgba(8,13,26,0.05) 100%);"></div>
          <div style="position:absolute;right:18px;bottom:-6px;width:220px;height:220px;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.48));">
            ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;')}
          </div>
          <div style="position:absolute;left:24px;bottom:20px;background:${P.accent};color:${P.accentText};padding:6px 16px;border-radius:999px;font-size:17px;font-weight:900;">สรุปจบใน 1 ภาพ</div>
        </div>
      `
      : `
        <div style="display:flex;align-items:center;justify-content:space-between;background:${P.surfaceAlt};border:${borderW} solid ${P.border};border-radius:26px;padding:18px 28px;margin-bottom:18px;box-shadow:${P.shadow};min-height:240px;">
          <div style="flex:1;padding-right:18px;">
            <div style="font-size:18px;font-weight:800;color:${P.accent};text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">CLARITY60 VISUAL BRIEF</div>
            <div style="font-size:44px;font-weight:900;line-height:1.18;color:${P.textMain};">${escapeHtml(headline)}</div>
            <div style="font-size:22px;color:${P.textSub};margin-top:10px;line-height:1.4;">${escapeHtml(subtitle)}</div>
          </div>
          <div style="width:230px;height:230px;flex-shrink:0;filter:drop-shadow(0 10px 20px rgba(0,0,0,0.28));">
            ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;')}
          </div>
        </div>
      `;

    mainContent = `
      <div>
        ${heroBox}
        ${heroImageDataUrl ? `
          <div style="font-size:46px;font-weight:900;line-height:1.18;color:${P.textMain};">${escapeHtml(headline)}</div>
          <div style="width:92px;height:6px;background:${P.accent};border-radius:99px;margin:12px 0 10px;"></div>
          <div style="font-size:23px;line-height:1.42;color:${P.textSub};font-weight:500;">${escapeHtml(subtitle)}</div>
        ` : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;margin:16px 0;">
        ${pts.map((pt, idx) => `
          <div style="display:flex;align-items:flex-start;gap:20px;background:${P.surface};border:${borderW} solid ${P.border};border-radius:20px;padding:18px 24px;box-shadow:${P.shadow};">
            <div style="font-size:32px;font-weight:900;color:${P.accent};min-width:50px;line-height:1.1;">0${idx + 1}</div>
            <div>
              <div style="font-size:26px;font-weight:800;color:${P.textMain};margin-bottom:4px;line-height:1.25;">${escapeHtml(pt.title)}</div>
              <div style="font-size:21px;color:${P.textSub};line-height:1.42;">${escapeHtml(pt.desc)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ── STYLE 2: MYTH VS FACT (Dramatic Comparison + Creator Pointing to Truth) ──
  else if (styleId === 'myth_vs_fact') {
    mainContent = `
      <div style="display:flex;align-items:center;gap:20px;margin-bottom:14px;">
        <div style="flex:1;">
          <div style="display:inline-block;background:#EF4444;color:#FFF;padding:5px 14px;border-radius:8px;font-size:17px;font-weight:900;margin-bottom:8px;">ความเชื่อผิด vs ความจริง</div>
          <div style="font-size:45px;font-weight:900;line-height:1.16;color:${P.textMain};">${escapeHtml(headline)}</div>
          <div style="font-size:22px;color:${P.textSub};margin-top:8px;line-height:1.38;">${escapeHtml(subtitle)}</div>
        </div>
        <div style="width:215px;height:215px;flex-shrink:0;border-radius:28px;background:${P.surfaceAlt};border:${borderW} solid ${P.border};box-shadow:${P.shadow};display:grid;place-items:center;overflow:hidden;padding:8px;">
          ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;', 'thinking')}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:14px 0;">
        <div style="background:${P.isDark ? 'rgba(127,29,29,0.28)' : '#FEF2F2'};border:2.5px solid #EF4444;border-radius:22px;padding:24px 22px;box-shadow:${P.shadow};">
          <div style="display:inline-flex;align-items:center;gap:8px;background:#EF4444;color:#FFF;padding:6px 14px;border-radius:999px;font-size:18px;font-weight:900;margin-bottom:14px;">✕ สิ่งที่คนมักเข้าใจผิด</div>
          <div style="font-size:28px;font-weight:900;color:${P.textMain};line-height:1.25;margin-bottom:10px;">${escapeHtml(pts[0].title)}</div>
          <div style="font-size:22px;color:${P.textSub};line-height:1.45;">${escapeHtml(pts[0].desc)}</div>
        </div>
        <div style="background:${P.isDark ? 'rgba(6,78,59,0.32)' : '#ECFDF5'};border:2.5px solid #10B981;border-radius:22px;padding:24px 22px;box-shadow:${P.shadow};">
          <div style="display:inline-flex;align-items:center;gap:8px;background:#10B981;color:#FFF;padding:6px 14px;border-radius:999px;font-size:18px;font-weight:900;margin-bottom:14px;">✓ ความจริงที่พิสูจน์แล้ว</div>
          <div style="font-size:28px;font-weight:900;color:${P.textMain};line-height:1.25;margin-bottom:10px;">${escapeHtml(pts[1].title)}</div>
          <div style="font-size:22px;color:${P.textSub};line-height:1.45;">${escapeHtml(pts[1].desc)}</div>
        </div>
      </div>
      <div style="background:${P.surface};border-left:10px solid ${P.accent};border-top:${borderW} solid ${P.border};border-right:${borderW} solid ${P.border};border-bottom:${borderW} solid ${P.border};border-radius:20px;padding:20px 26px;box-shadow:${P.shadow};margin-bottom:10px;">
        <div style="font-size:19px;font-weight:900;color:${P.accent};margin-bottom:6px;">⚡ วิธีนำไปใช้ได้จริงวันนี้</div>
        <div style="font-size:27px;font-weight:800;color:${P.textMain};margin-bottom:4px;">${escapeHtml(pts[2].title)}</div>
        <div style="font-size:21px;color:${P.textSub};line-height:1.42;">${escapeHtml(pts[2].desc)}</div>
      </div>
    `;
  }

  // ── STYLE 3: STEP ROADMAP (Vertical Journey + Creator Cheering Stamp) ──
  else if (styleId === 'step_roadmap') {
    mainContent = `
      <div style="text-align:center;margin-bottom:14px;">
        <div style="font-size:48px;font-weight:900;line-height:1.16;color:${P.textMain};">${escapeHtml(headline)}</div>
        <div style="font-size:23px;color:${P.textSub};margin-top:8px;line-height:1.38;">${escapeHtml(subtitle)}</div>
      </div>
      <div style="position:relative;display:flex;flex-direction:column;gap:18px;margin:14px 0 18px;">
        <div style="position:absolute;left:34px;top:36px;bottom:36px;width:6px;background:linear-gradient(180deg, ${P.accent}, ${P.accent2});border-radius:99px;opacity:0.65;"></div>
        ${pts.map((pt, idx) => `
          <div style="display:flex;align-items:center;gap:20px;position:relative;z-index:1;">
            <div style="width:72px;height:72px;min-width:72px;border-radius:22px;background:${P.accent};color:${P.accentText};display:grid;place-items:center;font-size:32px;font-weight:900;box-shadow:0 0 0 8px ${P.bg};">
              ${idx + 1}
            </div>
            <div style="flex:1;background:${P.surface};border:${borderW} solid ${P.border};border-radius:22px;padding:22px 26px;box-shadow:${P.shadow};">
              <div style="font-size:17px;font-weight:800;color:${P.accent};letter-spacing:0.8px;margin-bottom:3px;">STEP 0${idx + 1}</div>
              <div style="font-size:27px;font-weight:800;color:${P.textMain};margin-bottom:4px;line-height:1.25;">${escapeHtml(pt.title)}</div>
              <div style="font-size:21px;color:${P.textSub};line-height:1.42;">${escapeHtml(pt.desc)}</div>
            </div>
          </div>
        `).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:18px;background:${P.surfaceAlt};border:${borderW} solid ${P.border};border-radius:22px;padding:12px 24px;box-shadow:${P.shadow};">
        <div style="width:118px;height:118px;flex-shrink:0;">
          ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;', 'eureka')}
        </div>
        <div style="flex:1;">
          <div style="font-size:17px;font-weight:900;color:${P.accent};margin-bottom:4px;">สรุปจาก Clarity60 TH</div>
          <div style="font-size:24px;font-weight:800;color:${P.textMain};line-height:1.35;">${escapeHtml(takeaway)}</div>
        </div>
      </div>
    `;
  }

  // ── STYLE 4: BENTO GRID (Apple-Style Modern Asymmetric Grid + Dedicated Creator Tile) ──
  else if (styleId === 'bento_grid') {
    mainContent = `
      <div style="margin-bottom:16px;">
        <div style="font-size:48px;font-weight:900;line-height:1.15;color:${P.textMain};">${escapeHtml(headline)}</div>
        <div style="font-size:23px;color:${P.textSub};margin-top:8px;line-height:1.38;">${escapeHtml(subtitle)}</div>
      </div>
      <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:16px;margin-bottom:16px;">
        <div style="background:${P.surface};border:${borderW} solid ${P.border};border-radius:26px;padding:26px;box-shadow:${P.shadow};display:flex;flex-direction:column;justify-content:space-between;">
          <div style="display:inline-block;width:fit-content;background:${P.accent};color:${P.accentText};padding:5px 14px;border-radius:999px;font-size:17px;font-weight:900;margin-bottom:12px;">KEY #01</div>
          <div>
            <div style="font-size:30px;font-weight:900;color:${P.textMain};line-height:1.22;margin-bottom:8px;">${escapeHtml(pts[0].title)}</div>
            <div style="font-size:22px;color:${P.textSub};line-height:1.45;">${escapeHtml(pts[0].desc)}</div>
          </div>
        </div>
        <div style="background:${P.surfaceAlt};border:${borderW} solid ${P.border};border-radius:26px;padding:18px;box-shadow:${P.shadow};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
          <div style="width:225px;height:225px;">
            ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;', 'shocked')}
          </div>
          <div style="margin-top:6px;font-size:18px;font-weight:900;color:${P.accent};">Clarity60 TH • เซฟไว้ดูซ้ำ</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:14px;">
        <div style="background:${P.surface};border:${borderW} solid ${P.border};border-radius:26px;padding:24px;box-shadow:${P.shadow};">
          <div style="font-size:18px;font-weight:900;color:${P.accent2};margin-bottom:8px;">KEY #02</div>
          <div style="font-size:26px;font-weight:900;color:${P.textMain};line-height:1.25;margin-bottom:8px;">${escapeHtml(pts[1].title)}</div>
          <div style="font-size:21px;color:${P.textSub};line-height:1.42;">${escapeHtml(pts[1].desc)}</div>
        </div>
        <div style="background:${P.surface};border:${borderW} solid ${P.border};border-radius:26px;padding:24px;box-shadow:${P.shadow};">
          <div style="font-size:18px;font-weight:900;color:${P.accent};margin-bottom:8px;">KEY #03</div>
          <div style="font-size:26px;font-weight:900;color:${P.textMain};line-height:1.25;margin-bottom:8px;">${escapeHtml(pts[2].title)}</div>
          <div style="font-size:21px;color:${P.textSub};line-height:1.42;">${escapeHtml(pts[2].desc)}</div>
        </div>
      </div>
    `;
  }

  // ── STYLE 5: CREATOR QUOTE POSTER (Editorial Magazine Feature + Big Creator Portrait) ──
  else if (styleId === 'creator_quote_poster') {
    mainContent = `
      <div style="position:relative;background:${P.surfaceAlt};border:${borderW} solid ${P.border};border-radius:28px;padding:30px 32px;box-shadow:${P.shadow};margin-bottom:18px;overflow:hidden;">
        <div style="position:absolute;top:-12px;left:22px;font-size:120px;font-weight:900;color:${P.accent};opacity:0.22;line-height:1;">“</div>
        <div style="display:flex;align-items:center;gap:22px;position:relative;z-index:1;">
          <div style="flex:1;">
            <div style="font-size:44px;font-weight:900;line-height:1.18;color:${P.textMain};">${escapeHtml(headline)}</div>
            <div style="width:86px;height:6px;background:${P.accent};border-radius:99px;margin:14px 0 12px;"></div>
            <div style="font-size:23px;color:${P.textSub};line-height:1.42;font-weight:500;">${escapeHtml(subtitle)}</div>
          </div>
          <div style="width:255px;height:255px;flex-shrink:0;filter:drop-shadow(0 12px 24px rgba(0,0,0,0.3));">
            ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;')}
          </div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;margin-bottom:14px;">
        ${pts.map((pt, idx) => `
          <div style="display:flex;align-items:center;gap:18px;background:${P.surface};border:${borderW} solid ${P.border};border-radius:20px;padding:18px 24px;box-shadow:${P.shadow};">
            <div style="width:14px;height:56px;border-radius:99px;background:${idx === 0 ? P.accent : idx === 1 ? P.accent2 : '#10B981'};flex-shrink:0;"></div>
            <div>
              <div style="font-size:26px;font-weight:800;color:${P.textMain};margin-bottom:4px;">${escapeHtml(pt.title)}</div>
              <div style="font-size:21px;color:${P.textSub};line-height:1.42;">${escapeHtml(pt.desc)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ── STYLE 6: CHECKLIST CHEATSHEET (Ultra-Saveable Card + Creator Stamp) ──
  else {
    mainContent = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:16px;">
        <div style="flex:1;">
          <div style="display:inline-block;background:${P.accent};color:${P.accentText};padding:6px 16px;border-radius:999px;font-size:18px;font-weight:900;margin-bottom:10px;">📌 เช็กลิสต์เซฟเก็บไว้ใช้</div>
          <div style="font-size:46px;font-weight:900;line-height:1.16;color:${P.textMain};">${escapeHtml(headline)}</div>
          <div style="font-size:22px;color:${P.textSub};margin-top:8px;line-height:1.4;">${escapeHtml(subtitle)}</div>
        </div>
        <div style="width:205px;height:205px;flex-shrink:0;border-radius:50%;background:${P.surfaceAlt};border:4px solid ${P.accent};box-shadow:${P.shadow};overflow:hidden;padding:8px;">
          ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;', 'eureka')}
        </div>
      </div>
      <div style="background:${P.surface};border:${borderW} solid ${P.border};border-radius:26px;padding:24px 28px;box-shadow:${P.shadow};display:flex;flex-direction:column;gap:20px;margin:12px 0 16px;">
        ${pts.map((pt, idx) => `
          <div style="display:flex;align-items:flex-start;gap:18px;${idx < 2 ? `padding-bottom:18px;border-bottom:2px dashed ${P.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.14)'};` : ''}">
            <div style="width:46px;height:46px;min-width:46px;border-radius:14px;background:${P.accent};color:${P.accentText};display:grid;place-items:center;font-size:26px;font-weight:900;">✓</div>
            <div>
              <div style="font-size:27px;font-weight:900;color:${P.textMain};margin-bottom:4px;line-height:1.25;">${escapeHtml(pt.title)}</div>
              <div style="font-size:22px;color:${P.textSub};line-height:1.42;">${escapeHtml(pt.desc)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  const takeawayHtml = styleId === 'step_roadmap'
    ? ''
    : `
      <div style="background:${P.accent};color:${P.accentText};border-radius:20px;padding:18px 26px;font-size:25px;font-weight:900;line-height:1.36;text-align:center;box-shadow:0 8px 22px rgba(0,0,0,0.18);">
        💡 ${escapeHtml(takeaway || 'กดเซฟเก็บไว้ดูซ้ำ • แชร์ให้คนที่คุณรักได้เลยครับ')}
      </div>
    `;

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1350px;
    background-color: ${P.bg};
    background-image:
      ${P.bgGlow},
      linear-gradient(${P.grid} 1px, transparent 1px),
      linear-gradient(90deg, ${P.grid} 1px, transparent 1px);
    background-size: 100% 100%, 48px 48px, 48px 48px;
    color: ${P.textMain};
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 44px 54px 36px; overflow: hidden;
  }
</style>
</head>
<body>
  <div>${topBar}${mainContent}</div>
  <div>
    ${takeawayHtml}
    ${buildFooterHtml(P)}
  </div>
</body>
</html>`;
}

/**
 * Legacy compatibility export for cinema overlay if imported anywhere
 */
export function renderVideoOverlayHtml({ title = '', subtitle = '', badge = 'Clarity60 TH' } = {}) {
  return `<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8" /><style>body{width:1080px;height:1920px;margin:0;background:transparent;font-family:'Noto Sans Thai',sans-serif;color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:80px 64px;}</style></head><body><div style="font-size:28px;font-weight:800;">${escapeHtml(badge)}</div><div style="font-size:52px;font-weight:900;">${escapeHtml(title)}<div style="font-size:30px;font-weight:600;margin-top:14px;">${escapeHtml(subtitle)}</div></div></body></html>`;
}

export function renderCinemaOverlayHtml({ title = '', subtitle = '', badge = 'Clarity60 TH' } = {}) {
  return renderVideoOverlayHtml({ title, subtitle, badge });
}

/**
 * Render 9:16 (1080x1920) High-CTR Reels/Shorts Video Cover featuring the user's 2D Cartoon Mascot
 */
export function renderVideoCoverHtml({
  mode = 'dark',
  title = '',
  hookLine = '',
  durationLabel = '1:00',
  badge = 'Clarity60 TH',
} = {}) {
  const isDark = mode === 'dark';
  const bg = isDark ? '#080D1A' : '#FAF5EC';
  const textMain = isDark ? '#FFFFFF' : '#111827';
  const textSub = isDark ? '#CBD5E1' : '#475569';
  const accent = isDark ? '#F59E0B' : '#EA580C';
  const accentText = isDark ? '#090D16' : '#FFFFFF';
  const cardBg = isDark ? 'rgba(15,23,42,0.86)' : '#FFFFFF';
  const borderCol = isDark ? 'rgba(245,158,11,0.45)' : '#18181B';

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1920px;
    background-color: ${bg};
    background-image:
      radial-gradient(circle at 50% 24%, ${isDark ? 'rgba(245,158,11,0.26)' : 'rgba(234,88,12,0.16)'}, transparent 52%),
      radial-gradient(circle at 80% 78%, ${isDark ? 'rgba(56,189,248,0.18)' : 'rgba(2,132,199,0.10)'}, transparent 48%);
    color: ${textMain};
    font-family: 'Noto Sans Thai', 'Noto Sans', 'Loma', sans-serif;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 86px 70px 104px; overflow: hidden;
  }
</style>
</head>
<body>
  <div style="display:flex;align-items:center;justify-content:space-between;">
    <div style="display:flex;align-items:center;gap:14px;background:${cardBg};border:2.5px solid ${borderCol};padding:12px 24px;border-radius:999px;">
      ${getLogoHtml(46)}
      <span style="font-size:28px;font-weight:900;color:${textMain};">${escapeHtml(badge)}</span>
    </div>
    <div style="background:${accent};color:${accentText};padding:12px 26px;border-radius:999px;font-size:26px;font-weight:900;">
      ▶ ${escapeHtml(durationLabel)}
    </div>
  </div>

  <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:28px;">
    <div style="width:460px;height:460px;border-radius:50%;background:${isDark ? 'rgba(255,255,255,0.05)' : '#FFF7ED'};border:5px solid ${accent};box-shadow:0 24px 60px rgba(0,0,0,0.35);display:grid;place-items:center;padding:18px;overflow:hidden;">
      ${getCreatorImgTag('width:100%;height:100%;object-fit:contain;', 'eureka')}
    </div>
    ${hookLine ? `<div style="background:${accent};color:${accentText};padding:10px 30px;border-radius:999px;font-size:30px;font-weight:900;letter-spacing:0.3px;">⚡ ${escapeHtml(hookLine)}</div>` : ''}
    <div style="font-size:74px;font-weight:900;line-height:1.18;color:${textMain};text-shadow:${isDark ? '0 8px 28px rgba(0,0,0,0.55)' : 'none'};max-width:940px;">
      ${escapeHtml(title)}
    </div>
    <div style="font-size:30px;font-weight:700;color:${textSub};">เข้าใจสมอง วิทย์ และชีวิตใน 60 วินาที</div>
  </div>

  <div style="display:flex;justify-content:center;">
    <div style="background:${cardBg};border:2.5px solid ${borderCol};border-radius:999px;padding:16px 36px;font-size:24px;font-weight:800;color:${textMain};">
      FB / YT: Clarity60 TH • IG: @clarity60th • TikTok: @clarity60.th
    </div>
  </div>
</body>
</html>`;
}
