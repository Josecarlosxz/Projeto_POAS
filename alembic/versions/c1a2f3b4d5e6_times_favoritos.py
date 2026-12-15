"""times favoritos por usuario

Revision ID: c1a2f3b4d5e6
Revises: 4456186a57a1
"""
from alembic import op
import sqlalchemy as sa

revision = "c1a2f3b4d5e6"
down_revision = "4456186a57a1"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "times_favoritos",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("usuario_id", sa.Integer(), sa.ForeignKey("usuarios.id"), nullable=False),
        sa.Column("time_nome", sa.String(), nullable=False),
        sa.UniqueConstraint("usuario_id", "time_nome"),
    )
    op.create_index("ix_times_favoritos_usuario_id", "times_favoritos", ["usuario_id"])


def downgrade() -> None:
    op.drop_table("times_favoritos")