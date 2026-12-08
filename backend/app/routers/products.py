from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from ..auth import require_admin
from ..db import get_session
from ..models import Product, utcnow
from ..schemas import ProductCreate, ProductUpdate

router = APIRouter(tags=["products"])


# ── Public ────────────────────────────────────────────────────────────────
@router.get("/api/products", response_model=list[Product])
def list_products(session: Session = Depends(get_session)):
    stmt = select(Product).order_by(Product.sort_order, Product.id)
    return session.exec(stmt).all()


@router.get("/api/products/{slug}", response_model=Product)
def get_product(slug: str, session: Session = Depends(get_session)):
    product = session.exec(select(Product).where(Product.slug == slug)).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ── Admin (bearer token required) ─────────────────────────────────────────
@router.get(
    "/api/admin/products",
    response_model=list[Product],
    dependencies=[Depends(require_admin)],
)
def list_admin_products(session: Session = Depends(get_session)):
    stmt = select(Product).order_by(Product.sort_order, Product.id)
    return session.exec(stmt).all()


@router.post(
    "/api/admin/products",
    response_model=Product,
    dependencies=[Depends(require_admin)],
)
def create_product(body: ProductCreate, session: Session = Depends(get_session)):
    exists = session.exec(select(Product).where(Product.slug == body.slug)).first()
    if exists:
        raise HTTPException(status_code=409, detail="Slug already exists")
    product = Product(**body.model_dump())
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.put(
    "/api/admin/products/{product_id}",
    response_model=Product,
    dependencies=[Depends(require_admin)],
)
def update_product(
    product_id: int, body: ProductUpdate, session: Session = Depends(get_session)
):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    data = body.model_dump(exclude_unset=True)
    if "slug" in data and data["slug"] != product.slug:
        clash = session.exec(
            select(Product).where(Product.slug == data["slug"])
        ).first()
        if clash:
            raise HTTPException(status_code=409, detail="Slug already exists")
    for key, value in data.items():
        setattr(product, key, value)
    product.updated_at = utcnow()
    session.add(product)
    session.commit()
    session.refresh(product)
    return product


@router.delete(
    "/api/admin/products/{product_id}",
    status_code=204,
    dependencies=[Depends(require_admin)],
)
def delete_product(product_id: int, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    session.delete(product)
    session.commit()
