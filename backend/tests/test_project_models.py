import pytest
from pydantic import ValidationError

from app.models import Project, ProjectImage
from app.schemas import ProjectCreate, ProjectUpdate
from app.auth import hash_password, verify_password
from fastapi import HTTPException
from app.storage import object_key


def test_project_create_accepts_complete_metadata():
    project = ProjectCreate(
        slug="project-nynne",
        title="Project Nynne",
        short_description="Warm residential interior",
        description="A complete residential interior scheme.",
        completion_year=2026,
        cover_image="/uploads/cover.webp",
        published=True,
        display_order=3,
    )

    assert project.completion_year == 2026
    assert project.published is True
    assert project.display_order == 3


@pytest.mark.parametrize("title", ["", "   "])
def test_project_create_rejects_blank_title(title):
    with pytest.raises(ValidationError):
        ProjectCreate(slug="project-test", title=title)


@pytest.mark.parametrize("completion_year", [1899, 2101])
def test_project_create_rejects_invalid_completion_year(completion_year):
    with pytest.raises(ValidationError):
        ProjectCreate(
            slug="project-test",
            title="Project Test",
            completion_year=completion_year,
        )


def test_project_update_accepts_partial_metadata():
    update = ProjectUpdate(published=False, display_order=8)

    assert update.model_dump(exclude_unset=True) == {
        "published": False,
        "display_order": 8,
    }


def test_project_models_define_gallery_relationship():
    assert hasattr(Project, "gallery")
    assert hasattr(ProjectImage, "project")


def test_password_hash_is_salted_and_verifiable():
    password_hash = hash_password("correct horse battery staple")

    assert password_hash.startswith("pbkdf2_sha256$")
    assert verify_password("correct horse battery staple", password_hash)
    assert not verify_password("wrong password", password_hash)


def test_r2_object_key_generates_safe_image_extension():
    key = object_key("image/webp")

    assert key.startswith("projects/")
    assert key.endswith(".webp")


def test_r2_object_key_rejects_unsupported_mime_type():
    with pytest.raises(HTTPException) as error:
        object_key("application/pdf")

    assert error.value.status_code == 415
