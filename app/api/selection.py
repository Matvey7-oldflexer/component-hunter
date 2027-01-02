"""API для подбора компонентов."""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from component_hunter.config.settings import ComponentType
from component_hunter.core.database import SessionLocal
from component_hunter.core.models import Product, ProductType

router = APIRouter()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/{component_type}", response_model=list[dict[str, Any]])
def get_selection_options(
    component_type: str,
    db: Session = Depends(get_db),
):
    """Получить доступные варианты для типа компонента."""
    try:
        ctype = ComponentType(component_type)
    except ValueError:
        raise HTTPException(status_code=404, detail=f"Unknown component type: {component_type}")

    type_obj = db.query(ProductType).filter_by(name=ctype.value).first()
    if not type_obj:
        return []

    products = db.query(Product).filter_by(type_id=type_obj.id, is_active=True).all()
    return [
        {
            "id": p.id,
            "name": p.name,
            "url": p.url,
            "image_url": p.image_url,
            "is_active": p.is_active,
        }
        for p in products
    ]
