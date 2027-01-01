/**
 * Clarity60 Auto-Studio v7.0 — Free Official Auto-Poster (Facebook + Instagram + YouTube Shorts)
 * Zero extra npm dependencies (uses Node 22 built-in fetch + @supabase/supabase-js).
 *
 * Official APIs used (100% Free & TOS-Safe):
 * - Facebook Page: Meta Graph API v21.0 (/{page-id}/photos, /{page-id}/videos)
 * - Instagram Creator/Business: Meta Graph API v21.0 (/{ig-user-id}/media + /media_publish)
 * - YouTube Shorts: YouTube Data API v3 (OAuth2 Refresh Token + Resumable Upload)
 *
 * Note: TikTok is intentionally kept human-in-the-loop so you can attach TikTok Shop affiliate baskets.
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Meta (Facebook + Instagram)
const FB_PAGE_ID = (process.env.FB_PAGE_ID || '').trim();
const FB_PAGE_ACCESS_TOKEN = (process.env.FB_PAGE_ACCESS_TOKEN || '').trim();
const IG_USER_ID = (process.env.IG_USER_ID || '').trim();
const GRAPH_VER = process.env.META_GRAPH_VERSION || 'v21.0';

// YouTube Data API v3
const YT_CLIENT_ID = (process.env.YT_CLIENT_ID || '').trim();
const YT_CLIENT_SECRET = (process.env.YT_CLIENT_SECRET || '').trim();
const YT_REFRESH_TOKEN = (process.env.YT_REFRESH_TOKEN || '').trim();
const YT_PRIVACY_STATUS = (process.env.YT_PRIVACY_STATUS || 'private').trim(); // private | unlisted | public
const YT_DAILY_CAP = Math.max(1, Number(process.env.YT_DAILY_CAP || 2)); // v13.0 Growth Cap: 2 top Shorts/day so clips don't cannibalize seed views

// Controls
const POST_MODE = (process.env.POST_MODE || 'next').trim(); // next (1 per platform) | all
const DRY_RUN = String(process.env.DRY_RUN || 'false').toLowerCase() === 'true';
const REQUESTED_PLATFORMS = new Set(
  String(process.env.POST_PLATFORMS || 'fb,ig,yt')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
);

function getBangkokDateStr(offsetDays = 0) {
  const now = new Date();
  const bkkMs = now.getTime() + (7 * 60 + now.getTimezoneOffset()) * 60 * 1000 + offsetDays * 86400000;
  return new Date(bkkMs).toISOString().slice(0, 10);
}

const TARGET_DATE = (process.env.TARGET_DATE || '').trim() || getBangkokDateStr(0);

// ─── Caption Helpers (Mirrors web/index.html v6.2 rules) ─────────────────────
function cleanTagList(tagsStr, maxCount = 6, extraTags = []) {
  const raw = String(tagsStr || '').match(/#[^\s#]+/g) || [];
  const merged = [...raw, ...extraTags];
  const seen = new Set();
  const out = [];
  for (const t of merged) {
    const key = t.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(t);
      if (out.length >= maxCount) break;
    }
  }
  return out.join(' ');
}

function buildShortsTitle(titleStr) {
  const clean = String(titleStr || 'Clarity60 TH').replace(/\s+/g, ' ').trim();
  const full = `${clean} #Shorts #Clarity60TH`;
  if (full.length <= 98) return full;
  const med = `${clean} #Shorts`;
  if (med.length <= 98) return med;
  let cut = clean.slice(0, 86).trim();
  const lastSp = cut.lastIndexOf(' ');
  if (lastSp > 55) cut = cut.slice(0, lastSp).trim();
  return `${cut}… #Shorts`;
}

export function buildPlatformCaptions(item) {
  const title = String(item.title_th || '').replace(/\s+/g, ' ').trim();
  const cap = String(item.caption_th || '').trim();
  const firstSentence = (cap.split(/(?<=[?!.])\s+|\n/)[0] || cap).slice(0, 140).trim();

  const fbTags = cleanTagList(item.hashtags_th, 4, ['#Clarity60TH', '#ความรู้รอบตัว']);
  const igTags = cleanTagList(item.hashtags_th, 7, ['#Clarity60TH', '#พัฒนาตัวเอง', '#สาระดีๆ', '#ความรู้รอบตัว']);
  const ytTags = cleanTagList(item.hashtags_th, 6, ['#Shorts', '#Clarity60TH', '#ความรู้รอบตัว']);
  const ytTagArray = (ytTags.match(/#[^\s#]+/g) || []).map((t) => t.replace(/^#/, ''));

  const fb = [
    title ? `💡 ${title}` : '',
    cap,
    '💬 คุณเคยเจอเรื่องแบบนี้ไหมครับ? คอมเมนต์มาแชร์กันได้เลย\n📌 กดติดตาม Clarity60 TH เพื่อสาระเข้าใจง่ายทุกวัน',
    fbTags,
  ].filter(Boolean).join('\n\n');

  const ig = [
    title ? `${title} ✨` : '',
    cap,
    '🔖 กดบันทึกไว้ดูซ้ำ หรือแชร์ให้เพื่อนที่ควรรู้เรื่องนี้\nติดตาม @clarity60th สำหรับความรู้วันละ 1 นาที',
    `.\n.\n${igTags}`,
  ].filter(Boolean).join('\n\n');

  const ytTitle = buildShortsTitle(title || firstSentence);
  const ytDesc = [
    title,
    cap,
    '━━━━━━━━━━━━━━━\n📌 ติดตาม Clarity60 TH ได้ทุกช่องทาง\n• Facebook: Clarity60 TH\n• Instagram: @clarity60th\n• TikTok: @clarity60.th\n• YouTube: Clarity60 TH\n━━━━━━━━━━━━━━━',
    ytTags,
  ].filter(Boolean).join('\n\n');

  return { fb, ig, ytTitle, ytDesc, ytTagArray };
}

function orderInterleavedItems(items) {
  const videos = items
    .filter((i) => i.item_type === 'video')
    .sort((a, b) => String(a.slot_code || '').localeCompare(String(b.slot_code || '')));
  const images = items
    .filter((i) => i.item_type !== 'video')
    .sort((a, b) => String(a.slot_code || '').localeCompare(String(b.slot_code || '')));
  const ordered = [];
  const maxLen = Math.max(videos.length, images.length);
  for (let i = 0; i < maxLen; i++) {
    if (videos[i]) ordered.push(videos[i]);
    if (images[i]) ordered.push(images[i]);
  }
  return ordered;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ─── 1. Facebook Page Publisher (Meta Graph API) ─────────────────────────────
async function postToFacebook(item, caption) {
  if (!FB_PAGE_ID || !FB_PAGE_ACCESS_TOKEN) {
    throw new Error('Missing FB_PAGE_ID or FB_PAGE_ACCESS_TOKEN');
  }
  const mediaUrl = item.media_th_url;
  if (!mediaUrl) throw new Error('Missing media_th_url');

  if (item.item_type === 'image') {
    const endpoint = `https://graph.facebook.com/${GRAPH_VER}/${FB_PAGE_ID}/photos`;
    const body = new URLSearchParams({
      url: mediaUrl,
      message: caption,
      published: 'true',
      access_token: FB_PAGE_ACCESS_TOKEN,
    });
    const res = await fetch(endpoint, { method: 'POST', body });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(`FB Photo API error: ${data?.error?.message || res.status}`);
    }
    return data.post_id || data.id;
  }

  // Video post (Reels/Video compatible via page /videos endpoint)
  const endpoint = `https://graph.facebook.com/${GRAPH_VER}/${FB_PAGE_ID}/videos`;
  const body = new URLSearchParams({
    file_url: mediaUrl,
    title: String(item.title_th || 'Clarity60 TH').slice(0, 95),
    description: caption,
    published: 'true',
    access_token: FB_PAGE_ACCESS_TOKEN,
  });
  const res = await fetch(endpoint, { method: 'POST', body });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(`FB Video API error: ${data?.error?.message || res.status}`);
  }
  return data.id;
}

// ─── 2. Instagram Creator/Business Publisher (Meta Graph API) ────────────────
async function postToInstagram(item, caption) {
  if (!IG_USER_ID || !FB_PAGE_ACCESS_TOKEN) {
    throw new Error('Missing IG_USER_ID or FB_PAGE_ACCESS_TOKEN');
  }
  const mediaUrl = item.media_th_url;
  if (!mediaUrl) throw new Error('Missing media_th_url');

  const createEndpoint = `https://graph.facebook.com/${GRAPH_VER}/${IG_USER_ID}/media`;
  const params = item.item_type === 'image'
    ? new URLSearchParams({
        image_url: mediaUrl,
        caption,
        access_token: FB_PAGE_ACCESS_TOKEN,
      })
    : new URLSearchParams({
        media_type: 'REELS',
        video_url: mediaUrl,
        caption,
        share_to_feed: 'true',
        ...(item.cover_url_th ? { cover_url: item.cover_url_th } : {}),
        access_token: FB_PAGE_ACCESS_TOKEN,
      });

  const cRes = await fetch(createEndpoint, { method: 'POST', body: params });
  const cData = await cRes.json();
  if (!cRes.ok || cData.error || !cData.id) {
    throw new Error(`IG Create Container error: ${cData?.error?.message || cRes.status}`);
  }
  const creationId = cData.id;

  // Poll container status until FINISHED (images are fast; videos take 15-90s)
  const maxAttempts = item.item_type === 'image' ? 10 : 36;
  const delayMs = item.item_type === 'image' ? 2000 : 5000;
  let ready = false;
  for (let i = 0; i < maxAttempts; i++) {
    await sleep(delayMs);
    const sRes = await fetch(
      `https://graph.facebook.com/${GRAPH_VER}/${creationId}?fields=status_code,status&access_token=${encodeURIComponent(FB_PAGE_ACCESS_TOKEN)}`
    );
    const sData = await sRes.json();
    if (sData.status_code === 'FINISHED') {
      ready = true;
      break;
    }
    if (sData.status_code === 'ERROR' || sData.status_code === 'EXPIRED') {
      throw new Error(`IG Container failed: ${sData.status_code} (${sData.status || ''})`);
    }
  }
  if (!ready) {
    throw new Error('IG Container timed out waiting for FINISHED status');
  }

  const pubEndpoint = `https://graph.facebook.com/${GRAPH_VER}/${IG_USER_ID}/media_publish`;
  const pubRes = await fetch(pubEndpoint, {
    method: 'POST',
    body: new URLSearchParams({
      creation_id: creationId,
      access_token: FB_PAGE_ACCESS_TOKEN,
    }),
  });
  const pubData = await pubRes.json();
  if (!pubRes.ok || pubData.error || !pubData.id) {
    throw new Error(`IG Publish error: ${pubData?.error?.message || pubRes.status}`);
  }
  return pubData.id;
}

// ─── 3. YouTube Shorts Publisher (YouTube Data API v3) ───────────────────────
async function getYouTubeAccessToken() {
  if (!YT_CLIENT_ID || !YT_CLIENT_SECRET || !YT_REFRESH_TOKEN) {
    throw new Error('Missing YT_CLIENT_ID, YT_CLIENT_SECRET, or YT_REFRESH_TOKEN');
  }
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: YT_CLIENT_ID,
      client_secret: YT_CLIENT_SECRET,
      refresh_token: YT_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`YouTube OAuth error: ${data.error_description || data.error || res.status}`);
  }
  return data.access_token;
}

async function postToYouTubeShorts(item, ytTitle, ytDesc, ytTags) {
  if (item.item_type !== 'video') {
    throw new Error('YouTube Shorts supports video items only');
  }
  const mediaUrl = item.media_th_url;
  if (!mediaUrl) throw new Error('Missing media_th_url');

  const accessToken = await getYouTubeAccessToken();

  // Download video to temporary file for clean resumable upload
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'c60-yt-'));
  const tmpMp4 = path.join(tmpDir, `${item.slot_code}.mp4`);
  try {
    const dlRes = await fetch(mediaUrl);
    if (!dlRes.ok) throw new Error(`Failed to download video from Supabase (${dlRes.status})`);
    const videoBuf = Buffer.from(await dlRes.arrayBuffer());
    await fs.writeFile(tmpMp4, videoBuf);

    const metadata = {
      snippet: {
        title: ytTitle.slice(0, 100),
        description: ytDesc.slice(0, 4900),
        tags: ytTags.slice(0, 15),
        categoryId: '27', // Education
        defaultLanguage: 'th',
        defaultAudioLanguage: 'th',
      },
      status: {
        privacyStatus: ['public', 'unlisted', 'private'].includes(YT_PRIVACY_STATUS)
          ? YT_PRIVACY_STATUS
          : 'private',
        selfDeclaredMadeForKids: false,
      },
    };

    const initRes = await fetch(
      'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Length': String(videoBuf.length),
          'X-Upload-Content-Type': 'video/mp4',
        },
        body: JSON.stringify(metadata),
      }
    );
    if (!initRes.ok) {
      const errTxt = await initRes.text();
      throw new Error(`YouTube init upload failed (${initRes.status}): ${errTxt.slice(0, 300)}`);
    }
    const uploadUrl = initRes.headers.get('location');
    if (!uploadUrl) throw new Error('YouTube did not return resumable upload Location header');

    const putRes = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': String(videoBuf.length),
      },
      body: videoBuf,
    });
    const putData = await putRes.json();
    if (!putRes.ok || putData.error || !putData.id) {
      throw new Error(`YouTube upload failed: ${putData?.error?.message || putRes.status}`);
    }
    return putData.id;
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

// ─── Main Runner ─────────────────────────────────────────────────────────────
async function main() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

  const fbReady = Boolean(FB_PAGE_ID && FB_PAGE_ACCESS_TOKEN) && REQUESTED_PLATFORMS.has('fb');
  const igReady = Boolean(IG_USER_ID && FB_PAGE_ACCESS_TOKEN) && REQUESTED_PLATFORMS.has('ig');
  const ytReady = Boolean(YT_CLIENT_ID && YT_CLIENT_SECRET && YT_REFRESH_TOKEN) && REQUESTED_PLATFORMS.has('yt');

  console.log(`🚀 Clarity60 Auto-Poster v7.2 (6-Slot FB/IG + 2/Day YT Growth Cap) | Date: ${TARGET_DATE} | Mode: ${POST_MODE} | DryRun: ${DRY_RUN}`);
  console.log(`   Channels active -> FB: ${fbReady ? 'ON' : 'SKIP'} | IG: ${igReady ? 'ON' : 'SKIP'} | YT Shorts: ${ytReady ? 'ON' : 'SKIP'} (privacy=${YT_PRIVACY_STATUS})`);

  if (!fbReady && !igReady && !ytReady && !DRY_RUN) {
    console.log('ℹ️ No social API secrets configured yet. Exiting cleanly (0 errors).');
    return;
  }

  const { data: items, error } = await supabase
    .from('clarity60_daily_items')
    .select('*')
    .eq('item_date', TARGET_DATE)
    .eq('status', 'ready')
    .order('slot_code', { ascending: true });

  if (error) throw new Error(`Supabase fetch failed: ${error.message}`);
  if (!items || items.length === 0) {
    console.log(`ℹ️ No ready items found for ${TARGET_DATE}.`);
    return;
  }

  const orderedItems = orderInterleavedItems(items);
  console.log(`   Queue order: ${orderedItems.map((i) => i.slot_code).join(' -> ')}`);

  const ytAlreadyPostedToday = items.filter((i) => Boolean(i.yt_video_id)).length;
  const counts = { fb: 0, ig: 0, yt: 0 };
  console.log(`   YT Daily Cap: ${ytAlreadyPostedToday}/${YT_DAILY_CAP} uploaded today`);
  const limitPerPlatform = POST_MODE === 'all' ? 99 : 1;

  for (const item of orderedItems) {
    if (!item.media_th_url) {
      console.log(`⏭️ Skipping ${item.slot_code} (no active media_th_url)`);
      continue;
    }
    const plats = Array.isArray(item.platforms) ? item.platforms : [];
    const caps = buildPlatformCaptions(item);
    const patch = {};
    const log = { ...(item.auto_post_log || {}) };

    // Facebook
    if ((fbReady || DRY_RUN) && REQUESTED_PLATFORMS.has('fb') && plats.includes('fb') && !item.fb_post_id && counts.fb < limitPerPlatform) {
      try {
        if (DRY_RUN) {
          console.log(`[DRY RUN] FB ${item.slot_code}: ${item.title_th} (${item.item_type})`);
          counts.fb++;
        } else {
          const id = await postToFacebook(item, caps.fb);
          patch.fb_post_id = String(id);
          patch.fb_posted_at = new Date().toISOString();
          log.fb = { ok: true, id, at: patch.fb_posted_at };
          counts.fb++;
          console.log(`✅ Posted FB ${item.slot_code} -> ${id}`);
        }
      } catch (err) {
        log.fb = { ok: false, error: err.message, at: new Date().toISOString() };
        console.error(`❌ FB failed on ${item.slot_code}:`, err.message);
      }
    }

    // Instagram
    if ((igReady || DRY_RUN) && REQUESTED_PLATFORMS.has('ig') && plats.includes('ig') && !item.ig_media_id && counts.ig < limitPerPlatform) {
      try {
        if (DRY_RUN) {
          console.log(`[DRY RUN] IG ${item.slot_code}: ${item.title_th} (${item.item_type})`);
          counts.ig++;
        } else {
          const id = await postToInstagram(item, caps.ig);
          patch.ig_media_id = String(id);
          patch.ig_posted_at = new Date().toISOString();
          log.ig = { ok: true, id, at: patch.ig_posted_at };
          counts.ig++;
          console.log(`✅ Posted IG ${item.slot_code} -> ${id}`);
        }
      } catch (err) {
        log.ig = { ok: false, error: err.message, at: new Date().toISOString() };
        console.error(`❌ IG failed on ${item.slot_code}:`, err.message);
      }
    }

    // YouTube Shorts (Video only)
    if ((ytReady || DRY_RUN) && REQUESTED_PLATFORMS.has('yt') && item.item_type === 'video' && plats.includes('yt_th') && !item.yt_video_id && counts.yt < limitPerPlatform && (ytAlreadyPostedToday + counts.yt) < YT_DAILY_CAP) {
      try {
        if (DRY_RUN) {
          console.log(`[DRY RUN] YT Shorts ${item.slot_code}: "${caps.ytTitle}" (${caps.ytTitle.length}/100 chars)`);
          counts.yt++;
        } else {
          const id = await postToYouTubeShorts(item, caps.ytTitle, caps.ytDesc, caps.ytTagArray);
          patch.yt_video_id = String(id);
          patch.yt_posted_at = new Date().toISOString();
          log.yt = { ok: true, id, privacy: YT_PRIVACY_STATUS, at: patch.yt_posted_at };
          counts.yt++;
          console.log(`✅ Uploaded YT Shorts ${item.slot_code} -> https://youtube.com/shorts/${id} (${YT_PRIVACY_STATUS})`);
        }
      } catch (err) {
        log.yt = { ok: false, error: err.message, at: new Date().toISOString() };
        console.error(`❌ YT Shorts failed on ${item.slot_code}:`, err.message);
      }
    }

    if (!DRY_RUN && (Object.keys(patch).length > 0 || JSON.stringify(log) !== JSON.stringify(item.auto_post_log || {}))) {
      patch.auto_post_log = log;
      patch.updated_at = new Date().toISOString();
      const { error: uErr } = await supabase
        .from('clarity60_daily_items')
        .update(patch)
        .eq('id', item.id);
      if (uErr) console.error(`⚠️ Failed updating DB status for ${item.slot_code}:`, uErr.message);
    }
  }

  console.log(`🎉 Auto-Post finished! Posted -> FB: ${counts.fb} | IG: ${counts.ig} | YT Shorts: ${counts.yt}`);
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('auto_post.mjs');
if (isDirectRun) {
  main().catch((err) => {
    console.error('❌ Auto-Post fatal error:', err);
    process.exit(1);
  });
}
