"""Add administrator accounts and project publishing/gallery metadata.

Revision ID: 0002_admin_project_gallery
Revises: 7d0133a8075e
Create Date: 2026-12-08
"""
from datetime import datetime, timezone
from typing import Sequence, Union
from uuid import uuid4

from alembic import op
import sqlalchemy as sa

revision: str = "0002_admin_project_gallery"
down_revision: Union[str, Sequence[str], None] = "7d0133a8075e"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "admin_user",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("email", sa.String(length=320), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_admin_user_email", "admin_user", ["email"], unique=True)

    op.add_column(
        "project",
        sa.Column("short_description", sa.String(), nullable=False, server_default=""),
    )
    op.add_column(
        "project",
        sa.Column("description", sa.String(), nullable=False, server_default=""),
    )
    op.add_column("project", sa.Column("completion_year", sa.Integer(), nullable=True))
    op.add_column("project", sa.Column("cover_image", sa.String(), nullable=True))
    op.add_column(
        "project",
        sa.Column("published", sa.Boolean(), nullable=False, server_default=sa.true()),
    )
    op.add_column(
        "project",
        sa.Column("display_order", sa.Integer(), nullable=False, server_default="0"),
    )
    op.create_index("ix_project_published", "project", ["published"], unique=False)
    op.create_index("ix_project_display_order", "project", ["display_order"], unique=False)

    op.create_table(
        "project_image",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("project_id", sa.Integer(), nullable=False),
        sa.Column("image_url", sa.String(), nullable=False),
        sa.Column("alt_text", sa.String(), nullable=False),
        sa.Column("caption", sa.String(), nullable=False),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["project_id"], ["project.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_project_image_project_id", "project_image", ["project_id"], unique=False)

    connection = op.get_bind()
    projects = sa.table(
        "project",
        sa.column("id", sa.Integer()),
        sa.column("overview", sa.String()),
        sa.column("sort_order", sa.Integer()),
        sa.column("images", sa.JSON()),
        sa.column("short_description", sa.String()),
        sa.column("description", sa.String()),
        sa.column("cover_image", sa.String()),
        sa.column("display_order", sa.Integer()),
    )
    project_images = sa.table(
        "project_image",
        sa.column("id", sa.Uuid(as_uuid=True)),
        sa.column("project_id", sa.Integer()),
        sa.column("image_url", sa.String()),
        sa.column("alt_text", sa.String()),
        sa.column("caption", sa.String()),
        sa.column("display_order", sa.Integer()),
        sa.column("created_at", sa.DateTime(timezone=True)),
    )
    now = datetime.now(timezone.utc)
    rows = connection.execute(
        sa.select(projects.c.id, projects.c.overview, projects.c.sort_order, projects.c.images)
    ).mappings()
    for project in rows:
        images = project["images"] or []
        overview = project["overview"] or ""
        connection.execute(
            projects.update()
            .where(projects.c.id == project["id"])
            .values(
                short_description=overview,
                description=overview,
                cover_image=images[0] if images else None,
                display_order=project["sort_order"],
            )
        )
        for position, image_url in enumerate(images):
            connection.execute(
                project_images.insert().values(
                    id=uuid4(),
                    project_id=project["id"],
                    image_url=image_url,
                    alt_text="",
                    caption="",
                    display_order=position,
                    created_at=now,
                )
            )

    op.alter_column("project", "short_description", server_default=None)
    op.alter_column("project", "description", server_default=None)
    op.alter_column("project", "display_order", server_default=None)


def downgrade() -> None:
    op.drop_index("ix_project_image_project_id", table_name="project_image")
    op.drop_table("project_image")
    op.drop_index("ix_project_display_order", table_name="project")
    op.drop_index("ix_project_published", table_name="project")
    op.drop_column("project", "display_order")
    op.drop_column("project", "published")
    op.drop_column("project", "cover_image")
    op.drop_column("project", "completion_year")
    op.drop_column("project", "description")
    op.drop_column("project", "short_description")
    op.drop_index("ix_admin_user_email", table_name="admin_user")
    op.drop_table("admin_user")
