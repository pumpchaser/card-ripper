"""Run database migrations on startup."""

from __future__ import annotations

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect, text

from config.settings import BASE_DIR, get_settings
from database.session import Base, engine

ALEMBIC_INI = BASE_DIR / "alembic.ini"


def run_migrations() -> None:
    Base.metadata.create_all(bind=engine)
    _migrate_legacy_user_columns()

    if ALEMBIC_INI.exists():
        alembic_cfg = Config(str(ALEMBIC_INI))
        alembic_cfg.set_main_option("sqlalchemy.url", get_settings().database_url)
        command.upgrade(alembic_cfg, "head")


def _migrate_legacy_user_columns() -> None:
    """Handle SQLite databases created before authentication was added."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return

    column_names = {column["name"] for column in inspector.get_columns("users")}

    with engine.begin() as connection:
        if "currency" in column_names and "current_balance" not in column_names:
            connection.execute(text("ALTER TABLE users RENAME COLUMN currency TO current_balance"))
            column_names.remove("currency")
            column_names.add("current_balance")

        if "starting_balance" not in column_names:
            connection.execute(
                text("ALTER TABLE users ADD COLUMN starting_balance INTEGER NOT NULL DEFAULT 0")
            )

        if "email" not in column_names:
            connection.execute(text("ALTER TABLE users ADD COLUMN email VARCHAR(255)"))
            connection.execute(
                text(
                    "UPDATE users SET email = username || '@legacy.local' "
                    "WHERE email IS NULL OR email = ''"
                )
            )

        if "password_hash" not in column_names:
            connection.execute(text("ALTER TABLE users ADD COLUMN password_hash VARCHAR(255)"))

        connection.execute(
            text("DELETE FROM users WHERE password_hash IS NULL OR password_hash = ''")
        )
