"""Add published client testimonials.

Revision ID: 0004_testimonials
Revises: 0003_project_indexes
Create Date: 2026-12-08
"""
from typing import Sequence, Union
from uuid import uuid4

from alembic import op
import sqlalchemy as sa


revision: str = "0004_testimonials"
down_revision: Union[str, Sequence[str], None] = "0003_project_indexes"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "testimonial",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("project_id", sa.Integer(), nullable=True),
        sa.Column("quote", sa.String(), nullable=False),
        sa.Column("client_name", sa.String(), nullable=False),
        sa.Column("project_name", sa.String(), nullable=False),
        sa.Column("rating", sa.Integer(), nullable=False),
        sa.Column("photo_url", sa.String(), nullable=False),
        sa.Column("published", sa.Boolean(), nullable=False),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(
            ["project_id"],
            ["project.id"],
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_testimonial_project_id",
        "testimonial",
        ["project_id"],
        unique=False,
    )
    op.create_index(
        "ix_testimonial_published",
        "testimonial",
        ["published"],
        unique=False,
    )
    op.create_index(
        "ix_testimonial_display_order",
        "testimonial",
        ["display_order"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_testimonial_display_order", table_name="testimonial")
    op.drop_index("ix_testimonial_published", table_name="testimonial")
    op.drop_index("ix_testimonial_project_id", table_name="testimonial")
    op.drop_table("testimonial")
