"""Add default color on subjects

Revision ID: b2c3d4e5f6a7
Revises: 9ca43eeffd5b
Create Date: 2026-12-14 14:40:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "b2c3d4e5f6a7"
down_revision: Union[str, Sequence[str], None] = "9ca43eeffd5b"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Backfill null/empty subject colors and enforce default."""
    op.execute("UPDATE subjects SET color = '#4f46e5' WHERE color IS NULL OR color = ''")
    op.alter_column(
        "subjects",
        "color",
        existing_type=sa.String(),
        nullable=False,
        server_default="#4f46e5",
    )


def downgrade() -> None:
    """Revert default color constraint on subjects."""
    op.alter_column(
        "subjects",
        "color",
        existing_type=sa.String(),
        nullable=True,
        server_default=None,
    )
