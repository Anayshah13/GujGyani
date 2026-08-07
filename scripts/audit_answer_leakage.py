#!/usr/bin/env python3
"""Audit GujGyaniOffline.sqlite for answers leaked inside question stems."""

from __future__ import annotations

import json
import re
import sqlite3
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "question_bank" / "GujGyaniOffline.sqlite"

GU_RE = re.compile(r"[\u0A80-\u0AFF]+")


def parse_payload(row: sqlite3.Row) -> dict:
    keys = set(row.keys())
    raw = row["data_json"] if "data_json" in keys else None
    if raw is None:
        return {k: row[k] for k in keys}
    if isinstance(raw, (bytes, bytearray)):
        raw = raw.decode("utf-8")
    data = json.loads(raw) if isinstance(raw, str) else raw
    if not isinstance(data, dict):
        return {"value": data}
    # Prefer row-level id/type/lesson when present
    out = dict(data)
    if "id" in keys and row["id"]:
        out.setdefault("id", row["id"])
    if "type" in keys and row["type"]:
        out.setdefault("type", row["type"])
    if "lesson_id" in keys and row["lesson_id"]:
        out.setdefault("lesson_id", row["lesson_id"])
    return out


def gujarati_tokens(text: str) -> set[str]:
    return set(GU_RE.findall(text or ""))


def analyze(conn: sqlite3.Connection) -> list[dict]:
    cur = conn.cursor()
    cols = [c[1] for c in cur.execute("PRAGMA table_info(questions)").fetchall()]
    print("columns:", cols)
    rows = cur.execute("SELECT * FROM questions").fetchall()
    print("total questions:", len(rows))

    findings: list[dict] = []
    for row in rows:
        payload = parse_payload(row)
        qid = payload.get("id") or row["id"] if "id" in row.keys() else "?"
        qtype = payload.get("type") or payload.get("question_type") or "?"
        question = str(payload.get("question") or "")
        answer = str(payload.get("answer") or "")
        blank = str(payload.get("sentenceWithBlank") or "")
        gu = str(payload.get("gujaratiText") or "")
        options = payload.get("options") or []
        if isinstance(options, str):
            try:
                options = json.loads(options)
            except Exception:
                options = [options]

        stem = f"{question}\n{blank}"
        severity = None
        reason = None

        if answer and answer.strip() and answer.strip() in question:
            severity = "high"
            reason = f"answer '{answer}' appears in question stem"
        elif answer and answer.strip() and answer.strip() in blank and "____" not in blank.replace(answer, ""):
            # blank already filled somehow
            if answer in blank and "___" not in blank:
                severity = "high"
                reason = f"answer '{answer}' appears in sentenceWithBlank without blank marker"
        else:
            # grammar lecture that names the answer form
            for tok in gujarati_tokens(answer):
                if tok and tok in question and len(tok) >= 2:
                    severity = "high"
                    reason = f"Gujarati answer token '{tok}' in question stem"
                    break

        # corrupted options (english fragments)
        if options and isinstance(options, list):
            bad = [o for o in options if isinstance(o, str) and not GU_RE.search(o) and qtype == "blanks"]
            if bad and severity is None:
                severity = "high"
                reason = f"non-Gujarati blank options: {bad}"
            elif bad and severity:
                reason = (reason or "") + f"; bad options {bad}"

        # medium: tense cue with only present distractors
        if severity is None and qtype == "blanks" and options:
            q_low = question.lower()
            tense_cues = ("was", "were", "yesterday", "will", "shall", "tomorrow", "must")
            if any(c in q_low for c in tense_cues):
                present = {"છે", "છું", "છો", "છીએ"}
                opt_set = set(options) if isinstance(options, list) else set()
                if answer not in present and present & opt_set and len(present & opt_set) >= 2:
                    severity = "medium"
                    reason = "tense cue in stem with present-only distractors"

        if severity:
            findings.append(
                {
                    "id": qid,
                    "type": qtype,
                    "severity": severity,
                    "reason": reason,
                    "question": question[:160],
                    "answer": answer,
                    "options": options,
                    "blank": blank[:120],
                }
            )

    return findings


def main() -> int:
    if not DB.exists():
        print("DB missing:", DB)
        return 1
    conn = sqlite3.connect(str(DB))
    conn.row_factory = sqlite3.Row
    findings = analyze(conn)
    high = [f for f in findings if f["severity"] == "high"]
    med = [f for f in findings if f["severity"] == "medium"]
    out = ROOT / "scripts" / "_leakage_report.json"
    out.write_text(json.dumps(findings, ensure_ascii=False, indent=2), encoding="utf-8")
    summary = ROOT / "scripts" / "_leakage_summary.txt"
    lines = [
        f"HIGH: {len(high)}  MEDIUM: {len(med)}  TOTAL FLAG: {len(findings)}",
        "",
    ]
    for f in high + med:
        lines.append(f"[{f['severity'].upper()}] {f['id']} ({f['type']})")
        lines.append(f"  reason: {f['reason']}")
        lines.append(f"  Q: {f['question']}")
        lines.append(f"  A: {f['answer']}")
        lines.append(f"  opts: {f['options']}")
        lines.append("")
    summary.write_text("\n".join(lines), encoding="utf-8")
    print(f"HIGH={len(high)} MEDIUM={len(med)} TOTAL={len(findings)}")
    print("Wrote", out)
    print("Wrote", summary)
    return 0


if __name__ == "__main__":
    sys.exit(main())
