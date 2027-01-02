#!/usr/bin/env node
/**
 * Clarity60 Auto-Studio v3.0 Cinema Pro — Documentary & Visual Edutainment Engine
 * Major Upgrades:
 *  1. Studio-Grade Expressive Human-Like Voiceover:
 *     - Primary: Gemini 3.8 Flash TTS (gemini-3.8-flash-tts / gemini-3.8-flash-lite-tts) with 4 distinct acting personas
 *     - Fallback: Multi-Style Edge-TTS + Broadcast Studio Mastering Chain (EQ + Compressor + Loudnorm -15 LUFS)
 *  2. REAL Moving HD Video B-Roll + Bespoke AI Cinema Artwork (ZERO boring static icon slides!):
 *     - Source A: Pexels HD Vertical Video API (free, copyright-free) when PEXELS_API_KEY is configured
 *     - Source B: Bespoke AI Cinema Artwork via Gemini Image Generation (gemini-3.1-flash-lite-image / gemini-3.1-flash-image)
 *                 with varied dynamic camera choreography (push-in, pan-left, pan-right, pull-back)
 *     - Composited with sleek transparent Netflix/Vox-style editorial overlays + synced subtitles
 *  3. Deep 60-75 Second Documentary Scripts (7 Scenes) with real studies, numbers, and actionable frameworks
 *  4. Audio-Driven Duration Lock (exact ffprobe audioDuration + 1.2s — NEVER cuts off narration!)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { promisify } from 'node:util';
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';
import { renderInfographicHtml, renderCinemaOverlayHtml, renderVideoCoverHtml } from './templates.mjs';
import { buildMotionStudioHtml } from './motion_engine.mjs';

const execFileAsync = promisify(execFile);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';
const VISUAL_SOURCE_MODE = process.env.VISUAL_SOURCE_MODE || 'motion_studio'; // v11.0 Master Pro: custom-designed motion studio (zero stock spam)

// ─── v8.0 Zero-Repeat Visual Diversity Pools ─────────────────────────────────
const V8_THEMES = [
  'midnight_gold',
  'editorial_sketch',
  'emerald_bio',
  'cyber_violet',
  'sunset_amber',
  'minimal_white',
  'crimson_impact',
  'ocean_teal',
];
const V8_STYLES = ['hybrid_studio', 'cinematic_broll', 'editorial_motion'];
const V8_OPENERS = ['eureka_reveal', 'vs_split', 'stat_radar', 'chat_bubble', 'character_story'];
const V9_LAYOUTS = ['cinema_fullbleed', 'creator_split', 'magazine_editorial', 'social_reel_pop', 'infographic_pro'];
const V10_ART_STYLES = [
  {
    id: 'anime_cinema',
    label: 'Anime Cinema',
    prompt: 'Japanese theatrical anime film still in the style of Makoto Shinkai and modern vibrant anime, expressive storytelling scene, luminous dramatic sky and volumetric lighting, crisp anime cel-shading, rich depth',
  },
  {
    id: 'pixar_3d',
    label: '3D Pixar Animation',
    prompt: 'Pixar and Disney style 3D animated movie frame, charming stylized 3D characters and expressive visual metaphors, soft subsurface scattering, warm cinematic rim lighting, shallow depth of field, Octane render',
  },
  {
    id: 'clay_3d',
    label: '3D Claymation Diorama',
    prompt: 'Handcrafted 3D claymation and isometric miniature diorama scene, tactile matte clay textures, playful visual storytelling objects, warm softbox studio lighting, tilt-shift depth of field',
  },
  {
    id: 'cyber_3d',
    label: 'Futuristic 3D Blender',
    prompt: 'Ultra-clean futuristic 3D Blender and Cinema 4D render, glowing translucent glass sculptures, sleek neon volumetric light beams, modern sci-fi visual metaphor, dramatic studio lighting',
  },
  {
    id: 'ghibli_watercolor',
    label: 'Ghibli Storybook Anime',
    prompt: 'Studio Ghibli inspired hand-painted anime watercolor illustration, cozy golden-hour sunlight, lush painterly atmosphere, emotional storytelling artwork, rich color harmony',
  },
  {
    id: 'editorial_3d_sculpt',
    label: '3D Editorial Sculpture',
    prompt: 'High-craft 3D editorial motion-graphics still, floating sculptural 3D conceptual metaphors, smooth matte ceramic and metallic shaders, soft architectural shadows, Apple Keynote visual polish',
  },
];
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FORCE_PHASE = process.env.FORCE_PHASE || 'auto';
const CLIP_LENGTH = process.env.CLIP_LENGTH || 'standard'; // short | standard | deep
const VOICE_STYLE = process.env.VOICE_STYLE || 'auto';     // auto | documentary | podcast_warm | energetic | calm_night
const FORCE_REGENERATE = String(process.env.FORCE_REGENERATE || 'false').toLowerCase() === 'true';
const ENABLE_EN = String(process.env.ENABLE_EN || 'false').toLowerCase() === 'true';
const AMBIENT_MUSIC = String(process.env.AMBIENT_MUSIC || 'true').toLowerCase() !== 'false';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_REPOSITORY = process.env.GITHUB_REPOSITORY || '';
const ARCHIVE_TO_GITHUB = String(process.env.ARCHIVE_TO_GITHUB || 'true').toLowerCase() !== 'false';
const CLEANUP_ONLY = process.argv.includes('--cleanup-only');
const BUCKET = 'clarity60-media';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
if (!CLEANUP_ONLY && !GEMINI_API_KEY) {
  console.error('❌ Missing GEMINI_API_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const VOICE_PERSONAS = {
  documentary: {
    label: 'สารคดีนุ่มลึก (Documentary)',
    geminiVoice: 'Charon',
    style: 'Speak as a captivating, warm, authoritative Thai documentary narrator like Netflix Explained. Natural human breath pauses before key revelations, rich vocal warmth, never robotic.',
    edgeTh: { voice: 'th-TH-NiwatNeural', rate: '-2%', pitch: '-3Hz' },
    edgeEn: { voice: 'en-US-AndrewMultilingualNeural', rate: '-1%', pitch: '-2Hz' },
  },
  podcast_warm: {
    label: 'พอดแคสต์อบอุ่น (Warm Podcast)',
    geminiVoice: 'Aoede',
    style: 'Speak as a warm, friendly, articulate Thai female podcast host sharing an eye-opening insight with a close friend over coffee. Expressive intonation, natural conversational rhythm, genuine human warmth.',
    edgeTh: { voice: 'th-TH-PremwadeeNeural', rate: '+1%', pitch: '+1Hz' },
    edgeEn: { voice: 'en-US-AriaNeural', rate: '+1%', pitch: '+0Hz' },
  },
  energetic: {
    label: 'เล่าเรื่องพลังบวก (Charismatic Host)',
    geminiVoice: 'Puck',
    style: 'Speak as a charismatic, lively Thai edutainment creator. Crisp curiosity hook, upbeat conversational pacing, dynamic emphasis on surprising facts without sounding artificial.',
    edgeTh: { voice: 'th-TH-NiwatNeural', rate: '+5%', pitch: '+2Hz' },
    edgeEn: { voice: 'en-US-AndrewMultilingualNeural', rate: '+4%', pitch: '+2Hz' },
  },
  calm_night: {
    label: 'นักจิตวิทยายามค่ำ (Calm Night)',
    geminiVoice: 'Zephyr',
    style: 'Speak in a soothing, gentle, thoughtful late-night Thai psychology storyteller voice. Calm pacing, comforting tone, subtle emotional nuance and natural pauses.',
    edgeTh: { voice: 'th-TH-PremwadeeNeural', rate: '-4%', pitch: '-3Hz' },
    edgeEn: { voice: 'en-US-AriaNeural', rate: '-4%', pitch: '-2Hz' },
  },
};

function pickVoicePersona(slotCode, visualMode, overrideStyle) {
  if (overrideStyle && overrideStyle !== 'auto' && VOICE_PERSONAS[overrideStyle]) {
    return { key: overrideStyle, ...VOICE_PERSONAS[overrideStyle] };
  }
  if (VOICE_STYLE !== 'auto' && VOICE_PERSONAS[VOICE_STYLE]) {
    return { key: VOICE_STYLE, ...VOICE_PERSONAS[VOICE_STYLE] };
  }
  const day = new Date().getUTCDate();
  const pool = visualMode === 'dark'
    ? ['documentary', 'energetic']
    : ['podcast_warm', 'calm_night'];
  const idx = (day + (slotCode === 'VID_2' ? 1 : slotCode === 'VID_3' ? 2 : 0)) % pool.length;
  const key = pool[idx];
  return { key, ...VOICE_PERSONAS[key] };
}

function getBangkokDateStr(offsetDays = 0) {
  const now = new Date();
  const bkkMs = now.getTime() + 7 * 60 * 60 * 1000 + offsetDays * 86400 * 1000;
  return new Date(bkkMs).toISOString().slice(0, 10);
}

function diffDays(dateA, dateB) {
  const a = new Date(`${dateA}T00:00:00Z`);
  const b = new Date(`${dateB}T00:00:00Z`);
  return Math.floor((b - a) / 86400000);
}

async function callGeminiJson(prompt) {
  const models = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];
  let lastErr = null;
  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.85,
              maxOutputTokens: 6144,
            },
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
        return JSON.parse(cleaned);
      } catch (err) {
        lastErr = err;
        console.warn(`⚠️ Gemini JSON (${model} try ${attempt}) failed: ${err.message}`);
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }
  }
  throw new Error(`Gemini JSON failed on all models: ${lastErr?.message}`);
}

/**
 * Tier 1: Gemini 3.8 Studio Expressive TTS -> Tier 2: Multi-Style Edge-TTS
 * Always outputs a broadcast-mastered WAV/MP3 + subtitle timing JSON
 */
async function generateStudioVoice(text, lang, persona, workDir, prefix) {
  const rawAudioPath = path.join(workDir, `${prefix}_raw.wav`);
  const masteredMp3 = path.join(workDir, `${prefix}.mp3`);
  const subsJsonPath = path.join(workDir, `${prefix}_subs.json`);

  // Attempt Tier 1: Gemini 3.8 Studio Expressive TTS
  const ttsModels = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
  for (const ttsModel of ttsModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${ttsModel}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{
              text,
              speechMetadata: { style: persona.style },
            }],
          }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: persona.geminiVoice },
              },
            },
          },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 220)}`);
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);
      if (!audioPart) throw new Error('No inline audio returned');

      const buf = Buffer.from(audioPart.inlineData.data, 'base64');
      if (buf.length < 4000) throw new Error('Audio buffer too small');
      await fs.writeFile(rawAudioPath, buf);

      // Apply Studio Condenser Broadcast EQ + Compressor + Loudnorm
      await execFileAsync('ffmpeg', [
        '-y', '-i', rawAudioPath,
        '-af', 'highpass=f=75,equalizer=f=180:t=q:w=1.2:g=2.0,equalizer=f=3400:t=q:w=1.4:g=1.6,acompressor=threshold=-18dB:ratio=2.6:attack=12:release=120,loudnorm=I=-15:TP=-1.2:LRA=9',
        '-c:a', 'libmp3lame', '-b:a', '192k',
        masteredMp3,
      ], { timeout: 120000 });

      await fs.writeFile(subsJsonPath, '[]', 'utf8');
      console.log(`🎙️ Studio Voice (${ttsModel} / ${persona.geminiVoice} - ${persona.label}) generated!`);
      return { mp3Path: masteredMp3, subsJsonPath, engine: ttsModel };
    } catch (err) {
      console.warn(`⚠️ Gemini TTS (${ttsModel}) fallback: ${err.message}`);
    }
  }

  // Tier 2 Fallback: Multi-Style Edge-TTS + Studio Mastering
  const txtPath = path.join(workDir, `${prefix}.txt`);
  const edgeRawMp3 = path.join(workDir, `${prefix}_edge_raw.mp3`);
  await fs.writeFile(txtPath, text, 'utf8');
  const ep = lang === 'th' ? persona.edgeTh : persona.edgeEn;

  await execFileAsync('python3', [
    path.resolve('scripts/tts_edge.py'),
    txtPath, ep.voice, ep.rate, edgeRawMp3, subsJsonPath, ep.pitch,
  ], { timeout: 120000 });

  await execFileAsync('ffmpeg', [
    '-y', '-i', edgeRawMp3,
    '-af', 'highpass=f=75,equalizer=f=180:t=q:w=1.2:g=2.4,equalizer=f=3200:t=q:w=1.4:g=1.8,acompressor=threshold=-18dB:ratio=2.8:attack=12:release=120,loudnorm=I=-15:TP=-1.2:LRA=9',
    '-c:a', 'libmp3lame', '-b:a', '192k',
    masteredMp3,
  ], { timeout: 120000 });

  console.log(`🎙️ Mastered Edge-TTS (${ep.voice} / ${persona.label}) generated!`);
  return { mp3Path: masteredMp3, subsJsonPath, engine: 'edge-tts-mastered' };
}

/**
 * Fetch REAL HD Vertical Stock Video from Pexels (100% Free, Commercial-OK, Zero Copyright Claims)
 */
async function fetchPixabayVideo(query, outMp4, usedIds = new Set()) {
  if (!PIXABAY_API_KEY) return null;
  const words = String(query || '').replace(/[^a-zA-Z0-9\s]/g, '').trim().split(/\s+/).filter(Boolean);
  const candidates = [];
  if (words.length >= 2) candidates.push(words.slice(0, 2).join(' '));
  if (words.length >= 1) candidates.push(words[0]);
  candidates.push('abstract light', 'nature sky', 'city night');

  for (const q of candidates) {
    try {
      const url = `https://pixabay.com/api/videos/?key=${encodeURIComponent(PIXABAY_API_KEY)}&q=${encodeURIComponent(q)}&safesearch=true&per_page=10`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const hits = (data?.hits || []).filter((h) => !usedIds.has(h.id));
      if (!hits.length) continue;
      hits.sort((a, b) => {
        const aVert = (a.videos?.medium?.height || 0) > (a.videos?.medium?.width || 0) ? 1 : 0;
        const bVert = (b.videos?.medium?.height || 0) > (b.videos?.medium?.width || 0) ? 1 : 0;
        if (bVert !== aVert) return bVert - aVert;
        return Math.random() - 0.5;
      });
      for (const h of hits) {
        const pick = h.videos?.medium?.url || h.videos?.large?.url || h.videos?.small?.url;
        if (!pick) continue;
        const vidRes = await fetch(pick);
        if (!vidRes.ok) continue;
        const arr = Buffer.from(await vidRes.arrayBuffer());
        if (arr.length > 80000) {
          await fs.writeFile(outMp4, arr);
          usedIds.add(h.id);
          return outMp4;
        }
      }
    } catch (err) {
      console.warn(`⚠️ Pixabay fetch warning (${q}): ${err.message}`);
    }
  }
  return null;
}

/**
 * Generate Bespoke AI Cinema Artwork via Gemini Image Models (works with existing GEMINI_API_KEY!)
 */
let geminiImageQuotaExhausted = false;
async function generateGeminiVisual(imagePrompt, aspectRatio, outPath) {
  const imgModels = ['gemini-3.1-flash-lite-image', 'gemini-3.1-flash-image', 'gemini-2.5-flash-image'];
  const fullPrompt = `${imagePrompt}. Vertical 9:16 cinematic composition, visually captivating focal subject in the upper-center area, clean breathing room near the bottom for subtitles, strictly text-free, no words, no letters, no numbers, no watermarks, no UI overlays.`;

  for (const model of imgModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: fullPrompt }] }],
          generationConfig: {
            responseModalities: ['IMAGE'],
            imageConfig: { aspectRatio },
          },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p?.inlineData?.data);
      if (!imgPart) throw new Error('No image data');
      const buf = Buffer.from(imgPart.inlineData.data, 'base64');
      await fs.writeFile(outPath, buf);
      return { path: outPath, mime: imgPart.inlineData.mimeType || 'image/png', source: model };
    } catch (err) {
      console.warn(`⚠️ Gemini Image (${model}) warning: ${err.message}`);
    }
  }
  // Free commercial-safe Flux fallback (Pollinations.ai) when Gemini free-tier image quota is 0
  try {
    const [w, h] = aspectRatio === '16:9' ? [1024, 576] : aspectRatio === '9:16' ? [768, 1344] : [1024, 768];
    const seed = Math.floor(Math.random() * 999999);
    const enc = encodeURIComponent(fullPrompt.slice(0, 420));
    const pollUrl = `https://image.pollinations.ai/prompt/${enc}?width=${w}&height=${h}&seed=${seed}&nologo=true&enhance=true`;
    const res = await fetch(pollUrl, { headers: { 'User-Agent': 'Mozilla/5.0 Clarity60Studio/12.0' } });
    if (res.ok && String(res.headers.get('content-type') || '').startsWith('image/')) {
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 15000) {
        await fs.writeFile(outPath, buf);
        return { path: outPath, mime: res.headers.get('content-type').split(';')[0] || 'image/jpeg', source: 'pollinations_flux' };
      }
    }
  } catch (err) {
    console.warn(`⚠️ Pollinations fallback warning: ${err.message}`);
  }
  return null;
}

async function fetchPixabayFallbackPhoto(query, outPath, usedIds) {
  if (!PIXABAY_API_KEY) return null;
  try {
    const q = encodeURIComponent(String(query || 'abstract mind light').slice(0, 80));
    const url = `https://pixabay.com/api/?key=${encodeURIComponent(PIXABAY_API_KEY)}&q=${q}&image_type=illustration&orientation=vertical&safesearch=true&per_page=10`;
    let res = await fetch(url);
    let data = res.ok ? await res.json() : null;
    let hits = (data && Array.isArray(data.hits)) ? data.hits : [];
    if (hits.length === 0) {
      const url2 = `https://pixabay.com/api/?key=${encodeURIComponent(PIXABAY_API_KEY)}&q=${q}&image_type=photo&orientation=vertical&safesearch=true&per_page=10`;
      res = await fetch(url2);
      data = res.ok ? await res.json() : null;
      hits = (data && Array.isArray(data.hits)) ? data.hits : [];
    }
    const pick = hits.find((h) => !usedIds.has(`photo_${h.id}`)) || hits[0];
    if (!pick || !pick.largeImageURL) return null;
    usedIds.add(`photo_${pick.id}`);
    const imgRes = await fetch(pick.largeImageURL);
    if (!imgRes.ok) return null;
    const buf = Buffer.from(await imgRes.arrayBuffer());
    await fs.writeFile(outPath, buf);
    return { path: outPath, mime: 'image/jpeg', source: 'pixabay_photo' };
  } catch (err) {
    console.warn(`⚠️ Pixabay photo fallback warning: ${err.message}`);
    return null;
  }
}

async function getAudioDuration(mp3Path) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path,
  ]);
  const dur = parseFloat(stdout.trim());
  if (!Number.isFinite(dur) || dur <= 0) throw new Error(`Invalid audio duration: ${stdout}`);
  return dur;
}

function formatAssTime(sec) {
  const s = Math.max(0, sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  const whole = Math.floor(rem);
  const cs = Math.floor((rem - whole) * 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

async function buildAssSubtitles(subsJsonPath, fallbackText, audioDuration, lang, outAssPath) {
  let words = [];
  try { words = JSON.parse(await fs.readFile(subsJsonPath, 'utf8')); } catch { words = []; }

  const fontName = lang === 'th' ? 'Noto Sans Thai' : 'Noto Sans';
  const fontSize = lang === 'th' ? 54 : 52;
  const lines = [];

  if (words.length >= 6) {
    const chunkSize = lang === 'th' ? 5 : 4;
    for (let i = 0; i < words.length; i += chunkSize) {
      const slice = words.slice(i, i + chunkSize);
      const start = slice[0].start;
      const end = Math.max(slice[slice.length - 1].end, start + 0.45);
      const joiner = lang === 'th' ? '' : ' ';
      const text = slice.map((w) => w.text).join(joiner).replace(/\s+/g, ' ').trim();
      if (text) lines.push({ start, end, text });
    }
  } else {
    // Character-weighted natural clause timing for Gemini Studio TTS
    const rawChunks = fallbackText
      .replace(/([.!?…])\s*/g, '$1\n')
      .split(/\n+/)
      .flatMap((seg) => seg.match(/.{1,32}(\s|$)/g) || [seg])
      .map((c) => c.trim())
      .filter(Boolean);

    const totalChars = rawChunks.reduce((acc, c) => acc + Math.max(c.length, 4), 0) || 1;
    let cursor = 0.05;
    for (const chunk of rawChunks) {
      const dur = (Math.max(chunk.length, 4) / totalChars) * Math.max(audioDuration - 0.15, 1);
      lines.push({ start: cursor, end: cursor + dur, text: chunk });
      cursor += dur;
    }
  }

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontName},${fontSize},&H00FFFFFF,&H0000FFFF,&H00000000,&HB0060A12,1,0,0,0,100,100,0,0,3,3,0,2,66,66,270,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const events = lines.map((l) => {
    const safe = l.text.replace(/[{}]/g, '').replace(/\r?\n/g, ' ');
    return `Dialogue: 0,${formatAssTime(l.start)},${formatAssTime(l.end)},Default,,0,0,0,,${safe}`;
  }).join('\n');

  await fs.writeFile(outAssPath, header + events + '\n', 'utf8');
}

async function renderPngFromHtml(browser, html, width, height, outPng, transparent = false) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(140);
  await page.screenshot({ path: outPng, type: 'png', omitBackground: transparent });
  await page.close();
}

/**
 * Cinema Video Assembler:
 * Supports MIXED real HD Pexels moving videos + bespoke AI Cinema Art with 4 varied camera moves
 * + transparent editorial overlays + smooth xfade + synced subtitles + optional ambient soundtrack!
 */
async function buildCinemaVideo({ scenes, mp3Path, assPath, audioDuration, outMp4, ambientMusic = true }) {
  const totalDuration = audioDuration + 1.2; // ZERO audio truncation!
  const n = scenes.length;
  const fadeDur = 0.45;
  const slideDur = (totalDuration + (n - 1) * fadeDur) / n;
  const fps = 30;
  const framesPerSlide = Math.ceil(slideDur * fps) + 2;

  const inputs = [];
  const filterParts = [];
  let inputIdx = 0;

  for (let i = 0; i < n; i++) {
    const sc = scenes[i];
    const bgIdx = inputIdx++;
    const ovIdx = inputIdx++;

    if (sc.bgType === 'video') {
      // Real moving HD B-Roll video looped cleanly & cropped to 1080x1920 with subtle film color grade
      inputs.push('-stream_loop', '-1', '-t', (slideDur + 0.25).toFixed(3), '-i', sc.bgPath);
      filterParts.push(
        `[${bgIdx}:v]fps=${fps},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=contrast=1.05:saturation=1.08:brightness=-0.03,format=yuv420p,setsar=1,trim=duration=${slideDur.toFixed(3)},setpts=PTS-STARTPTS[bg${i}]`
      );
    } else if (sc.bgType === 'image') {
      // Bespoke AI Cinema Artwork with 4 varied camera choreographies (never repetitive zoom-only!)
      inputs.push('-loop', '1', '-t', (slideDur + 0.25).toFixed(3), '-i', sc.bgPath);
      const moveType = i % 4;
      let zpExpr = '';
      if (moveType === 0) {
        // Slow dramatic push-in
        zpExpr = `zoompan=z='min(zoom+0.00045,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${framesPerSlide}:s=1080x1920:fps=${fps}`;
      } else if (moveType === 1) {
        // Smooth horizontal pan left -> right
        zpExpr = `zoompan=z='1.10':x='(iw-iw/zoom)*on/${framesPerSlide}':y='ih/2-(ih/zoom/2)':d=${framesPerSlide}:s=1080x1920:fps=${fps}`;
      } else if (moveType === 2) {
        // Slow cinematic pull-back reveal
        zpExpr = `zoompan=z='max(1.10-0.00045*on,1.0)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${framesPerSlide}:s=1080x1920:fps=${fps}`;
      } else {
        // Smooth horizontal pan right -> left
        zpExpr = `zoompan=z='1.10':x='(iw-iw/zoom)*(1-on/${framesPerSlide})':y='ih/2-(ih/zoom/2)':d=${framesPerSlide}:s=1080x1920:fps=${fps}`;
      }
      filterParts.push(
        `[${bgIdx}:v]scale=1200:2134:force_original_aspect_ratio=increase,crop=1200:2134,${zpExpr},format=yuv420p,setsar=1,trim=duration=${slideDur.toFixed(3)},setpts=PTS-STARTPTS[bg${i}]`
      );
    } else {
      // Fallback solid editorial card
      inputs.push('-loop', '1', '-t', (slideDur + 0.25).toFixed(3), '-i', sc.overlayPath);
      filterParts.push(
        `[${bgIdx}:v]scale=1080:1920,format=yuv420p,setsar=1,trim=duration=${slideDur.toFixed(3)},setpts=PTS-STARTPTS[v${i}]`
      );
      inputIdx--; // no second overlay needed
      continue;
    }

    // Composite transparent editorial overlay PNG directly on top of moving B-Roll / Cinema Art
    inputs.push('-loop', '1', '-t', (slideDur + 0.25).toFixed(3), '-i', sc.overlayPath);
    filterParts.push(
      `[bg${i}][${ovIdx}:v]overlay=0:0:shortest=1,format=yuv420p,trim=duration=${slideDur.toFixed(3)},setpts=PTS-STARTPTS[v${i}]`
    );
  }

  const audioIdx = inputIdx++;
  inputs.push('-i', mp3Path);

  let prevLabel = 'v0';
  for (let i = 1; i < n; i++) {
    const offset = (i * (slideDur - fadeDur)).toFixed(3);
    const nextLabel = i === n - 1 ? 'vxf' : `xf${i}`;
    filterParts.push(`[${prevLabel}][v${i}]xfade=transition=fade:duration=${fadeDur.toFixed(2)}:offset=${offset}[${nextLabel}]`);
    prevLabel = nextLabel;
  }

  const escapedAss = assPath.replace(/\\/g, '/').replace(/:/g, '\\:');
  filterParts.push(`[${prevLabel}]subtitles='${escapedAss}'[vout]`);

  if (ambientMusic) {
    const fadeOutStart = Math.max(0, totalDuration - 1.6).toFixed(2);
    filterParts.push(`[${audioIdx}:a]apad=pad_dur=1.2[voice]`);
    filterParts.push(
      `aevalsrc=0.25*sin(2*PI*130.81*t)+0.20*sin(2*PI*196.00*t)+0.16*sin(2*PI*246.94*t)+0.12*sin(2*PI*293.66*t)*(0.7+0.3*sin(2*PI*0.18*t)):s=44100:d=${totalDuration.toFixed(3)},lowpass=f=360,afade=t=in:st=0:d=1.2,afade=t=out:st=${fadeOutStart}:d=1.5,volume=0.048[amb]`
    );
    filterParts.push(`[voice][amb]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]`);
  } else {
    filterParts.push(`[${audioIdx}:a]apad=pad_dur=1.2[aout]`);
  }

  await execFileAsync('ffmpeg', [
    '-y', ...inputs,
    '-filter_complex', filterParts.join(';'),
    '-map', '[vout]', '-map', '[aout]',
    '-t', totalDuration.toFixed(3),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '23', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart',
    outMp4,
  ], { timeout: 360000 });

  const stat = await fs.stat(outMp4);
  if (stat.size < 50000) throw new Error('Rendered MP4 is unexpectedly small');
  return { totalDuration, sizeMb: Number((stat.size / (1024 * 1024)).toFixed(2)) };
}

async function uploadToStorage(localPath, storagePath, contentType) {
  const fileBuffer = await fs.readFile(localPath);
  const { error } = await supabase.storage.from(BUCKET).upload(storagePath, fileBuffer, { contentType, upsert: true });
  if (error) throw new Error(`Storage upload failed (${storagePath}): ${error.message}`);
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

/**
 * FREE Permanent Cloud Archive via GitHub Releases (uses built-in GITHUB_TOKEN, zero extra secrets!)
 * Stores monthly releases (archive-YYYY-MM) so media stays downloadable forever even after 10-day Supabase cleanup!
 */
async function archiveToGitHubRelease(localPath, assetName, targetDate) {
  if (!ARCHIVE_TO_GITHUB || !GITHUB_TOKEN || !GITHUB_REPOSITORY) return null;
  try {
    const tag = `archive-${targetDate.slice(0, 7)}`;
    const headers = {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    // 1. Get or create monthly archive release
    let release = null;
    const getRes = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/releases/tags/${tag}`, { headers });
    if (getRes.ok) {
      release = await getRes.json();
    } else {
      const createRes = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/releases`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tag_name: tag,
          name: `Clarity60 Permanent Archive (${targetDate.slice(0, 7)})`,
          body: 'Automated permanent media archive for Clarity60 Auto-Studio v5.0 (keeps Supabase Storage lean while preserving all videos & infographics forever).',
          draft: false,
          prerelease: false,
        }),
      });
      if (createRes.ok) release = await createRes.json();
    }
    if (!release?.upload_url) return null;

    // 2. Delete existing asset with same name if regenerating
    const existingAsset = (release.assets || []).find((a) => a.name === assetName);
    if (existingAsset?.id) {
      await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/releases/assets/${existingAsset.id}`, {
        method: 'DELETE',
        headers,
      });
    }

    // 3. Upload file binary to GitHub Release
    const uploadBase = release.upload_url.replace(/\{\?name,label\}$/, '');
    const fileBuf = await fs.readFile(localPath);
    const contentType = assetName.endsWith('.mp4') ? 'video/mp4' : 'image/png';
    const upRes = await fetch(`${uploadBase}?name=${encodeURIComponent(assetName)}`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': contentType },
      body: fileBuf,
    });
    if (!upRes.ok) return null;
    const uploaded = await upRes.json();
    console.log(`📦 Permanent GitHub Archive saved: ${assetName}`);
    return uploaded.browser_download_url || null;
  } catch (err) {
    console.warn(`⚠️ GitHub Archive skipped (${assetName}): ${err.message}`);
    return null;
  }
}

async function runStorageCleanup(retentionDays = 10) {
  const effectiveDays = Math.min(Math.max(Number(retentionDays) || 10, 3), 10);
  const cutoffDate = getBangkokDateStr(-effectiveDays);

  // Step 1: Clean items older than retentionDays (default 10 days)
  const { data: oldRows, error } = await supabase
    .from('clarity60_daily_items')
    .select('id, item_date, slot_code, media_th_path, media_en_path, cover_storage_path')
    .eq('is_archived_media', false)
    .lt('item_date', cutoffDate);

  if (!error && oldRows && oldRows.length > 0) {
    const pathsToDelete = [];
    for (const row of oldRows) {
      if (row.media_th_path) pathsToDelete.push(row.media_th_path);
      if (row.media_en_path) pathsToDelete.push(row.media_en_path);
      if (row.cover_storage_path) pathsToDelete.push(row.cover_storage_path);
    }
    if (pathsToDelete.length > 0) await supabase.storage.from(BUCKET).remove(pathsToDelete);
    await supabase.from('clarity60_daily_items').update({
      is_archived_media: true, media_th_url: null, media_en_url: null, cover_url_th: null, status: 'archived', updated_at: new Date().toISOString(),
    }).in('id', oldRows.map((r) => r.id));
    console.log(`🧹 10-Day Cleanup: Archived ${oldRows.length} items & freed ${pathsToDelete.length} Supabase files.`);
  }

  // Step 2: 820 MB Smart Safety Valve (never hits Supabase 1,000 MB free limit!)
  const { data: activeRows } = await supabase
    .from('clarity60_daily_items')
    .select('id, item_date, media_th_path, media_en_path, cover_storage_path, file_size_mb')
    .eq('is_archived_media', false)
    .order('item_date', { ascending: true });

  if (!activeRows || activeRows.length === 0) return;
  let totalMb = activeRows.reduce((sum, r) => sum + (Number(r.file_size_mb) || 0), 0);
  if (totalMb <= 820) {
    console.log(`💾 Supabase Storage healthy: ${totalMb.toFixed(1)} MB / 1,000 MB`);
    return;
  }

  // Prune oldest active dates until under 740 MB
  const toPruneIds = [];
  const toPrunePaths = [];
  for (const row of activeRows) {
    if (totalMb <= 740) break;
    toPruneIds.push(row.id);
    if (row.media_th_path) toPrunePaths.push(row.media_th_path);
    if (row.media_en_path) toPrunePaths.push(row.media_en_path);
    if (row.cover_storage_path) toPrunePaths.push(row.cover_storage_path);
    totalMb -= (Number(row.file_size_mb) || 0);
  }
  if (toPrunePaths.length > 0) await supabase.storage.from(BUCKET).remove(toPrunePaths);
  if (toPruneIds.length > 0) {
    await supabase.from('clarity60_daily_items').update({
      is_archived_media: true, media_th_url: null, media_en_url: null, cover_url_th: null, status: 'archived', updated_at: new Date().toISOString(),
    }).in('id', toPruneIds);
    console.log(`🛡️ Safety Valve: Freed ${toPrunePaths.length} oldest files -> Storage now ~${totalMb.toFixed(1)} MB (permanent links remain in GitHub Archive!).`);
  }
}

async function pullNextCustomTopic(targetType) {
  try {
    const { data, error } = await supabase
      .from('clarity60_topic_queue').select('*')
      .eq('status', 'pending').eq('target_type', targetType)
      .order('created_at', { ascending: true }).limit(1);
    return (!error && data && data.length > 0) ? data[0] : null;
  } catch { return null; }
}

async function markCustomTopicUsed(queueId, targetDate) {
  if (!queueId) return;
  await supabase.from('clarity60_topic_queue').update({ status: 'used', used_on_date: targetDate }).eq('id', queueId);
}

function pickInfographicLayout(targetDate, slotCode) {
  const layouts = ['magazine_cover', 'myth_vs_fact', 'step_roadmap', 'bento_grid', 'creator_quote_poster', 'checklist_cheatsheet'];
  const dayNum = parseInt(targetDate.slice(-2), 10) || 1;
  const offset = slotCode === 'IMG_2' ? 3 : 0;
  return layouts[(dayNum * 2 + offset) % layouts.length];
}

function getDailySlotPlan(phase) {
  if (phase === 'week1') {
    // Week 1: 2 Infographics + 4 Videos / day
    return [
      { slot_code: 'IMG_1', item_type: 'image', visual_mode: 'sketch', platforms: ['fb', 'ig'] },
      { slot_code: 'IMG_2', item_type: 'image', visual_mode: 'dark', platforms: ['fb', 'ig'] },
      { slot_code: 'VID_1', item_type: 'video', visual_mode: 'dark', platforms: ['fb', 'ig', 'tiktok_th', 'yt_th'] },
      { slot_code: 'VID_2', item_type: 'video', visual_mode: 'sketch', platforms: ['fb', 'ig', 'tiktok_th', 'yt_th'] },
      { slot_code: 'VID_3', item_type: 'video', visual_mode: 'dark', platforms: ['tiktok_th', 'yt_th'] },
      { slot_code: 'VID_4', item_type: 'video', visual_mode: 'sketch', platforms: ['fb', 'tiktok_th', 'yt_th'] },
    ];
  }
  // Week 2+: 4 Infographics + 5 Videos / day
  return [
    { slot_code: 'IMG_1', item_type: 'image', visual_mode: 'dark', platforms: ['fb', 'ig'] },
    { slot_code: 'IMG_2', item_type: 'image', visual_mode: 'sketch', platforms: ['fb', 'ig'] },
    { slot_code: 'IMG_3', item_type: 'image', visual_mode: 'dark', platforms: ['fb', 'ig'] },
    { slot_code: 'IMG_4', item_type: 'image', visual_mode: 'sketch', platforms: ['fb', 'ig'] },
    { slot_code: 'VID_1', item_type: 'video', visual_mode: 'dark', platforms: ['fb', 'ig', 'tiktok_th', 'yt_th'] },
    { slot_code: 'VID_2', item_type: 'video', visual_mode: 'sketch', platforms: ['fb', 'ig', 'tiktok_th', 'yt_th'] },
    { slot_code: 'VID_3', item_type: 'video', visual_mode: 'dark', platforms: ['fb', 'tiktok_th', 'yt_th'] },
    { slot_code: 'VID_4', item_type: 'video', visual_mode: 'sketch', platforms: ['tiktok_th', 'yt_th'] },
    { slot_code: 'VID_5', item_type: 'video', visual_mode: 'dark', platforms: ['fb', 'ig', 'tiktok_th', 'yt_th'] },
  ];
}


// ─── v6.3 Ironclad 4-Layer Zero-Duplicate Guard ──────────────────────────────
const UNIQUE_TOPIC_PILLARS = [
  'Sleep Architecture, Circadian Rhythm & Deep Recovery Science',
  'Cognitive Biases & Hidden Mental Shortcuts in Daily Decisions',
  'Dopamine, Motivation & Overcoming Procrastination Naturally',
  'Behavioral Finance, Money Mindset & Impulse Spending Psychology',
  'Memory Consolidation, Learning Faster & Active Recall Techniques',
  'Focus, Attention Span & Digital Detox Neuroscience',
  'Stress Physiology, Cortisol Control & Nervous System Calm',
  'Social Psychology, First Impressions & Likability Mechanisms',
  'Habit Loops, Atomic Micro-Changes & Willpower Conservation',
  'Gut-Brain Connection, Nutrition Timing & Mental Energy',
  'Body Language, Micro-Expressions & Non-Verbal Influence',
  'Time Perception, Why Years Feel Faster & How to Slow Time',
  'Communication Mastery, Persuasion & Saying No Gracefully',
  'Creativity Science, Shower Thoughts & Default Mode Network',
  'Longevity Habits, Biological Aging & Daily Cellular Repair',
  'Emotional Regulation, Overthinking & Rewiring Negative Self-Talk',
  'Everyday Hidden Physics & Surprising Engineering Behind Daily Objects',
  'Negotiation Psychology, Anchoring & Win-Win Framing',
  'Decision Fatigue, Minimalism & Designing Low-Friction Environments',
  'Exercise Neuroscience, BDNF & How Movement Rewires the Brain',
  'Subconscious Habits, Environmental Cues & Choice Architecture',
  'Confidence Psychology, Imposter Syndrome & Growth Mindset',
  'Eye Health, Light Exposure & Screen Ergonomics Science',
  'Relationship Psychology, Active Listening & Trust Building',
];

function getDayOfYear(dateStr) {
  const [y, m, d] = String(dateStr || '2026-01-01').split('-').map(Number);
  const start = Date.UTC(y || 2026, 0, 1);
  const cur = Date.UTC(y || 2026, (m || 1) - 1, d || 1);
  return Math.max(0, Math.floor((cur - start) / 86400000));
}

const VIRAL_TITLE_FORMULAS = [
  'SHOCK STAT / NUMBER (e.g., "แค่ 15 นาทีนี้ สมองพังไม่รู้ตัว", "70% ของคนเก่งพลาดเรื่องนี้") — NEVER start with กับดัก',
  'RELATABLE QUESTION (e.g., "เคยเดินเข้าห้องแล้วลืมไหม?", "ทำไมยิ่งพัก ยิ่งเหนื่อย?") — NEVER start with กับดัก',
  'MYTH BUSTER (e.g., "เลิกเชื่อเรื่องนอน 8 ชม. ได้แล้ว", "ความจริงเรื่องกาแฟที่คนไม่รู้") — NEVER start with กับดัก',
  'SHARP VS COMPARISON (e.g., "ตื่นตี 5 vs นอนดึก สมองต่างกันยังไง?") — NEVER start with กับดัก',
  'INSTANT RULE / HACK (e.g., "กฎ 2 นาที หยุดผัดวันประกันพรุ่ง", "วิธีรีเซ็ตสมองใน 60 วิ") — NEVER start with กับดัก',
  'PSYCHOLOGY SECRET (e.g., "สัญญาณเงียบที่บอกว่าเขากำลังโกหก", "ทำไมเราชอบคนที่ไม่ชอบเรา?") — NEVER start with กับดัก',
  'SCIENCE DISCOVERY (e.g., "นักวิทย์พบวิธีจำแม่นขึ้น 2 เท่า", "สมองทำอะไรตอนเรากำลังเหม่อ?") — NEVER start with กับดัก',
  'HIDDEN DAILY HABIT (e.g., "นิสัยตอนเช้าที่ขโมยพลังงานทั้งวัน", "อย่าทำสิ่งนี้ก่อนนอนเด็ดขาด") — NEVER start with กับดัก',
];

function isBannedTitlePattern(title) {
  const t = String(title || '').trim();
  return t.includes('กับดัก');
}

function pickUniquePillar(targetDate, slotIndex, attempt = 0) {
  const dayIdx = getDayOfYear(targetDate);
  const idx = (dayIdx * 7 + slotIndex * 5 + attempt * 11) % UNIQUE_TOPIC_PILLARS.length;
  return UNIQUE_TOPIC_PILLARS[idx];
}

const TH_STOP_RE = /(ความลับ|ทำไม|วิธี|เหตุผล|เรื่องจริง|ความจริง|ของ|ที่|ใน|กับ|และ|หรือ|แต่|ได้|ไม่|เรา|คุณ|คน|ให้|ถึง|เป็น|คือ|จะ|จาก|ทุกวัน|อย่างไร|ยังไง|แค่|มาก|กว่า|ต้อง|รู้|ไหม|หรือเปล่า)/g;
const EN_STOP_WORDS = new Set(['the','a','an','of','to','in','on','for','with','and','or','is','are','how','why','what','your','our','you','we','secret','secrets','truth','hidden','brain','mind','life','daily','science','psychology']);

function normalizeThaiCore(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9\s]/g, ' ')
    .replace(TH_STOP_RE, ' ')
    .replace(/\s+/g, '')
    .trim();
}

function makeCharTrigrams(s) {
  const set = new Set();
  if (s.length < 3) { if (s) set.add(s); return set; }
  for (let i = 0; i <= s.length - 3; i++) set.add(s.slice(i, i + 3));
  return set;
}

function extractEnKeywords(str) {
  return new Set(
    String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !EN_STOP_WORDS.has(w))
  );
}

function jaccardSim(setA, setB) {
  if (!setA.size || !setB.size) return 0;
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter++;
  return inter / (setA.size + setB.size - inter);
}

function findDuplicateMatch(candTh, candEn, usedRecords) {
  const normTh = normalizeThaiCore(candTh);
  const triTh = makeCharTrigrams(normTh);
  const kwEn = extractEnKeywords(candEn);
  const rawTh = String(candTh || '').trim().toLowerCase();

  for (const rec of usedRecords) {
    const oldRaw = String(rec.title_th || '').trim().toLowerCase();
    if (rawTh && oldRaw && (rawTh === oldRaw || (rawTh.length >= 10 && (oldRaw.includes(rawTh) || rawTh.includes(oldRaw))))) {
      return { matched: rec.title_th, reason: 'exact/substring TH' };
    }
    const oldNormTh = normalizeThaiCore(rec.title_th);
    if (normTh.length >= 8 && oldNormTh.length >= 8) {
      if (oldNormTh.includes(normTh) || normTh.includes(oldNormTh)) {
        return { matched: rec.title_th, reason: 'core-concept TH' };
      }
      const simTh = jaccardSim(triTh, makeCharTrigrams(oldNormTh));
      if (simTh >= 0.38) {
        return { matched: rec.title_th, reason: `TH similarity ${(simTh * 100).toFixed(0)}%` };
      }
    }
    const oldKwEn = extractEnKeywords(rec.title_en);
    if (kwEn.size >= 2 && oldKwEn.size >= 2) {
      const simEn = jaccardSim(kwEn, oldKwEn);
      if (simEn >= 0.45) {
        return { matched: rec.title_th || rec.title_en, reason: `EN keyword overlap ${(simEn * 100).toFixed(0)}%` };
      }
    }
  }
  return null;
}

async function generateImageSlot(slot, slotIndex, targetDate, phase, usedRecords, browser, workDir) {
  const daySeed = Number(String(targetDate || '').replace(/-/g, '')) || 1;
  const customTopic = await pullNextCustomTopic('image');
  const trendTopic = null;
  const activeMode = customTopic && customTopic.visual_mode !== 'auto' ? customTopic.visual_mode : slot.visual_mode;
  const layoutStyle = pickInfographicLayout(targetDate, slot.slot_code);

  const blockedList = usedRecords.slice(0, 120).map((r) => r.title_th).filter(Boolean);
  let data = null;
  const rejectedThisSlot = [];
  for (let attempt = 0; attempt < 4; attempt++) {
    const topicDomain = pickUniquePillar(targetDate, slotIndex, attempt);
    const titleFormula = VIRAL_TITLE_FORMULAS[(daySeed + slotIndex * 2 + attempt) % VIRAL_TITLE_FORMULAS.length];
    const topicDirective = customTopic
      ? `MANDATORY USER TOPIC: "${customTopic.topic_title}"${customTopic.notes ? ` (${customTopic.notes})` : ''}.`
      : trendTopic
        ? `TIMELY VERIFIED TREND EXPLAINER (PASSED 4-LAYER LEGAL & POLICY SAFETY AUDIT):
Topic: "${trendTopic.topic_title}"
Verified Facts (STICK STRICTLY TO THESE FACTS, DO NOT INVENT OR EXAGGERATE): ${trendTopic.verified_facts}
Educational Angle: ${trendTopic.explainer_angle}
SAFETY LOCK: Keep 100% neutral, educational, zero defamation, zero naming private individuals, zero unverified claims.`
      : `Create 1 BRAND-NEW, high-value, surprising, deeply researched Thai editorial infographic STRICTLY inside this pillar: "${topicDomain}".
ABSOLUTE ZERO-DUPLICATE RULE: NEVER repeat, rephrase, or cover the same core concept as ANY of these already-used titles: ${JSON.stringify([...rejectedThisSlot, ...blockedList].slice(0, 120))}.`;

  const layoutHint = layoutStyle === 'myth_vs_fact'
    ? 'point[0]=Common Myth, point[1]=Scientific Fact, point[2]=Actionable Habit.'
    : layoutStyle === 'timeline'
      ? 'point[0..2]=3 sequential steps.'
      : 'point[0..2]=3 sharp, high-value insights with real numbers or mechanisms.';

  const prompt = `You are the Creative Director of Clarity60 TH (Thailand's most trusted visual knowledge magazine).
${topicDirective}
${layoutHint}

Return strict JSON:
{
  "badge": "Short Thai category badge (2-3 words)",
  "headline": "Scroll-stopping Thai headline (<=34 chars, STRICTLY FORBIDDEN to use the word กับดัก — use a punchy question, number, myth-buster, or direct insight)",
  "subtitle": "1 sharp Thai sentence (<=72 chars) explaining the real-world impact",
  "hero_image_prompt": "Detailed English prompt for a wide 16:9 editorial magazine illustration or cinematic macro photo capturing this topic (strictly no text)",
  "points": [
    { "title": "Short Thai point 1 (<=28 chars)", "desc": "Concrete explanation with mechanism/number (<=72 chars)" },
    { "title": "Short Thai point 2 (<=28 chars)", "desc": "Concrete explanation with mechanism/number (<=72 chars)" },
    { "title": "Short Thai point 3 (<=28 chars)", "desc": "Concrete explanation with mechanism/number (<=72 chars)" }
  ],
  "takeaway": "1 memorable Thai closing takeaway (<=62 chars)",
  "caption_th": "Rich engaging Thai caption for FB/IG (4-5 lines with curiosity hook, practical tip, and save/share CTA)",
  "hashtags_th": "#ความรู้รอบตัว #จิตวิทยา #วิทยาศาสตร์ #Clarity60TH",
  "affiliate_products": [
    { "name": "ชื่อสินค้าที่ตรงกับหัวข้อภาพ", "search_keyword": "คำค้นหาใน Shopee / TikTok Shop", "reason": "เหตุผลสั้นๆ ที่คนอ่านภาพนี้จะสนใจซื้อ" },
    { "name": "...", "search_keyword": "...", "reason": "..." },
    { "name": "...", "search_keyword": "...", "reason": "..." }
  ],
  "pin_comment_th": "ประโยคคอมเมนต์ปักหมุดเนียนๆ แนะนำของที่ตรงกับเรื่องในภาพนี้"
}`;

    const candidate = await callGeminiJson(prompt);
    if (customTopic) { data = candidate; break; }
    if (isBannedTitlePattern(candidate.headline)) {
      console.warn(`⚠️ [Title Diversity Guard] Rejected cliché "กับดัก" image headline "${candidate.headline}" -> Retrying (${attempt + 1}/4)...`);
      rejectedThisSlot.push(candidate.headline);
      if (attempt === 3) { candidate.headline = candidate.headline.replace(/^กับดัก[^:：\s]*[:：]?\s*/u, '').trim() || candidate.headline; data = candidate; }
      continue;
    }
    const dup = findDuplicateMatch(candidate.headline, candidate.badge + ' ' + (candidate.hero_image_prompt || ''), usedRecords);
    if (!dup) {
      data = candidate;
      break;
    }
    console.warn(`⚠️ [Dedup Guard] Rejected similar image topic "${candidate.headline}" (matched "${dup.matched}" via ${dup.reason}) -> Retrying (${attempt + 1}/4)...`);
    rejectedThisSlot.push(candidate.headline);
    if (attempt === 3) data = candidate;
  }

  // Generate bespoke magazine hero artwork!
  let heroImageDataUrl = '';
  const heroPath = path.join(workDir, `${slot.slot_code}_hero.png`);
  const genImg = await generateGeminiVisual(data.hero_image_prompt || data.headline, '16:9', heroPath);
  if (genImg) {
    const b64 = (await fs.readFile(genImg.path)).toString('base64');
    heroImageDataUrl = `data:${genImg.mime};base64,${b64}`;
  }

  const html = renderInfographicHtml({
    mode: activeMode,
    layoutStyle,
    badge: data.badge,
    headline: data.headline,
    subtitle: data.subtitle,
    points: data.points,
    takeaway: data.takeaway,
    heroImageDataUrl,
    brandLabel: 'Clarity60 TH',
  });

  const pngPath = path.join(workDir, `${slot.slot_code}_th.png`);
  await renderPngFromHtml(browser, html, 1080, 1350, pngPath, false);
  const stat = await fs.stat(pngPath);
  const storagePath = `${targetDate}/${slot.slot_code}_th.png`;
  const publicUrl = await uploadToStorage(pngPath, storagePath, 'image/png');
  const archiveUrl = await archiveToGitHubRelease(pngPath, `${targetDate}_${slot.slot_code}_th.png`, targetDate);

  const { error } = await supabase.from('clarity60_daily_items').upsert({
    item_date: targetDate,
    slot_code: slot.slot_code,
    item_type: 'image',
    visual_mode: activeMode,
    layout_style: layoutStyle,
    topic_source: customTopic ? 'custom_queue' : (trendTopic ? 'trend_radar' : 'auto'),
    voice_persona: 'Infographic',
    visual_source: heroImageDataUrl ? 'ai_editorial_art' : 'editorial_svg_art',
    phase,
    platforms: slot.platforms,
    title_th: data.headline,
    script_th: data.points.map((p, i) => `${i + 1}. ${p.title}: ${p.desc}`).join('\n'),
    caption_th: data.caption_th,
    hashtags_th: data.hashtags_th,
    media_th_url: publicUrl,
    media_th_path: storagePath,
    archive_url_th: archiveUrl,
    affiliate_products: Array.isArray(data.affiliate_products) ? data.affiliate_products.slice(0, 3) : [],
    pin_comment_th: data.pin_comment_th || '',
    file_size_mb: Number((stat.size / (1024 * 1024)).toFixed(2)),
    is_archived_media: false,
    status: 'ready',
    updated_at: new Date().toISOString(),
  }, { onConflict: 'item_date,slot_code' });

  if (error) throw new Error(`DB upsert failed for ${slot.slot_code}: ${error.message}`);
  if (customTopic) await markCustomTopicUsed(customTopic.id, targetDate);
  usedRecords.unshift({ title_th: data.headline, title_en: data.badge || '' });
  console.log(`✅ Built Magazine Infographic ${slot.slot_code} (${activeMode}/${layoutStyle}, HeroArt: ${Boolean(heroImageDataUrl)}): ${data.headline}`);
}

/**
 * Render True 24fps 1080x1920 Animated Cartoon & Motion-Graphics Video (v5.0 Signature Edition)
 * Includes: 2.0s Signature Intro + 3.5s Signature Outro + Procedural Studio SFX (Intro Swell, Scene Whooshes, Outro Chime)
 * + Dynamic Ambient Pad + Voiceover locked strictly after Intro with ZERO truncation!
 */
/**
 * v8.0 Zero-Repeat B-Roll Builder: downloads unique Pixabay HD clips per scene
 * and stitches a clean 1080x1920 24fps background track with ZERO duplicate video IDs.
 */
async function buildBrollTrack(timedScenes, outroDur, outBrollMp4, workDir, usedPixabayIds) {
  if (!PIXABAY_API_KEY) return null;
  const segFiles = [];
  let realClipCount = 0;

  for (let i = 0; i < timedScenes.length; i++) {
    const sc = timedScenes[i];
    const dur = Math.max(1.0, Number(sc.duration || 6));
    const segOut = path.join(workDir, `broll_seg_${i}_${Date.now()}.mp4`);

    if (sc.use_broll) {
      const rawDl = path.join(workDir, `pixabay_raw_${i}_${Date.now()}.mp4`);
      const q = sc.broll_query || sc.headline || 'abstract cinematic light';
      const got = await fetchPixabayVideo(q, rawDl, usedPixabayIds);
      if (got) {
        try {
          await execFileAsync('ffmpeg', [
            '-y', '-stream_loop', '-1', '-i', rawDl,
            '-t', dur.toFixed(3),
            '-vf', 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=24',
            '-an', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '24', '-pix_fmt', 'yuv420p',
            segOut,
          ], { maxBuffer: 20 * 1024 * 1024 });
          segFiles.push(segOut);
          realClipCount++;
          continue;
        } catch (err) {
          console.warn(`⚠️ B-Roll normalize failed on scene ${i}: ${err.message}`);
          sc.use_broll = false;
        }
      } else {
        sc.use_broll = false;
      }
    }

    // Non-B-roll scene spacer (will be 100% covered by opaque themed 24fps motion scene)
    await execFileAsync('ffmpeg', [
      '-y', '-f', 'lavfi', '-i', `color=c=black:s=1080x1920:r=24:d=${dur.toFixed(3)}`,
      '-an', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', '-pix_fmt', 'yuv420p',
      segOut,
    ], { maxBuffer: 10 * 1024 * 1024 });
    segFiles.push(segOut);
  }

  if (realClipCount === 0) return null;

  // Add spacer for Signature Outro
  const outroSeg = path.join(workDir, `broll_outro_${Date.now()}.mp4`);
  await execFileAsync('ffmpeg', [
    '-y', '-f', 'lavfi', '-i', `color=c=black:s=1080x1920:r=24:d=${(outroDur + 0.5).toFixed(3)}`,
    '-an', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '28', '-pix_fmt', 'yuv420p',
    outroSeg,
  ], { maxBuffer: 10 * 1024 * 1024 });
  segFiles.push(outroSeg);

  const listPath = path.join(workDir, `broll_concat_${Date.now()}.txt`);
  await fs.writeFile(listPath, segFiles.map((f) => `file '${f.replace(/'/g, '\'\\\'\'')}'`).join('\n'), 'utf-8');
  await execFileAsync('ffmpeg', [
    '-y', '-f', 'concat', '-safe', '0', '-i', listPath,
    '-c', 'copy', outBrollMp4,
  ], { maxBuffer: 20 * 1024 * 1024 });

  console.log(`🎬 Built Pixabay HD B-Roll Track (${realClipCount}/${timedScenes.length} real HD scenes)!`);
  return outBrollMp4;
}

async function renderMotionStudioVideo({ browser, motionSpec, mp3Path, audioDuration, outMp4, ambientMusic = true, workDir = null, usedPixabayIds = new Set() }) {
  const fps = 24;
  const introDur = 1.35; // v13.0 Snappy Animated Title Opener (Voiceover starts IMMEDIATELY at 0.0s!)
  const outroDur = 3.5;
  const contentDuration = Math.max(8, Number((audioDuration + 0.4 - introDur).toFixed(2)));
  const totalDuration = Number((introDur + contentDuration + outroDur).toFixed(2));
  const totalFrames = Math.max(48, Math.ceil(totalDuration * fps));

  // Distribute scene durations proportionally to narration length
  const scenes = motionSpec.scenes || [];
  const weights = scenes.map((s) => Math.max(20, String(s.narration || s.headline || '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
  let usedTime = 0;
  const sceneStartTimes = [];
  const style = motionSpec.visualStyle || 'editorial_motion';
  const timedScenes = scenes.map((s, idx) => {
    sceneStartTimes.push(Number((introDur + usedTime).toFixed(2)));
    const dur = idx === scenes.length - 1
      ? Math.max(3.5, Number((contentDuration - usedTime).toFixed(3)))
      : Math.max(4.0, Number(((weights[idx] / totalWeight) * contentDuration).toFixed(3)));
    usedTime += dur;
    const wantBroll = style === 'cinematic_broll'
      ? true
      : (style === 'hybrid_studio' ? (idx % 2 === 0) : false);
    return { ...s, duration: dur, use_broll: wantBroll };
  });

  // Build real Pixabay HD B-Roll track when style uses B-Roll
  let brollTrackPath = null;
  if ((style === 'cinematic_broll' || style === 'hybrid_studio') && workDir && PIXABAY_API_KEY) {
    const candidateBroll = path.join(workDir, `broll_master_${Date.now()}.mp4`);
    brollTrackPath = await buildBrollTrack(timedScenes, outroDur, candidateBroll, workDir, usedPixabayIds);
  }
  const hasBrollTrack = Boolean(brollTrackPath);

  const html = buildMotionStudioHtml({
    ...motionSpec,
    hasBrollTrack,
    introDur,
    outroDur,
    hasAffiliate: true,
    scenes: timedScenes,
  });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  // Build FFmpeg Inputs (shift audio indices by +1 when brollTrackPath is input 0)
  const ffmpegArgs = ['-y'];
  if (hasBrollTrack) {
    ffmpegArgs.push(
      '-i', brollTrackPath, // Input 0: Real HD B-Roll video
      '-f', 'image2pipe',
      '-vcodec', 'png',
      '-framerate', String(fps),
      '-i', 'pipe:0',       // Input 1: Transparent RGBA Motion HUD & Graphics
      '-i', mp3Path         // Input 2: Voiceover
    );
  } else {
    ffmpegArgs.push(
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', String(fps),
      '-i', 'pipe:0',       // Input 0: Opaque 24fps Motion Graphics
      '-i', mp3Path         // Input 1: Voiceover
    );
  }

  const aOff = hasBrollTrack ? 1 : 0; // Audio index offset
  const voIdx = 1 + aOff;
  const introSfxIdx = 2 + aOff;
  const outroSfxIdx = 3 + aOff;
  const pad1Idx = 4 + aOff;
  const pad2Idx = 5 + aOff;
  const trBaseIdx = 6 + aOff;

  const introDelayMs = 0; // v13.0 ZERO-DELAY HOOK: voice starts immediately at 0.0s!
  const outroDelayMs = Math.round((introDur + contentDuration) * 1000);
  const padDur = (totalDuration + 1).toFixed(2);
  const baseFreq1 = motionSpec.mode === 'sketch' ? 220 : 174.61;
  const baseFreq2 = motionSpec.mode === 'sketch' ? 329.63 : 261.63;

  ffmpegArgs.push(
    '-f', 'lavfi', '-i', 'sine=frequency=523.25:duration=0.75',
    '-f', 'lavfi', '-i', 'sine=frequency=659.25:duration=1.2',
    '-f', 'lavfi', '-i', `sine=frequency=${baseFreq1}:duration=${padDur}`,
    '-f', 'lavfi', '-i', `sine=frequency=${baseFreq2}:duration=${padDur}`
  );

  const transitionMs = sceneStartTimes.slice(1, 7).map((sec) => Math.round(sec * 1000));
  for (let i = 0; i < transitionMs.length; i++) {
    const freq = i % 2 === 0 ? 440 : 587.33;
    ffmpegArgs.push('-f', 'lavfi', '-i', `sine=frequency=${freq}:duration=0.14`);
  }

  const filterParts = [];
  if (hasBrollTrack) {
    filterParts.push(`[0:v][1:v]overlay=0:0:shortest=1[vout]`);
  }
  filterParts.push(
    `[${voIdx}:a]apad=pad_dur=${(outroDur + 1).toFixed(1)}[vo]`,
    `[${introSfxIdx}:a]volume=0.12,afade=t=in:st=0:d=0.18,afade=t=out:st=0.25:d=0.5[intro_sfx]`,
    `[${outroSfxIdx}:a]volume=0.11,afade=t=in:st=0:d=0.05,afade=t=out:st=0.2:d=1.0,adelay=${outroDelayMs}|${outroDelayMs}[outro_sfx]`
  );

  const mixInputs = ['[vo]', '[intro_sfx]', '[outro_sfx]'];
  if (ambientMusic) {
    filterParts.push(
      `[${pad1Idx}:a]volume=0.020,lowpass=f=420[p1]`,
      `[${pad2Idx}:a]volume=0.014,lowpass=f=480[p2]`,
      `[p1][p2]amix=inputs=2:duration=shortest,afade=t=in:st=0:d=1.2,afade=t=out:st=${Math.max(1, totalDuration - 1.8).toFixed(2)}:d=1.8[pad]`
    );
    mixInputs.push('[pad]');
  }

  transitionMs.forEach((ms, idx) => {
    const inIdx = trBaseIdx + idx;
    filterParts.push(`[${inIdx}:a]volume=0.08,afade=t=in:st=0:d=0.02,afade=t=out:st=0.04:d=0.10,adelay=${ms}|${ms}[tr${idx}]`);
    mixInputs.push(`[tr${idx}]`);
  });

  filterParts.push(`${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=longest:normalize=0,alimiter=limit=0.95[aout]`);

  ffmpegArgs.push(
    '-filter_complex', filterParts.join(';'),
    '-map', hasBrollTrack ? '[vout]' : '0:v:0',
    '-map', '[aout]',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '23',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '160k',
    '-movflags', '+faststart',
    '-t', String(totalDuration),
    outMp4
  );

  const ff = spawn('ffmpeg', ffmpegArgs, { stdio: ['pipe', 'ignore', 'pipe'] });
  let ffStderr = '';
  ff.stderr.on('data', (d) => { ffStderr += d.toString(); });
  const ffDone = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (exitCode) => {
      if (exitCode === 0) resolve();
      else reject(new Error(`FFmpeg motion pipe failed (${exitCode}): ${ffStderr.slice(-600)}`));
    });
  });

  try {
    console.log(`🎨 Rendering v8.0 ${style} (${motionSpec.theme || motionSpec.mode}${hasBrollTrack ? ' + Pixabay HD' : ''}) — ${totalFrames} frames / ${totalDuration}s...`);
    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      const dataUrl = await page.evaluate((timeSec) => window.renderFrameDataUrl(timeSec, false), t);
      const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
      const buf = Buffer.from(base64, 'base64');
      if (!ff.stdin.write(buf)) {
        await once(ff.stdin, 'drain');
      }
      if ((f + 1) % 400 === 0 || f === totalFrames - 1) {
        console.log(`   🎞️ Rendered ${f + 1}/${totalFrames} frames...`);
      }
    }
    ff.stdin.end();
    await ffDone;
  } finally {
    await page.close();
  }

  const stat = await fs.stat(outMp4);
  return { totalDuration, sizeMb: Number((stat.size / (1024 * 1024)).toFixed(2)), hasBrollTrack };
}


// ─── v11.1 4-Layer Legal & Platform-Safe Trend Radar (100% Free: Google News TH RSS + Gemini Search Grounding) ───
const TREND_UNSAFE_BLOCKLIST = [
  'ฆ่า', 'ยิง', 'ศพ', 'แทง', 'ข่มขืน', 'ยาเสพติด', 'อาชญากรรม', 'เสียชีวิต', 'ตาย', 'ฆาตกรรม',
  'อุบัติเหตุ', 'ชนดับ', 'ไฟไหม้', 'ระเบิด', 'สงคราม', 'กบฏ', 'รัฐประหาร', 'ม็อบ', 'ประท้วง',
  'เลือกตั้ง', 'พรรค', 'ส.ส.', 'นายก', 'รัฐมนตรี', 'ศาลตัดสิน', 'จำคุก', 'หมายจับ', 'ตำรวจจับ',
  'พนัน', 'เว็บพนัน', 'หวย', 'แฉ', 'ฟ้องหมิ่น', 'ชู้', 'ตบ', 'ดราม่าดารา', 'หลุด', 'อนาจาร',
  'murder', 'killed', 'shooting', 'politics', 'election', 'war', 'scandal', 'gambling', 'lawsuit',
];

async function fetchVerifiedThaiTrends() {
  const rssFeeds = [
    'https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=th&gl=TH&ceid=TH:th',
    'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=th&gl=TH&ceid=TH:th',
    'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=th&gl=TH&ceid=TH:th',
    'https://news.google.com/rss/headlines/section/topic/HEALTH?hl=th&gl=TH&ceid=TH:th',
  ];
  const titles = [];
  for (const feedUrl of rssFeeds) {
    try {
      const res = await fetch(feedUrl, { headers: { 'User-Agent': 'Mozilla/5.0 Clarity60TrendRadar/1.0' } });
      if (!res.ok) continue;
      const xml = await res.text();
      const matches = [...xml.matchAll(/<item>[\s\S]*?<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/gi)];
      for (const m of matches.slice(0, 8)) {
        const raw = String(m[1] || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
        const clean = raw.replace(/\s*-\s*[^-]+$/, '').trim();
        if (!clean || clean.length < 12) continue;
        // Layer 1: Hard Blocklist Filter (crime, violence, politics, gossip, defamation, gambling)
        const lower = clean.toLowerCase();
        if (TREND_UNSAFE_BLOCKLIST.some((kw) => lower.includes(kw))) continue;
        titles.push(clean);
      }
    } catch (err) {
      console.warn(`⚠️ Trend RSS warning: ${err.message}`);
    }
  }
  return [...new Set(titles)].slice(0, 20);
}

async function pickSafeViralTrendTopic(usedRecords) {
  const candidates = await fetchVerifiedThaiTrends();
  if (candidates.length === 0) return null;
  const blockedList = usedRecords.slice(0, 80).map((r) => r.title_th).filter(Boolean);

  const auditPrompt = `You are the Chief Legal, Policy & Editorial Safety Officer for Clarity60 TH (Thailand's educational Shorts channel).
Today's live Thai news/trend headlines from official Google News RSS:
${candidates.map((t, i) => `${i + 1}. ${t}`).join('\n')}

Already-used channel titles (DO NOT repeat): ${JSON.stringify(blockedList.slice(0, 50))}

TASK: Pick the SINGLE best, safest, most fascinating viral/timely trend that passes ALL 4 MANDATORY SAFETY GATES:
1. ZERO Legal/Defamation/PDPA risk: NEVER name or accuse any private individual, celebrity, politician, or company in a negative/unverified way.
2. ZERO Platform Demonetization risk: NO crime, violence, death, tragedy, politics, gambling, or unverified medical claims.
3. 100% Fact-Verified: Use Google Search grounding to verify the core phenomenon/facts are real and accurate.
4. Clarity60 Explainer Angle: Frame it as an educational "Trend Explainer" (explaining the science, psychology, technology, economics, or practical everyday lesson behind this timely trend).

If NONE of the headlines pass all 4 safety gates cleanly, return {"safe_found": false}.
Otherwise return strict JSON:
{
  "safe_found": true,
  "topic_title": "Catchy, 100% safe Thai Trend Explainer title (<=38 chars)",
  "verified_facts": "2-3 concise verified factual sentences in Thai (neutral, objective, zero defamation, zero personal names)",
  "explainer_angle": "The science/psychology/practical lesson viewers will learn",
  "source_category": "Tech | Science | Economy | Lifestyle"
}`;

  const auditModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.1-flash-lite'];
  for (const model of auditModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: auditPrompt }] }],
          tools: [{ google_search: {} }],
          generationConfig: { temperature: 0.2 },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      const rawText = (payload?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) return null;
      const parsed = JSON.parse(jsonMatch[0]);
      if (!parsed || !parsed.safe_found || !parsed.topic_title) return null;
      const dup = findDuplicateMatch(parsed.topic_title, parsed.explainer_angle || '', usedRecords);
      if (dup) return null;
      console.log(`📡 [Trend Radar 4-Layer PASS via ${model}] "${parsed.topic_title}" (${parsed.source_category || 'Trend'})`);
      return parsed;
    } catch (err) {
      console.warn(`⚠️ Trend Radar (${model}) warning: ${err.message}`);
    }
  }
  return null;
}

async function generateVideoSlot(slot, slotIndex, targetDate, phase, usedRecords, browser, workDir, usedPixabayIds = new Set()) {
  const daySeed = Math.floor(new Date(targetDate + 'T00:00:00Z').getTime() / 86400000);
  const themeKey = V8_THEMES[(daySeed * 3 + slotIndex * 5) % V8_THEMES.length];
  const visualStyle = VISUAL_SOURCE_MODE === 'motion_studio'
    ? 'editorial_motion'
    : (VISUAL_SOURCE_MODE === 'pixabay_motion'
        ? 'cinematic_broll'
        : V8_STYLES[(daySeed + slotIndex) % V8_STYLES.length]);
  const openerModule = V8_OPENERS[(daySeed * 2 + slotIndex) % V8_OPENERS.length];
  const layoutArch = V9_LAYOUTS[(daySeed * 2 + slotIndex) % V9_LAYOUTS.length];
  const customTopic = await pullNextCustomTopic('video');
  const isTrendSlot = !customTopic && slot.slot_code === 'VID_3';
  const trendTopic = isTrendSlot ? await pickSafeViralTrendTopic(usedRecords) : null;
  const activeMode = customTopic && customTopic.visual_mode !== 'auto' ? customTopic.visual_mode : slot.visual_mode;
  const persona = pickVoicePersona(slot.slot_code, activeMode, customTopic?.voice_style);

  // v13.0 Viral Shorts & Reels Sweet Spot: 42-58 seconds (6 punchy scenes, high >85% retention & replay rate!)
  const lengthSpec = CLIP_LENGTH === 'deep'
    ? { scenes: 8, sec: '75 to 95 seconds (~1.3 to 1.6 minutes)', perSceneChars: '130 to 155 Thai characters per scene' }
    : CLIP_LENGTH === 'short'
      ? { scenes: 5, sec: '32 to 42 seconds (ultra-fast viral Short)', perSceneChars: '75 to 95 Thai characters per scene' }
      : { scenes: 6, sec: '42 to 58 seconds (STRICT VIRAL SHORTS & REELS SWEET SPOT — fast, zero filler!)', perSceneChars: '85 to 108 Thai characters per scene' };

  const blockedList = usedRecords.slice(0, 140).map((r) => r.title_th).filter(Boolean);
  let data = null;
  const rejectedThisSlot = [];
  for (let attempt = 0; attempt < 4; attempt++) {
    const topicDomain = pickUniquePillar(targetDate, slotIndex, attempt);
    const titleFormula = VIRAL_TITLE_FORMULAS[(daySeed + slotIndex * 2 + attempt) % VIRAL_TITLE_FORMULAS.length];
    const topicDirective = customTopic
      ? `MANDATORY USER TOPIC: "${customTopic.topic_title}"${customTopic.notes ? ` (${customTopic.notes})` : ''}.`
      : `Create ONE BRAND-NEW, gripping, deeply researched, counter-intuitive animated explainer topic STRICTLY inside this pillar: "${topicDomain}".
ABSOLUTE ZERO-DUPLICATE RULE: NEVER repeat, rephrase, or cover the same core subject as ANY of these already-used titles (including earlier clips today!): ${JSON.stringify([...rejectedThisSlot, ...blockedList].slice(0, 140))}.`;

  const prompt = `You are an elite Kurzgesagt + Vox + TED-Ed Motion Director, Thai scriptwriter, and Affiliate Strategist for Clarity60 TH.
${topicDirective}

CRITICAL STORYBOARD, DURATION & AFFILIATE RULES:
- Target spoken duration: **${lengthSpec.sec}** across **EXACTLY ${lengthSpec.scenes} animated scenes** (keep it tight, punchy, and fast-paced — zero rambling!).
- **MANDATORY VIRAL TITLE FORMULA (CRITICAL)**: Your "title_th" MUST follow this style: **${titleFormula}**. STRICTLY FORBIDDEN to use the word "กับดัก" anywhere in "title_th", "cover_hook_th", or scene headlines!
- PRO THAI STORYTELLING STANDARD (CRITICAL): Write like Thailand's #1 viral educational storyteller (8 บรรทัดครึ่ง + Mission To The Moon + Kurzgesagt):
  • Every scene's "narration" MUST be crisp, warm, natural everyday spoken Thai (${lengthSpec.perSceneChars}) — NEVER stiff translated textbook language, NEVER robotic filler, NO bullet markers, NO LINE mentions.
  • Scene 0 MUST open with a 1-sentence stop-scroll curiosity hook or counter-intuitive everyday question.
  • Each scene explains ONE clear idea with a relatable real-life analogy or concrete number so viewers instantly understand and love it.
  • Every scene's "headline" MUST be punchy, readable in 1 second (3-6 Thai words, <= 26 chars).
  • Final scene MUST deliver 1 unforgettable practical takeaway viewers want to save and share.
- Choose a COMPLETELY UNIQUE "visual_type" for EVERY scene (STRICTLY ZERO REPEATS within the same video!) from these 21 studio-grade animated & 3D modules (prioritize the 3D & modern modules so videos never look repetitive!):
  • NEW 3D & EDITORIAL MODULES: "brain_3d_network" (3D glowing neural synapse cluster), "icon_spotlight_3d" (3D floating glass sphere + stat + 2 side pills in "items"), "scale_balance_3d" (3D animated balance scale comparing 2 ideas in "items"), "battery_energy_3d" (3D glass energy/focus battery + stat), "iceberg_depth" (animated iceberg: visible tip vs hidden root cause in "items"), "funnel_filter" (3-tier glowing filter funnel using 3 labels in "items"), "compass_focus" (3D glowing focus compass locking onto insight), "before_after_wipe" (animated Before vs After transformation using 2 labels in "items").
  • CLASSIC STUDIO MODULES:
  1. "character_story" (Animated cartoon mascot — set "mood": "happy"|"thinking"|"shocked"|"stressed"|"eureka")
  2. "brain_dopamine" (Animated cartoon brain with firing neural synapses — set "meter_percent": 65..95)
  3. "animated_chart" (Vox-style growing bar chart — MUST include "chart_bars": [{"label":"<=10 chars","value":number,"unit":"%"} x 3])
  4. "vs_split" (Animated Myth vs Fact split battle — MUST include "compare_left" and "compare_right" <=34 chars each)
  5. "habit_loop" (Animated rotating 4-step orbital cycle — MUST include "steps": [3 or 4 short Thai labels <=10 chars])
  6. "eureka_reveal" (Animated glowing lightbulb + shockwave + key stat — set "stat" <=18 chars)
  7. "energy_battery" (Animated sloshing liquid battery meter — set "meter_percent": 15..95)
  8. "phone_trap" (Animated smartphone scrolling feed with popping notifications)
  9. "action_stairs" (Animated 3-step ascending staircase — MUST include "steps": [3 actionable Thai steps <=22 chars])
  10. "quote_spotlight" (Cinematic spotlight card + animated mini-mascot)
  11. "timeline_flow" (Animated 3-node vertical progression timeline — MUST include "steps": [3 short Thai labels <=20 chars])
  12. "stat_radar" (Animated glowing circular radial impact gauge — set "meter_percent": 20..98 and "stat" <=12 chars)
  13. "chat_bubble" (Animated modern chat / inner-dialogue bubbles — set "compare_left" and "compare_right" or 2-3 "steps")
- **3-SECOND VIRAL HOOK & OPENING DIVERSITY (CRITICAL)**: Scene 0 MUST open immediately with a jaw-dropping question, myth-buster, or counter-intuitive fact in the VERY FIRST 12 Thai words so viewers stop scrolling within 3 seconds! Scene 0 MUST use "${openerModule}" as its visual_type (so consecutive videos NEVER look identical!), and the final scene MUST be "action_stairs" or "timeline_flow" or "quote_spotlight"!
- **PIXABAY HD B-ROLL QUERY**: On EVERY scene, include "broll_query": 2 to 3 clean English search words describing concrete real-world video footage matching that scene (e.g., "coffee cup steam", "person sleeping night", "brain neon light", "busy city street", "forest morning sunlight").
- **SMART AFFILIATE BASKET (CRITICAL)**: Recommend **3 high-converting physical products or books** sold on TikTok Shop / Shopee Thailand that DIRECTLY solve the problem discussed in this video (never random/unrelated items!), plus a natural Thai soft-sell pinned comment ("pin_comment_th") that points viewers to the basket without sounding pushy.

Return strict JSON:
{
  "title_th": "Compelling Thai title (<=38 chars)",
  "title_en": "Compelling English title (<=38 chars)",
  "cover_hook_th": "Short punchy subtitle for 9:16 cover thumbnail (<=36 chars)",
  "caption_th": "Engaging Thai social caption (4 lines + thought-provoking question for comments)",
  "hashtags_th": "#ความรู้รอบตัว #จิตวิทยา #วิทยาศาสตร์ #แอนิเมชันความรู้ #Clarity60TH",
  "affiliate_products": [
    { "name": "ชื่อสินค้าที่ตรงเนื้อหา", "search_keyword": "คำค้นหาใน TikTok Shop / Shopee", "reason": "เหตุผลสั้นๆ ที่คนดูคลิปนี้จะกดซื้อ" },
    { "name": "...", "search_keyword": "...", "reason": "..." },
    { "name": "...", "search_keyword": "...", "reason": "..." }
  ],
  "pin_comment_th": "ประโยคคอมเมนต์ปักหมุดเนียนๆ ชี้เป้าตะกร้าที่ตรงกับเรื่องในคลิป",
  "scenes_th": [
    {
      "beat_label": "ตอนที่ 1 • เปิดประเด็น",
      "visual_type": "${openerModule}",
      "broll_query": "2-3 English Pixabay video keywords",
      "mood": "shocked",
      "visual_badge": "ข้อความสั้นในกรอบพูด (<=28 chars)",
      "headline": "หัวข้อหลักประจำฉาก (<=28 chars)",
      "narration": "บทพากย์ภาษาไทยธรรมชาติสำหรับฉากนี้...",
      "stat": "",
      "meter_percent": 85,
      "chart_bars": [{"label":"เดิม","value":25,"unit":"%"},{"label":"ปรับ","value":68,"unit":"%"},{"label":"ใหม่","value":92,"unit":"%"}],
      "compare_left": "ความเชื่อเดิม",
      "compare_right": "ความจริงใหม่",
      "steps": ["ขั้นที่ 1", "ขั้นที่ 2", "ขั้นที่ 3"],
      "items": ["คำสั้นเฉพาะเรื่องที่ 1 (<=16 ตัวอักษร)", "คำสั้นเฉพาะเรื่องที่ 2 (<=16 ตัวอักษร)", "คำสั้นเฉพาะเรื่องที่ 3 (<=16 ตัวอักษร)"]
    }
  ]
}`;

    const candidate = await callGeminiJson(prompt);
    if (customTopic) { data = candidate; break; }
    if (isBannedTitlePattern(candidate.title_th)) {
      console.warn(`⚠️ [Title Diversity Guard] Rejected cliché "กับดัก" video title "${candidate.title_th}" -> Retrying (${attempt + 1}/4)...`);
      rejectedThisSlot.push(candidate.title_th);
      if (attempt === 3) { candidate.title_th = candidate.title_th.replace(/^กับดัก[^:：\s]*[:：]?\s*/u, '').trim() || candidate.title_th; data = candidate; }
      continue;
    }
    const dup = findDuplicateMatch(candidate.title_th, candidate.title_en, usedRecords);
    if (!dup) {
      data = candidate;
      break;
    }
    console.warn(`⚠️ [Dedup Guard] Rejected duplicate/similar video "${candidate.title_th}" (matched "${dup.matched}" via ${dup.reason}) -> Retrying with new pillar (${attempt + 1}/4)...`);
    rejectedThisSlot.push(candidate.title_th);
    if (attempt === 3) data = candidate;
  }
  const rawScenes = (data.scenes_th || []).slice(0, lengthSpec.scenes);
  if (rawScenes.length === 0) throw new Error('Gemini returned empty scenes_th');

  const fullScriptTh = rawScenes.map((s) => String(s.narration || '').trim()).filter(Boolean).join(' ');
  const prefix = `${slot.slot_code}_th`;

  // 1. Generate Studio-Grade Expressive Voiceover FIRST
  const { mp3Path } = await generateStudioVoice(fullScriptTh, 'th', persona, workDir, prefix);
  const audioDuration = await getAudioDuration(mp3Path);

  // 1.5 v11.0 Master Pro: Strict Zero-Repeat 21-Module Visual Enforcer + 1 Occasional Bespoke 3D Insert (NO online stock spam!)
  const V11_POOL = [
    'icon_spotlight_3d', 'brain_3d_network', 'scale_balance_3d', 'battery_energy_3d',
    'iceberg_depth', 'funnel_filter', 'compass_focus', 'before_after_wipe',
    'vs_split', 'animated_chart', 'timeline_flow', 'stat_radar', 'chat_bubble',
    'eureka_reveal', 'action_stairs', 'habit_loop', 'character_story', 'brain_dopamine',
  ];
  const usedModules = new Set();
  const clipStartOffset = (daySeed * 5 + slotIndex * 3) % V11_POOL.length;
  for (let si = 0; si < rawScenes.length; si++) {
    const sc = rawScenes[si];
    if (!sc.visual_type || usedModules.has(sc.visual_type)) {
      let pick = V11_POOL[(clipStartOffset + si * 2) % V11_POOL.length];
      for (let k = 0; k < V11_POOL.length; k++) {
        const cand = V11_POOL[(clipStartOffset + si + k) % V11_POOL.length];
        if (!usedModules.has(cand)) { pick = cand; break; }
      }
      sc.visual_type = pick;
    }
    usedModules.add(sc.visual_type);
  }

  // v13.0 High-CTR Opening Diversity + Living Animation Mixer:
  // 1) Rotate Scene 0 across top-performing scroll-stopping visuals (battery/scale/VS/chart/3D/mascot) so thumbnails NEVER look identical!
  const V13_HIGH_CTR_OPENERS = ['battery_energy_3d', 'vs_split', 'scale_balance_3d', 'animated_chart', 'icon_spotlight_3d', 'character_story'];
  const hookVisual = V13_HIGH_CTR_OPENERS[(daySeed + slotIndex) % V13_HIGH_CTR_OPENERS.length];
  if (rawScenes[0]) {
    rawScenes[0].visual_type = hookVisual;
    if (hookVisual === 'character_story') rawScenes[0].mood = (slotIndex % 2 === 0) ? 'shocked' : 'thinking';
    // Deduplicate any later scene that accidentally matched hookVisual
    const seenMod = new Set([hookVisual]);
    for (let si = 1; si < rawScenes.length; si++) {
      if (rawScenes[si].visual_type === 'character_story') continue;
      if (seenMod.has(rawScenes[si].visual_type)) {
        const replacement = V11_POOL.find((m) => m !== 'character_story' && !seenMod.has(m));
        if (replacement) rawScenes[si].visual_type = replacement;
      }
      seenMod.add(rawScenes[si].visual_type);
    }
  }
  // 2) Keep 2 expressive Character Storytelling scenes with DISTINCT moods inside the video (never identical pose!)
  const firstCharIdx = hookVisual === 'character_story' ? 0 : Math.min(rawScenes.length - 2, 1);
  const midCharIdx = Math.min(rawScenes.length - 1, Math.max(firstCharIdx + 2, Math.floor(rawScenes.length * 0.65)));
  const charMoodPairs = [['shocked', 'eureka'], ['thinking', 'happy'], ['stressed', 'eureka'], ['thinking', 'shocked']];
  const [m1, m2] = charMoodPairs[(daySeed + slotIndex) % charMoodPairs.length];
  if (rawScenes[firstCharIdx]) {
    rawScenes[firstCharIdx].visual_type = 'character_story';
    rawScenes[firstCharIdx].mood = m1;
  }
  if (rawScenes[midCharIdx] && midCharIdx !== firstCharIdx) {
    rawScenes[midCharIdx].visual_type = 'character_story';
    rawScenes[midCharIdx].mood = m2;
  }

  // 2) Generate 3 bespoke Pixar-3D / Anime storytelling illustration cards for middle scenes!
  const v12ArtStyles = [
    'Pixar and Disney style 3D animated movie frame, expressive stylized 3D visual storytelling, warm cinematic rim lighting, Octane render',
    'Vibrant Japanese anime film still in the style of Makoto Shinkai, luminous dramatic lighting, rich atmospheric depth, crisp cel-shading',
    'Handcrafted 3D claymation miniature diorama scene, tactile matte textures, charming storytelling props, warm studio softbox lighting',
  ];
  const clipStylePrompt = v12ArtStyles[(daySeed + slotIndex) % v12ArtStyles.length];
  let aiArtCount = 0;
  for (let si = 1; si < rawScenes.length - 1 && aiArtCount < 3; si++) {
    if (si === midCharIdx) continue;
    const sc = rawScenes[si];
    if (['animated_chart', 'vs_split', 'action_stairs'].includes(sc.visual_type)) continue;
    const artPrompt = `${clipStylePrompt}, depicting the visual concept of: ${sc.broll_query || sc.headline || data.title_en}, clean focal composition, strictly text-free, no words, no letters, no watermarks`;
    const artPath = path.join(workDir, `${prefix}_anim_art_${si}.png`);
    const art = await generateGeminiVisual(artPrompt, '4:3', artPath);
    if (art && art.path) {
      const b64 = (await fs.readFile(art.path)).toString('base64');
      sc.art_data_uri = `data:${art.mime};base64,${b64}`;
      aiArtCount++;
    }
  }
  console.log(`🎬 v12.0 Living Animation Studio: theme=${themeKey} | 5-mood character + ${aiArtCount} illustrated 3D/Anime scenes | modules=[${rawScenes.map(s => s.visual_type).join(', ')}]`);

  // 2. Render True 24fps v9.0 Signature Creator Video (5 Unique Layouts + Custom Avatar + Pixabay HD + AI Art)
  const outMp4 = path.join(workDir, `${prefix}.mp4`);
  const { totalDuration, sizeMb, hasBrollTrack } = await renderMotionStudioVideo({
    browser,
    motionSpec: {
      mode: (themeKey === 'editorial_sketch' || themeKey === 'minimal_white') ? 'sketch' : 'dark',
      theme: themeKey,
      visualStyle,
      layoutArch,
      title: data.title_th,
      scenes: rawScenes,
    },
    mp3Path,
    audioDuration,
    outMp4,
    ambientMusic: AMBIENT_MUSIC,
    workDir,
    usedPixabayIds,
  });

  // 3. Render High-CTR 9:16 Viral Cover Thumbnail
  const mins = Math.floor(totalDuration / 60);
  const secs = String(Math.round(totalDuration % 60)).padStart(2, '0');
  const coverHtml = renderVideoCoverHtml({
    mode: activeMode,
    title: data.title_th,
    hookLine: data.cover_hook_th || rawScenes[0]?.visual_badge || '',
    durationLabel: `${mins}:${secs}`,
    badge: 'Clarity60 TH',
  });
  const coverPngPath = path.join(workDir, `${prefix}_cover.png`);
  await renderPngFromHtml(browser, coverHtml, 1080, 1920, coverPngPath, false);

  // 4. Upload Video + Cover to Supabase Storage (10-day active window)
  const storagePath = `${targetDate}/${prefix}.mp4`;
  const coverStoragePath = `${targetDate}/${prefix}_cover.png`;
  const publicUrl = await uploadToStorage(outMp4, storagePath, 'video/mp4');
  const coverPublicUrl = await uploadToStorage(coverPngPath, coverStoragePath, 'image/png');

  // 5. Save FREE Permanent Backup to GitHub Releases (never eats Supabase space!)
  const archiveUrl = await archiveToGitHubRelease(outMp4, `${targetDate}_${prefix}.mp4`, targetDate);

  // 6. Save full metadata + AI Affiliate Basket to Supabase DB (using verified column names!)
  const { error } = await supabase.from('clarity60_daily_items').upsert({
    item_date: targetDate,
    slot_code: slot.slot_code,
    item_type: 'video',
    visual_mode: activeMode,
    layout_style: `v11_pro:${themeKey}`,
    topic_source: customTopic ? 'custom_queue' : 'auto',
    voice_persona: persona.label,
    visual_source: hasBrollTrack ? `v8_${visualStyle}_hd` : `v8_${visualStyle}`,
    phase,
    platforms: slot.platforms,
    title_th: data.title_th,
    title_en: data.title_en || data.title_th,
    script_th: fullScriptTh,
    caption_th: data.caption_th,
    hashtags_th: data.hashtags_th,
    media_th_url: publicUrl,
    media_th_path: storagePath,
    cover_url_th: coverPublicUrl,
    cover_storage_path: coverStoragePath,
    archive_url_th: archiveUrl,
    affiliate_products: Array.isArray(data.affiliate_products) ? data.affiliate_products.slice(0, 3) : [],
    pin_comment_th: data.pin_comment_th || '',
    duration_th: totalDuration,
    file_size_mb: sizeMb,
    is_archived_media: false,
    status: 'ready',
    updated_at: new Date().toISOString(),
  }, { onConflict: 'item_date,slot_code' });

  if (error) throw new Error(`Supabase upsert failed: ${error.message}`);
  usedRecords.unshift({ title_th: data.title_th, title_en: data.title_en || '' });
  if (customTopic) await markCustomTopicUsed(customTopic.id, targetDate);
  console.log(`✅ Built v5.0 Signature Video ${slot.slot_code} (${activeMode} | ${persona.label}): ${totalDuration}s (${sizeMb} MB) + Cover + Affiliate Picks`);
}

async function main() {
  const { data: settings } = await supabase.from('clarity60_settings').select('*').eq('id', 1).single();
  const retentionDays = Math.min(settings?.retention_days || 10, 10);
  if (CLEANUP_ONLY) { await runStorageCleanup(retentionDays); return; }

  const targetDate = process.env.TARGET_DATE || getBangkokDateStr(0);
  const launchDate = settings?.launch_date || targetDate;
  const daysSinceLaunch = diffDays(launchDate, targetDate);

  let phase = 'week1';
  if (FORCE_PHASE === 'week1' || FORCE_PHASE === 'week2') phase = FORCE_PHASE;
  else if (settings?.phase_override === 'week1' || settings?.phase_override === 'week2') phase = settings.phase_override;
  else phase = daysSinceLaunch >= 7 ? 'week2' : 'week1';

  console.log(`🚀 Clarity60 v13.0 Viral Retention Engine (45-58s + 0.0s Zero-Delay Hook + Diverse Titles & Openers) | Date: ${targetDate} | Phase: ${phase} | Length: ${CLIP_LENGTH} | Archive: ${ARCHIVE_TO_GITHUB ? 'GitHub Releases ON' : 'OFF'}`);

  const slotPlan = getDailySlotPlan(phase);
  const { data: existingRows } = await supabase.from('clarity60_daily_items').select('slot_code, status').eq('item_date', targetDate);
  const existingReady = new Set((existingRows || []).filter((r) => r.status === 'ready').map((r) => r.slot_code));
  const pendingSlots = FORCE_REGENERATE ? slotPlan : slotPlan.filter((s) => !existingReady.has(s.slot_code));

  if (pendingSlots.length === 0) {
    console.log('✅ All slots for today are already ready! (Set force_regenerate=true to rebuild with v3.0)');
    await runStorageCleanup(retentionDays);
    return;
  }

  const { data: recentRows } = await supabase
    .from('clarity60_daily_items')
    .select('title_th, title_en')
    .order('created_at', { ascending: false })
    .limit(1000);
  const usedRecords = (recentRows || []).filter((r) => r.title_th || r.title_en);
  console.log(`🛡️ Zero-Duplicate Guard loaded ${usedRecords.length} past titles from database.`);

  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'clarity60-v3-'));
  const browser = await chromium.launch({ headless: true });

  const usedPixabayIds = new Set();
  let successCount = 0;
  let failCount = 0;
  try {
    for (let slotIndex = 0; slotIndex < pendingSlots.length; slotIndex++) {
      const slot = pendingSlots[slotIndex];
      try {
        if (slot.item_type === 'image') await generateImageSlot(slot, slotIndex, targetDate, phase, usedRecords, browser, workDir);
        else await generateVideoSlot(slot, slotIndex, targetDate, phase, usedRecords, browser, workDir, usedPixabayIds);
        successCount++;
      } catch (slotErr) {
        failCount++;
        console.error(`❌ Slot ${slot.slot_code} failed:`, slotErr.message);
      }
    }
  } finally {
    await browser.close();
    await fs.rm(workDir, { recursive: true, force: true });
  }

  await runStorageCleanup(retentionDays);
  if (pendingSlots.length > 0 && successCount === 0) process.exit(1);
  console.log(`🎉 Clarity60 v13.1 Viral Retention Engine complete! (${successCount} succeeded, ${failCount} failed)`);
}

main().catch((err) => { console.error('❌ Fatal error:', err); process.exit(1); });
