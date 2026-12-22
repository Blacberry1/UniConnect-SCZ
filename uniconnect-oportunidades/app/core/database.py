import os
import sqlite3
from pathlib import Path
from contextlib import contextmanager

BASE_DIR = Path(__file__).resolve().parents[2]

DB_PATH = Path(
    os.getenv(
        "OPPORTUNITIES_DB_PATH",
        str(BASE_DIR / "data" / "opportunities.sqlite3")
    )
)


@contextmanager
def get_connection():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)

    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")

    try:
        with connection:
            yield connection
    finally:
        connection.close()


def init_database():
    with get_connection() as connection:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS opportunities (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                company TEXT NOT NULL,
                area TEXT NOT NULL,
                description TEXT NOT NULL,
                kind TEXT NOT NULL
                    CHECK(kind IN ('PRACTICE', 'JOB')),
                min_average REAL NOT NULL
                    CHECK(min_average >= 0 AND min_average <= 100),
                min_semester INTEGER NOT NULL
                    CHECK(min_semester >= 0),
                status TEXT NOT NULL DEFAULT 'OPEN'
                    CHECK(status IN ('OPEN', 'CLOSED')),
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                opportunity_id INTEGER NOT NULL,
                university_id TEXT NOT NULL,
                enrolment TEXT NOT NULL,
                student_name TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'PENDING'
                    CHECK(status IN (
                        'PENDING',
                        'REVIEW',
                        'APPROVED',
                        'REJECTED'
                    )),
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(opportunity_id)
                    REFERENCES opportunities(id),
                UNIQUE(opportunity_id, university_id, enrolment)
            );

            CREATE TABLE IF NOT EXISTS metadata (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
        """)

        seeded = connection.execute(
            "SELECT value FROM metadata WHERE key = ?",
            ("demo_seed",)
        ).fetchone()

        if not seeded:
            connection.executemany("""
                INSERT INTO opportunities (
                    title, company, area, description,
                    kind, min_average, min_semester, status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, [
                (
                    "Practica en desarrollo de software",
                    "TechSCZ Demo",
                    "Tecnologia",
                    "Oportunidad academica de demostracion.",
                    "PRACTICE", 70, 5, "OPEN"
                ),
                (
                    "Asistente de soporte tecnico",
                    "Digital Bolivia Demo",
                    "Soporte TI",
                    "Oferta laboral ficticia para el proyecto.",
                    "JOB", 65, 0, "OPEN"
                )
            ])

            connection.execute(
                "INSERT INTO metadata (key, value) VALUES (?, ?)",
                ("demo_seed", "1")
            )
