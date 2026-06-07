import secrets
import psycopg2.extras
from datetime import datetime, timedelta, timezone
from app.config.settings import settings


def _generate_otp() -> str:
    return str(secrets.randbelow(900000) + 100000)


# ── Email Verification ────────────────────────────────────────

def create_verification_token(conn, user_id: str) -> str:
    code = _generate_otp()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=settings.EMAIL_VERIFICATION_EXPIRE_HOURS)
    with conn.cursor() as cur:
        cur.execute("DELETE FROM email_verification_tokens WHERE user_id = %s", (user_id,))
        cur.execute(
            "INSERT INTO email_verification_tokens (user_id, token, expires_at) VALUES (%s, %s, %s)",
            (user_id, code, expires_at),
        )
        conn.commit()
    return code


def get_verification_token(conn, token: str) -> dict | None:
    with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT * FROM email_verification_tokens WHERE token = %s", (token,))
        row = cur.fetchone()
    return dict(row) if row else None


def delete_verification_token(conn, token: str):
    with conn.cursor() as cur:
        cur.execute("DELETE FROM email_verification_tokens WHERE token = %s", (token,))
        conn.commit()


# ── Password Reset ────────────────────────────────────────────

def create_reset_token(conn, user_id: str) -> str:
    code = _generate_otp()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES)
    with conn.cursor() as cur:
        cur.execute("DELETE FROM password_reset_tokens WHERE user_id = %s", (user_id,))
        cur.execute(
            "INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES (%s, %s, %s)",
            (user_id, code, expires_at),
        )
        conn.commit()
    return code


def get_reset_token(conn, token: str) -> dict | None:
    with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT * FROM password_reset_tokens WHERE token = %s", (token,))
        row = cur.fetchone()
    return dict(row) if row else None


def delete_reset_token(conn, token: str):
    with conn.cursor() as cur:
        cur.execute("DELETE FROM password_reset_tokens WHERE token = %s", (token,))
        conn.commit()
