import psycopg2.extras
from datetime import datetime


def save_refresh_token(conn, user_id: str, token: str, expires_at: datetime):
    with conn.cursor() as cur:
        cur.execute(
            """
            INSERT INTO refresh_tokens (user_id, token, expires_at)
            VALUES (%s, %s, %s)
            """,
            (user_id, token, expires_at),
        )
        conn.commit()


def get_refresh_token(conn, token: str) -> dict | None:
    with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute(
            "SELECT * FROM refresh_tokens WHERE token = %s",
            (token,),
        )
        row = cur.fetchone()
    return dict(row) if row else None


def delete_refresh_token(conn, token: str):
    with conn.cursor() as cur:
        cur.execute("DELETE FROM refresh_tokens WHERE token = %s", (token,))
        conn.commit()
