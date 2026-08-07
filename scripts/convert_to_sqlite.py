#!/usr/bin/env python3
"""
GujGyani JSON to SQLite Database Builder
Reads database_manifest.json and dataset JSON files, then builds GujGyaniOffline.sqlite.
"""

import json
import os
import sqlite3

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MANIFEST_PATH = os.path.join(BASE_DIR, 'question_bank', 'database_manifest.json')
DATASET_DIR = os.path.join(BASE_DIR, 'data', 'phase3')
OUTPUT_DB = os.path.join(BASE_DIR, 'question_bank', 'GujGyaniOffline.sqlite')

def load_json(path):
    with open(path, 'r', encoding='utf-8') as f:
        return json.load(f)

def build_sqlite():
    if not os.path.exists(MANIFEST_PATH):
        print(f"Manifest not found: {MANIFEST_PATH}")
        return

    manifest = load_json(MANIFEST_PATH)
    print(f"Building SQLite database according to schema v{manifest.get('schema_version', '1.0.0')}...")

    if os.path.exists(OUTPUT_DB):
        os.remove(OUTPUT_DB)

    conn = sqlite3.connect(OUTPUT_DB)
    cursor = conn.cursor()

    # Enable foreign keys
    cursor.execute("PRAGMA foreign_keys = ON;")

    # 1. Lessons Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS lessons (
        lesson_id TEXT PRIMARY KEY,
        lesson_number INTEGER,
        title TEXT,
        title_gujarati TEXT,
        title_english TEXT,
        difficulty INTEGER,
        cefr_estimate TEXT,
        data_json TEXT
    );
    """)
    lessons_data = load_json(os.path.join(DATASET_DIR, 'lessons.json'))['lessons']
    for l in lessons_data:
        cursor.execute(
            "INSERT INTO lessons VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (
                l['lesson_id'],
                l.get('lesson_number'),
                l.get('title'),
                l.get('title_gujarati'),
                l.get('title_english'),
                l.get('difficulty'),
                l.get('cefr_estimate'),
                json.dumps(l, ensure_ascii=False)
            )
        )
    print(f"Inserted {len(lessons_data)} records into 'lessons' table.")

    # 2. Grammar Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS grammar (
        grammar_id TEXT PRIMARY KEY,
        lesson_id TEXT,
        topic TEXT,
        title TEXT,
        gujarati_name TEXT,
        cefr_estimate TEXT,
        data_json TEXT,
        FOREIGN KEY(lesson_id) REFERENCES lessons(lesson_id)
    );
    """)
    grammar_data = load_json(os.path.join(DATASET_DIR, 'grammar.json'))['grammar']
    for g in grammar_data:
        cursor.execute(
            "INSERT INTO grammar VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                g['grammar_id'],
                g.get('lesson_id'),
                g.get('topic'),
                g.get('title'),
                g.get('gujarati_name'),
                g.get('cefr_estimate'),
                json.dumps(g, ensure_ascii=False)
            )
        )
    print(f"Inserted {len(grammar_data)} records into 'grammar' table.")

    # 3. Vocabulary Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS vocabulary (
        vocabulary_id TEXT PRIMARY KEY,
        first_introduced_lesson_id TEXT,
        gujarati TEXT,
        english TEXT,
        transliteration TEXT,
        part_of_speech TEXT,
        data_json TEXT,
        FOREIGN KEY(first_introduced_lesson_id) REFERENCES lessons(lesson_id)
    );
    """)
    vocab_data = load_json(os.path.join(DATASET_DIR, 'vocabulary.json'))['vocabulary']
    for v in vocab_data:
        lid = v.get('first_introduced_lesson_id') or (v.get('lesson_ids') or ['LSN-001'])[0]
        cursor.execute(
            "INSERT INTO vocabulary VALUES (?, ?, ?, ?, ?, ?, ?)",
            (
                v['vocabulary_id'],
                lid,
                v.get('gujarati'),
                v.get('english'),
                v.get('transliteration'),
                v.get('part_of_speech'),
                json.dumps(v, ensure_ascii=False)
            )
        )
    print(f"Inserted {len(vocab_data)} records into 'vocabulary' table.")

    # 4. RAG Chunks Table (for Retrieval)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS rag_chunks (
        chunk_id TEXT PRIMARY KEY,
        entity_id TEXT,
        entity_type TEXT,
        text TEXT,
        metadata_json TEXT
    );
    """)
    rag_file = os.path.join(BASE_DIR, 'question_bank', 'rag_chunks.json')
    if os.path.exists(rag_file):
        rag_data = load_json(rag_file)
        chunks = rag_data.get('chunks', rag_data) if isinstance(rag_data, dict) else rag_data
        for c in chunks:
            cursor.execute(
                "INSERT INTO rag_chunks VALUES (?, ?, ?, ?, ?)",
                (
                    c.get('chunk_id') or c.get('id'),
                    c.get('entity_id') or c.get('source_entity_id'),
                    c.get('entity_type'),
                    c.get('text') or c.get('content') or c.get('retrieval_summary_long', ''),
                    json.dumps(c, ensure_ascii=False)
                )
            )
        print(f"Inserted {len(chunks)} records into 'rag_chunks' table.")

    # Commit and close
    conn.commit()
    conn.close()
    print(f"Successfully generated SQLite database at: {OUTPUT_DB}")

if __name__ == '__main__':
    build_sqlite()
