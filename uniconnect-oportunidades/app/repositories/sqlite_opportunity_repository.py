import sqlite3

from app.core.database import get_connection
from app.repositories.opportunity_repository import (
    OpportunityRepository,
    OpportunityInUseError
)


class SQLiteOpportunityRepository(OpportunityRepository):

    def find_all(self, search=None, status=None):
        query = "SELECT * FROM opportunities WHERE 1 = 1"
        params = []

        if search:
            term = f"%{search}%"
            query += """
                AND (
                    title LIKE ?
                    OR company LIKE ?
                    OR area LIKE ?
                )
            """
            params.extend([term, term, term])

        if status:
            query += " AND status = ?"
            params.append(status)

        query += " ORDER BY id DESC"

        with get_connection() as connection:
            rows = connection.execute(query, params).fetchall()
            return [dict(row) for row in rows]

    def find_by_id(self, opportunity_id):
        with get_connection() as connection:
            row = connection.execute(
                "SELECT * FROM opportunities WHERE id = ?",
                (opportunity_id,)
            ).fetchone()

            return dict(row) if row else None

    def create(self, data):
        with get_connection() as connection:
            cursor = connection.execute("""
                INSERT INTO opportunities (
                    title, company, area, description,
                    kind, min_average, min_semester, status
                )
                VALUES (
                    :title, :company, :area, :description,
                    :kind, :min_average, :min_semester, :status
                )
            """, data)

            row = connection.execute(
                "SELECT * FROM opportunities WHERE id = ?",
                (cursor.lastrowid,)
            ).fetchone()

            return dict(row)

    def update(self, opportunity_id, data):
        params = {**data, "id": opportunity_id}

        with get_connection() as connection:
            connection.execute("""
                UPDATE opportunities
                SET title = :title,
                    company = :company,
                    area = :area,
                    description = :description,
                    kind = :kind,
                    min_average = :min_average,
                    min_semester = :min_semester,
                    status = :status
                WHERE id = :id
            """, params)

            row = connection.execute(
                "SELECT * FROM opportunities WHERE id = ?",
                (opportunity_id,)
            ).fetchone()

            return dict(row) if row else None

    def delete(self, opportunity_id):
        try:
            with get_connection() as connection:
                cursor = connection.execute(
                    "DELETE FROM opportunities WHERE id = ?",
                    (opportunity_id,)
                )
                return cursor.rowcount > 0

        except sqlite3.IntegrityError as exc:
            raise OpportunityInUseError(
                "La oportunidad tiene postulaciones registradas."
            ) from exc
