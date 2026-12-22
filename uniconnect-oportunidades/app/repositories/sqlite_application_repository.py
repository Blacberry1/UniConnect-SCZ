import sqlite3

from app.core.database import get_connection

from app.repositories.application_repository import (
    ApplicationRepository,
    ApplicationConflictError
)


BASE_SELECT = """
    SELECT
        a.*,
        o.title AS opportunity_title,
        o.company AS company
    FROM applications a
    INNER JOIN opportunities o
        ON a.opportunity_id = o.id
"""


class SQLiteApplicationRepository(ApplicationRepository):

    def find_all(self, status=None):
        query = BASE_SELECT
        params = []

        if status:
            query += " WHERE a.status = ?"
            params.append(status)

        query += " ORDER BY a.id DESC"

        with get_connection() as connection:
            rows = connection.execute(query, params).fetchall()

            return [dict(row) for row in rows]

    def find_by_id(self, application_id):
        with get_connection() as connection:
            row = connection.execute(
                BASE_SELECT + " WHERE a.id = ?",
                (application_id,)
            ).fetchone()

            return dict(row) if row else None

    def create(self, data):
        try:
            with get_connection() as connection:
                cursor = connection.execute("""
                    INSERT INTO applications (
                        opportunity_id,
                        university_id,
                        enrolment,
                        student_name
                    )
                    SELECT id, ?, ?, ?
                    FROM opportunities
                    WHERE id = ? AND status = 'OPEN'
                """, (
                    data["university_id"],
                    data["enrolment"],
                    data["student_name"],
                    data["opportunity_id"]
                ))

                if cursor.rowcount == 0:
                    raise ApplicationConflictError(
                        "La oportunidad ya no esta disponible."
                    )

                row = connection.execute(
                    BASE_SELECT + " WHERE a.id = ?",
                    (cursor.lastrowid,)
                ).fetchone()

                return dict(row)

        except sqlite3.IntegrityError as exc:
            raise ApplicationConflictError(
                "Ya existe una postulacion o los datos entran en conflicto."
            ) from exc

    def update_status(
        self,
        application_id,
        expected_status,
        new_status
    ):
        with get_connection() as connection:
            cursor = connection.execute("""
                UPDATE applications
                SET status = ?
                WHERE id = ? AND status = ?
            """, (
                new_status,
                application_id,
                expected_status
            ))

            if cursor.rowcount == 0:
                raise ApplicationConflictError(
                    "La postulacion cambio. Actualice e intente nuevamente."
                )

            row = connection.execute(
                BASE_SELECT + " WHERE a.id = ?",
                (application_id,)
            ).fetchone()

            return dict(row)
