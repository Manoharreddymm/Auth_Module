import psycopg2
import psycopg2.extras
from app.config.settings import settings


def get_db():
    conn = psycopg2.connect(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        dbname=settings.DB_NAME,
        user=settings.DB_USER,
        password=settings.DB_PASSWORD,
    )
    try:
        yield conn
    finally:
        conn.close()
