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
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';
import { renderInfographicHtml, renderCinemaOverlayHtml } from './templates.mjs';

const execFileAsync = promisify(execFile);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';
const VISUAL_SOURCE_MODE = process.env.VISUAL_SOURCE_MODE || 'hybrid'; // hybrid | ai_only | pixabay_first
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FORCE_PHASE = process.env.FORCE_PHASE || 'auto';
const CLIP_LENGTH = process.env.CLIP_LENGTH || 'standard'; // short | standard | deep
const VOICE_STYLE = process.env.VOICE_STYLE || 'auto';     // auto | documentary | podcast_warm | energetic | calm_night
const FORCE_REGENERATE = String(process.env.FORCE_REGENERATE || 'false').toLowerCase() === 'true';
const ENABLE_EN = String(process.env.ENABLE_EN || 'false').toLowerCase() === 'true';
const AMBIENT_MUSIC = String(process.env.AMBIENT_MUSIC || 'true').toLowerCase() !== 'false';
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
  if (!PIXABAY_API_KEY || !query) return null;
  try {
    const cleanQ = query.split(/\s+/).slice(0, 4).join(' ');
    const url = `https://pixabay.com/api/videos/?key=${encodeURIComponent(PIXABAY_API_KEY)}&q=${encodeURIComponent(cleanQ)}&safesearch=true&per_page=8`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    const hits = (data?.hits || []).filter((h) => !usedIds.has(h.id));
    // Prefer vertical or clean HD medium/large videos
    hits.sort((a, b) => {
      const aVert = (a.videos?.medium?.height || 0) > (a.videos?.medium?.width || 0) ? 1 : 0;
      const bVert = (b.videos?.medium?.height || 0) > (b.videos?.medium?.width || 0) ? 1 : 0;
      return bVert - aVert;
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
    console.warn(`⚠️ Pixabay fetch warning (${query}): ${err.message}`);
  }
  return null;
}

/**
 * Generate Bespoke AI Cinema Artwork via Gemini Image Models (works with existing GEMINI_API_KEY!)
 */
async function generateGeminiVisual(imagePrompt, aspectRatio, outPath) {
  const imgModels = ['gemini-3.1-flash-lite-image', 'gemini-3.1-flash-image'];
  const fullPrompt = `${imagePrompt}. Ultra-high-craft cinematic editorial visual, atmospheric studio lighting, rich depth of field, clean composition, strictly text-free, no words, no letters, no watermarks, no logos.`;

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
      return { path: outPath, mime: imgPart.inlineData.mimeType || 'image/png' };
    } catch (err) {
      console.warn(`⚠️ Gemini Image (${model}) warning: ${err.message}`);
    }
  }
  return null;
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

async function runStorageCleanup(retentionDays) {
  const cutoffDate = getBangkokDateStr(-retentionDays);
  const { data: oldRows, error } = await supabase
    .from('clarity60_daily_items')
    .select('id, item_date, slot_code, media_th_path, media_en_path')
    .eq('is_archived_media', false)
    .lt('item_date', cutoffDate);

  if (error || !oldRows || oldRows.length === 0) return;
  const pathsToDelete = [];
  for (const row of oldRows) {
    if (row.media_th_path) pathsToDelete.push(row.media_th_path);
    if (row.media_en_path) pathsToDelete.push(row.media_en_path);
  }
  if (pathsToDelete.length > 0) await supabase.storage.from(BUCKET).remove(pathsToDelete);
  await supabase.from('clarity60_daily_items').update({
    is_archived_media: true, media_th_url: null, media_en_url: null, status: 'archived', updated_at: new Date().toISOString(),
  }).in('id', oldRows.map((r) => r.id));
  console.log(`🧹 Archived ${oldRows.length} old items & freed ${pathsToDelete.length} files.`);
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
  const layouts = ['editorial', 'myth_vs_fact', 'timeline'];
  const dayNum = parseInt(targetDate.slice(-2), 10) || 1;
  return layouts[(dayNum + (slotCode === 'IMG_2' ? 1 : 0)) % layouts.length];
}

function getDailySlotPlan(phase) {
  if (phase === 'week1') {
    return [
      { slot_code: 'IMG_1', item_type: 'image', visual_mode: 'sketch', platforms: ['fb', 'ig'] },
      { slot_code: 'VID_1', item_type: 'video', visual_mode: 'dark', platforms: ['fb', 'ig', 'tiktok_th', 'yt_th', 'tiktok_en', 'yt_en'] },
      { slot_code: 'VID_2', item_type: 'video', visual_mode: 'sketch', platforms: ['yt_th', 'yt_en'] },
    ];
  }
  return [
    { slot_code: 'IMG_1', item_type: 'image', visual_mode: 'dark', platforms: ['fb', 'ig'] },
    { slot_code: 'IMG_2', item_type: 'image', visual_mode: 'sketch', platforms: ['fb', 'ig'] },
    { slot_code: 'VID_1', item_type: 'video', visual_mode: 'dark', platforms: ['fb', 'ig', 'tiktok_th', 'yt_th', 'tiktok_en', 'yt_en'] },
    { slot_code: 'VID_2', item_type: 'video', visual_mode: 'sketch', platforms: ['fb', 'tiktok_th', 'yt_th', 'tiktok_en', 'yt_en'] },
    { slot_code: 'VID_3', item_type: 'video', visual_mode: 'dark', platforms: ['tiktok_th', 'yt_th', 'tiktok_en', 'yt_en'] },
  ];
}

async function generateImageSlot(slot, targetDate, phase, recentTitles, browser, workDir) {
  const customTopic = await pullNextCustomTopic('image');
  const activeMode = customTopic && customTopic.visual_mode !== 'auto' ? customTopic.visual_mode : slot.visual_mode;
  const layoutStyle = pickInfographicLayout(targetDate, slot.slot_code);

  const topicDomain = activeMode === 'dark'
    ? 'Fascinating Neuroscience, Human Brain & Sleep Science, Longevity, or How Everyday Engineering Works'
    : 'Deep Behavioral Psychology, Cognitive Biases, High-Impact Habits, or Smart Personal Finance Mindset';

  const topicDirective = customTopic
    ? `MANDATORY USER TOPIC: "${customTopic.topic_title}"${customTopic.notes ? ` (${customTopic.notes})` : ''}.`
    : `Create 1 high-value, surprising, deeply researched Thai editorial infographic in: ${topicDomain}. Avoid repeating: ${JSON.stringify(recentTitles.slice(0, 30))}.`;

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
  "headline": "Scroll-stopping Thai headline (<=36 chars)",
  "subtitle": "1 sharp Thai sentence (<=72 chars) explaining the real-world impact",
  "hero_image_prompt": "Detailed English prompt for a wide 16:9 editorial magazine illustration or cinematic macro photo capturing this topic (strictly no text)",
  "points": [
    { "title": "Short Thai point 1 (<=28 chars)", "desc": "Concrete explanation with mechanism/number (<=72 chars)" },
    { "title": "Short Thai point 2 (<=28 chars)", "desc": "Concrete explanation with mechanism/number (<=72 chars)" },
    { "title": "Short Thai point 3 (<=28 chars)", "desc": "Concrete explanation with mechanism/number (<=72 chars)" }
  ],
  "takeaway": "1 memorable Thai closing takeaway (<=62 chars)",
  "caption_th": "Rich engaging Thai caption for FB/IG (4-5 lines with curiosity hook, practical tip, and save/share CTA)",
  "hashtags_th": "#ความรู้รอบตัว #จิตวิทยา #วิทยาศาสตร์ #Clarity60TH"
}`;

  const data = await callGeminiJson(prompt);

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

  const { error } = await supabase.from('clarity60_daily_items').upsert({
    item_date: targetDate,
    slot_code: slot.slot_code,
    item_type: 'image',
    visual_mode: activeMode,
    layout_style: layoutStyle,
    topic_source: customTopic ? 'custom_queue' : 'auto',
    voice_persona: 'Infographic',
    visual_source: heroImageDataUrl ? 'ai_editorial_art' : 'editorial_card',
    phase,
    platforms: slot.platforms,
    title_th: data.headline,
    script_th: data.points.map((p, i) => `${i + 1}. ${p.title}: ${p.desc}`).join('\n'),
    caption_th: data.caption_th,
    hashtags_th: data.hashtags_th,
    media_th_url: publicUrl,
    media_th_path: storagePath,
    file_size_mb: Number((stat.size / (1024 * 1024)).toFixed(2)),
    is_archived_media: false,
    status: 'ready',
    updated_at: new Date().toISOString(),
  }, { onConflict: 'item_date,slot_code' });

  if (error) throw new Error(`DB upsert failed for ${slot.slot_code}: ${error.message}`);
  if (customTopic) await markCustomTopicUsed(customTopic.id, targetDate);
  recentTitles.unshift(data.headline);
  console.log(`✅ Built Magazine Infographic ${slot.slot_code} (${activeMode}/${layoutStyle}, HeroArt: ${Boolean(heroImageDataUrl)}): ${data.headline}`);
}

async function generateVideoSlot(slot, targetDate, phase, recentTitles, browser, workDir) {
  const customTopic = await pullNextCustomTopic('video');
  const activeMode = customTopic && customTopic.visual_mode !== 'auto' ? customTopic.visual_mode : slot.visual_mode;
  const persona = pickVoicePersona(slot.slot_code, activeMode, customTopic?.voice_style);

  const lengthSpec = CLIP_LENGTH === 'deep'
    ? { sec: '80 to 95 seconds', thWords: '300 to 360 Thai words (1,400–1,700 Thai characters)', enWords: '210 to 240 English words' }
    : CLIP_LENGTH === 'short'
      ? { sec: '45 to 55 seconds', thWords: '170 to 200 Thai words (850–1,000 Thai characters)', enWords: '120 to 140 English words' }
      : { sec: '60 to 75 seconds', thWords: '230 to 280 Thai words (1,100–1,380 Thai characters)', enWords: '160 to 190 English words' };

  const topicDomain = activeMode === 'dark'
    ? 'Mind-Blowing Human Brain & Body Science, Sleep Neuroscience, Hidden Physics of Everyday Life, or Longevity Research'
    : 'Deep Human Psychology, Counter-Intuitive Behavioral Economics, High-Leverage Habits, or Timeless Decision-Making Principles';

  const topicDirective = customTopic
    ? `MANDATORY USER TOPIC: "${customTopic.topic_title}"${customTopic.notes ? ` (${customTopic.notes})` : ''}.`
    : `Create ONE gripping, deeply researched, counter-intuitive mini-documentary topic in: ${topicDomain}. Avoid repeating: ${JSON.stringify(recentTitles.slice(0, 30))}.`;

  const prompt = `You are an award-winning Netflix/Vox short-documentary scriptwriter for Clarity60 TH.
${topicDirective}

CRITICAL DEPTH & LENGTH RULES (DO NOT WRITE SHORT FLUFF!):
- Target spoken duration: **${lengthSpec.sec}**!
- script_th MUST be rich, deeply engaging, natural spoken Thai of **${lengthSpec.thWords}** — like a master storyteller speaking to a real human, using natural Thai transitions ("เคยสงสัยไหมครับว่า...", "ความจริงที่น่าตกใจก็คือ...", "ลองนึกภาพตามนะครับ...", "และนี่คือวิธีเอาไปใช้จริงคืนนี้เลย..."). Include a real scientific mechanism, a concrete surprising number/study, a plot twist (why common advice fails), and a clear actionable framework. NO stage directions, NO bullet markers in script_th.
- script_en: natural spoken English (${lengthSpec.enWords}).
- Provide **EXACTLY 7 cinematic scenes** matching the 7-beat documentary arc:
  [0: Scroll-Stopping Hook, 1: Relatable Moment, 2: Hidden Mechanism, 3: Surprising Number/Study, 4: The Plot Twist, 5: Practical Action, 6: Memorable Takeaway].
- For EACH scene, provide:
  - "broll_query": 2-4 simple English keywords for Pexels stock video search (e.g. "person thinking window rain", "human brain glowing science", "coffee cup morning light")
  - "image_prompt": A vivid English cinematic editorial visual prompt for vertical 9:16 photography or 3D cutaway art (strictly no text).

Return strict JSON:
{
  "title_th": "Compelling Thai title (<=38 chars)",
  "title_en": "Compelling English title (<=38 chars)",
  "script_th": "Full deep natural Thai spoken script (1,100-1,400 chars for standard 60-75s)",
  "script_en": "Full deep natural English spoken script",
  "caption_th": "Engaging Thai social caption (4 lines + thought-provoking question for comments)",
  "hashtags_th": "#ความรู้รอบตัว #วิทยาศาสตร์ #จิตวิทยา #สารคดีสั้น #Clarity60TH",
  "caption_en": "Engaging English social caption",
  "hashtags_en": "#science #psychology #documentary #clarity60",
  "scenes_th": [
    { "kicker": "THE HOOK", "heading": "<=28 chars", "metric": "optional short stat or empty", "body": "<=56 chars", "broll_query": "...", "image_prompt": "..." },
    { "kicker": "THE MOMENT", "heading": "...", "metric": "", "body": "...", "broll_query": "...", "image_prompt": "..." },
    { "kicker": "THE SCIENCE", "heading": "...", "metric": "", "body": "...", "broll_query": "...", "image_prompt": "..." },
    { "kicker": "THE PROOF", "heading": "...", "metric": "e.g. 40% เร็วขึ้น", "body": "...", "broll_query": "...", "image_prompt": "..." },
    { "kicker": "THE TWIST", "heading": "...", "metric": "", "body": "...", "broll_query": "...", "image_prompt": "..." },
    { "kicker": "HOW TO USE IT", "heading": "...", "metric": "", "body": "...", "broll_query": "...", "image_prompt": "..." },
    { "kicker": "TAKEAWAY", "heading": "...", "metric": "", "body": "...", "broll_query": "...", "image_prompt": "..." }
  ]
}`;

  const data = await callGeminiJson(prompt);
  const results = {};
  const activeLangs = ENABLE_EN ? ['th', 'en'] : ['th'];
  let visualSourceTag = 'editorial_card';

  for (const lang of activeLangs) {
    const scriptText = lang === 'th' ? data.script_th : data.script_en;
    const rawScenes = (data.scenes_th || []).slice(0, 7);
    const brandHandle = lang === 'th' ? '@clarity60th' : '@clarity60';
    const prefix = `${slot.slot_code}_${lang}`;

    // 1. Generate Studio-Grade Expressive Voiceover FIRST
    const { mp3Path, subsJsonPath } = await generateStudioVoice(scriptText, lang, persona, workDir, prefix);
    const audioDuration = await getAudioDuration(mp3Path);

    // 2. Hybrid Commercial-Safe Visual Engine: Alternates Bespoke AI Cinema Art (original!) + Pixabay HD Moving Video!
    const preparedScenes = [];
    const usedPixabayIds = new Set();
    let pixabayCount = 0;
    let aiImgCount = 0;

    for (let i = 0; i < rawScenes.length; i++) {
      const s = rawScenes[i];
      let bgType = 'fallback';
      let bgPath = '';

      // In 'hybrid' mode: Scenes 0, 2, 4, 6 (Hook, Science, Twist, Takeaway) = Original AI Cinema Art; Scenes 1, 3, 5 = Real Pixabay HD Video!
      const preferPixabay = PIXABAY_API_KEY && (
        VISUAL_SOURCE_MODE === 'pixabay_first' ||
        (VISUAL_SOURCE_MODE === 'hybrid' && i % 2 === 1)
      );

      if (preferPixabay && s.broll_query) {
        const vidOut = path.join(workDir, `${prefix}_broll_${i}.mp4`);
        const fetched = await fetchPixabayVideo(s.broll_query, vidOut, usedPixabayIds);
        if (fetched) {
          bgType = 'video';
          bgPath = fetched;
          pixabayCount++;
        }
      }

      // Generate Bespoke Original AI Cinema Artwork via Gemini Image Generation (100% unique & commercial-safe!)
      if (bgType === 'fallback' && s.image_prompt) {
        const imgOut = path.join(workDir, `${prefix}_art_${i}.png`);
        const generated = await generateGeminiVisual(s.image_prompt, '9:16', imgOut);
        if (generated) {
          bgType = 'image';
          bgPath = generated.path;
          aiImgCount++;
        }
      }

      // Secondary fallback: if AI image skipped/failed and Pixabay key exists (unless ai_only), fetch Pixabay video
      if (bgType === 'fallback' && PIXABAY_API_KEY && VISUAL_SOURCE_MODE !== 'ai_only' && s.broll_query) {
        const vidOut = path.join(workDir, `${prefix}_broll_fb_${i}.mp4`);
        const fetched = await fetchPixabayVideo(s.broll_query, vidOut, usedPixabayIds);
        if (fetched) {
          bgType = 'video';
          bgPath = fetched;
          pixabayCount++;
        }
      }

      // Render sleek transparent editorial overlay PNG
      const overlayHtml = renderCinemaOverlayHtml({
        mode: activeMode,
        lang,
        sceneIndex: i,
        totalScenes: rawScenes.length,
        kicker: s.kicker,
        heading: s.heading,
        metric: s.metric,
        body: s.body,
        brandHandle,
        isSolidFallback: bgType === 'fallback',
      });
      const overlayPath = path.join(workDir, `${prefix}_ov_${i}.png`);
      await renderPngFromHtml(browser, overlayHtml, 1080, 1920, overlayPath, bgType !== 'fallback');
      preparedScenes.push({ bgType, bgPath, overlayPath });
    }

    if (pixabayCount > 0 && aiImgCount > 0) visualSourceTag = 'hybrid_pixabay_ai';
    else if (pixabayCount > 0) visualSourceTag = 'pixabay_hd_video';
    else if (aiImgCount > 0) visualSourceTag = 'ai_cinema_art';

    // 3. Build synced ASS subtitles
    const assPath = path.join(workDir, `${prefix}.ass`);
    await buildAssSubtitles(subsJsonPath, scriptText, audioDuration, lang, assPath);

    // 4. Assemble Cinema MP4 (audioDuration + 1.2s lock)
    const outMp4 = path.join(workDir, `${prefix}.mp4`);
    const { totalDuration, sizeMb } = await buildCinemaVideo({
      scenes: preparedScenes,
      mp3Path,
      assPath,
      audioDuration,
      outMp4,
      ambientMusic: AMBIENT_MUSIC,
    });

    // 5. Upload to Supabase Storage
    const storagePath = `${targetDate}/${prefix}.mp4`;
    const publicUrl = await uploadToStorage(outMp4, storagePath, 'video/mp4');
    results[lang] = { publicUrl, storagePath, totalDuration, sizeMb };
  }

  const totalSizeMb = Number(((results.th?.sizeMb || 0) + (results.en?.sizeMb || 0)).toFixed(2));
  const { error } = await supabase.from('clarity60_daily_items').upsert({
    item_date: targetDate,
    slot_code: slot.slot_code,
    item_type: 'video',
    visual_mode: activeMode,
    layout_style: 'cinema_v3',
    topic_source: customTopic ? 'custom_queue' : 'auto',
    voice_persona: persona.label,
    visual_source: visualSourceTag,
    phase,
    platforms: slot.platforms,
    title_th: data.title_th,
    title_en: data.title_en,
    script_th: data.script_th,
    script_en: data.script_en,
    caption_th: data.caption_th,
    caption_en: data.caption_en,
    hashtags_th: data.hashtags_th,
    hashtags_en: data.hashtags_en,
    media_th_url: results.th.publicUrl,
    media_en_url: results.en?.publicUrl || null,
    media_th_path: results.th.storagePath,
    media_en_path: results.en?.storagePath || null,
    duration_th: Number(results.th.totalDuration.toFixed(2)),
    duration_en: results.en ? Number(results.en.totalDuration.toFixed(2)) : null,
    file_size_mb: totalSizeMb,
    is_archived_media: false,
    status: 'ready',
    updated_at: new Date().toISOString(),
  }, { onConflict: 'item_date,slot_code' });

  if (error) throw new Error(`DB upsert failed for ${slot.slot_code}: ${error.message}`);
  if (customTopic) await markCustomTopicUsed(customTopic.id, targetDate);
  recentTitles.unshift(data.title_th);
  console.log(`✅ Built Cinema Video ${slot.slot_code} (${visualSourceTag} | ${persona.label}): ${results.th.totalDuration.toFixed(1)}s`);
}

async function main() {
  const { data: settings } = await supabase.from('clarity60_settings').select('*').eq('id', 1).single();
  const retentionDays = settings?.retention_days || 14;
  if (CLEANUP_ONLY) { await runStorageCleanup(retentionDays); return; }

  const targetDate = process.env.TARGET_DATE || getBangkokDateStr(0);
  const launchDate = settings?.launch_date || targetDate;
  const daysSinceLaunch = diffDays(launchDate, targetDate);

  let phase = 'week1';
  if (FORCE_PHASE === 'week1' || FORCE_PHASE === 'week2') phase = FORCE_PHASE;
  else if (settings?.phase_override === 'week1' || settings?.phase_override === 'week2') phase = settings.phase_override;
  else phase = daysSinceLaunch >= 7 ? 'week2' : 'week1';

  console.log(`🎬 Clarity60 v3.0 Cinema Pro | Date: ${targetDate} | Phase: ${phase} | Length: ${CLIP_LENGTH} | VisualMode: ${VISUAL_SOURCE_MODE} | Pixabay: ${PIXABAY_API_KEY ? 'ON' : 'OFF'}`);

  const slotPlan = getDailySlotPlan(phase);
  const { data: existingRows } = await supabase.from('clarity60_daily_items').select('slot_code, status').eq('item_date', targetDate);
  const existingReady = new Set((existingRows || []).filter((r) => r.status === 'ready').map((r) => r.slot_code));
  const pendingSlots = FORCE_REGENERATE ? slotPlan : slotPlan.filter((s) => !existingReady.has(s.slot_code));

  if (pendingSlots.length === 0) {
    console.log('✅ All slots for today are already ready! (Set force_regenerate=true to rebuild with v3.0)');
    await runStorageCleanup(retentionDays);
    return;
  }

  const { data: recentRows } = await supabase.from('clarity60_daily_items').select('title_th').order('created_at', { ascending: false }).limit(40);
  const recentTitles = (recentRows || []).map((r) => r.title_th).filter(Boolean);

  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'clarity60-v3-'));
  const browser = await chromium.launch({ headless: true });

  let successCount = 0;
  let failCount = 0;
  try {
    for (const slot of pendingSlots) {
      try {
        if (slot.item_type === 'image') await generateImageSlot(slot, targetDate, phase, recentTitles, browser, workDir);
        else await generateVideoSlot(slot, targetDate, phase, recentTitles, browser, workDir);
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
  console.log(`🎉 Clarity60 v3.0 Cinema Pro complete! (${successCount} succeeded, ${failCount} failed)`);
}

main().catch((err) => { console.error('❌ Fatal error:', err); process.exit(1); });
