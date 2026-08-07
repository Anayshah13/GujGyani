#!/usr/bin/env python3
"""
GujGyani JSON to SQLite Database Builder

Packs phase3 curriculum entities + question_bank assessment / retrieval artifacts
into question_bank/GujGyaniOffline.sqlite — the runtime source of truth for the app.
"""

from __future__ import annotations

import json
import os
import sys
import sqlite3

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MANIFEST_PATH = os.path.join(BASE_DIR, 'question_bank', 'database_manifest.json')
DATASET_DIR = os.path.join(BASE_DIR, 'data', 'phase3')
QB_DIR = os.path.join(BASE_DIR, 'question_bank')
OUTPUT_DB = os.path.join(QB_DIR, 'GujGyaniOffline.sqlite')


def load_json(path: str):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)


def extract_list(data, *keys: str):
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for key in keys:
            if isinstance(data.get(key), list):
                return data[key]
    return []


def insert_many(cursor, sql: str, rows: list[tuple]):
    if rows:
        cursor.executemany(sql, rows)


def build_sqlite():
    if not os.path.exists(MANIFEST_PATH):
        print(f"Manifest not found: {MANIFEST_PATH}")
        return

    # Guard: don't clobber a packed DB when lesson JSON intermediates are gone.
    missing_lessons = []
    for i in range(1, 6):
        lesson_dir = os.path.join(QB_DIR, f'lesson_{i:03d}')
        if not (
            os.path.exists(os.path.join(lesson_dir, 'questions.json'))
            and os.path.exists(os.path.join(lesson_dir, 'traceability.json'))
        ):
            missing_lessons.append(f'lesson_{i:03d}')
    if missing_lessons and os.path.exists(OUTPUT_DB) and '--force' not in sys.argv:
        print(
            'Refusing to rebuild: question JSON intermediates are missing '
            f"({', '.join(missing_lessons)}).\n"
            'Run `python scripts/generate_assessment_bank.py` to regenerate, '
            'or pass --force to overwrite anyway.'
        )
        return

    manifest = load_json(MANIFEST_PATH)
    print(f"Building SQLite database according to schema v{manifest.get('schema_version', '1.0.0')}...")

    if os.path.exists(OUTPUT_DB):
        os.remove(OUTPUT_DB)

    conn = sqlite3.connect(OUTPUT_DB)
    cursor = conn.cursor()
    cursor.execute('PRAGMA foreign_keys = ON;')

    # ── Curriculum (phase3) ──────────────────────────────────────────────
    cursor.execute(
        """
        CREATE TABLE lessons (
            lesson_id TEXT PRIMARY KEY,
            lesson_number INTEGER,
            title TEXT,
            title_gujarati TEXT,
            title_english TEXT,
            difficulty INTEGER,
            cefr_estimate TEXT,
            data_json TEXT NOT NULL
        );
        """
    )
    lessons_data = load_json(os.path.join(DATASET_DIR, 'lessons.json'))['lessons']
    insert_many(
        cursor,
        'INSERT INTO lessons VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
            (
                l['lesson_id'],
                l.get('lesson_number'),
                l.get('title'),
                l.get('title_gujarati'),
                l.get('title_english'),
                l.get('difficulty'),
                l.get('cefr_estimate'),
                json.dumps(l, ensure_ascii=False),
            )
            for l in lessons_data
        ],
    )
    print(f"Inserted {len(lessons_data)} records into 'lessons'.")

    cursor.execute(
        """
        CREATE TABLE grammar (
            grammar_id TEXT PRIMARY KEY,
            lesson_id TEXT,
            topic TEXT,
            title TEXT,
            gujarati_name TEXT,
            cefr_estimate TEXT,
            data_json TEXT NOT NULL,
            FOREIGN KEY(lesson_id) REFERENCES lessons(lesson_id)
        );
        """
    )
    grammar_data = load_json(os.path.join(DATASET_DIR, 'grammar.json'))['grammar']
    insert_many(
        cursor,
        'INSERT INTO grammar VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
            (
                g['grammar_id'],
                g.get('lesson_id'),
                g.get('topic'),
                g.get('title'),
                g.get('gujarati_name'),
                g.get('cefr_estimate'),
                json.dumps(g, ensure_ascii=False),
            )
            for g in grammar_data
        ],
    )
    print(f"Inserted {len(grammar_data)} records into 'grammar'.")

    cursor.execute(
        """
        CREATE TABLE vocabulary (
            vocabulary_id TEXT PRIMARY KEY,
            first_introduced_lesson_id TEXT,
            gujarati TEXT,
            english TEXT,
            transliteration TEXT,
            part_of_speech TEXT,
            data_json TEXT NOT NULL,
            FOREIGN KEY(first_introduced_lesson_id) REFERENCES lessons(lesson_id)
        );
        """
    )
    vocab_data = load_json(os.path.join(DATASET_DIR, 'vocabulary.json'))['vocabulary']
    insert_many(
        cursor,
        'INSERT INTO vocabulary VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
            (
                v['vocabulary_id'],
                v.get('first_introduced_lesson_id') or (v.get('lesson_ids') or ['LSN-001'])[0],
                v.get('gujarati'),
                v.get('english'),
                v.get('transliteration'),
                v.get('part_of_speech'),
                json.dumps(v, ensure_ascii=False),
            )
            for v in vocab_data
        ],
    )
    print(f"Inserted {len(vocab_data)} records into 'vocabulary'.")

    # ── Assessment bank ─────────────────────────────────────────────────
    cursor.execute(
        """
        CREATE TABLE questions (
            id TEXT PRIMARY KEY,
            lesson_id TEXT,
            level INTEGER,
            type TEXT,
            data_json TEXT NOT NULL
        );
        """
    )
    cursor.execute(
        """
        CREATE TABLE question_traceability (
            question_id TEXT PRIMARY KEY,
            lesson_id TEXT,
            difficulty REAL,
            data_json TEXT NOT NULL,
            FOREIGN KEY(question_id) REFERENCES questions(id),
            FOREIGN KEY(lesson_id) REFERENCES lessons(lesson_id)
        );
        """
    )

    question_rows: list[tuple] = []
    trace_rows: list[tuple] = []
    for i in range(1, 6):
        lesson_dir = os.path.join(QB_DIR, f'lesson_{i:03d}')
        q_path = os.path.join(lesson_dir, 'questions.json')
        t_path = os.path.join(lesson_dir, 'traceability.json')
        if not os.path.exists(q_path) or not os.path.exists(t_path):
            print(f"Skipping missing lesson pack: lesson_{i:03d}")
            continue

        questions = extract_list(load_json(q_path), 'questions')
        traces = extract_list(load_json(t_path), 'traceability', 'questions')
        traces_by_id = {str(t.get('question_id')): t for t in traces if t.get('question_id')}

        for q in questions:
            qid = str(q.get('id') or '')
            if not qid:
                continue
            trace = traces_by_id.get(qid, {})
            lesson_id = str(trace.get('lesson_id') or f'LSN-{i:03d}')
            question_rows.append(
                (
                    qid,
                    lesson_id,
                    q.get('level'),
                    q.get('type'),
                    json.dumps(q, ensure_ascii=False),
                )
            )
            if trace:
                trace_rows.append(
                    (
                        qid,
                        lesson_id,
                        trace.get('difficulty'),
                        json.dumps(trace, ensure_ascii=False),
                    )
                )

    insert_many(cursor, 'INSERT INTO questions VALUES (?, ?, ?, ?, ?)', question_rows)
    insert_many(
        cursor,
        'INSERT INTO question_traceability VALUES (?, ?, ?, ?)',
        trace_rows,
    )
    print(f"Inserted {len(question_rows)} records into 'questions'.")
    print(f"Inserted {len(trace_rows)} records into 'question_traceability'.")

    # ── Retrieval / adaptive artifacts ───────────────────────────────────
    cursor.execute(
        """
        CREATE TABLE rag_chunks (
            chunk_id TEXT PRIMARY KEY,
            entity_id TEXT,
            entity_type TEXT,
            text TEXT,
            metadata_json TEXT NOT NULL
        );
        """
    )
    rag_file = os.path.join(QB_DIR, 'rag_chunks.json')
    rag_count = 0
    if os.path.exists(rag_file):
        rag_data = load_json(rag_file)
        chunks = extract_list(rag_data, 'chunks')
        insert_many(
            cursor,
            'INSERT INTO rag_chunks VALUES (?, ?, ?, ?, ?)',
            [
                (
                    c.get('chunk_id') or c.get('id'),
                    c.get('entity_id') or c.get('source_entity_id'),
                    c.get('entity_type') or c.get('chunk_type'),
                    c.get('text') or c.get('content') or c.get('retrieval_summary_long', ''),
                    json.dumps(c, ensure_ascii=False),
                )
                for c in chunks
            ],
        )
        rag_count = len(chunks)
    print(f"Inserted {rag_count} records into 'rag_chunks'.")

    cursor.execute(
        """
        CREATE TABLE retrieval_index (
            entity_id TEXT PRIMARY KEY,
            entity_type TEXT,
            lesson_id TEXT,
            title TEXT,
            search_text TEXT,
            data_json TEXT NOT NULL
        );
        """
    )
    retrieval_file = os.path.join(QB_DIR, 'retrieval_index.json')
    retrieval_count = 0
    if os.path.exists(retrieval_file):
        retrieval_data = load_json(retrieval_file)
        index_rows = extract_list(retrieval_data, 'index')
        insert_many(
            cursor,
            'INSERT INTO retrieval_index VALUES (?, ?, ?, ?, ?, ?)',
            [
                (
                    row.get('entity_id'),
                    row.get('entity_type'),
                    row.get('lesson_id'),
                    row.get('title'),
                    row.get('search_text'),
                    json.dumps(row, ensure_ascii=False),
                )
                for row in index_rows
                if row.get('entity_id')
            ],
        )
        retrieval_count = len(index_rows)
    print(f"Inserted {retrieval_count} records into 'retrieval_index'.")

    # Generic JSON blobs used by adaptive / metadata loaders
    cursor.execute(
        """
        CREATE TABLE app_config (
            key TEXT PRIMARY KEY,
            data_json TEXT NOT NULL
        );
        """
    )
    config_files = {
        'adaptive_rules': 'adaptive_rules.json',
        'question_bank_metadata': 'question_bank_metadata.json',
        'lesson_dependencies': 'lesson_dependencies.json',
        'knowledge_graph': 'knowledge_graph.json',
        'validation_question_bank': 'validation_question_bank.json',
        'database_manifest': 'database_manifest.json',
    }
    config_rows = []
    for key, filename in config_files.items():
        path = os.path.join(QB_DIR, filename)
        if not os.path.exists(path):
            print(f"Skipping missing config: {filename}")
            continue
        config_rows.append((key, json.dumps(load_json(path), ensure_ascii=False)))
    insert_many(cursor, 'INSERT INTO app_config VALUES (?, ?)', config_rows)
    print(f"Inserted {len(config_rows)} records into 'app_config'.")

    conn.commit()
    conn.close()
    print(f"Successfully generated SQLite database at: {OUTPUT_DB}")


def clean_packed_json():
    """
    Remove intermediate question_bank JSON after it has been packed into SQLite.
    Keeps GujGyaniOffline.sqlite + database_manifest.json for rebuild docs.
    """
    import shutil

    keep = {
        'GujGyaniOffline.sqlite',
        'database_manifest.json',
    }
    removed = []
    for name in os.listdir(QB_DIR):
        if name in keep:
            continue
        path = os.path.join(QB_DIR, name)
        if os.path.isdir(path) and name.startswith('lesson_'):
            shutil.rmtree(path)
            removed.append(name + '/')
        elif name.endswith('.json'):
            os.remove(path)
            removed.append(name)

    # Legacy duplicate under src/dataset/question_bank
    legacy = os.path.join(BASE_DIR, 'src', 'dataset', 'question_bank')
    if os.path.isdir(legacy):
        shutil.rmtree(legacy)
        removed.append('src/dataset/question_bank/')

    print(f"Cleaned packed intermediates: {', '.join(removed) if removed else '(none)'}")


if __name__ == '__main__':
    build_sqlite()
    if '--clean-json' in sys.argv:
        clean_packed_json()
