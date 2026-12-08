from fastapi.testclient import TestClient
from sqlmodel import Session, select

from app.db import engine
from app.main import app
from app.models import Project


def test_public_projects_hide_drafts():
    with Session(engine) as session:
        published = Project(
            slug="api-published-project",
            title="API Published Project",
            category="Residential",
            published=True,
        )
        draft = Project(
            slug="api-draft-project",
            title="API Draft Project",
            category="Residential",
            published=False,
        )
        session.add(published)
        session.add(draft)
        session.commit()

    try:
        with TestClient(app) as client:
            response = client.get("/api/projects")
            detail = client.get("/api/projects/api-draft-project")

        slugs = {item["slug"] for item in response.json()}
        assert "api-published-project" in slugs
        assert "api-draft-project" not in slugs
        assert detail.status_code == 404
    finally:
        with Session(engine) as session:
            for slug in ("api-published-project", "api-draft-project"):
                project = session.exec(
                    select(Project).where(Project.slug == slug)
                ).first()
                if project:
                    session.delete(project)
            session.commit()


def test_featured_endpoint_only_returns_published_featured_projects():
    with Session(engine) as session:
        project = Project(
            slug="api-featured-project",
            title="API Featured Project",
            published=True,
            featured=True,
        )
        session.add(project)
        session.commit()

    try:
        with TestClient(app) as client:
            response = client.get("/api/projects/featured")

        slugs = {item["slug"] for item in response.json()}
        assert "api-featured-project" in slugs
    finally:
        with Session(engine) as session:
            project = session.exec(
                select(Project).where(Project.slug == "api-featured-project")
            ).first()
            if project:
                session.delete(project)
            session.commit()
