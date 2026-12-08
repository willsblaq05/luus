from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlmodel import Session, select

from ..auth import require_admin
from ..db import get_session
from ..models import Project, utcnow
from ..schemas import ProjectCreate, ProjectUpdate

router = APIRouter(tags=["projects"])


class ProjectPublishUpdate(BaseModel):
    published: bool


class ProjectFeatureUpdate(BaseModel):
    featured: bool


class ProjectOrderUpdate(BaseModel):
    display_order: int = Field(ge=0)


# ── Public ────────────────────────────────────────────────────────────────
@router.get("/api/projects", response_model=list[Project])
def list_projects(
    category: str | None = None,
    featured: bool | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    session: Session = Depends(get_session),
):
    stmt = select(Project).where(Project.published == True)
    if category:
        stmt = stmt.where(Project.category == category)
    if featured is not None:
        stmt = stmt.where(Project.featured == featured)
    stmt = stmt.order_by(Project.display_order, Project.sort_order, Project.id)
    stmt = stmt.offset(offset).limit(limit)
    return session.exec(stmt).all()


@router.get("/api/projects/featured", response_model=list[Project])
def list_featured_projects(
    limit: int = Query(default=6, ge=1, le=100),
    session: Session = Depends(get_session),
):
    stmt = (
        select(Project)
        .where(Project.published == True, Project.featured == True)
        .order_by(Project.display_order, Project.sort_order, Project.id)
        .limit(limit)
    )
    return session.exec(stmt).all()


@router.get("/api/projects/{slug}", response_model=Project)
def get_project(slug: str, session: Session = Depends(get_session)):
    project = session.exec(
        select(Project).where(Project.slug == slug, Project.published == True)
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


# ── Admin (bearer token required) ─────────────────────────────────────────
@router.get(
    "/api/admin/projects",
    response_model=list[Project],
    dependencies=[Depends(require_admin)],
)
def list_admin_projects(
    q: str | None = None,
    category: str | None = None,
    published: bool | None = None,
    limit: int = Query(default=100, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
    session: Session = Depends(get_session),
):
    stmt = select(Project)
    if q:
        search = f"%{q.strip()}%"
        stmt = stmt.where(Project.title.ilike(search))
    if category:
        stmt = stmt.where(Project.category == category)
    if published is not None:
        stmt = stmt.where(Project.published == published)
    stmt = stmt.order_by(Project.display_order, Project.sort_order, Project.id)
    stmt = stmt.offset(offset).limit(limit)
    return session.exec(stmt).all()


@router.get(
    "/api/admin/projects/{project_id}",
    response_model=Project,
    dependencies=[Depends(require_admin)],
)
def get_admin_project(project_id: int, session: Session = Depends(get_session)):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.post(
    "/api/admin/projects",
    response_model=Project,
    dependencies=[Depends(require_admin)],
)
def create_project(
    body: ProjectCreate, session: Session = Depends(get_session)
):
    exists = session.exec(select(Project).where(Project.slug == body.slug)).first()
    if exists:
        raise HTTPException(status_code=409, detail="Slug already exists")
    data = body.model_dump()
    if "display_order" not in body.model_fields_set:
        data["display_order"] = data["sort_order"]
    if "sort_order" not in body.model_fields_set:
        data["sort_order"] = data["display_order"]
    project = Project(**data)
    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@router.put(
    "/api/admin/projects/{project_id}",
    response_model=Project,
    dependencies=[Depends(require_admin)],
)
def update_project(
    project_id: int, body: ProjectUpdate, session: Session = Depends(get_session)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    data = body.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"] != project.slug:
        clash = session.exec(
            select(Project).where(Project.slug == data["slug"])
        ).first()
        if clash:
            raise HTTPException(status_code=409, detail="Slug already exists")
    for key, value in data.items():
        setattr(project, key, value)
    if "display_order" in data and "sort_order" not in data:
        project.sort_order = data["display_order"]
    elif "sort_order" in data and "display_order" not in data:
        project.display_order = data["sort_order"]
    project.updated_at = utcnow()
    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@router.delete(
    "/api/admin/projects/{project_id}",
    status_code=204,
    dependencies=[Depends(require_admin)],
)
def delete_project(project_id: int, session: Session = Depends(get_session)):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    session.delete(project)
    session.commit()


@router.patch(
    "/api/admin/projects/{project_id}/publish",
    response_model=Project,
    dependencies=[Depends(require_admin)],
)
def set_project_published(
    project_id: int,
    body: ProjectPublishUpdate,
    session: Session = Depends(get_session),
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    project.published = body.published
    project.updated_at = utcnow()
    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@router.patch(
    "/api/admin/projects/{project_id}/featured",
    response_model=Project,
    dependencies=[Depends(require_admin)],
)
def set_project_featured(
    project_id: int,
    body: ProjectFeatureUpdate,
    session: Session = Depends(get_session),
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    project.featured = body.featured
    project.updated_at = utcnow()
    session.add(project)
    session.commit()
    session.refresh(project)
    return project


@router.patch(
    "/api/admin/projects/{project_id}/order",
    response_model=Project,
    dependencies=[Depends(require_admin)],
)
def set_project_order(
    project_id: int,
    body: ProjectOrderUpdate,
    session: Session = Depends(get_session),
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    project.display_order = body.display_order
    project.sort_order = body.display_order
    project.updated_at = utcnow()
    session.add(project)
    session.commit()
    session.refresh(project)
    return project
