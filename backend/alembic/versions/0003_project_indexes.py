"""Add project listing and gallery ordering indexes.

Revision ID: 0003_project_indexes
Revises: 0002_admin_project_gallery
Create Date: 2026-12-08
"""
from typing import Sequence, Union

from alembic import op


revision: str = "0003_project_indexes"
down_revision: Union[str, Sequence[str], None] = "0002_admin_project_gallery"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_index(
        "ix_project_public_listing",
        "project",
        ["published", "featured", "display_order"],
        unique=False,
    )
    op.create_index(
        "ix_project_image_project_display",
        "project_image",
        ["project_id", "display_order"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(
        "ix_project_image_project_display",
        table_name="project_image",
    )
    op.drop_index(
        "ix_project_public_listing",
        table_name="project",
    )
