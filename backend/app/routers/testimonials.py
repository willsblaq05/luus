from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select

from ..auth import require_admin
from ..db import get_session
from ..models import Project, Testimonial, utcnow
from ..schemas import TestimonialCreate, TestimonialUpdate

router = APIRouter(tags=["testimonials"])


@router.get("/api/testimonials", response_model=list[Testimonial])
def list_testimonials(
    limit: int = Query(default=6, ge=1, le=100),
    session: Session = Depends(get_session),
):
    stmt = (
        select(Testimonial)
        .where(Testimonial.published == True)
        .order_by(Testimonial.display_order, Testimonial.created_at)
        .limit(limit)
    )
    return session.exec(stmt).all()


@router.get("/api/projects/{slug}/testimonials", response_model=list[Testimonial])
def list_project_testimonials(slug: str, session: Session = Depends(get_session)):
    project = session.exec(
        select(Project).where(Project.slug == slug, Project.published == True)
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    stmt = (
        select(Testimonial)
        .where(
            Testimonial.published == True,
            Testimonial.project_id == project.id,
        )
        .order_by(Testimonial.display_order, Testimonial.created_at)
    )
    return session.exec(stmt).all()


@router.get(
    "/api/admin/testimonials",
    response_model=list[Testimonial],
    dependencies=[Depends(require_admin)],
)
def list_admin_testimonials(session: Session = Depends(get_session)):
    stmt = select(Testimonial).order_by(
        Testimonial.display_order,
        Testimonial.created_at,
    )
    return session.exec(stmt).all()


@router.post(
    "/api/admin/testimonials",
    response_model=Testimonial,
    dependencies=[Depends(require_admin)],
)
def create_testimonial(
    body: TestimonialCreate,
    session: Session = Depends(get_session),
):
    if body.project_id is not None and not session.get(Project, body.project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    testimonial = Testimonial(**body.model_dump())
    session.add(testimonial)
    session.commit()
    session.refresh(testimonial)
    return testimonial


@router.put(
    "/api/admin/testimonials/{testimonial_id}",
    response_model=Testimonial,
    dependencies=[Depends(require_admin)],
)
def update_testimonial(
    testimonial_id: str,
    body: TestimonialUpdate,
    session: Session = Depends(get_session),
):
    import uuid

    try:
        parsed_id = uuid.UUID(testimonial_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail="Testimonial not found") from exc
    testimonial = session.get(Testimonial, parsed_id)
    if not testimonial:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    data = body.model_dump(exclude_unset=True)
    if "project_id" in data and data["project_id"] is not None:
        if not session.get(Project, data["project_id"]):
            raise HTTPException(status_code=404, detail="Project not found")
    for key, value in data.items():
        setattr(testimonial, key, value)
    testimonial.updated_at = utcnow()
    session.add(testimonial)
    session.commit()
    session.refresh(testimonial)
    return testimonial


@router.delete(
    "/api/admin/testimonials/{testimonial_id}",
    status_code=204,
    dependencies=[Depends(require_admin)],
)
def delete_testimonial(testimonial_id: str, session: Session = Depends(get_session)):
    import uuid

    try:
        parsed_id = uuid.UUID(testimonial_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail="Testimonial not found") from exc
    testimonial = session.get(Testimonial, parsed_id)
    if not testimonial:
        raise HTTPException(status_code=404, detail="Testimonial not found")
    session.delete(testimonial)
    session.commit()
