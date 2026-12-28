import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __meDir = path.dirname(fileURLToPath(import.meta.url));
let OFFICIAL_LOGO_URI = '';
try {
  const logoPath = path.resolve(__meDir, '../web/logo-circle.png');
  if (fs.existsSync(logoPath)) {
    OFFICIAL_LOGO_URI = 'data:image/png;base64,' + fs.readFileSync(logoPath).toString('base64');
  }
} catch {}

/**
 * Clarity60 Auto-Studio v4.0 — True 24fps Animated Cartoon & Motion-Graphics Engine
 * Renders 1080x1920 Kurzgesagt / Vox / TED-Ed style vector & character animations
 * directly on HTML5 Canvas inside Playwright Chromium, deterministically driven by
 * window.renderFrameDataUrl(timeSec) and piped straight into FFmpeg.
 */

const CREATOR_AVATAR_URIS = { happy: '', thinking: '', shocked: '', stressed: '', eureka: '' };
const AVATAR_FILES = {
  happy: '../web/creator-avatar.png',
  thinking: '../web/creator-thinking.png',
  shocked: '../web/creator-shocked.png',
  stressed: '../web/creator-stressed.png',
  eureka: '../web/creator-eureka.png',
};
for (const [moodKey, relPath] of Object.entries(AVATAR_FILES)) {
  try {
    const p = path.resolve(__meDir, relPath);
    if (fs.existsSync(p)) {
      CREATOR_AVATAR_URIS[moodKey] = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    }
  } catch {}
}
let CREATOR_AVATAR_URI = CREATOR_AVATAR_URIS.happy || '';

export function buildMotionStudioHtml(spec) {
  const enrichedSpec = {
    ...spec,
    logoDataUri: spec.logoDataUri || OFFICIAL_LOGO_URI,
    creatorAvatarUri: spec.creatorAvatarUri || CREATOR_AVATAR_URI,
    creatorAvatars: { ...CREATOR_AVATAR_URIS, ...(spec.creatorAvatars || {}) },
  };
  const safeSpecJson = JSON.stringify(enrichedSpec).replace(/<\/script>/gi, '<\\/script>');

  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8" />
<title>Clarity60 Motion Engine v4.0</title>
<style>
  @font-face {
    font-family: 'ClarityThai';
    src: local('Noto Sans Thai'), local('NotoSansThai-Regular'), local('Prompt'), local('Sarabun');
    font-weight: 400 600;
  }
  @font-face {
    font-family: 'ClarityThai';
    src: local('Noto Sans Thai Bold'), local('NotoSansThai-Bold'), local('Noto Looped Thai Bold');
    font-weight: 700 900;
  }
  html, body {
    margin: 0; padding: 0;
    width: 1080px; height: 1920px;
    overflow: hidden;
    background: transparent;
    font-family: 'ClarityThai', 'Noto Sans Thai', 'Noto Looped Thai', sans-serif;
  }
  canvas { display: block; width: 1080px; height: 1920px; }
</style>
</head>
<body>
<canvas id="stage" width="1080" height="1920"></canvas>
<img id="officialLogo" alt="" style="display:none;" />
<img id="creatorAvatar" alt="" style="display:none;" />
<script>
const SPEC = ${safeSpecJson};
const W = 1080, H = 1920;
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d', { alpha: true });
const LOGO_IMG = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('officialLogo') : null;
if (LOGO_IMG && SPEC.logoDataUri) {
  LOGO_IMG.src = SPEC.logoDataUri;
}
const CREATOR_IMG = (typeof document !== 'undefined' && document.getElementById) ? document.getElementById('creatorAvatar') : null;
if (CREATOR_IMG && SPEC.creatorAvatarUri) {
  CREATOR_IMG.src = SPEC.creatorAvatarUri;
}
const CREATOR_IMGS = { happy: CREATOR_IMG };
if (typeof Image !== 'undefined' && SPEC.creatorAvatars) {
  for (const mk of ['happy', 'thinking', 'shocked', 'stressed', 'eureka']) {
    if (SPEC.creatorAvatars[mk]) {
      const im = new Image();
      im.src = SPEC.creatorAvatars[mk];
      CREATOR_IMGS[mk] = im;
    }
  }
}
const LAYOUT_ARCH = 'infographic_pro'; // v11.0 Locked Signature Clarity60 HUD (top pills + bottom waveform)
const SCENE_ART_IMGS = {};
if (typeof Image !== 'undefined' && Array.isArray(SPEC.scenes)) {
  SPEC.scenes.forEach((sc, idx) => {
    if (sc && sc.art_data_uri) {
      const im = new Image();
      im.src = sc.art_data_uri;
      SCENE_ART_IMGS[idx] = im;
    }
  });
}

// ─── v8.0 Zero-Repeat Palettes (8 Curated Studio Themes) ─────────────────────
const THEMES = {
  midnight_gold: {
    isLight: false, bgPattern: 'orbs',
    bgTop: '#080C1C', bgMid: '#121B3A', bgBot: '#070A16',
    cardBg: 'rgba(18, 28, 58, 0.86)', cardBorder: 'rgba(255, 255, 255, 0.14)',
    textMain: '#F8FAFC', textSub: '#CBD5E1',
    accent: '#F59E0B', accent2: '#38BDF8', accent3: '#A78BFA',
    good: '#34D399', bad: '#FB7185', ink: '#0F172A',
    skin: '#FCD9B6', skinShade: '#F2B885', hair: '#1E293B',
    hoodie: '#38BDF8', hoodieShade: '#0284C7',
    subBg: 'rgba(8, 12, 28, 0.84)', grid: 'rgba(148, 163, 184, 0.08)',
  },
  editorial_sketch: {
    isLight: true, bgPattern: 'dots',
    bgTop: '#FFFBF2', bgMid: '#FAF3E3', bgBot: '#F3E8D2',
    cardBg: 'rgba(255, 255, 255, 0.94)', cardBorder: '#1E293B',
    textMain: '#18181B', textSub: '#475569',
    accent: '#EA580C', accent2: '#0284C7', accent3: '#7C3AED',
    good: '#059669', bad: '#E11D48', ink: '#1E293B',
    skin: '#FDE0C1', skinShade: '#F3C191', hair: '#27272A',
    hoodie: '#EA580C', hoodieShade: '#C2410C',
    subBg: 'rgba(24, 24, 27, 0.92)', grid: 'rgba(30, 41, 59, 0.07)',
  },
  emerald_bio: {
    isLight: false, bgPattern: 'grid',
    bgTop: '#041C16', bgMid: '#0A2E25', bgBot: '#03130F',
    cardBg: 'rgba(10, 46, 37, 0.86)', cardBorder: 'rgba(52, 211, 153, 0.22)',
    textMain: '#ECFDF5', textSub: '#A7F3D0',
    accent: '#10B981', accent2: '#2DD4BF', accent3: '#FBBF24',
    good: '#34D399', bad: '#FB7185', ink: '#022C22',
    skin: '#FCD9B6', skinShade: '#F2B885', hair: '#1E293B',
    hoodie: '#10B981', hoodieShade: '#047857',
    subBg: 'rgba(4, 28, 22, 0.86)', grid: 'rgba(52, 211, 153, 0.09)',
  },
  cyber_violet: {
    isLight: false, bgPattern: 'beams',
    bgTop: '#120826', bgMid: '#211145', bgBot: '#0B0518',
    cardBg: 'rgba(33, 17, 69, 0.86)', cardBorder: 'rgba(192, 132, 252, 0.22)',
    textMain: '#F5F3FF', textSub: '#DDD6FE',
    accent: '#22D3EE', accent2: '#C084FC', accent3: '#F472B6',
    good: '#34D399', bad: '#FB7185', ink: '#1E1B4B',
    skin: '#FCD9B6', skinShade: '#F2B885', hair: '#1E1B4B',
    hoodie: '#A855F7', hoodieShade: '#7E22CE',
    subBg: 'rgba(18, 8, 38, 0.86)', grid: 'rgba(192, 132, 252, 0.09)',
  },
  sunset_amber: {
    isLight: false, bgPattern: 'orbs',
    bgTop: '#1F110A', bgMid: '#331B0E', bgBot: '#140A05',
    cardBg: 'rgba(51, 27, 14, 0.86)', cardBorder: 'rgba(251, 146, 60, 0.24)',
    textMain: '#FFF7ED', textSub: '#FED7AA',
    accent: '#FB923C', accent2: '#FACC15', accent3: '#F43F5E',
    good: '#4ADE80', bad: '#FB7185', ink: '#271207',
    skin: '#FCD9B6', skinShade: '#F2B885', hair: '#292524',
    hoodie: '#F97316', hoodieShade: '#C2410C',
    subBg: 'rgba(28, 15, 8, 0.86)', grid: 'rgba(251, 146, 60, 0.08)',
  },
  minimal_white: {
    isLight: true, bgPattern: 'grid',
    bgTop: '#F8FAFC', bgMid: '#F1F5F9', bgBot: '#E2E8F0',
    cardBg: 'rgba(255, 255, 255, 0.96)', cardBorder: '#CBD5E1',
    textMain: '#0F172A', textSub: '#475569',
    accent: '#2563EB', accent2: '#0EA5E9', accent3: '#8B5CF6',
    good: '#059669', bad: '#E11D48', ink: '#0F172A',
    skin: '#FDE0C1', skinShade: '#F3C191', hair: '#1E293B',
    hoodie: '#2563EB', hoodieShade: '#1D4ED8',
    subBg: 'rgba(15, 23, 42, 0.92)', grid: 'rgba(15, 23, 42, 0.06)',
  },
  crimson_impact: {
    isLight: false, bgPattern: 'beams',
    bgTop: '#1A080C', bgMid: '#2E0F16', bgBot: '#100407',
    cardBg: 'rgba(42, 14, 20, 0.88)', cardBorder: 'rgba(251, 113, 133, 0.24)',
    textMain: '#FFF1F2', textSub: '#FECDD3',
    accent: '#F43F5E', accent2: '#F59E0B', accent3: '#38BDF8',
    good: '#34D399', bad: '#FB7185', ink: '#1F0A0E',
    skin: '#FCD9B6', skinShade: '#F2B885', hair: '#18181B',
    hoodie: '#E11D48', hoodieShade: '#9F1239',
    subBg: 'rgba(24, 6, 10, 0.88)', grid: 'rgba(251, 113, 133, 0.08)',
  },
  ocean_teal: {
    isLight: false, bgPattern: 'orbs',
    bgTop: '#061B26', bgMid: '#0D2F40', bgBot: '#04121A',
    cardBg: 'rgba(13, 47, 64, 0.86)', cardBorder: 'rgba(56, 189, 248, 0.22)',
    textMain: '#F0F9FF', textSub: '#BAE6FD',
    accent: '#06B6D4', accent2: '#FB7185', accent3: '#FBBF24',
    good: '#34D399', bad: '#FB7185', ink: '#082F49',
    skin: '#FCD9B6', skinShade: '#F2B885', hair: '#0F172A',
    hoodie: '#06B6D4', hoodieShade: '#0E7490',
    subBg: 'rgba(6, 27, 38, 0.86)', grid: 'rgba(56, 189, 248, 0.08)',
  },
};
THEMES.dark = THEMES.midnight_gold;
THEMES.sketch = THEMES.editorial_sketch;

const THEME_KEY = SPEC.theme && THEMES[SPEC.theme]
  ? SPEC.theme
  : (SPEC.mode === 'sketch' ? 'editorial_sketch' : 'midnight_gold');
const T = THEMES[THEME_KEY];
const isSketch = !!T.isLight;
const FONT_FAM = "'ClarityThai', 'Noto Sans Thai', 'Noto Looped Thai', sans-serif";

// ─── Easing & Math Helpers ───────────────────────────────────────────────────
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeOutQuart = (x) => 1 - Math.pow(1 - clamp(x), 4);
const easeOutBack = (x) => {
  const t = clamp(x);
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const easeInOutSine = (x) => -(Math.cos(Math.PI * clamp(x)) - 1) / 2;

function roundRectPath(c, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.arcTo(x + w, y, x + w, y + h, rad);
  c.arcTo(x + w, y + h, x, y + h, rad);
  c.arcTo(x, y + h, x, y, rad);
  c.arcTo(x, y, x + w, y, rad);
  c.closePath();
}

function drawCard(c, x, y, w, h, r, fill, stroke, lineW = 3, shadow = true) {
  c.save();
  if (shadow) {
    c.shadowColor = isSketch ? 'rgba(30, 41, 59, 0.16)' : 'rgba(0, 0, 0, 0.45)';
    c.shadowBlur = isSketch ? 0 : 32;
    c.shadowOffsetX = isSketch ? 8 : 0;
    c.shadowOffsetY = isSketch ? 10 : 14;
  }
  roundRectPath(c, x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  c.restore();
  if (stroke) {
    c.save();
    roundRectPath(c, x, y, w, h, r);
    c.strokeStyle = stroke;
    c.lineWidth = lineW;
    c.stroke();
    c.restore();
  }
}

// ─── Thai-Aware Word Segmentation & Wrapping ─────────────────────────────────
const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter('th', { granularity: 'word' })
  : null;

function tokenizeThai(text) {
  if (!text) return [];
  if (segmenter) {
    return Array.from(segmenter.segment(text)).map((s) => s.segment).filter((s) => s.length > 0);
  }
  return text.split(/(\\s+)/).filter(Boolean);
}

function wrapTextLines(c, text, maxWidth) {
  const tokens = tokenizeThai(String(text || '').trim());
  const lines = [];
  let current = '';
  for (const tok of tokens) {
    const test = current + tok;
    if (c.measureText(test).width > maxWidth && current.trim().length > 0) {
      lines.push(current.trim());
      current = tok.trimStart();
    } else {
      current = test;
    }
  }
  if (current.trim()) lines.push(current.trim());
  return lines;
}

// Build timed subtitle chunks for each scene
function buildSceneSubChunks(scene) {
  const text = String(scene.narration || '').trim();
  if (!text) return [];
  const tokens = tokenizeThai(text);
  const chunks = [];
  let buf = '';
  for (const tok of tokens) {
    if ((buf + tok).length > 34 && buf.trim().length >= 14) {
      chunks.push(buf.trim());
      buf = tok.trimStart();
    } else {
      buf += tok;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  if (chunks.length === 0) return [];
  const totalChars = chunks.reduce((a, b) => a + b.length, 0) || 1;
  let cursor = 0;
  return chunks.map((ch) => {
    const frac = ch.length / totalChars;
    const start = cursor;
    cursor += frac;
    return { text: ch, startFrac: start, endFrac: Math.min(1, cursor) };
  });
}

const SCENES = (SPEC.scenes || []).map((s, idx) => ({
  ...s,
  index: idx,
  subChunks: buildSceneSubChunks(s),
}));

// Deterministic background particles
const PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  x: ((i * 197 + 73) % 1080),
  y: ((i * 313 + 111) % 1920),
  r: 4 + (i % 6) * 4,
  speedY: 16 + (i % 5) * 9,
  speedX: ((i % 2 === 0 ? 1 : -1) * (5 + (i % 4) * 4)),
  kind: i % 4, // 0 dot, 1 ring, 2 plus, 3 sparkle
  colorIdx: i % 4,
  phase: i * 0.7,
}));

// ─── Animated Background Layer ───────────────────────────────────────────────
function drawBackground(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, T.bgTop);
  g.addColorStop(0.52, T.bgMid);
  g.addColorStop(1, T.bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const pat = T.bgPattern || (isSketch ? 'dots' : 'orbs');

  if (pat === 'orbs') {
    const orbs = [
      { x: 240 + Math.sin(t * 0.45) * 90, y: 420 + Math.cos(t * 0.35) * 70, r: 420, col: T.accent2, a: 0.16 },
      { x: 840 + Math.cos(t * 0.4) * 80, y: 780 + Math.sin(t * 0.5) * 90, r: 460, col: T.accent, a: 0.15 },
      { x: 520 + Math.sin(t * 0.3) * 110, y: 1380 + Math.cos(t * 0.42) * 60, r: 440, col: T.accent3, a: 0.12 },
    ];
    for (const o of orbs) {
      ctx.save();
      ctx.globalAlpha = o.a;
      const rg = ctx.createRadialGradient(o.x, o.y, 10, o.x, o.y, o.r);
      rg.addColorStop(0, o.col);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  } else if (pat === 'beams') {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const bx = -200 + i * 380 + Math.sin(t * 0.35 + i) * 60;
      const bg = ctx.createLinearGradient(bx, 0, bx + 260, H);
      bg.addColorStop(0, i % 2 === 0 ? T.accent : T.accent2);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 220, 0);
      ctx.lineTo(bx + 540, H);
      ctx.lineTo(bx + 320, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (pat === 'grid') {
    const step = 64;
    const shift = (t * 16) % step;
    ctx.save();
    ctx.strokeStyle = T.grid;
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = -step + shift; y <= H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.globalAlpha = isSketch ? 0.09 : 0.14;
    const rg = ctx.createRadialGradient(W / 2, 540, 20, W / 2, 540, 560);
    rg.addColorStop(0, T.accent);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } else {
    // Editorial dot-grid pattern gently drifting
    const offset = (t * 14) % 48;
    ctx.fillStyle = T.grid;
    for (let x = 24; x < W; x += 48) {
      for (let y = 24 - offset; y < H + 48; y += 48) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.save();
    ctx.globalAlpha = 0.08;
    const rg1 = ctx.createRadialGradient(180 + Math.sin(t * 0.4) * 50, 360, 10, 180, 360, 340);
    rg1.addColorStop(0, T.accent); rg1.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg1; ctx.fillRect(0, 0, W, H);
    const rg2 = ctx.createRadialGradient(900 + Math.cos(t * 0.35) * 50, 860, 10, 900, 860, 340);
    rg2.addColorStop(0, T.accent2); rg2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg2; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // Floating parallax particles
  const pCols = [T.accent, T.accent2, T.accent3, T.good];
  for (const p of PARTICLES) {
    const px = (p.x + t * p.speedX + W * 4) % W;
    const py = (p.y - t * p.speedY + H * 4) % H;
    const pulse = 0.45 + 0.55 * Math.sin(t * 2.2 + p.phase);
    ctx.save();
    ctx.globalAlpha = isSketch ? 0.25 * pulse : 0.32 * pulse;
    ctx.fillStyle = pCols[p.colorIdx];
    ctx.strokeStyle = pCols[p.colorIdx];
    ctx.lineWidth = 3;
    if (p.kind === 0) {
      ctx.beginPath(); ctx.arc(px, py, p.r * 0.55, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 1) {
      ctx.beginPath(); ctx.arc(px, py, p.r * 0.85, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 2) {
      const s = p.r * 0.7;
      ctx.beginPath();
      ctx.moveTo(px - s, py); ctx.lineTo(px + s, py);
      ctx.moveTo(px, py - s); ctx.lineTo(px, py + s);
      ctx.stroke();
    } else {
      drawSparkle(ctx, px, py, p.r * 0.9, pCols[p.colorIdx]);
    }
    ctx.restore();
  }
}

function drawSparkle(c, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2;
    c.lineTo(Math.cos(ang) * size, Math.sin(ang) * size);
    c.lineTo(Math.cos(ang + Math.PI / 4) * size * 0.28, Math.sin(ang + Math.PI / 4) * size * 0.28);
  }
  c.closePath();
  c.fill();
  c.restore();
}

// ─── Reusable Animated Cartoon Mascot ("Nong Clarity") ───────────────────────
function drawCartoonMascot(c, cx, cy, scale, localT, mood = 'happy', talking = true) {
  const activeAvatar = (CREATOR_IMGS && CREATOR_IMGS[mood] && CREATOR_IMGS[mood].complete && CREATOR_IMGS[mood].naturalWidth > 0)
    ? CREATOR_IMGS[mood]
    : CREATOR_IMG;
  if (activeAvatar && activeAvatar.complete && activeAvatar.naturalWidth > 0) {
    const bob = Math.sin(localT * 2.0) * 3.5;
    const tilt = Math.sin(localT * 1.1) * 0.008;
    const breath = 1 + Math.sin(localT * 1.8) * 0.010;
    c.save();
    c.translate(cx, cy + bob);
    c.scale(scale * breath, scale * breath);
    c.rotate(tilt);

    // Mood-tinted glowing studio halo behind creator
    const haloCol = mood === 'stressed' ? T.bad : mood === 'eureka' ? T.accent : mood === 'shocked' ? T.accent3 : T.accent2;
    const haloR = 235 + Math.sin(localT * 2.8) * 14;
    c.save();
    c.globalAlpha = isSketch ? 0.16 : 0.28;
    const hGrad = c.createRadialGradient(0, -10, 30, 0, -10, haloR);
    hGrad.addColorStop(0, haloCol);
    hGrad.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = hGrad;
    c.beginPath(); c.arc(0, -10, haloR, 0, Math.PI * 2); c.fill();
    c.restore();

    // Draw crisp custom creator illustration (centered bust)
    const drawSize = 420;
    c.save();
    c.shadowColor = isSketch ? 'rgba(15,23,42,0.22)' : 'rgba(0,0,0,0.55)';
    c.shadowBlur = 28;
    c.shadowOffsetY = 12;
    c.drawImage(activeAvatar, -drawSize / 2, -drawSize / 2 - 12, drawSize, drawSize);
    c.restore();

    // Floating mood accent badge
    const moodGlyph = mood === 'eureka' ? '💡' : mood === 'shocked' ? '⚡' : mood === 'stressed' ? '🔥' : mood === 'thinking' ? '❓' : '';
    if (moodGlyph) {
      const mPop = easeOutBack(clamp(localT / 0.45));
      c.save();
      c.translate(155, -155 + Math.sin(localT * 4.2) * 8);
      c.scale(mPop, mPop);
      c.beginPath(); c.arc(0, 0, 38, 0, Math.PI * 2);
      c.fillStyle = T.cardBg; c.fill();
      c.lineWidth = 4; c.strokeStyle = haloCol; c.stroke();
      c.font = '700 34px ' + FONT_FAM;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(moodGlyph, 0, 2);
      c.restore();
    }
    c.restore();
    return;
  }

  c.save();
  const bob = Math.sin(localT * 3.2) * 10;
  const tilt = Math.sin(localT * 1.7) * 0.04;
  c.translate(cx, cy + bob);
  c.scale(scale, scale);
  c.rotate(tilt);

  // Ground shadow
  c.save();
  c.fillStyle = isSketch ? 'rgba(30,41,59,0.12)' : 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.ellipse(0, 215 - bob * 0.4, 115 - bob * 0.8, 22, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // Animated Glow Halo behind character
  const haloR = 210 + Math.sin(localT * 2.6) * 14;
  const haloCol = mood === 'stressed' ? T.bad : mood === 'eureka' ? T.accent : mood === 'shocked' ? T.accent3 : T.accent2;
  const hGrad = c.createRadialGradient(0, -10, 20, 0, -10, haloR);
  hGrad.addColorStop(0, isSketch ? 'rgba(234,88,12,0.16)' : 'rgba(56,189,248,0.22)');
  hGrad.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = hGrad;
  c.beginPath(); c.arc(0, -10, haloR, 0, Math.PI * 2); c.fill();

  const outline = isSketch ? '#1E293B' : '#0B1120';

  // Left & Right Arms (animated gesturing!)
  const leftWave = mood === 'happy' || mood === 'eureka' ? Math.sin(localT * 6.5) * 0.35 - 0.55 : Math.sin(localT * 2.5) * 0.12 + 0.15;
  const rightWave = mood === 'shocked' ? -0.8 + Math.sin(localT * 8) * 0.15 : Math.cos(localT * 3.1) * 0.18 + 0.2;

  // Left Arm
  c.save();
  c.translate(-82, 82);
  c.rotate(leftWave);
  roundRectPath(c, -22, 0, 42, 108, 21);
  c.fillStyle = T.hoodieShade;
  c.fill();
  c.lineWidth = 5; c.strokeStyle = outline; c.stroke();
  // Hand
  c.beginPath(); c.arc(0, 108, 22, 0, Math.PI * 2);
  c.fillStyle = T.skin; c.fill(); c.stroke();
  c.restore();

  // Right Arm
  c.save();
  c.translate(82, 82);
  c.rotate(-rightWave);
  roundRectPath(c, -20, 0, 42, 108, 21);
  c.fillStyle = T.hoodieShade;
  c.fill();
  c.lineWidth = 5; c.strokeStyle = outline; c.stroke();
  c.beginPath(); c.arc(0, 108, 22, 0, Math.PI * 2);
  c.fillStyle = T.skin; c.fill(); c.stroke();
  c.restore();

  // Hoodie Torso
  c.beginPath();
  c.moveTo(-88, 195);
  c.quadraticCurveTo(-92, 65, -45, 58);
  c.lineTo(45, 58);
  c.quadraticCurveTo(92, 65, 88, 195);
  c.closePath();
  c.fillStyle = T.hoodie;
  c.fill();
  c.lineWidth = 6; c.strokeStyle = outline; c.stroke();

  // Hoodie Collar & Drawstrings + Clarity Triangle Badge
  c.beginPath();
  c.ellipse(0, 62, 52, 20, 0, 0, Math.PI * 2);
  c.fillStyle = T.hoodieShade;
  c.fill();
  c.lineWidth = 5; c.stroke();

  // Cute golden triangle emblem on chest
  c.save();
  c.translate(0, 130);
  c.beginPath();
  c.moveTo(0, -24); c.lineTo(24, 18); c.lineTo(-24, 18); c.closePath();
  c.fillStyle = T.accent;
  c.fill();
  c.lineWidth = 4; c.strokeStyle = '#FFFFFF'; c.stroke();
  c.restore();

  // Neck
  roundRectPath(c, -22, 26, 44, 42, 14);
  c.fillStyle = T.skinShade;
  c.fill();

  // Head
  c.beginPath();
  c.arc(0, -48, 104, 0, Math.PI * 2);
  c.fillStyle = T.skin;
  c.fill();
  c.lineWidth = 6; c.strokeStyle = outline; c.stroke();

  // Ears
  for (const side of [-1, 1]) {
    c.beginPath();
    c.arc(side * 102, -42, 20, 0, Math.PI * 2);
    c.fillStyle = T.skin; c.fill();
    c.lineWidth = 5; c.strokeStyle = outline; c.stroke();
  }

  // Stylized Modern Hair Swoop
  c.beginPath();
  c.arc(0, -68, 106, Math.PI * 1.02, Math.PI * 1.98);
  c.quadraticCurveTo(75, -110, 22, -108);
  c.quadraticCurveTo(-25, -92, -62, -116);
  c.quadraticCurveTo(-96, -100, -104, -64);
  c.closePath();
  c.fillStyle = T.hair;
  c.fill();
  c.lineWidth = 6; c.strokeStyle = outline; c.stroke();

  // Cute ahoge hair tuft bouncing
  c.save();
  c.translate(8, -172);
  c.rotate(Math.sin(localT * 5) * 0.14);
  c.beginPath();
  c.moveTo(0, 4);
  c.quadraticCurveTo(22, -32, 42, -12);
  c.quadraticCurveTo(18, -6, 12, 8);
  c.closePath();
  c.fillStyle = T.hair; c.fill(); c.stroke();
  c.restore();

  // Rosy Cheeks
  c.fillStyle = 'rgba(251, 113, 133, 0.34)';
  c.beginPath(); c.ellipse(-54, -22, 18, 10, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(54, -22, 18, 10, 0, 0, Math.PI * 2); c.fill();

  // Blinking Eyes (blink smoothly every ~3.2 seconds)
  const blinkCycle = localT % 3.2;
  const isBlinking = blinkCycle > 3.04;
  const pupilShiftX = Math.sin(localT * 1.3) * 4;
  const pupilShiftY = mood === 'thinking' ? -5 : 0;

  for (const side of [-1, 1]) {
    const ex = side * 38;
    const ey = -52;
    if (isBlinking) {
      c.beginPath();
      c.moveTo(ex - 16, ey);
      c.quadraticCurveTo(ex, ey + 8, ex + 16, ey);
      c.lineWidth = 6; c.strokeStyle = outline; c.lineCap = 'round'; c.stroke();
    } else if (mood === 'happy' && Math.sin(localT * 2) > 0.4) {
      // Happy arc eyes ^ ^
      c.beginPath();
      c.arc(ex, ey + 6, 15, Math.PI * 1.15, Math.PI * 1.85);
      c.lineWidth = 6; c.strokeStyle = outline; c.lineCap = 'round'; c.stroke();
    } else {
      // Big expressive cartoon eyes with white highlight
      c.beginPath();
      c.arc(ex, ey, mood === 'shocked' ? 20 : 16, 0, Math.PI * 2);
      c.fillStyle = '#FFFFFF'; c.fill();
      c.lineWidth = 4; c.strokeStyle = outline; c.stroke();

      c.beginPath();
      c.arc(ex + pupilShiftX, ey + pupilShiftY, mood === 'shocked' ? 9 : 10, 0, Math.PI * 2);
      c.fillStyle = outline; c.fill();

      c.beginPath();
      c.arc(ex + pupilShiftX - 4, ey + pupilShiftY - 4, 4, 0, Math.PI * 2);
      c.fillStyle = '#FFFFFF'; c.fill();
    }

    // Expressive Eyebrows
    c.beginPath();
    c.lineWidth = 6; c.strokeStyle = T.hair; c.lineCap = 'round';
    if (mood === 'stressed') {
      c.moveTo(ex - side * 18, ey - 24);
      c.lineTo(ex + side * 14, ey - 32);
    } else if (mood === 'shocked' || mood === 'eureka') {
      c.moveTo(ex - 16, ey - 32);
      c.quadraticCurveTo(ex, ey - 42, ex + 16, ey - 32);
    } else if (mood === 'thinking' && side === 1) {
      c.moveTo(ex - 16, ey - 34);
      c.quadraticCurveTo(ex, ey - 44, ex + 16, ey - 34);
    } else {
      c.moveTo(ex - 16, ey - 26);
      c.quadraticCurveTo(ex, ey - 32, ex + 16, ey - 26);
    }
    c.stroke();
  }

  // Animated Talking Mouth
  const mouthOpen = talking ? Math.abs(Math.sin(localT * 11.5)) * (Math.sin(localT * 2.7) > -0.6 ? 1 : 0.15) : 0;
  c.save();
  c.translate(0, -10);
  c.lineWidth = 5; c.strokeStyle = outline; c.lineCap = 'round';
  if (mood === 'shocked') {
    c.beginPath();
    c.ellipse(0, 6, 15, 16 + mouthOpen * 8, 0, 0, Math.PI * 2);
    c.fillStyle = '#9F1239'; c.fill(); c.stroke();
  } else if (mood === 'stressed') {
    c.beginPath();
    c.moveTo(-22, 10);
    c.quadraticCurveTo(-10, 0, 0, 8);
    c.quadraticCurveTo(10, 16, 22, 4);
    c.stroke();
  } else if (mouthOpen > 0.35) {
    c.beginPath();
    c.moveTo(-24, 0);
    c.quadraticCurveTo(0, 8, 24, 0);
    c.quadraticCurveTo(0, 26 + mouthOpen * 14, -24, 0);
    c.closePath();
    c.fillStyle = '#9F1239'; c.fill(); c.stroke();
    // Cute tongue
    c.beginPath();
    c.ellipse(0, 14 + mouthOpen * 4, 11, 5, 0, 0, Math.PI * 2);
    c.fillStyle = '#FB7185'; c.fill();
  } else {
    c.beginPath();
    c.arc(0, -4, 22, Math.PI * 0.18, Math.PI * 0.82);
    c.stroke();
  }
  c.restore();

  // Mood Floating Props!
  if (mood === 'eureka') {
    const pop = easeOutBack(clamp(localT * 1.6));
    c.save();
    c.translate(132, -148 + Math.sin(localT * 4) * 8);
    c.scale(pop, pop);
    // Glowing cartoon lightbulb
    const lg = c.createRadialGradient(0, 0, 6, 0, 0, 66);
    lg.addColorStop(0, 'rgba(251, 191, 36, 0.75)');
    lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
    c.fillStyle = lg;
    c.beginPath(); c.arc(0, 0, 66, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0, -6, 28, 0, Math.PI * 2);
    c.fillStyle = '#FDE047'; c.fill();
    c.lineWidth = 4; c.strokeStyle = outline; c.stroke();
    roundRectPath(c, -12, 18, 24, 16, 5);
    c.fillStyle = '#94A3B8'; c.fill(); c.stroke();
    // Rays
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + localT * 0.8;
      c.beginPath();
      c.moveTo(Math.cos(a) * 38, -6 + Math.sin(a) * 38);
      c.lineTo(Math.cos(a) * 52, -6 + Math.sin(a) * 52);
      c.strokeStyle = '#F59E0B'; c.lineWidth = 4; c.stroke();
    }
    c.restore();
  } else if (mood === 'thinking') {
    const f = Math.sin(localT * 3.5) * 8;
    c.save();
    c.font = '900 72px ' + FONT_FAM;
    c.fillStyle = T.accent;
    c.textAlign = 'center';
    c.fillText('?', 128, -120 + f);
    c.font = '800 44px ' + FONT_FAM;
    c.fillStyle = T.accent2;
    c.fillText('?', -125, -135 - f);
    c.restore();
  } else if (mood === 'stressed') {
    const dropY = ((localT * 55) % 45);
    c.save();
    c.translate(110, -110 + dropY);
    c.beginPath();
    c.moveTo(0, -18);
    c.quadraticCurveTo(16, 6, 0, 18);
    c.quadraticCurveTo(-16, 6, 0, -18);
    c.fillStyle = '#38BDF8'; c.fill();
    c.lineWidth = 3; c.strokeStyle = outline; c.stroke();
    c.restore();
  } else if (mood === 'happy') {
    drawSparkle(c, -132, -130 + Math.sin(localT * 4) * 8, 22, T.accent);
    drawSparkle(c, 134, -110 + Math.cos(localT * 4) * 8, 18, T.good);
  }

  c.restore();
}

// ─── 10 Animated Motion-Graphics Scene Renderers ─────────────────────────────
// Stage area: x: 70..1010, y: 200..970 (center: 540, 585)

function renderFullBleedSceneArt(artImg, localT, sceneDur, sceneIdx = 0) {
  const prog = clamp(localT / Math.max(1, sceneDur));
  const fade = clamp(localT / 0.32);
  const mode = sceneIdx % 4;
  // 4 alternating cinematic Ken Burns camera moves
  let zoom = 1.05 + 0.09 * prog;
  let panX = 0, panY = 0;
  if (mode === 1) { zoom = 1.14 - 0.08 * prog; }
  else if (mode === 2) { zoom = 1.10; panX = (prog - 0.5) * 44; }
  else if (mode === 3) { zoom = 1.10; panX = (0.5 - prog) * 44; panY = (prog - 0.5) * 20; }

  ctx.save();
  ctx.globalAlpha = fade;

  if (LAYOUT_ARCH === 'creator_split') {
    // Full-bleed top 56% stage (0..1075px)
    const stageH = 1075;
    ctx.beginPath();
    ctx.rect(0, 0, W, stageH);
    ctx.clip();
    ctx.translate(W / 2 + panX, stageH / 2 + panY);
    ctx.scale(zoom, zoom);
    const ratio = Math.max(W / artImg.naturalWidth, stageH / artImg.naturalHeight);
    const dw = artImg.naturalWidth * ratio;
    const dh = artImg.naturalHeight * ratio;
    ctx.drawImage(artImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    return;
  }

  if (LAYOUT_ARCH === 'magazine_editorial') {
    // Large editorial hero plate (y: 410..1245)
    const bx = 52, by = 410, bw = W - 104, bh = 835;
    roundRectPath(ctx, bx, by, bw, bh, 32);
    ctx.clip();
    ctx.translate(bx + bw / 2 + panX * 0.6, by + bh / 2 + panY * 0.6);
    ctx.scale(zoom, zoom);
    const ratio = Math.max(bw / artImg.naturalWidth, bh / artImg.naturalHeight);
    const dw = artImg.naturalWidth * ratio;
    const dh = artImg.naturalHeight * ratio;
    ctx.drawImage(artImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
    return;
  }

  // cinema_fullbleed / social_reel_pop / infographic_pro: Edge-to-edge full-screen Anime/3D cinema!
  ctx.translate(W / 2 + panX, H / 2 + panY);
  ctx.scale(zoom, zoom);
  const ratio = Math.max(W / artImg.naturalWidth, H / artImg.naturalHeight);
  const dw = artImg.naturalWidth * ratio;
  const dh = artImg.naturalHeight * ratio;
  ctx.drawImage(artImg, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();

  // Cinematic bottom gradient scrim so headlines, presenter, and subtitles pop cleanly
  const scrim = ctx.createLinearGradient(0, H * 0.42, 0, H);
  scrim.addColorStop(0, 'rgba(6, 10, 22, 0.02)');
  scrim.addColorStop(0.50, 'rgba(6, 10, 22, 0.46)');
  scrim.addColorStop(1, 'rgba(6, 10, 22, 0.88)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, H * 0.42, W, H * 0.58);
}

function drawCreatorHostOverlay(scene, sceneIdx, localT, sceneDur) {
  // Active cartoon creator presenter overlay for layouts that don't already have a dedicated stage
  if (!CREATOR_IMG || !CREATOR_IMG.complete || CREATOR_IMG.naturalWidth <= 0) return;
  if (LAYOUT_ARCH === 'creator_split' || LAYOUT_ARCH === 'social_reel_pop') return;

  const enter = easeOutBack(clamp((localT - 0.08) / 0.50));
  const isHook = sceneIdx === 0;
  const sideRight = (sceneIdx % 2 === 0);
  const hostX = sideRight ? (W - 185) : 185;
  const hostY = LAYOUT_ARCH === 'magazine_editorial' ? 1165 : 1095;
  const hostScale = (isHook ? 0.72 : 0.64) * enter;
  const bob = Math.sin(localT * 5.2) * 6;
  const tilt = Math.sin(localT * 2.1) * 0.03 * (sideRight ? -1 : 1);

  ctx.save();
  ctx.translate(hostX, hostY + bob);
  ctx.scale(hostScale, hostScale);
  ctx.rotate(tilt);

  // Subtle glowing presenter halo behind cartoon host
  const haloCol = scene.mood === 'stressed' ? T.bad : scene.mood === 'eureka' ? T.accent : T.accent2;
  const hGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 220);
  hGrad.addColorStop(0, haloCol);
  hGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = hGrad;
  ctx.beginPath(); ctx.arc(0, 0, 220, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Crisp cartoon host cutout with soft studio shadow
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.drawImage(CREATOR_IMG, -205, -205, 410, 410);
  ctx.restore();
}

function renderSceneVisual(scene, localT, sceneDur, sceneIdx = 0) {
  const prog = clamp(localT / Math.max(1, sceneDur));
  const enter = easeOutBack(clamp(localT / 0.55));
  const cx = W / 2, cy = 580;

  // Occasional bespoke 3D AI visual showcase card (with sleek 3D floating depth + glass bezel)
  const artImg = SCENE_ART_IMGS[sceneIdx];
  if (artImg && artImg.complete && artImg.naturalWidth > 0 && !scene.use_broll) {
    const zoom = 1.03 + 0.07 * prog;
    const cardW = 870, cardH = 610;
    ctx.save();
    ctx.translate(cx, cy + 5);
    ctx.scale(enter, enter);
    // 3D depth pedestal shadow
    drawCard(ctx, -cardW / 2 - 12, -cardH / 2 + 12, cardW + 24, cardH + 20, 42, 'rgba(0,0,0,0.22)', 'transparent', 0, false);
    drawCard(ctx, -cardW / 2 - 8, -cardH / 2 - 8, cardW + 16, cardH + 16, 40, T.cardBg, T.accent, 4, true);
    roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 34);
    ctx.clip();
    ctx.scale(zoom, zoom);
    const ratio = Math.max(cardW / artImg.naturalWidth, cardH / artImg.naturalHeight);
    const dw = artImg.naturalWidth * ratio;
    const dh = artImg.naturalHeight * ratio;
    ctx.drawImage(artImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    if (scene.visual_badge || scene.stat) {
      const bPop = easeOutBack(clamp((localT - 0.25) / 0.45));
      ctx.save();
      ctx.translate(cx, cy + cardH / 2 - 14);
      ctx.scale(bPop, bPop);
      drawCard(ctx, -230, -34, 460, 68, 34, T.cardBg, T.accent, 3.5, true);
      ctx.font = '800 28px ' + FONT_FAM;
      ctx.fillStyle = T.textMain;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(scene.visual_badge || scene.stat).slice(0, 26), 0, 2);
      ctx.restore();
    }
    return;
  }

  const kind = scene.visual_type || 'icon_spotlight_3d';

  // ── v11.0 NEW MODULE 1: 3D GLOWING NEURAL SYNAPSE NETWORK ──
  if (kind === 'brain_3d_network') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    const nodes = [
      { x: 0, y: -15, r: 44, col: T.accent, main: true },
      { x: -240, y: -125, r: 26, col: T.accent2 },
      { x: 240, y: -120, r: 26, col: T.accent3 },
      { x: -270, y: 75, r: 24, col: T.good },
      { x: 265, y: 80, r: 24, col: T.accent },
      { x: -120, y: -185, r: 20, col: T.accent3 },
      { x: 125, y: -180, r: 20, col: T.accent2 },
      { x: -115, y: 155, r: 22, col: T.accent2 },
      { x: 120, y: 155, r: 22, col: T.good },
    ];
    const links = [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[1,5],[2,6],[3,7],[4,8],[5,6],[7,8]];
    links.forEach(([a, b], li) => {
      const na = nodes[a], nb = nodes[b];
      ctx.strokeStyle = isSketch ? 'rgba(30,41,59,0.22)' : 'rgba(148,163,184,0.28)';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
      const pulse = (localT * 0.9 + li * 0.23) % 1;
      const px = na.x + (nb.x - na.x) * pulse;
      const py = na.y + (nb.y - na.y) * pulse;
      ctx.fillStyle = li % 2 === 0 ? T.accent : T.accent2;
      ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
    });
    nodes.forEach((n, ni) => {
      const bob = Math.sin(localT * 2.4 + ni) * 5;
      const g = ctx.createRadialGradient(n.x - n.r * 0.3, n.y + bob - n.r * 0.3, 4, n.x, n.y + bob, n.r * 1.4);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.35, n.col);
      g.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.x, n.y + bob, n.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = n.main ? 3.5 : 2; ctx.stroke();
    });
    const label = scene.visual_badge || scene.stat || 'โครงข่ายประสาท 3D';
    drawCard(ctx, -230, 198, 460, 62, 31, isSketch ? '#FFFFFF' : 'rgba(15,23,42,0.92)', T.accent, 3, true);
    ctx.font = '800 28px ' + FONT_FAM; ctx.fillStyle = T.textMain;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(label).slice(0, 26), 0, 230);
    ctx.restore();
    return;
  }

  // ── v11.0 NEW MODULE 2: 3D FLOATING ICON SPOTLIGHT PEDESTAL ──
  if (kind === 'icon_spotlight_3d') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    // 3D isometric pedestal base
    ctx.save();
    ctx.translate(0, 75);
    const pGrad = ctx.createLinearGradient(-180, -40, 180, 60);
    pGrad.addColorStop(0, T.accent2); pGrad.addColorStop(1, T.accent3);
    ctx.fillStyle = pGrad;
    ctx.globalAlpha = 0.25;
    ctx.beginPath(); ctx.ellipse(0, 45, 200, 48, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = T.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 32, 165, 36, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    // Orbiting 3D glass sphere
    const floatY = -55 + Math.sin(localT * 2.6) * 12;
    const spG = ctx.createRadialGradient(-35, floatY - 40, 14, 0, floatY, 128);
    spG.addColorStop(0, '#FFFFFF');
    spG.addColorStop(0.28, T.accent);
    spG.addColorStop(0.85, T.accent3);
    spG.addColorStop(1, '#0F172A');
    ctx.fillStyle = spG;
    ctx.beginPath(); ctx.arc(0, floatY, 118, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4; ctx.stroke();
    // Bold stat or glowing prism inside 3D sphere
    ctx.font = '900 54px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const bigStat = scene.stat ? String(scene.stat).slice(0, 8) : '✦';
    ctx.fillText(bigStat, 0, floatY + 4);
    // Two floating side insight pills
    const pills = (Array.isArray(scene.items) && scene.items.length >= 2)
      ? scene.items.slice(0, 2)
      : [scene.visual_badge || 'จุดเปลี่ยนสำคัญ', scene.headline || 'เข้าใจใน 60 วิ'];
    pills.forEach((txt, pi) => {
      const px = pi === 0 ? -245 : 245;
      const py = pi === 0 ? -155 : 155;
      drawCard(ctx, px - 155, py - 34, 310, 68, 22, isSketch ? '#FFFFFF' : 'rgba(15,23,42,0.92)', pi === 0 ? T.accent2 : T.accent, 3, true);
      ctx.font = '800 24px ' + FONT_FAM; ctx.fillStyle = T.textMain;
      ctx.fillText(String(txt).slice(0, 18), px, py + 2);
    });
    ctx.restore();
    return;
  }

  // ── v11.0 NEW MODULE 3: 3D ANIMATED BALANCE SCALE ──
  if (kind === 'scale_balance_3d') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    const tiltAngle = Math.sin(localT * 1.4) * 0.14 - 0.08 * easeOutCubic(clamp(localT / 1.5));
    // Pillar
    ctx.fillStyle = T.accent;
    roundRectPath(ctx, -16, -90, 32, 260, 14); ctx.fill();
    roundRectPath(ctx, -110, 155, 220, 28, 14); ctx.fill();
    // Beam
    ctx.save();
    ctx.translate(0, -80);
    ctx.rotate(tiltAngle);
    ctx.fillStyle = T.textMain;
    roundRectPath(ctx, -290, -10, 580, 20, 10); ctx.fill();
    // Left & Right 3D pans
    const leftTxt = (scene.items && scene.items[0]) || scene.compare_left || (scene.steps && scene.steps[0]) || 'ฝั่งที่ 1';
    const rightTxt = (scene.items && scene.items[1]) || scene.compare_right || (scene.steps && scene.steps[1]) || scene.headline || 'ฝั่งที่ 2';
    [[-250, T.bad, leftTxt], [250, T.good, rightTxt]].forEach(([px, col, txt]) => {
      ctx.strokeStyle = col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px, 10); ctx.lineTo(px - 60, 115); ctx.moveTo(px, 10); ctx.lineTo(px + 60, 115); ctx.stroke();
      drawCard(ctx, px - 125, 110, 250, 82, 24, isSketch ? '#FFFFFF' : 'rgba(15,23,42,0.94)', col, 4, true);
      ctx.font = '800 24px ' + FONT_FAM; ctx.fillStyle = T.textMain;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(txt).slice(0, 16), px, 152);
    });
    ctx.restore();
    ctx.restore();
    return;
  }

  // ── v11.0 NEW MODULE 4: 3D GLASS ENERGY / FOCUS BATTERY ──
  if (kind === 'battery_energy_3d') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    const fillFrac = 0.22 + 0.68 * easeOutCubic(clamp(localT / Math.max(1.8, sceneDur * 0.65)));
    const bw = 500, bh = 210;
    // Battery terminal
    ctx.fillStyle = T.accent;
    roundRectPath(ctx, bw / 2 + 4, -46, 28, 92, 12); ctx.fill();
    // Outer 3D glass casing
    drawCard(ctx, -bw / 2, -bh / 2, bw, bh, 36, isSketch ? '#F8FAFC' : 'rgba(15,23,42,0.85)', T.textMain, 5, true);
    // Glowing liquid fill
    const innerW = (bw - 28) * fillFrac;
    const fGrad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    fGrad.addColorStop(0, T.accent2); fGrad.addColorStop(0.5, T.good); fGrad.addColorStop(1, T.accent);
    ctx.fillStyle = fGrad;
    roundRectPath(ctx, -bw / 2 + 14, -bh / 2 + 14, Math.max(36, innerW), bh - 28, 24);
    ctx.fill();
    // Specular glass highlight strip
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    roundRectPath(ctx, -bw / 2 + 24, -bh / 2 + 22, bw - 48, 28, 14); ctx.fill();
    // Percentage readout
    const pct = Math.round(fillFrac * 100);
    ctx.font = '900 68px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(scene.stat ? String(scene.stat).slice(0, 10) : (pct + '%'), 0, 4);
    ctx.font = '700 28px ' + FONT_FAM; ctx.fillStyle = T.textSub;
    ctx.fillText(String(scene.visual_badge || 'ระดับพลังงานและโฟกัส').slice(0, 28), 0, 175);
    ctx.restore();
    return;
  }

  // ── v11.0 NEW MODULE 5: ICEBERG DEPTH (SURFACE VS HIDDEN CAUSE) ──
  if (kind === 'iceberg_depth') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    // Water horizon
    const waterY = -45;
    const wGrad = ctx.createLinearGradient(0, waterY, 0, 275);
    wGrad.addColorStop(0, 'rgba(56,189,248,0.32)');
    wGrad.addColorStop(1, 'rgba(15,23,42,0.72)');
    ctx.fillStyle = wGrad;
    roundRectPath(ctx, -412, waterY, 824, 322, 28); ctx.fill();
    // Tip above water
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath(); ctx.moveTo(0, -235); ctx.lineTo(110, waterY); ctx.lineTo(-105, waterY); ctx.closePath(); ctx.fill();
    // Giant submerged mass
    const subG = ctx.createLinearGradient(0, waterY, 0, 235);
    subG.addColorStop(0, T.accent2); subG.addColorStop(1, T.accent3);
    ctx.fillStyle = subG;
    ctx.beginPath(); ctx.moveTo(-105, waterY); ctx.lineTo(110, waterY); ctx.lineTo(220, 95); ctx.lineTo(45, 235); ctx.lineTo(-190, 145); ctx.closePath(); ctx.fill();
    // Animated wave line
    ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 4;
    ctx.beginPath();
    for (let wx = -400; wx <= 400; wx += 20) {
      const wy = waterY + Math.sin(wx * 0.03 + localT * 3.5) * 6;
      if (wx === -400) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
    const topLbl = (scene.items && scene.items[0]) || scene.compare_left || scene.visual_badge || 'ผิวเผิน';
    const botLbl = (scene.items && scene.items[1]) || scene.compare_right || scene.headline || 'เบื้องหลังจริง';
    drawCard(ctx, 130, -195, 265, 66, 20, isSketch ? '#FFFFFF' : 'rgba(15,23,42,0.9)', T.accent2, 3, true);
    ctx.font = '800 23px ' + FONT_FAM; ctx.fillStyle = T.textMain; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(topLbl).slice(0, 18), 262, -161);
    drawCard(ctx, -395, 110, 310, 72, 20, isSketch ? '#FFFFFF' : 'rgba(15,23,42,0.92)', T.accent, 3.5, true);
    ctx.fillText(String(botLbl).slice(0, 20), -240, 147);
    ctx.restore();
    return;
  }

  // ── v11.0 NEW MODULE 6: 3-STAGE DECISION FUNNEL ──
  if (kind === 'funnel_filter') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    const stages = (Array.isArray(scene.items) && scene.items.length >= 3)
      ? scene.items.slice(0, 3)
      : (Array.isArray(scene.steps) && scene.steps.length >= 3 ? scene.steps.slice(0, 3) : [scene.compare_left || 'จุดเริ่มต้น', scene.visual_badge || 'กลไกสำคัญ', scene.compare_right || scene.headline || 'ผลลัพธ์']);
    const widths = [640, 460, 290];
    const cols = [T.accent2, T.accent3, T.accent];
    stages.forEach((st, si) => {
      const sy = -185 + si * 145;
      const w = widths[si];
      drawCard(ctx, -w / 2, sy, w, 98, 28, cols[si], '#FFFFFF', 3, true);
      ctx.font = '800 28px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(st).slice(0, 24), 0, sy + 50);
    });
    // Animated flowing light particle
    const py = -220 + ((localT * 140) % 440);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(0, py, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  // ── v11.0 NEW MODULE 7: 3D PRECISION COMPASS / FOCUS DIAL ──
  if (kind === 'compass_focus') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    // Dial rings
    ctx.strokeStyle = T.accent2; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -18, 178, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = T.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -18, 148, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = i % 3 === 0 ? T.accent : T.textSub;
      ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 155, -18 + Math.sin(a) * 155);
      ctx.lineTo(Math.cos(a) * 174, -18 + Math.sin(a) * 174);
      ctx.stroke();
    }
    // Sweeping compass needle locking onto target
    const angle = -Math.PI / 2 + Math.sin(localT * 1.8) * 0.25 * (1 - clamp(localT / 3.0));
    ctx.save();
    ctx.translate(0, -18);
    ctx.rotate(angle);
    ctx.fillStyle = T.accent;
    ctx.beginPath(); ctx.moveTo(125, 0); ctx.lineTo(-14, -18); ctx.lineTo(-14, 18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = T.accent2;
    ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(-14, -14); ctx.lineTo(-14, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawCard(ctx, -260, 195, 520, 66, 33, isSketch ? '#FFFFFF' : 'rgba(15,23,42,0.92)', T.accent, 3.5, true);
    ctx.font = '800 28px ' + FONT_FAM; ctx.fillStyle = T.textMain;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(scene.visual_badge || scene.stat || 'โฟกัสให้ถูกทิศ').slice(0, 26), 0, 229);
    ctx.restore();
    return;
  }

  // ── v11.0 NEW MODULE 8: BEFORE VS AFTER TRANSFORMATION WIPE ──
  if (kind === 'before_after_wipe') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -295, 860, 590, 40, T.cardBg, T.cardBorder, 3.5, true);
    const split = -40 + easeOutCubic(clamp(localT / 1.4)) * 40;
    const bTxt = (scene.items && scene.items[0]) || scene.compare_left || 'ก่อนปรับเปลี่ยน';
    const aTxt = (scene.items && scene.items[1]) || scene.compare_right || scene.headline || 'หลังปรับเปลี่ยน';
    // Left BEFORE card
    drawCard(ctx, -395, -230, 370, 460, 30, isSketch ? '#FEF2F2' : 'rgba(127,29,29,0.28)', T.bad, 4, true);
    ctx.font = '900 26px ' + FONT_FAM; ctx.fillStyle = T.bad; ctx.textAlign = 'center';
    ctx.fillText('BEFORE', -210, -165);
    ctx.font = '800 32px ' + FONT_FAM; ctx.fillStyle = T.textMain;
    wrapTextLines(ctx, String(bTxt), 310).slice(0, 3).forEach((ln, i) => ctx.fillText(ln, -210, -25 + i * 44));
    // Right AFTER card
    drawCard(ctx, 25, -230, 370, 460, 30, isSketch ? '#ECFDF5' : 'rgba(6,78,59,0.32)', T.good, 4, true);
    ctx.font = '900 26px ' + FONT_FAM; ctx.fillStyle = T.good; ctx.textAlign = 'center';
    ctx.fillText('AFTER', 210, -165);
    ctx.font = '800 32px ' + FONT_FAM; ctx.fillStyle = T.textMain;
    wrapTextLines(ctx, String(aTxt), 310).slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 210, -25 + i * 44));
    // Glowing center arrow badge
    ctx.save();
    ctx.translate(split, 0);
    ctx.fillStyle = T.accent;
    ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
    ctx.font = '900 38px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle';
    ctx.fillText('→', 0, 3);
    ctx.restore();
    ctx.restore();
    return;
  }

  if (kind === 'character_story') {
    // Floating thought/speech bubble above mascot
    const bubbleText = scene.visual_badge || scene.stat || scene.headline || '';
    if (bubbleText) {
      const bScale = easeOutBack(clamp((localT - 0.15) / 0.45));
      ctx.save();
      ctx.translate(cx, 295);
      ctx.scale(bScale, bScale);
      drawCard(ctx, -360, -68, 720, 128, 36, T.cardBg, T.accent, 4, true);
      // Speech tail
      ctx.beginPath();
      ctx.moveTo(-24, 58); ctx.lineTo(0, 92); ctx.lineTo(24, 58);
      ctx.closePath();
      ctx.fillStyle = T.cardBg; ctx.fill();
      ctx.strokeStyle = T.accent; ctx.lineWidth = 4; ctx.stroke();

      ctx.font = '800 38px ' + FONT_FAM;
      ctx.fillStyle = T.textMain;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = wrapTextLines(ctx, bubbleText, 650).slice(0, 2);
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, 0, (idx - (lines.length - 1) / 2) * 44 - 4);
      });
      ctx.restore();
    }
    drawCartoonMascot(ctx, cx, 675, 1.32 * enter, localT, scene.mood || 'happy', true);
    return;
  }

  if (kind === 'brain_dopamine') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);

    // Pulsing outer ring
    for (let r = 0; r < 3; r++) {
      const pulse = ((localT * 0.7 + r * 0.33) % 1);
      ctx.beginPath();
      ctx.arc(0, 0, 170 + pulse * 190, 0, Math.PI * 2);
      ctx.strokeStyle = isSketch ? 'rgba(234,88,12,' + ((1 - pulse) * 0.32) + ')' : 'rgba(56,189,248,' + ((1 - pulse) * 0.35) + ')';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Stylized Cartoon Brain (left + right lobes)
    const beat = 1 + Math.sin(localT * 4.5) * 0.03;
    ctx.save();
    ctx.scale(beat, beat);
    const drawLobe = (dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * 8, -145);
      ctx.bezierCurveTo(dir * 165, -175, dir * 245, -55, dir * 195, 55);
      ctx.bezierCurveTo(dir * 185, 145, dir * 75, 175, dir * 8, 120);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, -160, dir * 210, 160);
      grad.addColorStop(0, dir < 0 ? '#F472B6' : '#38BDF8');
      grad.addColorStop(1, dir < 0 ? '#A855F7' : '#6366F1');
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = isSketch ? '#1E293B' : '#FFFFFF';
      ctx.stroke();

      // Brain folds
      ctx.beginPath();
      ctx.moveTo(dir * 45, -80);
      ctx.quadraticCurveTo(dir * 125, -90, dir * 130, -25);
      ctx.moveTo(dir * 55, 15);
      ctx.quadraticCurveTo(dir * 145, 5, dir * 135, 75);
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineCap = 'round';
      ctx.stroke();
    };
    drawLobe(-1);
    drawLobe(1);
    ctx.restore();

    // Animated firing synapse sparks orbiting & shooting across brain
    for (let i = 0; i < 8; i++) {
      const a = localT * 1.4 + (i * Math.PI * 2) / 8;
      const rx = Math.cos(a) * (150 + Math.sin(localT * 3 + i) * 35);
      const ry = Math.sin(a) * (120 + Math.cos(localT * 2.5 + i) * 30);
      ctx.beginPath();
      ctx.arc(rx, ry, 10, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? T.accent : '#FFFFFF';
      ctx.shadowColor = T.accent;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Live brain meter pill at bottom of stage
    const pct = Math.round(lerp(22, Number(scene.meter_percent) || 88, easeOutCubic(clamp(localT / 1.8))));
    drawCard(ctx, -270, 225, 540, 84, 42, T.cardBg, T.accent2, 3, true);
    ctx.font = '800 32px ' + FONT_FAM;
    ctx.fillStyle = T.textMain;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(scene.visual_badge || '⚡ สัญญาณประสาททำงาน', -235, 267);
    ctx.textAlign = 'right';
    ctx.fillStyle = T.accent;
    ctx.fillText(pct + '%', 235, 267);
    ctx.restore();
    return;
  }

  if (kind === 'animated_chart') {
    const items = Array.isArray(scene.chart_bars) && scene.chart_bars.length >= 2
      ? scene.chart_bars.slice(0, 4)
      : [
          { label: 'ก่อนปรับ', value: 28 },
          { label: 'สัปดาห์ 1', value: 56 },
          { label: 'สัปดาห์ 4', value: 89 },
        ];
    const maxV = Math.max(...items.map((x) => Number(x.value) || 10), 10);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    drawCard(ctx, -430, -320, 860, 640, 40, T.cardBg, T.cardBorder, 4, true);

    // Chart Header
    ctx.font = '800 36px ' + FONT_FAM;
    ctx.fillStyle = T.textMain;
    ctx.textAlign = 'left';
    ctx.fillText(scene.visual_badge || '📊 ข้อมูลเปรียบเทียบจริง', -375, -245);

    // Grid lines
    for (let g = 0; g < 4; g++) {
      const gy = -150 + g * 105;
      ctx.beginPath();
      ctx.moveTo(-375, gy); ctx.lineTo(375, gy);
      ctx.strokeStyle = T.grid;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Animated Bars
    const barColors = [T.accent2, T.accent3, T.accent, T.good];
    const colW = 700 / items.length;
    const barW = Math.min(130, colW * 0.56);
    const baseY = 175;
    const maxBarH = 310;

    items.forEach((it, idx) => {
      const delay = idx * 0.22;
      const grow = easeOutBack(clamp((localT - delay) / 0.85));
      const targetVal = Number(it.value) || 50;
      const curH = Math.max(12, (targetVal / maxV) * maxBarH * grow);
      const bx = -350 + colW * idx + (colW - barW) / 2;
      const by = baseY - curH;
      const isHighlight = idx === items.length - 1;
      const col = isHighlight ? T.accent : barColors[idx % barColors.length];

      roundRectPath(ctx, bx, by, barW, curH, 20);
      ctx.fillStyle = col;
      ctx.fill();
      if (isSketch) {
        ctx.lineWidth = 4; ctx.strokeStyle = '#1E293B'; ctx.stroke();
      }

      // Live animated number above bar
      const displayNum = Math.round(targetVal * easeOutCubic(clamp((localT - delay) / 0.9)));
      ctx.font = '900 42px ' + FONT_FAM;
      ctx.fillStyle = isHighlight ? T.accent : T.textMain;
      ctx.textAlign = 'center';
      ctx.fillText(displayNum + (it.unit || '%'), bx + barW / 2, by - 26);

      // Bar label
      ctx.font = '700 28px ' + FONT_FAM;
      ctx.fillStyle = T.textSub;
      ctx.fillText(String(it.label || '').slice(0, 12), bx + barW / 2, baseY + 46);
    });

    ctx.restore();
    return;
  }

  if (kind === 'vs_split') {
    const leftText = scene.compare_left || 'วิธีเดิมที่คนส่วนใหญ่ทำพลาด';
    const rightText = scene.compare_right || 'วิธีใหม่ที่ได้ผลชัดเจนกว่า';
    const topEnter = easeOutBack(clamp(localT / 0.5));
    const botEnter = easeOutBack(clamp((localT - 0.35) / 0.55));
    const shake = localT > 0.5 && localT < 1.1 ? Math.sin(localT * 42) * 8 : 0;

    // Top Card (MYTH / WRONG)
    ctx.save();
    ctx.translate(cx + shake, 380);
    ctx.scale(topEnter, topEnter);
    drawCard(ctx, -430, -135, 860, 260, 36, T.cardBg, T.bad, 5, true);
    // Red X badge
    ctx.beginPath(); ctx.arc(-335, -5, 48, 0, Math.PI * 2);
    ctx.fillStyle = T.bad; ctx.fill();
    ctx.font = '900 54px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✕', -335, -2);

    ctx.textAlign = 'left';
    ctx.font = '800 30px ' + FONT_FAM; ctx.fillStyle = T.bad;
    ctx.fillText('ความเชื่อผิด / กับดักเดิม', -260, -68);
    ctx.font = '700 40px ' + FONT_FAM; ctx.fillStyle = T.textMain;
    wrapTextLines(ctx, leftText, 640).slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, -260, -6 + idx * 52);
    });
    ctx.restore();

    // Animated VS Badge in center
    const vsScale = easeOutBack(clamp((localT - 0.2) / 0.4));
    ctx.save();
    ctx.translate(cx, 560);
    ctx.scale(vsScale, vsScale);
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fillStyle = T.accent; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = isSketch ? '#1E293B' : '#FFFFFF'; ctx.stroke();
    ctx.font = '900 38px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VS', 0, 2);
    ctx.restore();

    // Bottom Card (FACT / RIGHT)
    ctx.save();
    ctx.translate(cx, 745);
    ctx.scale(botEnter, botEnter);
    drawCard(ctx, -430, -135, 860, 260, 36, T.cardBg, T.good, 5, true);
    ctx.beginPath(); ctx.arc(-335, -5, 48, 0, Math.PI * 2);
    ctx.fillStyle = T.good; ctx.fill();
    ctx.font = '900 54px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✓', -335, -2);

    ctx.textAlign = 'left';
    ctx.font = '800 30px ' + FONT_FAM; ctx.fillStyle = T.good;
    ctx.fillText('ความจริงที่เปลี่ยนผลลัพธ์', -260, -68);
    ctx.font = '700 40px ' + FONT_FAM; ctx.fillStyle = T.textMain;
    wrapTextLines(ctx, rightText, 640).slice(0, 2).forEach((ln, idx) => {
      ctx.fillText(ln, -260, -6 + idx * 52);
    });
    drawSparkle(ctx, 375, -88 + Math.sin(localT * 5) * 6, 22, T.good);
    ctx.restore();
    return;
  }

  if (kind === 'habit_loop') {
    const nodes = Array.isArray(scene.steps) && scene.steps.length >= 3
      ? scene.steps.slice(0, 4)
      : ['ตัวกระตุ้น', 'ความอยาก', 'ลงมือทำ', 'รางวัลสมอง'];
    const R = 235;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);

    // Orbital dashed ring
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = isSketch ? 'rgba(30,41,59,0.22)' : 'rgba(56,189,248,0.32)';
    ctx.lineWidth = 8;
    ctx.setLineDash([18, 16]);
    ctx.lineDashOffset = -localT * 65;
    ctx.stroke();
    ctx.setLineDash([]);

    // Orbiting bright energy comet
    const orbAngle = -Math.PI / 2 + localT * 1.35;
    for (let tStep = 0; tStep < 6; tStep++) {
      const a = orbAngle - tStep * 0.09;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * R, Math.sin(a) * R, 16 - tStep * 2, 0, Math.PI * 2);
      ctx.fillStyle = T.accent;
      ctx.globalAlpha = 1 - tStep * 0.15;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Center badge
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.fillStyle = T.cardBg; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = T.accent; ctx.stroke();
    ctx.font = '800 32px ' + FONT_FAM; ctx.fillStyle = T.accent;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('วงจร', 0, -16);
    ctx.fillStyle = T.textMain;
    ctx.fillText('อัตโนมัติ', 0, 22);

    // Nodes around the loop
    const nCols = [T.accent, T.accent2, T.accent3, T.good];
    nodes.forEach((lbl, idx) => {
      const a = -Math.PI / 2 + (idx * Math.PI * 2) / nodes.length;
      const nx = Math.cos(a) * R;
      const ny = Math.sin(a) * R;
      const distToOrb = Math.abs(Math.atan2(Math.sin(orbAngle - a), Math.cos(orbAngle - a)));
      const activeBoost = distToOrb < 0.5 ? 1.14 : 1.0;

      ctx.save();
      ctx.translate(nx, ny);
      ctx.scale(activeBoost, activeBoost);
      drawCard(ctx, -128, -50, 256, 100, 28, T.cardBg, nCols[idx % nCols.length], 5, true);
      ctx.font = '800 30px ' + FONT_FAM;
      ctx.fillStyle = T.textMain;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((idx + 1) + '. ' + String(lbl).slice(0, 12), 0, 2);
      ctx.restore();
    });
    ctx.restore();
    return;
  }

  if (kind === 'eureka_reveal') {
    ctx.save();
    ctx.translate(cx, cy - 20);
    const bulbScale = easeOutBack(clamp(localT / 0.55));
    const glowOn = clamp((localT - 0.25) / 0.6);

    // Expanding shockwaves
    for (let i = 0; i < 3; i++) {
      const p = (localT * 0.8 + i * 0.33) % 1;
      ctx.beginPath();
      ctx.arc(0, -35, 90 + p * 290, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(245, 158, 11, ' + ((1 - p) * 0.45 * glowOn) + ')';
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    ctx.scale(bulbScale, bulbScale);
    // Warm golden aura
    const rg = ctx.createRadialGradient(0, -35, 20, 0, -35, 260);
    rg.addColorStop(0, 'rgba(253, 224, 71, ' + (0.65 * glowOn) + ')');
    rg.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(0, -35, 260, 0, Math.PI * 2); ctx.fill();

    // Rotating sun rays
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI * 2) / 12 + localT * 0.55;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 145, -35 + Math.sin(a) * 145);
      ctx.lineTo(Math.cos(a) * (195 + Math.sin(localT * 6 + i) * 15), -35 + Math.sin(a) * (195 + Math.sin(localT * 6 + i) * 15));
      ctx.strokeStyle = T.accent;
      ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Cartoon Lightbulb Body
    ctx.beginPath();
    ctx.arc(0, -45, 115, Math.PI * 0.78, Math.PI * 2.22);
    ctx.quadraticCurveTo(64, 78, 52, 118);
    ctx.lineTo(-52, 118);
    ctx.quadraticCurveTo(-64, 78, -88, 28);
    ctx.closePath();
    ctx.fillStyle = glowOn > 0.3 ? '#FEF08A' : '#CBD5E1';
    ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = isSketch ? '#1E293B' : '#FFFFFF'; ctx.stroke();

    // Filament
    ctx.beginPath();
    ctx.moveTo(-28, 85); ctx.lineTo(-22, -15);
    ctx.lineTo(-10, 5); ctx.lineTo(0, -25); ctx.lineTo(10, 5); ctx.lineTo(22, -15);
    ctx.lineTo(28, 85);
    ctx.strokeStyle = '#EA580C'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();

    // Base screw
    roundRectPath(ctx, -50, 118, 100, 56, 18);
    ctx.fillStyle = '#64748B'; ctx.fill();
    ctx.strokeStyle = isSketch ? '#1E293B' : '#FFFFFF'; ctx.lineWidth = 7; ctx.stroke();

    // Stat callout pill below
    if (scene.stat || scene.visual_badge) {
      drawCard(ctx, -290, 210, 580, 92, 46, T.cardBg, T.accent, 4, true);
      ctx.font = '900 40px ' + FONT_FAM;
      ctx.fillStyle = T.accent;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(scene.stat || scene.visual_badge, 0, 256);
    }
    ctx.restore();
    return;
  }

  if (kind === 'energy_battery') {
    const targetPct = clamp((Number(scene.meter_percent) || 82) / 100, 0.12, 0.98);
    const curPct = lerp(0.12, targetPct, easeOutCubic(clamp(localT / 2.2)));
    const fillCol = curPct < 0.35 ? T.bad : curPct < 0.65 ? T.accent : T.good;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);

    // Battery cap
    roundRectPath(ctx, -78, -285, 156, 42, 16);
    ctx.fillStyle = isSketch ? '#1E293B' : '#94A3B8';
    ctx.fill();

    // Battery outer shell
    const bw = 340, bh = 490;
    drawCard(ctx, -bw / 2, -245, bw, bh, 46, T.cardBg, isSketch ? '#1E293B' : '#E2E8F0', 8, true);

    // Clipped animated liquid inside battery
    ctx.save();
    roundRectPath(ctx, -bw / 2 + 16, -245 + 16, bw - 32, bh - 32, 34);
    ctx.clip();

    const liquidTop = 245 - 16 - (bh - 32) * curPct;
    ctx.beginPath();
    ctx.moveTo(-bw, 300);
    for (let x = -bw / 2; x <= bw / 2; x += 12) {
      const waveY = liquidTop + Math.sin(x * 0.03 + localT * 5.2) * 14;
      ctx.lineTo(x, waveY);
    }
    ctx.lineTo(bw, 300);
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();

    // Rising bubbles inside liquid
    for (let b = 0; b < 7; b++) {
      const bx = -110 + (b * 38);
      const by = 220 - ((localT * 95 + b * 65) % Math.max(40, (bh - 32) * curPct));
      if (by > liquidTop + 14) {
        ctx.beginPath(); ctx.arc(bx, by, 7 + (b % 3) * 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();
      }
    }
    ctx.restore();

    // Giant live percentage overlay
    ctx.font = '900 104px ' + FONT_FAM;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(15,23,42,0.72)';
    const pctText = Math.round(curPct * 100) + '%';
    ctx.strokeText(pctText, 0, 10);
    ctx.fillText(pctText, 0, 10);

    if (scene.visual_badge) {
      drawCard(ctx, -280, 270, 560, 74, 37, T.cardBg, fillCol, 4, false);
      ctx.font = '800 32px ' + FONT_FAM;
      ctx.fillStyle = T.textMain;
      ctx.fillText(scene.visual_badge, 0, 307);
    }
    ctx.restore();
    return;
  }

  if (kind === 'phone_trap') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(enter, enter);
    ctx.rotate(Math.sin(localT * 1.8) * 0.04);

    // Smartphone frame
    drawCard(ctx, -185, -310, 370, 620, 48, '#0F172A', isSketch ? '#1E293B' : '#94A3B8', 8, true);
    // Screen clip
    ctx.save();
    roundRectPath(ctx, -162, -282, 324, 564, 34);
    ctx.clip();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(-162, -282, 324, 564);

    // Continuously scrolling social feed cards!
    const scrollY = (localT * 165) % 190;
    const cardCols = ['#38BDF8', '#F472B6', '#F59E0B', '#A78BFA'];
    for (let i = -1; i < 4; i++) {
      const fy = -260 + i * 190 - scrollY;
      roundRectPath(ctx, -138, fy, 276, 160, 22);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();
      roundRectPath(ctx, -120, fy + 18, 240, 86, 14);
      ctx.fillStyle = cardCols[(i + 4) % 4];
      ctx.globalAlpha = 0.78;
      ctx.fill();
      ctx.globalAlpha = 1;
      roundRectPath(ctx, -120, fy + 118, 155, 16, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fill();
    }
    ctx.restore();

    // Notch
    roundRectPath(ctx, -56, -274, 112, 24, 12);
    ctx.fillStyle = '#0F172A'; ctx.fill();

    // Popping Red Notification Bubbles around the phone!
    const notifs = [
      { x: 185, y: -210, label: '99+', d: 0.2 },
      { x: -195, y: -40, label: '❤️ +1', d: 0.55 },
      { x: 195, y: 120, label: '🔔 ใหม่!', d: 0.9 },
    ];
    for (const n of notifs) {
      const sc = easeOutBack(clamp((localT - n.d) / 0.45)) * (1 + Math.sin(localT * 6 + n.d * 5) * 0.06);
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.scale(sc, sc);
      drawCard(ctx, -74, -36, 148, 72, 36, T.bad, '#FFFFFF', 4, true);
      ctx.font = '900 32px ' + FONT_FAM;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n.label, 0, 2);
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (kind === 'action_stairs') {
    const steps = Array.isArray(scene.steps) && scene.steps.length >= 3
      ? scene.steps.slice(0, 3)
      : ['เริ่มจากเล็กที่สุด', 'ทำซ้ำเวลาเดิม', 'วัดผลทุกวัน'];
    const cols = [T.accent2, T.accent3, T.good];

    ctx.save();
    ctx.translate(cx, cy + 40);
    steps.forEach((st, idx) => {
      const delay = idx * 0.35;
      const sc = easeOutBack(clamp((localT - delay) / 0.55));
      const sx = -390 + idx * 70;
      const sy = 140 - idx * 175;
      const sw = 720 - idx * 70;

      ctx.save();
      ctx.translate(sx + sw / 2, sy);
      ctx.scale(sc, sc);
      drawCard(ctx, -sw / 2, -62, sw, 124, 30, T.cardBg, cols[idx], 5, true);
      // Number circle
      ctx.beginPath(); ctx.arc(-sw / 2 + 64, 0, 38, 0, Math.PI * 2);
      ctx.fillStyle = cols[idx]; ctx.fill();
      ctx.font = '900 40px ' + FONT_FAM; ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), -sw / 2 + 64, 2);

      ctx.font = '800 36px ' + FONT_FAM; ctx.fillStyle = T.textMain;
      ctx.textAlign = 'left';
      ctx.fillText(String(st).slice(0, 26), -sw / 2 + 124, 2);
      ctx.restore();
    });

    // Hopping golden energy orb climbing steps 1 -> 2 -> 3!
    const climbT = clamp(localT / Math.max(1.5, sceneDur * 0.72)) * 2;
    const seg = Math.min(1, Math.floor(climbT));
    const f = climbT - seg;
    const orbX = lerp(-320 + seg * 70, -320 + (seg + 1) * 70, f);
    const orbBaseY = lerp(60 - seg * 175, 60 - (seg + 1) * 175, f);
    const arcY = -Math.sin(f * Math.PI) * 95;
    ctx.beginPath();
    ctx.arc(orbX, orbBaseY + arcY, 24, 0, Math.PI * 2);
    ctx.fillStyle = T.accent;
    ctx.shadowColor = T.accent; ctx.shadowBlur = 22;
    ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = 4; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    ctx.restore();
    return;
  }

  if (kind === 'timeline_flow') {
    const steps = (Array.isArray(scene.steps) && scene.steps.length >= 3)
      ? scene.steps.slice(0, 3)
      : ['จุดเริ่มต้น', 'จุดเปลี่ยนสำคัญ', 'ผลลัพธ์ใหม่'];
    ctx.save();
    ctx.translate(cx, cy - 10);
    // Animated vertical glowing rail
    const lineH = 440 * easeOutCubic(clamp(localT / 0.9));
    ctx.strokeStyle = T.accent;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-340, -210);
    ctx.lineTo(-340, -210 + lineH);
    ctx.stroke();

    const cols = [T.accent2, T.accent, T.good];
    steps.forEach((st, i) => {
      const delay = 0.2 + i * 0.35;
      const p = easeOutBack(clamp((localT - delay) / 0.45));
      if (p <= 0.01) return;
      const ny = -200 + i * 200;
      ctx.save();
      ctx.translate(0, ny);
      ctx.scale(p, p);
      // Glowing node circle
      ctx.beginPath();
      ctx.arc(-340, 0, 30, 0, Math.PI * 2);
      ctx.fillStyle = cols[i % 3];
      ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
      ctx.font = '800 28px ' + FONT_FAM;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), -340, 2);

      // Step card
      drawCard(ctx, -280, -64, 710, 128, 28, T.cardBg, cols[i % 3], 4, true);
      ctx.font = '800 38px ' + FONT_FAM;
      ctx.fillStyle = T.textMain;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const sLines = wrapTextLines(ctx, String(st), 640).slice(0, 2);
      sLines.forEach((ln, li) => {
        ctx.fillText(ln, -242, (li - (sLines.length - 1) / 2) * 44);
      });
      ctx.restore();
    });
    ctx.restore();
    return;
  }

  if (kind === 'stat_radar') {
    const pct = clamp(Number(scene.meter_percent || 84), 10, 100);
    const animPct = pct * easeOutCubic(clamp(localT / 1.1));
    ctx.save();
    ctx.translate(cx, cy - 10);
    ctx.scale(enter, enter);
    // Pulsing outer radar halos
    for (let r = 0; r < 3; r++) {
      const wave = (localT * 0.55 + r * 0.33) % 1;
      ctx.beginPath();
      ctx.arc(0, 0, 210 + wave * 140, 0, Math.PI * 2);
      ctx.strokeStyle = T.accent;
      ctx.globalAlpha = (1 - wave) * 0.32;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Inner dial disc
    ctx.beginPath();
    ctx.arc(0, 0, 230, 0, Math.PI * 2);
    ctx.fillStyle = T.cardBg;
    ctx.fill();
    // Track arc (270 deg)
    const startA = Math.PI * 0.75;
    const sweepA = Math.PI * 1.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 195, startA, startA + sweepA);
    ctx.strokeStyle = isSketch ? 'rgba(30,41,59,0.14)' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 28;
    ctx.stroke();
    // Active arc
    ctx.beginPath();
    ctx.arc(0, 0, 195, startA, startA + sweepA * (animPct / 100));
    ctx.strokeStyle = T.accent;
    ctx.shadowColor = T.accent; ctx.shadowBlur = 24;
    ctx.lineWidth = 28;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Center stat text
    const bigStat = scene.stat ? String(scene.stat) : (Math.round(animPct) + '%');
    ctx.font = '900 84px ' + FONT_FAM;
    ctx.fillStyle = T.textMain;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(bigStat.slice(0, 12), 0, -14);
    if (scene.visual_badge) {
      ctx.font = '700 32px ' + FONT_FAM;
      ctx.fillStyle = T.accent2;
      ctx.fillText(String(scene.visual_badge).slice(0, 26), 0, 66);
    }
    ctx.restore();
    return;
  }

  if (kind === 'chat_bubble') {
    const msgs = [];
    if (scene.compare_left) msgs.push({ side: 'left', text: scene.compare_left, label: 'ความคิดเดิม' });
    if (scene.compare_right) msgs.push({ side: 'right', text: scene.compare_right, label: 'ความจริง' });
    if (Array.isArray(scene.steps) && msgs.length < 2) {
      scene.steps.slice(0, 3).forEach((s, i) => msgs.push({ side: i % 2 === 0 ? 'left' : 'right', text: String(s), label: i % 2 === 0 ? 'คำถาม' : 'คำตอบ' }));
    }
    if (msgs.length === 0) {
      msgs.push({ side: 'left', text: scene.visual_badge || 'จริงเหรอ?', label: 'สงสัย' });
      msgs.push({ side: 'right', text: scene.headline || 'คำตอบอยู่ที่นี่', label: 'Clarity60' });
    }
    ctx.save();
    ctx.translate(cx, cy - 20);
    msgs.slice(0, 3).forEach((m, i) => {
      const p = easeOutBack(clamp((localT - i * 0.45) / 0.45));
      if (p <= 0.01) return;
      const isRight = m.side === 'right';
      const by = -180 + i * 185;
      const bx = isRight ? -180 : -430;
      const bw = 610;
      ctx.save();
      ctx.translate(bx + bw / 2, by);
      ctx.scale(p, p);
      drawCard(ctx, -bw / 2, -68, bw, 136, 30, isRight ? T.accent : T.cardBg, isRight ? T.accent : T.accent2, 4, true);
      ctx.font = '700 22px ' + FONT_FAM;
      ctx.fillStyle = isRight ? '#FFFFFF' : T.accent2;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.fillText(m.label, -bw / 2 + 28, -52);
      ctx.font = '800 36px ' + FONT_FAM;
      ctx.fillStyle = isRight ? '#FFFFFF' : T.textMain;
      const lines = wrapTextLines(ctx, String(m.text), bw - 56).slice(0, 2);
      lines.forEach((ln, li) => ctx.fillText(ln, -bw / 2 + 28, -14 + li * 42));
      ctx.restore();
    });
    ctx.restore();
    return;
  }

  // Default / quote_spotlight: Cinematic editorial spotlight card + animated mini-mascot
  ctx.save();
  ctx.translate(cx, cy - 20);
  ctx.scale(enter, enter);
  drawCard(ctx, -430, -250, 860, 470, 42, T.cardBg, T.accent, 5, true);
  // Giant animated quote mark
  ctx.font = '900 180px Georgia, serif';
  ctx.fillStyle = T.accent;
  ctx.globalAlpha = 0.25;
  ctx.textAlign = 'left';
  ctx.fillText('“', -390, -100);
  ctx.globalAlpha = 1;

  // Wipe accent bar
  const barW = 240 * easeOutCubic(clamp(localT / 0.8));
  roundRectPath(ctx, -370, -170, barW, 10, 5);
  ctx.fillStyle = T.accent; ctx.fill();

  // Spotlight text
  ctx.font = '800 50px ' + FONT_FAM;
  ctx.fillStyle = T.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const qLines = wrapTextLines(ctx, scene.visual_badge || scene.headline || '', 740).slice(0, 4);
  qLines.forEach((ln, idx) => {
    ctx.fillText(ln, 0, -20 + (idx - (qLines.length - 1) / 2) * 68);
  });
  ctx.restore();
  drawCartoonMascot(ctx, 885, 815, 0.56 * enter, localT, scene.mood || 'happy', true);
}

// ─── v9.0 Multi-Architecture HUD (5 Completely Different Structural Layouts) ─
function drawMotionHud(scene, sceneIdx, localT, sceneDur, globalT) {
  const totalScenes = SCENES.length || 1;
  const sceneFrac = clamp(localT / Math.max(0.2, sceneDur));
  const chunks = scene.subChunks || [];
  const activeChunk = chunks.find((ch) => sceneFrac >= ch.startFrac && sceneFrac <= ch.endFrac) || chunks[chunks.length - 1];
  const chunkProg = activeChunk
    ? clamp((sceneFrac - activeChunk.startFrac) / Math.max(0.01, activeChunk.endFrac - activeChunk.startFrac))
    : 1;
  const popScale = 0.94 + 0.06 * easeOutBack(clamp(chunkProg * 5));
  const hEnter = easeOutBack(clamp(localT / 0.45));
  const hSlideY = (1 - easeOutCubic(clamp(localT / 0.4))) * 30;
  const beatLabel = scene.beat_label || ('ตอนที่ ' + (sceneIdx + 1) + '/' + totalScenes);
  const arch = LAYOUT_ARCH;

  // ── ARCH 1: CINEMA FULLBLEED (Documentary style — NO pills, NO black box, NO waveform) ──
  if (arch === 'cinema_fullbleed') {
    // Sleek 6px edge-to-edge top progress bar
    const overallFrac = (sceneIdx + sceneFrac) / totalScenes;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = T.accent;
    ctx.fillRect(0, 0, W * overallFrac, 8);

    // Subtle minimal top-left watermark (no pill border)
    ctx.save();
    ctx.globalAlpha = 0.85;
    if (LOGO_IMG && LOGO_IMG.complete && LOGO_IMG.naturalWidth > 0) {
      ctx.drawImage(LOGO_IMG, 52, 42, 44, 44);
    }
    ctx.font = '800 26px ' + FONT_FAM;
    ctx.fillStyle = (isSketch && !scene.use_broll && !SCENE_ART_IMGS[sceneIdx]) ? T.textMain : '#FFFFFF';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('CLARITY60 TH', 108, 65);
    ctx.restore();

    // Left-aligned bold magazine headline with vertical accent stripe
    ctx.save();
    ctx.translate(64, 1135 + hSlideY);
    ctx.fillStyle = T.accent;
    roundRectPath(ctx, 0, -48, 10, 148, 5);
    ctx.fill();
    ctx.font = '700 24px ' + FONT_FAM;
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(beatLabel.toUpperCase(), 28, -32);
    ctx.font = '900 58px ' + FONT_FAM;
    const hLines = wrapTextLines(ctx, scene.headline || '', 910).slice(0, 2);
    hLines.forEach((ln, idx) => {
      ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 18;
      ctx.fillStyle = (isSketch && !scene.use_broll) ? T.textMain : '#FFFFFF';
      ctx.fillText(ln, 28, 24 + idx * 70);
      ctx.shadowBlur = 0;
    });
    ctx.restore();

    // Clean floating cinematic subtitles (NO black pill box!)
    if (activeChunk && activeChunk.text) {
      ctx.save();
      ctx.translate(W / 2, 1445);
      ctx.scale(popScale, popScale);
      ctx.font = '900 50px ' + FONT_FAM;
      const subLines = wrapTextLines(ctx, activeChunk.text, 940).slice(0, 2);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      subLines.forEach((ln, idx) => {
        const ly = (idx - (subLines.length - 1) / 2) * 64;
        ctx.lineWidth = 10;
        ctx.strokeStyle = 'rgba(4, 8, 20, 0.88)';
        ctx.lineJoin = 'round';
        ctx.strokeText(ln, 0, ly);
        ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#FDE047';
        ctx.fillText(ln, 0, ly);
      });
      ctx.restore();
    }
    return;
  }

  // ── ARCH 2: CREATOR SPLIT (52/48 Split-Screen starring HIS real character!) ──
  if (arch === 'creator_split') {
    // Bottom Studio Host Panel (y: 1005..1920)
    ctx.save();
    const pGrad = ctx.createLinearGradient(0, 1005, 0, H);
    pGrad.addColorStop(0, T.bgMid);
    pGrad.addColorStop(1, T.bgBot);
    ctx.fillStyle = pGrad;
    roundRectPath(ctx, 0, 1005, W, H - 1005, 44);
    ctx.fill();
    ctx.strokeStyle = T.accent;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(44, 1007); ctx.lineTo(W - 44, 1007); ctx.stroke();
    ctx.restore();

    // Creator Host Character standing proudly on left side of lower panel
    drawCartoonMascot(ctx, 215, 1345, 0.86, localT, scene.mood || 'happy', true);

    // Right side: Beat tag + Headline + Speech Subtitle
    ctx.save();
    ctx.translate(415, 1090 + hSlideY * 0.5);
    ctx.font = '800 24px ' + FONT_FAM;
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('● ' + beatLabel, 0, 0);

    ctx.font = '900 46px ' + FONT_FAM;
    ctx.fillStyle = T.textMain;
    const hLines = wrapTextLines(ctx, scene.headline || '', 600).slice(0, 2);
    hLines.forEach((ln, idx) => {
      ctx.fillText(ln, 0, 56 + idx * 58);
    });
    ctx.restore();

    if (activeChunk && activeChunk.text) {
      ctx.save();
      ctx.translate(415, 1330);
      ctx.scale(popScale, popScale);
      ctx.font = '800 40px ' + FONT_FAM;
      const subLines = wrapTextLines(ctx, activeChunk.text, 580).slice(0, 3);
      const boxH = Math.max(120, subLines.length * 52 + 46);
      drawCard(ctx, 0, 0, 610, boxH, 26, T.cardBg, T.accent2, 3, true);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      subLines.forEach((ln, idx) => {
        ctx.fillStyle = idx === 0 ? T.textMain : T.accent;
        ctx.fillText(ln, 28, 36 + idx * 50);
      });
      ctx.restore();
    }

    // Minimal top progress bar
    const overallFrac = (sceneIdx + sceneFrac) / totalScenes;
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = T.accent;
    ctx.fillRect(0, 0, W * overallFrac, 8);
    return;
  }

  // ── ARCH 3: MAGAZINE EDITORIAL (Asymmetric Print Style — Headline at TOP, big chapter number!) ──
  if (arch === 'magazine_editorial') {
    const chNum = String(sceneIdx + 1).padStart(2, '0');
    // Giant faded editorial chapter numeral top-left
    ctx.save();
    ctx.font = '900 175px Georgia, serif';
    ctx.fillStyle = T.accent;
    ctx.globalAlpha = 0.22;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(chNum, 48, 42);
    ctx.restore();

    // Editorial top headline (moved to TOP instead of bottom!)
    ctx.save();
    ctx.translate(64, 150 + hSlideY * 0.5);
    ctx.font = '800 24px ' + FONT_FAM;
    ctx.fillStyle = T.accent;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('CLARITY60 EDITORIAL  •  ' + beatLabel, 0, -28);
    ctx.font = '900 56px ' + FONT_FAM;
    ctx.fillStyle = (isSketch && !scene.use_broll) ? T.textMain : '#FFFFFF';
    const hLines = wrapTextLines(ctx, scene.headline || '', 940).slice(0, 2);
    hLines.forEach((ln, idx) => {
      ctx.fillText(ln, 0, 30 + idx * 68);
    });
    // Crisp horizontal divider rule
    ctx.fillStyle = T.accent;
    ctx.fillRect(0, 30 + hLines.length * 68 - 10, 180, 6);
    ctx.restore();

    // Minimalist left-striped editorial subtitle bar at bottom (NO black pill, NO waveform!)
    if (activeChunk && activeChunk.text) {
      ctx.save();
      ctx.translate(64, 1390);
      ctx.scale(popScale, popScale);
      ctx.font = '800 44px ' + FONT_FAM;
      const subLines = wrapTextLines(ctx, activeChunk.text, 880).slice(0, 2);
      const boxH = subLines.length === 1 ? 104 : 162;
      drawCard(ctx, 0, 0, 952, boxH, 16, T.cardBg, T.cardBorder, 2, true);
      ctx.fillStyle = T.accent;
      ctx.fillRect(0, 0, 12, boxH);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      subLines.forEach((ln, idx) => {
        ctx.fillStyle = T.textMain;
        ctx.fillText(ln, 38, (boxH / 2) + (idx - (subLines.length - 1) / 2) * 56);
      });
      ctx.restore();
    }
    return;
  }

  // ── ARCH 4: SOCIAL REEL POP (Viral TikTok/Reels — Creator PiP Bubble + Highlighter Subtitles!) ──
  if (arch === 'social_reel_pop') {
    // Circular Creator PiP Avatar Badge top-left with pulsing ring
    ctx.save();
    ctx.translate(118, 126);
    const ringPulse = 64 + Math.sin(globalT * 6) * 5;
    ctx.beginPath(); ctx.arc(0, 0, ringPulse, 0, Math.PI * 2);
    ctx.strokeStyle = T.accent; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fillStyle = T.cardBg; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.clip();
    if (CREATOR_IMG && CREATOR_IMG.complete && CREATOR_IMG.naturalWidth > 0) {
      ctx.drawImage(CREATOR_IMG, -56, -54, 112, 112);
    } else if (LOGO_IMG && LOGO_IMG.complete && LOGO_IMG.naturalWidth > 0) {
      ctx.drawImage(LOGO_IMG, -54, -54, 108, 108);
    }
    ctx.restore();
    ctx.restore();

    // Floating topic pill beside Creator PiP
    ctx.save();
    ctx.font = '800 28px ' + FONT_FAM;
    const hShort = String(scene.headline || beatLabel).slice(0, 26);
    const pillW = Math.min(760, ctx.measureText(hShort).width + 54);
    drawCard(ctx, 194, 94, pillW, 64, 32, 'rgba(10, 15, 30, 0.78)', T.accent, 3, true);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(hShort, 220, 127);
    ctx.restore();

    // Viral Highlighter-Marker Karaoke Subtitles (tilted marker strips!)
    if (activeChunk && activeChunk.text) {
      ctx.save();
      ctx.translate(W / 2, 1390);
      ctx.rotate(-0.018);
      ctx.scale(popScale, popScale);
      ctx.font = '900 50px ' + FONT_FAM;
      const subLines = wrapTextLines(ctx, activeChunk.text, 880).slice(0, 2);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      subLines.forEach((ln, idx) => {
        const lw = ctx.measureText(ln).width + 48;
        const ly = (idx - (subLines.length - 1) / 2) * 76;
        roundRectPath(ctx, -lw / 2, ly - 34, lw, 68, 16);
        ctx.fillStyle = idx === 0 ? T.accent : '#FFFFFF';
        ctx.fill();
        ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#0F172A';
        ctx.fillText(ln, 0, ly + 2);
      });
      ctx.restore();
    }
    return;
  }

  // ── ARCH 5: INFOGRAPHIC PRO (Refined Data Dashboard — only 1 of 5 layouts with waveform) ──
  const padX = 56, gap = 12;
  const segW = (W - padX * 2 - gap * (totalScenes - 1)) / totalScenes;
  for (let i = 0; i < totalScenes; i++) {
    const sx = padX + i * (segW + gap);
    roundRectPath(ctx, sx, 46, segW, 10, 5);
    ctx.fillStyle = isSketch ? 'rgba(30,41,59,0.16)' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    let fillFrac = i < sceneIdx ? 1 : (i === sceneIdx ? sceneFrac : 0);
    if (fillFrac > 0) {
      roundRectPath(ctx, sx, 46, Math.max(8, segW * fillFrac), 10, 5);
      ctx.fillStyle = T.accent;
      ctx.fill();
    }
  }

  drawCard(ctx, 56, 82, 270, 56, 28, T.cardBg, T.cardBorder, 2, false);
  if (LOGO_IMG && LOGO_IMG.complete && LOGO_IMG.naturalWidth > 0) {
    ctx.drawImage(LOGO_IMG, 68, 88, 44, 44);
  }
  ctx.font = '800 26px ' + FONT_FAM;
  ctx.fillStyle = T.textMain;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Clarity60 TH', 120, 111);

  ctx.font = '800 24px ' + FONT_FAM;
  const bW = Math.min(340, ctx.measureText(beatLabel).width + 52);
  drawCard(ctx, W - 56 - bW, 82, bW, 56, 28, T.accent, null, 0, false);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText(beatLabel, W - 56 - bW / 2, 111);

  ctx.save();
  ctx.translate(W / 2, 1085 + hSlideY);
  ctx.scale(0.92 + 0.08 * hEnter, 0.92 + 0.08 * hEnter);
  ctx.font = '900 58px ' + FONT_FAM;
  const hLines = wrapTextLines(ctx, scene.headline || '', 930).slice(0, 2);
  hLines.forEach((ln, idx) => {
    const ly = idx * 72;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (!isSketch) { ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 16; }
    ctx.fillStyle = idx === 0 ? T.textMain : T.accent;
    ctx.fillText(ln, 0, ly);
    ctx.shadowBlur = 0;
  });
  ctx.restore();

  if (activeChunk && activeChunk.text) {
    ctx.save();
    ctx.translate(W / 2, 1410);
    ctx.scale(popScale, popScale);
    ctx.font = '800 46px ' + FONT_FAM;
    const subLines = wrapTextLines(ctx, activeChunk.text, 900).slice(0, 2);
    const boxH = subLines.length === 1 ? 104 : 164;
    const maxLineW = Math.max(...subLines.map((l) => ctx.measureText(l).width), 280);
    const boxW = Math.min(970, maxLineW + 76);
    drawCard(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 28, T.subBg, T.accent, 3, true);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    subLines.forEach((ln, idx) => {
      const ly = (idx - (subLines.length - 1) / 2) * 58;
      ctx.fillStyle = idx === 0 ? '#FFFFFF' : '#FDE047';
      ctx.fillText(ln, 0, ly);
    });
    ctx.restore();
  }

  const bars = 24, barGap = 14;
  const startX = (W - (bars * 8 + (bars - 1) * barGap)) / 2;
  for (let i = 0; i < bars; i++) {
    const distCenter = 1 - Math.abs(i - bars / 2) / (bars / 2);
    const amp = 10 + (Math.abs(Math.sin(globalT * 9.5 + i * 0.7)) * 34 + Math.abs(Math.cos(globalT * 5.3 - i * 0.4)) * 16) * (0.4 + 0.6 * distCenter);
    roundRectPath(ctx, startX + i * (8 + barGap), 1590 - amp / 2, 8, amp, 4);
    ctx.fillStyle = i % 2 === 0 ? T.accent : T.accent2;
    ctx.globalAlpha = 0.85;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ─── v5.0 Signature Brand Intro (2.0s) & Signature Outro (3.5s) ──────────────
const INTRO_DUR = Number(SPEC.introDur ?? 2.0);
const OUTRO_DUR = Number(SPEC.outroDur ?? 3.5);
const CONTENT_DUR = SCENES.reduce((a, s) => a + (s.duration || 10), 0);

function drawPrismLogo(c, cx, cy, size, rot = 0) {
  c.save();
  c.translate(cx, cy);
  c.rotate(rot);
  if (LOGO_IMG && LOGO_IMG.complete && LOGO_IMG.naturalWidth > 0) {
    const r = size * 0.66;
    c.save();
    c.shadowColor = 'rgba(245, 158, 11, 0.55)';
    c.shadowBlur = Math.max(18, size * 0.16);
    c.drawImage(LOGO_IMG, -r, -r, r * 2, r * 2);
    c.restore();
    c.restore();
    return;
  }
  // Outer glow ring
  c.beginPath();
  c.arc(0, 0, size * 0.62, 0, Math.PI * 2);
  c.strokeStyle = isSketch ? '#1E293B' : '#FFFFFF';
  c.lineWidth = Math.max(4, size * 0.045);
  c.stroke();
  // Golden triangle prism
  c.beginPath();
  c.moveTo(0, -size * 0.42);
  c.lineTo(size * 0.38, size * 0.28);
  c.lineTo(-size * 0.38, size * 0.28);
  c.closePath();
  c.strokeStyle = T.accent;
  c.lineWidth = Math.max(5, size * 0.055);
  c.lineJoin = 'round';
  c.stroke();
  // Inner prism triangle
  c.beginPath();
  c.moveTo(0, -size * 0.22);
  c.lineTo(size * 0.2, size * 0.16);
  c.lineTo(-size * 0.2, size * 0.16);
  c.closePath();
  c.fillStyle = T.accent;
  c.globalAlpha = 0.28;
  c.fill();
  c.globalAlpha = 1;
  c.restore();
}

function drawSignatureIntro(t) {
  drawBackground(t);
  const p = clamp(t / Math.max(0.1, INTRO_DUR));
  const logoPop = easeOutBack(clamp(t / 0.55));
  const titlePop = easeOutBack(clamp((t - 0.22) / 0.55));
  const exitAlpha = t > INTRO_DUR - 0.28 ? clamp((INTRO_DUR - t) / 0.28) : 1;

  ctx.save();
  ctx.globalAlpha = exitAlpha;

  // Expanding shockwave ring behind cartoon host
  ctx.beginPath();
  ctx.arc(W / 2, 695, 130 + easeOutQuart(p) * 340, 0, Math.PI * 2);
  ctx.strokeStyle = isSketch ? 'rgba(234,88,12,' + (1 - p) * 0.42 + ')' : 'rgba(245,158,11,' + (1 - p) * 0.52 + ')';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Glowing Clarity60 Prism Logo above host
  ctx.save();
  ctx.translate(W / 2, 340);
  ctx.scale(logoPop, logoPop);
  drawPrismLogo(ctx, 0, 0, 165, (1 - easeOutCubic(clamp(t / 0.6))) * -0.35);
  ctx.restore();

  // Animated 2D Cartoon Host (Eureka / Happy Pose)
  drawCartoonMascot(ctx, W / 2, 695, 1.18 * logoPop, t, 'eureka', true);

  // Brand Tag Pill
  ctx.save();
  ctx.translate(W / 2, 955);
  ctx.scale(titlePop, titlePop);
  drawCard(ctx, -250, -32, 500, 64, 32, T.accent, null, 0, true);
  ctx.font = '900 30px ' + FONT_FAM;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('CLARITY60 TH • เข้าใจใน 60 วิ', 0, 2);
  ctx.restore();

  // Episode Title Flash
  ctx.save();
  ctx.translate(W / 2, 1175 + (1 - easeOutCubic(clamp((t - 0.25) / 0.5))) * 45);
  ctx.scale(titlePop, titlePop);
  ctx.font = '900 68px ' + FONT_FAM;
  ctx.fillStyle = T.textMain;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tLines = wrapTextLines(ctx, SPEC.title || 'Clarity60 TH', 920).slice(0, 3);
  tLines.forEach((ln, idx) => {
    ctx.fillStyle = idx === 1 ? T.accent : T.textMain;
    ctx.fillText(ln, 0, (idx - (tLines.length - 1) / 2) * 86);
  });
  ctx.restore();

  ctx.restore();
}

function drawSocialIcon(c, kind, cx, cy, r) {
  c.save();
  c.translate(cx, cy);
  if (kind === 'fb') {
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
    c.fillStyle = '#1877F2'; c.fill();
    c.font = '900 ' + Math.round(r * 1.45) + 'px sans-serif';
    c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('f', 1, 3);
  } else if (kind === 'ig') {
    const ig = c.createLinearGradient(-r, r, r, -r);
    ig.addColorStop(0, '#F58529'); ig.addColorStop(0.5, '#DD2A7B'); ig.addColorStop(1, '#8134AF');
    roundRectPath(c, -r, -r, r * 2, r * 2, r * 0.55);
    c.fillStyle = ig; c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = Math.max(3, r * 0.14);
    roundRectPath(c, -r * 0.56, -r * 0.56, r * 1.12, r * 1.12, r * 0.3); c.stroke();
    c.beginPath(); c.arc(0, 0, r * 0.28, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(r * 0.35, -r * 0.35, r * 0.08, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill();
  } else if (kind === 'tt') {
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
    c.fillStyle = '#0F172A'; c.fill();
    c.lineWidth = 3; c.strokeStyle = '#25F4EE'; c.stroke();
    c.font = '900 ' + Math.round(r * 1.2) + 'px sans-serif';
    c.fillStyle = '#FE2C55'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('♪', 2, 2);
    c.fillStyle = '#FFFFFF';
    c.fillText('♪', -1, 0);
  } else if (kind === 'yt') {
    roundRectPath(c, -r * 1.15, -r * 0.82, r * 2.3, r * 1.64, r * 0.42);
    c.fillStyle = '#FF0000'; c.fill();
    c.beginPath();
    c.moveTo(-r * 0.32, -r * 0.38);
    c.lineTo(r * 0.45, 0);
    c.lineTo(-r * 0.32, r * 0.38);
    c.closePath();
    c.fillStyle = '#FFFFFF'; c.fill();
  }
  c.restore();
}

function drawSignatureOutro(localT) {
  drawBackground(CONTENT_DUR + INTRO_DUR + localT);
  const pop = easeOutBack(clamp(localT / 0.5));

  // Top Prism Logo + Friendly Mascot
  ctx.save();
  ctx.translate(W / 2, 250);
  ctx.scale(pop, pop);
  drawPrismLogo(ctx, 0, 0, 140, Math.sin(localT * 1.5) * 0.12);
  ctx.restore();

  drawCartoonMascot(ctx, W / 2, 575, 0.96 * pop, localT, 'happy', false);

  // Follow Title
  ctx.save();
  ctx.translate(W / 2, 915);
  ctx.scale(pop, pop);
  ctx.font = '900 54px ' + FONT_FAM;
  ctx.fillStyle = T.textMain;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('ติดตามความรู้ดีๆ ได้ทุกช่องทาง', 0, 0);
  ctx.font = '700 32px ' + FONT_FAM;
  ctx.fillStyle = T.accent;
  ctx.fillText('เข้าใจชีวิตให้ชัดขึ้นทุกวันกับ Clarity60 TH', 0, 56);
  ctx.restore();

  // Official 2x2 Brand Social Channels Grid (FB, IG, TikTok, YouTube — ZERO LINE!)
  const channels = [
    { kind: 'fb', plat: 'Facebook', name: 'Clarity60 TH', col: '#1877F2' },
    { kind: 'ig', plat: 'Instagram', name: '@clarity60th', col: '#DD2A7B' },
    { kind: 'tt', plat: 'TikTok', name: '@clarity60.th', col: '#25F4EE' },
    { kind: 'yt', plat: 'YouTube', name: 'Clarity60 TH', col: '#FF0000' },
  ];

  channels.forEach((ch, idx) => {
    const colIdx = idx % 2;
    const rowIdx = Math.floor(idx / 2);
    const delay = 0.12 + idx * 0.1;
    const sc = easeOutBack(clamp((localT - delay) / 0.45));
    const bx = colIdx === 0 ? 305 : 775;
    const by = rowIdx === 0 ? 1135 : 1315;

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(sc, sc);
    drawCard(ctx, -215, -68, 430, 136, 28, T.cardBg, ch.col, 4, true);
    drawSocialIcon(ctx, ch.kind, -145, 0, 34);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '700 24px ' + FONT_FAM;
    ctx.fillStyle = T.textSub;
    ctx.fillText(ch.plat, -88, -22);
    ctx.font = '900 34px ' + FONT_FAM;
    ctx.fillStyle = T.textMain;
    ctx.fillText(ch.name, -88, 20);
    ctx.restore();
  });

  // Subtle bottom bookmark/basket reminder
  const ctaPop = easeOutBack(clamp((localT - 0.55) / 0.45));
  ctx.save();
  ctx.translate(W / 2, 1495);
  ctx.scale(ctaPop, ctaPop);
  drawCard(ctx, -370, -44, 740, 88, 44, T.accent, '#FFFFFF', 3, true);
  ctx.font = '900 32px ' + FONT_FAM;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('กดเซฟเก็บไว้ดูซ้ำ • แชร์ให้คนที่คุณรักได้เลยครับ', 0, 2);
  ctx.restore();
}

function drawCinematicVignette() {
  if (!isSketch) {
    const vg = ctx.createRadialGradient(W / 2, H / 2, 540, W / 2, H / 2, 1280);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(2,6,18,0.52)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }
}

// ─── Main Deterministic Frame Renderer (v5.0 Signature Edition) ──────────────
window.renderFrame = function(globalT, overlayOnly = false) {
  ctx.clearRect(0, 0, W, H);

  // 1. Signature Brand Intro Bumper
  if (!overlayOnly && INTRO_DUR > 0 && globalT < INTRO_DUR) {
    drawSignatureIntro(globalT);
    drawCinematicVignette();
    return;
  }

  // 2. Signature Brand Outro Card
  const contentT = Math.max(0, globalT - INTRO_DUR);
  if (!overlayOnly && OUTRO_DUR > 0 && contentT >= CONTENT_DUR) {
    drawSignatureOutro(contentT - CONTENT_DUR);
    drawCinematicVignette();
    return;
  }

  // 3. Locate active storytelling scene
  let acc = 0;
  let activeIdx = SCENES.length - 1;
  let localT = 0;
  for (let i = 0; i < SCENES.length; i++) {
    const d = SCENES[i].duration || 10;
    if (contentT < acc + d || i === SCENES.length - 1) {
      activeIdx = i;
      localT = Math.max(0, contentT - acc);
      break;
    }
    acc += d;
  }
  const scene = SCENES[activeIdx];
  const dur = scene.duration || 10;

  const isBrollScene = !!(SPEC.hasBrollTrack && scene && scene.use_broll);

  if (!overlayOnly) {
    if (isBrollScene) {
      // Transparent canvas over real Pixabay HD Video B-Roll + cinematic gradient scrims
      const topG = ctx.createLinearGradient(0, 0, 0, 480);
      topG.addColorStop(0, 'rgba(6, 10, 22, 0.78)');
      topG.addColorStop(1, 'rgba(6, 10, 22, 0.0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, 0, W, 480);

      const botG = ctx.createLinearGradient(0, 1020, 0, H);
      botG.addColorStop(0, 'rgba(6, 10, 22, 0.0)');
      botG.addColorStop(0.35, 'rgba(6, 10, 22, 0.72)');
      botG.addColorStop(1, 'rgba(6, 10, 22, 0.94)');
      ctx.fillStyle = botG;
      ctx.fillRect(0, 1020, W, H - 1020);

      // Sleek kinetic callout card floating cleanly over the real video without hiding it
      const callout = scene.stat || scene.visual_badge || '';
      if (callout) {
        const pop = easeOutBack(clamp((localT - 0.12) / 0.42));
        ctx.save();
        ctx.translate(W / 2, 310);
        ctx.scale(pop, pop);
        drawCard(ctx, -380, -64, 760, 128, 32, 'rgba(10, 16, 34, 0.78)', T.accent, 4, true);
        ctx.font = '800 40px ' + FONT_FAM;
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const cLines = wrapTextLines(ctx, String(callout), 690).slice(0, 2);
        cLines.forEach((ln, idx) => {
          ctx.fillText(ln, 0, (idx - (cLines.length - 1) / 2) * 46);
        });
        ctx.restore();
      }
    } else {
      drawBackground(globalT);
      // Cinema Camera Motion: smooth slow push-in + subtle horizontal drift + transition slide
      const sProg = clamp(localT / Math.max(0.5, dur));
      const enterSlide = (1 - easeOutQuart(clamp(localT / 0.35))) * 55;
      const fadeOut = dur - localT < 0.22 ? clamp((dur - localT) / 0.22) : 1;
      const camScale = 1.0 + 0.035 * sProg;
      const camPanX = (activeIdx % 2 === 0 ? 1 : -1) * (sProg - 0.5) * 24;

      ctx.save();
      ctx.globalAlpha = fadeOut;
      ctx.translate(W / 2 + camPanX, 580 + enterSlide);
      ctx.scale(camScale, camScale);
      ctx.translate(-W / 2, -580);
      renderSceneVisual(scene, localT, dur, activeIdx);
      ctx.restore();
      drawCinematicVignette();
    }
  }

  drawMotionHud(scene, activeIdx, localT, dur, globalT);
};

window.renderFrameDataUrl = function(globalT, overlayOnly = false) {
  window.renderFrame(globalT, overlayOnly);
  return (overlayOnly || SPEC.hasBrollTrack) ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.90);
};

// Auto-render preview frame if ?t= is in URL (helpful for local visual inspection)
const params = new URLSearchParams(window.location.search);
if (params.has('t')) {
  window.renderFrame(parseFloat(params.get('t')) || 1.5, params.get('overlay') === '1');
} else {
  window.renderFrame(1.5, false);
}
</script>
</body>
</html>`;
}
