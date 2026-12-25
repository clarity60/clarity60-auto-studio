#!/usr/bin/env python3
"""
Clarity60 Auto-Studio v3.0 Cinema Pro — Expressive Multi-Style Edge-TTS Fallback
Supports dynamic pitch & rate per persona so even fallback narration sounds warm and natural.
"""
import asyncio
import json
import sys
import edge_tts


async def synthesize(text: str, voice: str, rate: str, pitch: str, out_mp3: str, out_subs_json: str) -> None:
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    subtitles = []
    with open(out_mp3, "wb") as audio_file:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_file.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_sec = chunk["offset"] / 10_000_000.0
                dur_sec = chunk["duration"] / 10_000_000.0
                subtitles.append({
                    "text": chunk["text"],
                    "start": round(start_sec, 3),
                    "end": round(start_sec + dur_sec, 3),
                })

    with open(out_subs_json, "w", encoding="utf-8") as f:
        json.dump(subtitles, f, ensure_ascii=False, indent=2)


def main() -> None:
    if len(sys.argv) < 6:
        print("Usage: tts_edge.py <text_file> <voice> <rate> <out_mp3> <out_subs_json> [pitch]", file=sys.stderr)
        sys.exit(1)

    text_file, voice, rate, out_mp3, out_subs_json = sys.argv[1:6]
    pitch = sys.argv[6] if len(sys.argv) >= 7 else "+0Hz"
    with open(text_file, "r", encoding="utf-8") as f:
        text = f.read().strip()

    if not text:
        print("Error: Empty TTS text", file=sys.stderr)
        sys.exit(1)

    asyncio.run(synthesize(text, voice, rate, pitch, out_mp3, out_subs_json))


if __name__ == "__main__":
    main()
