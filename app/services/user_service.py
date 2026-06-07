import uuid
import psycopg2.extras
from fastapi import HTTPException, status
from app.schemas.user import UserCreate
from app.auth.password_utils import hash_password


def create_user(conn, user_data: UserCreate) -> dict:
    #first valiadtes if the user is already an active customer
    with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT id FROM users_auth WHERE email = %s", (user_data.email.lower(),))
        if cur.fetchone():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists",
            )
        # if the username alreadt taken it will throw an error
        cur.execute("SELECT id FROM users_auth WHERE username = %s", (user_data.username,))
        if cur.fetchone():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This username is already taken",
            )

        #if the new user we will be saving in the database
        cur.execute(
            """
            INSERT INTO users_auth (id, email, username, password_hash)
            VALUES (%s, %s, %s, %s)
            RETURNING *
            """,
            (str(uuid.uuid4()), user_data.email.lower(), user_data.username, hash_password(user_data.password)),
        )
        conn.commit()
        return dict(cur.fetchone())


def get_user_by_id(conn, user_id: uuid.UUID) -> dict:
    with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT * FROM users_auth WHERE id = %s", (str(user_id),))
        user = cur.fetchone()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    return dict(user)


def get_user_by_email(conn, email: str) -> dict | None:
    with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
        cur.execute("SELECT * FROM users_auth WHERE email = %s", (email.lower(),))
        user = cur.fetchone()
    return dict(user) if user else None


def mark_user_verified(conn, user_id: str):
    with conn.cursor() as cur:
        cur.execute("UPDATE users_auth SET is_verified = TRUE WHERE id = %s", (user_id,))
        conn.commit()

def update_password(conn, user_id: str, new_password_hash: str):
    with conn.cursor() as cur:
        cur.execute("UPDATE users_auth SET password_hash = %s WHERE id = %s", (new_password_hash, user_id))
        conn.commit()