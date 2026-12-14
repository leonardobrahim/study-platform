"""Add grades, weights, passing_grade and spaced repetition fields

Revision ID: c3d4e5f6a7b8
Revises: b2c3d4e5f6a7
Create Date: 2026-12-14 14:45:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "c3d4e5f6a7b8"
down_revision: Union[str, Sequence[str], None] = "b2c3d4e5f6a7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add grade calculator and spaced repetition columns safely."""
    op.add_column(
        "subjects",
        sa.Column(
            "passing_grade",
            sa.Float(),
            nullable=False,
            server_default="6.0",
        ),
    )
    op.add_column(
        "assessments",
        sa.Column(
            "weight",
            sa.Float(),
            nullable=False,
            server_default="1.0",
        ),
    )
    op.add_column(
        "assessments",
        sa.Column("grade", sa.Float(), nullable=True),
    )
    op.add_column(
        "reviews",
        sa.Column(
            "interval_days",
            sa.Integer(),
            nullable=False,
            server_default="1",
        ),
    )
    op.add_column(
        "reviews",
        sa.Column("difficulty", sa.String(), nullable=True),
    )


def downgrade() -> None:
    """Remove grade calculator and spaced repetition columns."""
    op.drop_column("reviews", "difficulty")
    op.drop_column("reviews", "interval_days")
    op.drop_column("assessments", "grade")
    op.drop_column("assessments", "weight")
    op.drop_column("subjects", "passing_grade")
