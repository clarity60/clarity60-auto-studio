#!/usr/bin/env node
/**
 * Clarity60 Auto-Studio v2.0 Pro — Daily Autopilot Engine
 * Upgrades in v2.0 Pro:
 *  - Updated Gemini 2026 Free/Flash models (gemini-3.5-flash-lite -> gemini-3.8-flash -> gemini-3.1-flash-lite)
 *  - Custom Topic Queue integration (picks pending user topics from clarity60_topic_queue first!)
 *  - Multi-layout infographics rotated daily ('editorial' | 'myth_vs_fact' | 'timeline')
 *  - Smooth FFmpeg xfade transitions between all 5 video scenes
 *  - Gentle copyright-free ambient pad synthesized inside FFmpeg (auto-mixed beneath narration, toggleable)
 *  - Strict Audio-Driven Duration Lock (exact ffprobe audio duration + 1.2s buffer — ZERO cutoff!)
 *  - Strict failure exit code if 0 slots succeed (never silently passes green on total failure)
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createClient } from '@supabase/supabase-js';
import { chromium } from 'playwright';
import { renderInfographicHtml, renderVideoSlideHtml } from './templates.mjs';

const execFileAsync = promisify(execFile);

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FORCE_PHASE = process.env.FORCE_PHASE || 'auto';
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
              temperature: 0.8,
              maxOutputTokens: 4096,
            },
          }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}: ${await res.text()}`);
        }
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
        return JSON.parse(cleaned);
      } catch (err) {
        lastErr = err;
        console.warn(`⚠️ Gemini (${model} try ${attempt}) failed: ${err.message}`);
        await new Promise((r) => setTimeout(r, 2000 * attempt));
      }
    }
  }
  throw new Error(`Gemini failed on all models: ${lastErr?.message}`);
}

async function generateEdgeTts(text, lang, workDir, prefix) {
  const txtPath = path.join(workDir, `${prefix}.txt`);
  const mp3Path = path.join(workDir, `${prefix}.mp3`);
  const subsJsonPath = path.join(workDir, `${prefix}_subs.json`);
  await fs.writeFile(txtPath, text, 'utf8');

  const voices = lang === 'th'
    ? ['th-TH-NiwatNeural', 'th-TH-PremwadeeNeural']
    : ['en-US-AndrewMultilingualNeural', 'en-US-AriaNeural'];
  const rate = lang === 'th' ? '+4%' : '+2%';

  let lastErr = null;
  for (const voice of voices) {
    try {
      await execFileAsync('python3', [
        path.resolve('scripts/tts_edge.py'),
        txtPath,
        voice,
        rate,
        mp3Path,
        subsJsonPath,
      ], { timeout: 120000 });
      const stat = await fs.stat(mp3Path);
      if (stat.size < 2000) throw new Error('Audio file too small');
      return { mp3Path, subsJsonPath, voice };
    } catch (err) {
      lastErr = err;
      console.warn(`⚠️ TTS voice ${voice} failed: ${err.message}`);
    }
  }
  throw new Error(`All TTS voices failed for ${lang}: ${lastErr?.message}`);
}

async function getAudioDuration(mp3Path) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    mp3Path,
  ]);
  const dur = parseFloat(stdout.trim());
  if (!Number.isFinite(dur) || dur <= 0) {
    throw new Error(`Invalid audio duration from ffprobe: ${stdout}`);
  }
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

async function buildAssSubtitles(subsJsonPath, fallbackText, audioDuration, lang, mode, outAssPath) {
  let words = [];
  try {
    words = JSON.parse(await fs.readFile(subsJsonPath, 'utf8'));
  } catch {
    words = [];
  }

  const primaryColor = mode === 'dark' ? '&H00FFFFFF' : '&H001B1818';
  const backColor = mode === 'dark' ? '&H99080C14' : '&HAAEEF4F7';
  const outlineColor = mode === 'dark' ? '&H00000000' : '&H00FFFFFF';
  const fontName = lang === 'th' ? 'Noto Sans Thai' : 'Noto Sans';
  const fontSize = lang === 'th' ? 54 : 52;

  const lines = [];
  if (words.length >= 4) {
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
    const chunks = fallbackText.match(/.{1,34}(\s|$)/g) || [fallbackText];
    const perChunk = audioDuration / Math.max(chunks.length, 1);
    chunks.forEach((chunk, idx) => {
      const text = chunk.trim();
      if (text) {
        lines.push({
          start: idx * perChunk,
          end: (idx + 1) * perChunk,
          text,
        });
      }
    });
  }

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontName},${fontSize},${primaryColor},&H0000FFFF,${outlineColor},${backColor},1,0,0,0,100,100,0,0,3,3,0,2,70,70,320,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events = lines.map((l) => {
    const safe = l.text.replace(/[{}]/g, '').replace(/\r?\n/g, ' ');
    return `Dialogue: 0,${formatAssTime(l.start)},${formatAssTime(l.end)},Default,,0,0,0,,${safe}`;
  }).join('\n');

  await fs.writeFile(outAssPath, header + events + '\n', 'utf8');
}

async function renderPngFromHtml(browser, html, width, height, outPng) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(150);
  await page.screenshot({ path: outPng, type: 'png' });
  await page.close();
}

async function buildVideoWithFfmpeg({ slidePaths, mp3Path, assPath, audioDuration, outMp4, ambientMusic = true }) {
  // CRITICAL RULE: Video duration = EXACT audio duration + 1.2s outro buffer (NEVER cuts off speech!)
  const totalDuration = audioDuration + 1.2;
  const n = slidePaths.length;
  const fadeDur = 0.45;
  const slideDur = (totalDuration + (n - 1) * fadeDur) / n;
  const fps = 30;
  const framesPerSlide = Math.ceil(slideDur * fps) + 2;

  const inputs = [];
  const filterParts = [];
  slidePaths.forEach((p, idx) => {
    inputs.push('-loop', '1', '-t', (slideDur + 0.2).toFixed(3), '-i', p);
    filterParts.push(
      `[${idx}:v]scale=1134:2016,zoompan=z='min(zoom+0.00032,1.05)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${framesPerSlide}:s=1080x1920:fps=${fps},format=yuv420p,setsar=1,trim=duration=${slideDur.toFixed(3)},setpts=PTS-STARTPTS[v${idx}]`
    );
  });

  const audioIdx = n;
  inputs.push('-i', mp3Path);

  // Smooth xfade transition chain across all 5 scenes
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
    // Synthesize a gentle, copyright-free Cmaj9 warm ambient pad beneath narration
    const fadeOutStart = Math.max(0, totalDuration - 1.6).toFixed(2);
    filterParts.push(
      `[${audioIdx}:a]apad=pad_dur=1.2[voice]`
    );
    filterParts.push(
      `aevalsrc=0.25*sin(2*PI*130.81*t)+0.20*sin(2*PI*196.00*t)+0.16*sin(2*PI*246.94*t)+0.12*sin(2*PI*293.66*t)*(0.7+0.3*sin(2*PI*0.18*t)):s=44100:d=${totalDuration.toFixed(3)},lowpass=f=380,afade=t=in:st=0:d=1.2,afade=t=out:st=${fadeOutStart}:d=1.5,volume=0.055[amb]`
    );
    filterParts.push(
      `[voice][amb]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[aout]`
    );
  } else {
    filterParts.push(`[${audioIdx}:a]apad=pad_dur=1.2[aout]`);
  }

  await execFileAsync('ffmpeg', [
    '-y',
    ...inputs,
    '-filter_complex', filterParts.join(';'),
    '-map', '[vout]',
    '-map', '[aout]',
    '-t', totalDuration.toFixed(3),
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '24',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-b:a', '128k',
    '-movflags', '+faststart',
    outMp4,
  ], { timeout: 300000 });

  const stat = await fs.stat(outMp4);
  if (stat.size < 50000) throw new Error('Rendered MP4 is unexpectedly small');
  return { totalDuration, sizeMb: Number((stat.size / (1024 * 1024)).toFixed(2)) };
}

async function uploadToStorage(localPath, storagePath, contentType) {
  const fileBuffer = await fs.readFile(localPath);
  const { error } = await supabase.storage.from(BUCKET).upload(storagePath, fileBuffer, {
    contentType,
    upsert: true,
  });
  if (error) throw new Error(`Storage upload failed (${storagePath}): ${error.message}`);
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

async function runStorageCleanup(retentionDays) {
  const cutoffDate = getBangkokDateStr(-retentionDays);
  console.log(`🧹 Checking storage cleanup for items older than ${cutoffDate} (${retentionDays} days)...`);
  const { data: oldRows, error } = await supabase
    .from('clarity60_daily_items')
    .select('id, item_date, slot_code, media_th_path, media_en_path')
    .eq('is_archived_media', false)
    .lt('item_date', cutoffDate);

  if (error) {
    console.warn('⚠️ Cleanup query error:', error.message);
    return;
  }
  if (!oldRows || oldRows.length === 0) {
    console.log('✅ Storage is clean — no expired media files to delete.');
    return;
  }

  const pathsToDelete = [];
  for (const row of oldRows) {
    if (row.media_th_path) pathsToDelete.push(row.media_th_path);
    if (row.media_en_path) pathsToDelete.push(row.media_en_path);
  }

  if (pathsToDelete.length > 0) {
    const { error: rmErr } = await supabase.storage.from(BUCKET).remove(pathsToDelete);
    if (rmErr) console.warn('⚠️ Storage remove warning:', rmErr.message);
  }

  const ids = oldRows.map((r) => r.id);
  await supabase
    .from('clarity60_daily_items')
    .update({
      is_archived_media: true,
      media_th_url: null,
      media_en_url: null,
      status: 'archived',
      updated_at: new Date().toISOString(),
    })
    .in('id', ids);

  console.log(`✅ Archived ${oldRows.length} old items & freed ${pathsToDelete.length} storage files.`);
}

async function pullNextCustomTopic(targetType) {
  try {
    const { data, error } = await supabase
      .from('clarity60_topic_queue')
      .select('*')
      .eq('status', 'pending')
      .eq('target_type', targetType)
      .order('created_at', { ascending: true })
      .limit(1);
    if (error || !data || data.length === 0) return null;
    return data[0];
  } catch {
    return null;
  }
}

async function markCustomTopicUsed(queueId, targetDate) {
  if (!queueId) return;
  await supabase
    .from('clarity60_topic_queue')
    .update({ status: 'used', used_on_date: targetDate })
    .eq('id', queueId);
}

function pickInfographicLayout(targetDate, slotCode) {
  const layouts = ['editorial', 'myth_vs_fact', 'timeline'];
  const dayNum = parseInt(targetDate.slice(-2), 10) || 1;
  const offset = slotCode === 'IMG_2' ? 1 : 0;
  return layouts[(dayNum + offset) % layouts.length];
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
    ? 'Science, Human Brain, Health, Sleep, or How Everyday Things Work'
    : 'Timeless Psychology, Productivity Habits, Smart Decision-Making, or Personal Finance Mindset';

  const topicDirective = customTopic
    ? `MANDATORY USER TOPIC: "${customTopic.topic_title}"${customTopic.notes ? ` (Notes: ${customTopic.notes})` : ''}.`
    : `Create 1 evergreen, practical, scientifically accurate Thai infographic card in the domain: ${topicDomain}. Avoid repeating: ${JSON.stringify(recentTitles.slice(0, 30))}.`;

  const layoutHint = layoutStyle === 'myth_vs_fact'
    ? 'Structure the 3 points strictly as: point[0] = Common Myth (ความเชื่อผิด), point[1] = Scientific Fact (ความจริง), point[2] = Practical Action (สิ่งที่ควรทำแทน).'
    : layoutStyle === 'timeline'
      ? 'Structure the 3 points as 3 sequential actionable steps (Step 1 -> Step 2 -> Step 3).'
      : 'Structure the 3 points as 3 sharp, memorable insights.';

  const prompt = `You are the lead editor of Clarity60 TH, a high-trust Thai educational media brand.
${topicDirective}
${layoutHint}

Return strict JSON:
{
  "badge": "2-3 word short category badge in Thai (e.g. จิตวิทยา 60 วิ)",
  "headline": "Punchy Thai headline under 38 chars",
  "subtitle": "1 concise Thai sentence under 75 chars explaining why this matters",
  "points": [
    { "title": "Short Thai point 1 (<=28 chars)", "desc": "Clear actionable Thai explanation (<=68 chars)" },
    { "title": "Short Thai point 2 (<=28 chars)", "desc": "Clear actionable Thai explanation (<=68 chars)" },
    { "title": "Short Thai point 3 (<=28 chars)", "desc": "Clear actionable Thai explanation (<=68 chars)" }
  ],
  "takeaway": "1 memorable Thai summary sentence under 65 chars",
  "caption_th": "Engaging Thai caption for Facebook & Instagram (3-4 lines, warm, practical, ends with a save/share prompt)",
  "hashtags_th": "#ความรู้รอบตัว #จิตวิทยา #พัฒนาตัวเอง #Clarity60TH"
}`;

  const data = await callGeminiJson(prompt);
  const html = renderInfographicHtml({
    mode: activeMode,
    layoutStyle,
    badge: data.badge,
    headline: data.headline,
    subtitle: data.subtitle,
    points: data.points,
    takeaway: data.takeaway,
    brandLabel: 'Clarity60 TH',
  });

  const pngPath = path.join(workDir, `${slot.slot_code}_th.png`);
  await renderPngFromHtml(browser, html, 1080, 1350, pngPath);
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
    phase,
    platforms: slot.platforms,
    title_th: data.headline,
    title_en: null,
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
  console.log(`✅ Built Image ${slot.slot_code} (${activeMode} / ${layoutStyle}): ${data.headline}`);
}

async function generateVideoSlot(slot, targetDate, phase, recentTitles, browser, workDir) {
  const customTopic = await pullNextCustomTopic('video');
  const activeMode = customTopic && customTopic.visual_mode !== 'auto' ? customTopic.visual_mode : slot.visual_mode;

  const topicDomain = activeMode === 'dark'
    ? 'Science, Human Body & Brain, Sleep, Nature, or How Everyday Engineering Works'
    : 'Human Psychology, Cognitive Biases, Habits, Productivity, or Timeless Life & Money Principles';

  const topicDirective = customTopic
    ? `MANDATORY USER TOPIC: "${customTopic.topic_title}"${customTopic.notes ? ` (Notes: ${customTopic.notes})` : ''}.`
    : `Create ONE fascinating, accurate, timeless educational topic in: ${topicDomain}. Avoid repeating: ${JSON.stringify(recentTitles.slice(0, 30))}.`;

  const prompt = `You are the executive producer of Clarity60 (a global evergreen 60-second visual edutainment channel).
${topicDirective}

CRITICAL SCRIPT RULES:
- Both script_th and script_en MUST be complete stories with a strong curiosity hook, clear explanation, and satisfying closing line (~42 to 55 seconds when spoken naturally: 110–130 words in English, natural conversational Thai without English jargon overload).
- Provide exactly 5 visual slides matching the narration arc: [0: Hook, 1: Fact/Mechanism, 2: Key Insight, 3: Practical Application, 4: Memorable Takeaway].
- Allowed icon names: "brain", "clock", "spark", "chart", "check", "globe", "heart", "bolt", "shield", "coin".

Return strict JSON:
{
  "title_th": "Short punchy Thai title (<=36 chars)",
  "title_en": "Short punchy English title (<=36 chars)",
  "script_th": "Full natural Thai spoken narration (complete sentences, no stage directions)",
  "script_en": "Full natural Simple Global English spoken narration (complete sentences, no stage directions)",
  "caption_th": "Concise Thai caption + save/comment call-to-action",
  "hashtags_th": "#ความรู้รอบตัว #วิทยาศาสตร์ #จิตวิทยา #Clarity60TH",
  "caption_en": "Concise English caption + save/comment call-to-action",
  "hashtags_en": "#science #psychology #learnin60seconds #clarity60",
  "slides_th": [
    { "kicker": "HOOK", "heading": "<=30 chars", "metric": "optional short stat or empty", "body": "<=65 chars", "icon": "brain" },
    { "kicker": "THE MECHANISM", "heading": "...", "metric": "", "body": "...", "icon": "spark" },
    { "kicker": "KEY INSIGHT", "heading": "...", "metric": "", "body": "...", "icon": "chart" },
    { "kicker": "HOW TO USE IT", "heading": "...", "metric": "", "body": "...", "icon": "clock" },
    { "kicker": "TAKEAWAY", "heading": "...", "metric": "", "body": "...", "icon": "check" }
  ],
  "slides_en": [
    { "kicker": "HOOK", "heading": "<=30 chars", "metric": "optional short stat or empty", "body": "<=65 chars", "icon": "brain" },
    { "kicker": "THE MECHANISM", "heading": "...", "metric": "", "body": "...", "icon": "spark" },
    { "kicker": "KEY INSIGHT", "heading": "...", "metric": "", "body": "...", "icon": "chart" },
    { "kicker": "HOW TO USE IT", "heading": "...", "metric": "", "body": "...", "icon": "clock" },
    { "kicker": "TAKEAWAY", "heading": "...", "metric": "", "body": "...", "icon": "check" }
  ]
}`;

  const data = await callGeminiJson(prompt);
  const results = {};

  const activeLangs = ENABLE_EN ? ['th', 'en'] : ['th'];
  for (const lang of activeLangs) {
    const scriptText = lang === 'th' ? data.script_th : data.script_en;
    const slides = lang === 'th' ? data.slides_th : data.slides_en;
    const brandHandle = lang === 'th' ? '@clarity60th' : '@clarity60';
    const prefix = `${slot.slot_code}_${lang}`;

    // 1. Generate audio FIRST
    const { mp3Path, subsJsonPath } = await generateEdgeTts(scriptText, lang, workDir, prefix);
    const audioDuration = await getAudioDuration(mp3Path);

    // 2. Render 5 crisp 1080x1920 PNG slides
    const slidePaths = [];
    for (let i = 0; i < slides.length; i++) {
      const s = slides[i];
      const html = renderVideoSlideHtml({
        mode: activeMode,
        lang,
        sceneIndex: i,
        totalScenes: slides.length,
        kicker: s.kicker,
        heading: s.heading,
        metric: s.metric,
        body: s.body,
        icon: s.icon,
        brandHandle,
      });
      const slidePng = path.join(workDir, `${prefix}_slide_${i}.png`);
      await renderPngFromHtml(browser, html, 1080, 1920, slidePng);
      slidePaths.push(slidePng);
    }

    // 3. Build synced ASS subtitles
    const assPath = path.join(workDir, `${prefix}.ass`);
    await buildAssSubtitles(subsJsonPath, scriptText, audioDuration, lang, activeMode, assPath);

    // 4. Render MP4 with xfade transitions + optional ambient pad, locked to audioDuration + 1.2s
    const outMp4 = path.join(workDir, `${prefix}.mp4`);
    const { totalDuration, sizeMb } = await buildVideoWithFfmpeg({
      slidePaths,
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
    layout_style: 'xfade_v2',
    topic_source: customTopic ? 'custom_queue' : 'auto',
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
  console.log(`✅ Built Video ${slot.slot_code} (${activeMode}): TH ${results.th.totalDuration.toFixed(1)}s${results.en ? ` | EN ${results.en.totalDuration.toFixed(1)}s` : ' (Thai-only mode)'}`);
}

async function main() {
  const { data: settings, error: setErr } = await supabase
    .from('clarity60_settings')
    .select('*')
    .eq('id', 1)
    .single();

  if (setErr) {
    console.warn('⚠️ Settings fetch warning (check SUPABASE_SERVICE_ROLE_KEY & grants):', setErr.message);
  }

  const retentionDays = settings?.retention_days || 14;
  if (CLEANUP_ONLY) {
    await runStorageCleanup(retentionDays);
    return;
  }

  const targetDate = process.env.TARGET_DATE || getBangkokDateStr(0);
  const launchDate = settings?.launch_date || targetDate;
  const daysSinceLaunch = diffDays(launchDate, targetDate);

  let phase = 'week1';
  if (FORCE_PHASE === 'week1' || FORCE_PHASE === 'week2') {
    phase = FORCE_PHASE;
  } else if (settings?.phase_override === 'week1' || settings?.phase_override === 'week2') {
    phase = settings.phase_override;
  } else {
    phase = daysSinceLaunch >= 7 ? 'week2' : 'week1';
  }

  console.log(`🚀 Clarity60 Auto-Studio v2.0 Pro | Date: ${targetDate} | Phase: ${phase} (Day ${daysSinceLaunch + 1}) | Ambient: ${AMBIENT_MUSIC ? 'ON' : 'OFF'}`);

  const slotPlan = getDailySlotPlan(phase);
  const { data: existingRows } = await supabase
    .from('clarity60_daily_items')
    .select('slot_code, status')
    .eq('item_date', targetDate);

  const existingReady = new Set((existingRows || []).filter((r) => r.status === 'ready').map((r) => r.slot_code));
  const pendingSlots = FORCE_REGENERATE
    ? slotPlan
    : slotPlan.filter((s) => !existingReady.has(s.slot_code));

  if (pendingSlots.length === 0) {
    console.log('✅ All slots for today are already built and ready!');
    await runStorageCleanup(retentionDays);
    return;
  }

  const { data: recentRows } = await supabase
    .from('clarity60_daily_items')
    .select('title_th')
    .order('created_at', { ascending: false })
    .limit(40);
  const recentTitles = (recentRows || []).map((r) => r.title_th).filter(Boolean);

  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'clarity60-v2-'));
  const browser = await chromium.launch({ headless: true });

  let successCount = 0;
  let failCount = 0;

  try {
    for (const slot of pendingSlots) {
      try {
        if (slot.item_type === 'image') {
          await generateImageSlot(slot, targetDate, phase, recentTitles, browser, workDir);
        } else {
          await generateVideoSlot(slot, targetDate, phase, recentTitles, browser, workDir);
        }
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

  if (pendingSlots.length > 0 && successCount === 0) {
    console.error(`❌ All ${failCount} slots failed. Failing workflow so you are alerted immediately.`);
    process.exit(1);
  }
  console.log(`🎉 Clarity60 v2.0 Pro run complete! (${successCount} succeeded, ${failCount} failed)`);
}

main().catch((err) => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});
