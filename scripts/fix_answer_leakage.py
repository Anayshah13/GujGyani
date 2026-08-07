#!/usr/bin/env python3
"""Patch answer leakage in GujGyaniOffline.sqlite (high + medium blanks)."""

from __future__ import annotations

import json
import sqlite3
from copy import deepcopy
from pathlib import Path

DB = Path(__file__).resolve().parents[1] / "question_bank" / "GujGyaniOffline.sqlite"

# Neutral stems — answers live only in options / explanation.
HIGH_FIXES: dict[str, dict] = {
    "QST-0035": {
        "question": "Fill in the blank — we (inclusive) are",
        "options": ["છો", "છીએ", "છે", "છું"],
    },
    "QST-0036": {
        "question": "Fill in the blank — you (polite/plural) are",
        "options": ["છે", "છો", "છું", "છીએ"],
    },
    "QST-0045": {
        "question": "Fill in the blank — he/she/it is not (negative present)",
        "options": ["છે", "છું", "નથી", "છો"],
    },
    "QST-0084": {
        "question": "Fill in the blank — I (female speaker) was",
        "options": ["હતો", "હતી", "હતા", "હતાં"],
    },
    "QST-0085": {
        "question": "Fill in the blank — they (feminine / mixed group) were",
        "options": ["હતાં", "હતા", "હતો", "હતી"],
    },
    "QST-0086": {
        "question": "Fill in the blank — she was not (negative past)",
        "options": ["નહોતો", "નહોતી", "નથી", "હતી"],
    },
    "QST-0134": {
        "question": "Fill in the blank — Nila's brother (choose the kinship noun)",
        "options": ["બહેન", "ભાઈ", "મા", "પપ્પા"],
    },
    "QST-0236": {
        "question": "Fill in the blank — (negative need) agreeing participle form",
        "options": ["જોઈએ", "જોઈતાં", "જોઈતો", "જોઈતી"],
    },
    "QST-0248": {
        "question": "Fill in the blank — habitual / usual state (complete હોય ___)",
        "options": ["છે", "છું", "છો", "હતું"],
    },
}

# Paradigm-internal distractors for tense-spoiler blanks.
PAST_POOL = ["હતો", "હતી", "હતા", "હતાં", "હતું", "નહોતો", "નહોતી"]
FUTURE_POOL = ["કરીશ", "કરશે", "કરશો", "કરીશું", "જશે", "જશો", "જઈશું", "આવશે", "હશે", "બતાવીશ"]
OBLIGATION_POOL = ["પડશે", "પડે", "જોઈએ", "જોઈતું", "છે", "હશે"]


def distractors(answer: str, pool: list[str], n: int = 3) -> list[str]:
    out = [answer]
    for item in pool:
        if item != answer and item not in out:
            out.append(item)
        if len(out) >= n + 1:
            break
    # pad if needed
    while len(out) < 4:
        for item in PAST_POOL + FUTURE_POOL:
            if item not in out:
                out.append(item)
            if len(out) >= 4:
                break
    return out[:4]


MEDIUM_OPTION_FIXES: dict[str, list[str]] = {
    # past
    "QST-0087": distractors("હતો", PAST_POOL),
    "QST-0088": distractors("હતી", PAST_POOL),
    "QST-0089": distractors("હતી", PAST_POOL),
    "QST-0090": distractors("હતો", PAST_POOL),
    "QST-0091": distractors("હતા", PAST_POOL),
    "QST-0092": distractors("હતા", PAST_POOL),
    "QST-0093": distractors("હતું", PAST_POOL),
    "QST-0094": distractors("હતા", PAST_POOL),
    "QST-0095": distractors("હતાં", PAST_POOL),
    "QST-0096": distractors("હતી", PAST_POOL),
    # future
    "QST-0185": distractors("કરશે", FUTURE_POOL),
    "QST-0186": distractors("કરશે", FUTURE_POOL),
    "QST-0187": distractors("કરીશું", FUTURE_POOL),
    "QST-0188": distractors("કરશો", FUTURE_POOL),
    "QST-0189": distractors("કરશે", FUTURE_POOL),
    "QST-0190": distractors("જશે", FUTURE_POOL),
    "QST-0191": distractors("આવશે", FUTURE_POOL),
    "QST-0192": distractors("હશે", FUTURE_POOL),
    "QST-0193": distractors("જઈશું", FUTURE_POOL),
    "QST-0194": distractors("કરીશું", FUTURE_POOL),
    "QST-0195": distractors("બતાવીશ", FUTURE_POOL),
    "QST-0196": distractors("જશો", FUTURE_POOL),
    "QST-0199": distractors("જઈશું", FUTURE_POOL),
    "QST-0200": distractors("જશે", FUTURE_POOL),
    # obligation
    "QST-0243": distractors("પડશે", OBLIGATION_POOL),
    "QST-0247": distractors("પડશે", OBLIGATION_POOL),
}


def soft_stem(qid: str, question: str) -> str:
    """Keep English gloss stems; strip grammar-rule lectures that remain."""
    # Medium items already use English glosses — leave stems as-is.
    return question


def main() -> None:
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    patched = 0

    for qid, fix in HIGH_FIXES.items():
        row = conn.execute(
            "SELECT data_json FROM questions WHERE id = ?", (qid,)
        ).fetchone()
        if not row:
            print("missing", qid)
            continue
        data = json.loads(row["data_json"])
        data = deepcopy(data)
        data["question"] = fix["question"]
        data["options"] = fix["options"]
        # Keep answer stable unless we changed the blank target.
        if qid == "QST-0134":
            data["answer"] = "ભાઈ"
        conn.execute(
            "UPDATE questions SET data_json = ? WHERE id = ?",
            (json.dumps(data, ensure_ascii=False), qid),
        )
        patched += 1

    for qid, opts in MEDIUM_OPTION_FIXES.items():
        row = conn.execute(
            "SELECT data_json FROM questions WHERE id = ?", (qid,)
        ).fetchone()
        if not row:
            print("missing", qid)
            continue
        data = json.loads(row["data_json"])
        data = deepcopy(data)
        data["options"] = opts
        # Ensure answer is first-class and present in options
        ans = data.get("answer")
        if ans and ans not in opts:
            opts = [ans] + [o for o in opts if o != ans][:3]
            data["options"] = opts
        data["question"] = soft_stem(qid, data.get("question", ""))
        conn.execute(
            "UPDATE questions SET data_json = ? WHERE id = ?",
            (json.dumps(data, ensure_ascii=False), qid),
        )
        patched += 1

    # Soft-fix QST-0034: stem taught person without naming form — still too strong.
    row = conn.execute(
        "SELECT data_json FROM questions WHERE id = ?", ("QST-0034",)
    ).fetchone()
    if row:
        data = json.loads(row["data_json"])
        data["question"] = "Fill in the blank — I am (first person singular)"
        data["options"] = ["છું", "છે", "છો", "છીએ"]
        conn.execute(
            "UPDATE questions SET data_json = ? WHERE id = ?",
            (json.dumps(data, ensure_ascii=False), "QST-0034"),
        )
        patched += 1

    conn.commit()
    conn.close()
    print(f"Patched {patched} questions in {DB}")


if __name__ == "__main__":
    main()
