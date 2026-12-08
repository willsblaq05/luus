"""Request bodies for admin CRUD — keeps table models free of write semantics."""

from pydantic import BaseModel, Field, field_validator
import re

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def _check_slug(v: str) -> str:
    if not SLUG_RE.match(v):
        raise ValueError("slug must be lowercase kebab-case (e.g. project-nynne)")
    return v


class ProjectCreate(BaseModel):
    slug: str
    title: str
    short_description: str = ""
    description: str = ""
    category: str = "Residential"
    location: str = "Abuja"
    completion_year: int | None = None
    cover_image: str | None = None
    overview: str = ""
    details: list[str] = Field(default_factory=list)
    images: list[str] = Field(default_factory=list)
    featured: bool = False
    published: bool = True
    sort_order: int = 0
    display_order: int = 0

    @field_validator("title")
    @classmethod
    def title_required(cls, v: str) -> str:
        value = v.strip()
        if not value:
            raise ValueError("title cannot be blank")
        return value

    @field_validator("completion_year")
    @classmethod
    def completion_year_valid(cls, v: int | None) -> int | None:
        if v is not None and not 1900 <= v <= 2100:
            raise ValueError("completion_year must be between 1900 and 2100")
        return v

    @field_validator("slug")
    @classmethod
    def slug_format(cls, v: str) -> str:
        return _check_slug(v)


class ProjectUpdate(BaseModel):
    slug: str | None = None
    title: str | None = None
    short_description: str | None = None
    description: str | None = None
    category: str | None = None
    location: str | None = None
    completion_year: int | None = None
    cover_image: str | None = None
    overview: str | None = None
    details: list[str] | None = None
    images: list[str] | None = None
    featured: bool | None = None
    published: bool | None = None
    sort_order: int | None = None
    display_order: int | None = None

    @field_validator("title")
    @classmethod
    def title_required(cls, v: str | None) -> str | None:
        if v is not None:
            value = v.strip()
            if not value:
                raise ValueError("title cannot be blank")
            return value
        return v

    @field_validator("completion_year")
    @classmethod
    def completion_year_valid(cls, v: int | None) -> int | None:
        if v is not None and not 1900 <= v <= 2100:
            raise ValueError("completion_year must be between 1900 and 2100")
        return v

    @field_validator("slug")
    @classmethod
    def slug_format(cls, v: str | None) -> str | None:
        return _check_slug(v) if v is not None else v


class TestimonialCreate(BaseModel):
    quote: str
    client_name: str
    project_id: int | None = None
    project_name: str = ""
    rating: int = Field(default=5, ge=1, le=5)
    photo_url: str = ""
    published: bool = True
    display_order: int = Field(default=0, ge=0)

    @field_validator("quote", "client_name")
    @classmethod
    def required_text(cls, v: str) -> str:
        value = v.strip()
        if not value:
            raise ValueError("value cannot be blank")
        return value


class TestimonialUpdate(BaseModel):
    quote: str | None = None
    client_name: str | None = None
    project_id: int | None = None
    project_name: str | None = None
    rating: int | None = Field(default=None, ge=1, le=5)
    photo_url: str | None = None
    published: bool | None = None
    display_order: int | None = Field(default=None, ge=0)


class ProductCreate(BaseModel):
    slug: str
    name: str
    description: str = ""
    category: str = "Furniture"
    price_label: str = "Price on request"
    images: list[str] = Field(default_factory=list)
    in_stock: bool = True
    featured: bool = False
    sort_order: int = 0

    @field_validator("slug")
    @classmethod
    def slug_format(cls, v: str) -> str:
        return _check_slug(v)


class ProductUpdate(BaseModel):
    slug: str | None = None
    name: str | None = None
    description: str | None = None
    category: str | None = None
    price_label: str | None = None
    images: list[str] | None = None
    in_stock: bool | None = None
    featured: bool | None = None
    sort_order: int | None = None

    @field_validator("slug")
    @classmethod
    def slug_format(cls, v: str | None) -> str | None:
        return _check_slug(v) if v is not None else v
