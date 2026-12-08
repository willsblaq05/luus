from datetime import datetime, timezone
from uuid import UUID, uuid4

import sqlalchemy as sa
from sqlmodel import Column, Field, Relationship, SQLModel


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class AdminUser(SQLModel, table=True):
    __tablename__ = "admin_user"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    email: str = Field(index=True, unique=True, max_length=320)
    password_hash: str = Field(max_length=255)
    is_active: bool = True
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)


class Project(SQLModel, table=True):
    """Portfolio project — mirrors the frontend `Project` interface."""

    __table_args__ = (
        sa.Index(
            "ix_project_public_listing",
            "published",
            "featured",
            "display_order",
        ),
    )

    id: int | None = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    title: str
    category: str = "Residential"  # Residential | Commercial | Office | Furniture | Accessories
    location: str = "Abuja"
    overview: str = ""
    details: list[str] = Field(default_factory=list, sa_column=Column(sa.JSON, nullable=False))
    images: list[str] = Field(default_factory=list, sa_column=Column(sa.JSON, nullable=False))
    featured: bool = False
    sort_order: int = 0
    short_description: str = ""
    description: str = ""
    completion_year: int | None = None
    cover_image: str | None = None
    # Existing content remains published until the project API adds draft filtering.
    published: bool = Field(default=True, index=True)
    display_order: int = Field(default=0, index=True)
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)
    gallery: list["ProjectImage"] = Relationship(
        back_populates="project",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )
    testimonials: list["Testimonial"] = Relationship(
        back_populates="project",
        sa_relationship_kwargs={"cascade": "all, delete-orphan"},
    )


class ProjectImage(SQLModel, table=True):
    __tablename__ = "project_image"

    __table_args__ = (
        sa.Index(
            "ix_project_image_project_display",
            "project_id",
            "display_order",
        ),
    )

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    project_id: int = Field(foreign_key="project.id", index=True, ondelete="CASCADE")
    image_url: str
    alt_text: str = ""
    caption: str = ""
    display_order: int = 0
    created_at: datetime = Field(default_factory=utcnow)
    project: Project = Relationship(back_populates="gallery")


class Testimonial(SQLModel, table=True):
    __tablename__ = "testimonial"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    project_id: int | None = Field(
        default=None,
        foreign_key="project.id",
        index=True,
        ondelete="SET NULL",
    )
    quote: str
    client_name: str
    project_name: str = ""
    rating: int = Field(default=5, ge=1, le=5)
    photo_url: str = ""
    published: bool = Field(default=True, index=True)
    display_order: int = Field(default=0, index=True)
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)
    project: Project | None = Relationship(back_populates="testimonials")


class Product(SQLModel, table=True):
    """Catalogue item — imported furniture & accessories."""

    id: int | None = Field(default=None, primary_key=True)
    slug: str = Field(index=True, unique=True)
    name: str
    description: str = ""
    category: str = "Furniture"  # Furniture | Accessories | Planters | Decor
    price_label: str = "Price on request"
    images: list[str] = Field(default_factory=list, sa_column=Column(sa.JSON, nullable=False))
    in_stock: bool = True
    featured: bool = False
    sort_order: int = 0
    created_at: datetime = Field(default_factory=utcnow)
    updated_at: datetime = Field(default_factory=utcnow)
