"""add user authentication fields

Revision ID: 002_user_auth
Revises: 001_initial
Create Date: 2026-07-08

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "002_user_auth"
down_revision: Union[str, None] = "001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "users" not in inspector.get_table_names():
        return

    columns = {column["name"] for column in inspector.get_columns("users")}

    if "currency" in columns and "current_balance" not in columns:
        with op.batch_alter_table("users") as batch_op:
            batch_op.alter_column("currency", new_column_name="current_balance")
        columns.remove("currency")
        columns.add("current_balance")

    if "starting_balance" not in columns:
        op.add_column("users", sa.Column("starting_balance", sa.Integer(), nullable=False, server_default="0"))

    if "email" not in columns:
        op.add_column("users", sa.Column("email", sa.String(length=255), nullable=True))
        op.execute("UPDATE users SET email = username || '@legacy.local' WHERE email IS NULL")
        with op.batch_alter_table("users") as batch_op:
            batch_op.alter_column("email", nullable=False)
        op.create_index(op.f("ix_users_email"), "users", ["email"], unique=True)

    if "password_hash" not in columns:
        op.add_column("users", sa.Column("password_hash", sa.String(length=255), nullable=True))
        op.execute("DELETE FROM users WHERE password_hash IS NULL OR password_hash = ''")
        with op.batch_alter_table("users") as batch_op:
            batch_op.alter_column("password_hash", nullable=False)


def downgrade() -> None:
    pass
