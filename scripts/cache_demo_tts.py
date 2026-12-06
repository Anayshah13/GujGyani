#!/usr/bin/env python3
"""
Pre-generate Sarvam TTS WAVs for demo units and ship them in the app bundle.

Units covered:
  - Meet Someone (unit-1): core-1-1, core-1-2, core-2-2
  - Me & My World (unit-2): core-1-3, core-2-1, core-2-3
  - Describe People, Places & Things (unit-9): core-9-1

Usage:
  python scripts/cache_demo_tts.py

Requires SARVAM_API_KEY or EXPO_PUBLIC_SARVAM_API_KEY in env / .env
"""

from __future__ import annotations

import json
import os
import re
import sqlite3
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "question_bank" / "GujGyaniOffline.sqlite"
OUT_DIR = ROOT / "assets" / "tts" / "demo"
MANIFEST_JSON = OUT_DIR / "manifest.json"
GENERATED_TS = ROOT / "src" / "services" / "sarvam" / "bundledDemoTts.generated.ts"

DEMO_LESSON_FILES = [
    ROOT / "src" / "course" / "lessons" / "greetings.ts",
    ROOT / "src" / "course" / "lessons" / "pronouns.ts",
    ROOT / "src" / "course" / "lessons" / "gender.ts",
    ROOT / "src" / "course" / "lessons" / "expanded.ts",
]

DEMO_LESSON_IDS = {
    "core-1-1",
    "core-1-2",
    "core-2-2",
    "core-1-3",
    "core-2-1",
    "core-2-3",
    "core-9-1",
}

GU_RE = re.compile(r"[\u0A80-\u0AFF]")
API_BASE = "https://api.sarvam.ai"
MODEL = "bulbul:v3"
MALE = ["shubh", "rahul", "aditya"]
FEMALE = ["ishita", "priya", "neha"]


def load_dotenv() -> None:
    env_path = ROOT / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, val = line.partition("=")
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        os.environ.setdefault(key, val)


def hash_key(input_str: str) -> str:
    """Match src/services/sarvam/ttsCache.ts hashKey (FNV-1a 32-bit)."""
    h = 2166136261
    for ch in input_str:
        h ^= ord(ch)
        h = (h * 16777619) & 0xFFFFFFFF
    return f"{h:08x}"


def build_cache_key(text: str) -> str:
    return f"{MODEL}|gu|auto|{text}"


def pick_voice(text: str) -> tuple[str, str]:
    seed = int(hash_key(text), 16)
    gender = "male" if seed % 2 == 0 else "female"
    pool = MALE if gender == "male" else FEMALE
    voice = pool[seed % len(pool)]
    return gender, voice


def has_gujarati(text: str) -> bool:
    return bool(GU_RE.search(text))


def add_phrase(bucket: set[str], raw: str | None) -> None:
    if not raw or not isinstance(raw, str):
        return
    text = raw.strip()
    if not text or not has_gujarati(text):
        return
    # Skip pure English labels accidentally mixed in
    if len(text) > 120:
        return
    bucket.add(text)


def unescape_ts_string(val: str) -> str:
    return (
        val.replace("\\'", "'")
        .replace('\\"', '"')
        .replace("\\n", "\n")
        .replace("\\\\", "\\")
    )


def collect_from_lesson_files() -> tuple[set[str], set[str]]:
    phrases: set[str] = set()
    bank_ids: set[str] = set()

    lesson_start_re = re.compile(
        r"export const LESSON_\w+: CourseLesson = lesson\(\{\s*id:\s*'(core-[^']+)'",
        re.MULTILINE,
    )
    bank_re = re.compile(r"bankQuestionId:\s*'(QST-\d+)'")
    guj_re = re.compile(
        r"(?:gujarati|audioText)\s*:\s*'((?:\\'|[^'])*)'",
        re.UNICODE,
    )

    for path in DEMO_LESSON_FILES:
        text = path.read_text(encoding="utf-8")
        starts = [(m.start(), m.group(1)) for m in lesson_start_re.finditer(text)]
        if not starts and path.name in {"greetings.ts", "pronouns.ts", "gender.ts"}:
            # Single-lesson files still use the lesson({ pattern
            m = re.search(r"id:\s*'(core-[^']+)'", text)
            if m and m.group(1) in DEMO_LESSON_IDS:
                starts = [(0, m.group(1))]
            else:
                starts = [(0, "demo")]

        for idx, (start, lid) in enumerate(starts):
            end = starts[idx + 1][0] if idx + 1 < len(starts) else len(text)
            if lid != "demo" and lid not in DEMO_LESSON_IDS:
                continue
            chunk = text[start:end]
            for m in guj_re.finditer(chunk):
                add_phrase(phrases, unescape_ts_string(m.group(1)))
            for bid in bank_re.findall(chunk):
                bank_ids.add(bid)

    return phrases, bank_ids


def collect_from_bank(bank_ids: set[str]) -> set[str]:
    phrases: set[str] = set()
    if not bank_ids or not DB.exists():
        return phrases
    conn = sqlite3.connect(str(DB))
    for qid in sorted(bank_ids):
        row = conn.execute(
            "SELECT data_json FROM questions WHERE id = ?", (qid,)
        ).fetchone()
        if not row:
            continue
        data = json.loads(row[0])
        for key in ("gujaratiText", "audioText", "answer", "sentenceWithBlank"):
            val = data.get(key)
            if isinstance(val, str) and "___" not in val:
                add_phrase(phrases, val)
        for opt in data.get("options") or []:
            add_phrase(phrases, opt if isinstance(opt, str) else None)
        for hint in data.get("hints") or []:
            add_phrase(phrases, hint if isinstance(hint, str) else None)
        for w in data.get("wordBlocks") or []:
            add_phrase(phrases, w if isinstance(w, str) else None)
        for w in data.get("correctOrder") or []:
            add_phrase(phrases, w if isinstance(w, str) else None)
        for pair in data.get("pairs") or []:
            if isinstance(pair, dict):
                add_phrase(phrases, pair.get("gujarati"))
        # Also speak joined sentence answers for blanks feedback
        blank = data.get("sentenceWithBlank")
        ans = data.get("answer")
        if isinstance(blank, str) and isinstance(ans, str) and "___" in blank:
            add_phrase(phrases, blank.replace("___", ans, 1))
    conn.close()
    return phrases


def fetch_tts(api_key: str, text: str, voice: str) -> bytes:
    payload = json.dumps(
        {
            "text": text,
            "language_code": "gu-IN",
            "speaker": voice,
            "model": MODEL,
            "output_audio_codec": "wav",
            "pace": 1.0,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        f"{API_BASE}/text-to-speech",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "api-subscription-key": api_key,
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as res:
        body = json.loads(res.read().decode("utf-8"))
    audios = body.get("audios") or []
    if not audios:
        raise RuntimeError(f"No audio for: {text!r}")
    import base64

    return base64.b64decode("".join(audios))


def write_generated_ts(entries: list[dict]) -> None:
    lines = [
        "/* eslint-disable */",
        "/** AUTO-GENERATED by scripts/cache_demo_tts.py — do not edit by hand. */",
        "",
        "export type BundledDemoClip = {",
        "  text: string;",
        "  hash: string;",
        "  voice: string;",
        "  gender: 'male' | 'female';",
        "  module: number;",
        "};",
        "",
        "/** Cache-key hash → clip (key = hashKey(buildTtsCacheKey(...))). */",
        "export const BUNDLED_DEMO_TTS: Record<string, BundledDemoClip> = {",
    ]
    for e in entries:
        # Escape for TS string
        text_js = json.dumps(e["text"], ensure_ascii=False)
        rel = f"../../../assets/tts/demo/{e['hash']}.wav"
        lines.append(f"  {json.dumps(e['hash'])}: {{")
        lines.append(f"    text: {text_js},")
        lines.append(f"    hash: {json.dumps(e['hash'])},")
        lines.append(f"    voice: {json.dumps(e['voice'])},")
        lines.append(f"    gender: {json.dumps(e['gender'])},")
        lines.append(f"    module: require('{rel}'),")
        lines.append("  },")
    lines.append("};")
    lines.append("")
    lines.append(f"export const BUNDLED_DEMO_TTS_COUNT = {len(entries)};")
    lines.append("")
    GENERATED_TS.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    load_dotenv()
    api_key = (
        os.environ.get("EXPO_PUBLIC_SARVAM_API_KEY", "").strip()
        or os.environ.get("SARVAM_API_KEY", "").strip()
    )
    if not api_key or api_key == "your_key_here":
        print("Missing SARVAM API key in .env")
        return 1

    phrases, bank_ids = collect_from_lesson_files()
    phrases |= collect_from_bank(bank_ids)

    # Extra high-value demo phrases (normalize variants the UI may speak)
    extras = [
        "નમસ્તે",
        "નમસ્તે!",
        "કેમ છો?",
        "તમે કેમ છો?",
        "સારું છે",
        "આવજો",
        "હું … છું",
        "હું ગુજરાતી છું",
        "નાનો",
        "નાની",
        "નાનું",
    ]
    for e in extras:
        add_phrase(phrases, e)

    ordered = sorted(phrases)
    print(f"Collected {len(ordered)} unique phrases ({len(bank_ids)} bank IDs)")
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    entries: list[dict] = []
    for i, text in enumerate(ordered, 1):
        key = build_cache_key(text)
        h = hash_key(key)
        gender, voice = pick_voice(text)
        wav_path = OUT_DIR / f"{h}.wav"
        meta = {
            "text": text,
            "hash": h,
            "cacheKey": key,
            "voice": voice,
            "gender": gender,
            "model": MODEL,
        }
        if wav_path.exists() and wav_path.stat().st_size > 44:
            print(f"[{i}/{len(ordered)}] skip cached {h} ({text[:40]})")
        else:
            print(f"[{i}/{len(ordered)}] TTS {voice}: {text[:50]}")
            try:
                wav = fetch_tts(api_key, text, voice)
            except urllib.error.HTTPError as exc:
                err = exc.read().decode("utf-8", errors="replace")
                print(f"  FAIL HTTP {exc.code}: {err[:200]}")
                continue
            except Exception as exc:
                print(f"  FAIL: {exc}")
                continue
            wav_path.write_bytes(wav)
            time.sleep(0.15)  # be gentle on rate limits
        entries.append(meta)

    MANIFEST_JSON.write_text(
        json.dumps(
            {
                "model": MODEL,
                "lang": "gu",
                "genderKey": "auto",
                "units": [
                    "Meet Someone",
                    "Me & My World",
                    "Describe People, Places & Things",
                ],
                "count": len(entries),
                "clips": entries,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )
    write_generated_ts(entries)
    print(f"Wrote {len(entries)} clips → {OUT_DIR}")
    print(f"Wrote {GENERATED_TS.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
