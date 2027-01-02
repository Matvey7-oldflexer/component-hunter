"""Pydantic-схемы для будущего FastAPI-интерфейса.

Подготовка к миграции с Streamlit на FastAPI + HTML/JS (Эпик 15).
Схемы описывают контракты ответов API для компонентов, сборок, цен и метрик.
"""

from pydantic import BaseModel, ConfigDict
from typing import Any


class ComponentBase(BaseModel):
    """Базовая схема компонента."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    component_type: str
    score: float | None = None
    benefit: float | None = None
    price: float | None = None
    socket: str | None = None
    pcie_version: float | None = None


class CPUComponentSchema(ComponentBase):
    """Схема процессора."""

    tdp: int | None = None
    memory_type: str | None = None


class GPUComponentSchema(ComponentBase):
    """Схема видеокарты."""

    length: int | None = None
    power: int | None = None


class MotherboardComponentSchema(ComponentBase):
    """Схема материнской платы."""

    socket: str | None = None
    pcie_version: float | None = None
    phases: int | None = None
    memory_type: str | None = None
    form_factor: str | None = None


class RAMComponentSchema(ComponentBase):
    """Схема оперативной памяти."""

    capacity: int | None = None
    freq: int | None = None
    cl: int | None = None
    ecc: str | None = None
    heatsink: str | None = None
    channels: int | None = None


class PSUComponentSchema(ComponentBase):
    """Схема блока питания."""

    power: int | None = None
    cert: str | None = None
    cables: str | None = None
    sleeving: str | None = None
    protections: str | None = None


class StorageComponentSchema(ComponentBase):
    """Схема накопителя."""

    capacity: int | None = None
    interface: str | None = None
    read_speed: int | None = None
    write_speed: int | None = None
    tbw: int | None = None
    dwpd: float | None = None
    warranty: str | None = None


class CaseComponentSchema(ComponentBase):
    """Схема корпуса."""

    form_factor: str | None = None
    gpu_length_max: int | None = None
    cooler_height_max: int | None = None
    fans_count: int | None = None


class CoolerComponentSchema(ComponentBase):
    """Схема системы охлаждения."""

    tdp: int | None = None
    type: str | None = None
    noise: int | None = None
    sockets: list[str] | None = None
    height: int | None = None


class ComponentItem(BaseModel):
    """Одна компонента в списке ответа API."""
    model_config = ConfigDict(from_attributes=True)

    product_id: int
    product_name: str
    product_price: float | None = None
    product_url: str | None = None
    image_url: str | None = None
    is_active: bool = True
    component_name: str
    score: float | None = None
    benefit: float | None = None
    socket: str | None = None
    pcie_version: float | None = None
    attrs: dict[str, str] | None = None


class ComponentListResponse(BaseModel):
    """Ответ со списком компонентов одного типа."""
    type: str
    total: int
    components: list[ComponentItem]


class BuildCreate(BaseModel):
    """Схема для создания новой сборки."""
    name: str
    components_json: dict[str, Any]
    total_price: float
    total_benefit: float
    total_tdp: int
    recommended_psu_power: int


class SavedBuildBase(BaseModel):
    """Схема сохранённой сборки."""
    id: int
    name: str
    total_price: float
    total_benefit: float
    total_tdp: int
    recommended_psu_power: int
    created_at: str | None = None


class SavedBuildResponse(SavedBuildBase):
    """Схема сохранённой сборки с компонентами."""
    components: dict[str, Any] = {}


class BuildExport(BaseModel):
    """Схема для экспорта сборки в JSON."""
    name: str
    total_price: float
    total_benefit: float
    total_tdp: int
    recommended_psu_power: int
    created_at: str | None = None
    components: dict[str, Any] = {}


class SettingUpdate(BaseModel):
    """Схема для обновления настройки."""
    value: str


class PricePoint(BaseModel):
    """Точка истории цены."""

    timestamp: str
    price: float


class BenefitPoint(BaseModel):
    """Точка истории benefit."""

    timestamp: str
    benefit: float


class ProductHistoryResponse(BaseModel):
    """История цен и benefit продукта."""

    product_id: int
    name: str
    price_history: list[PricePoint]
    benefit_history: list[BenefitPoint]
