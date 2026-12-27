# CLAUDE.md — component_hunter / Component Hunter

Краткая шпаргалка для работы с кодовой базой.

## Структура ключевых модулей

- `component_hunter/components/__init__.py` — `COMPONENT_REGISTRY`: ComponentType → класс компонента. Новые типы добавляются только здесь.
- `component_hunter/components/base.py` — `BaseComponent` (ABC): `get_score()`, `get_benefit()`, `get_socket()`, `get_pcie_version()`.
- `component_hunter/services/component_service.py` — `ComponentService`:
  - `get_components(type_name)` — универсальный метод через реестр
  - `get_product_component(product)` — создать компонент по типу продукта
  - `get_all_components_with_products(type_name)` — (product, component) пары
  - `get_cpu_components()` ... `get_cooler_components()` — обёртки для обратной совместимости
- `component_hunter/core/models.py` — SQLAlchemy 2.0 модели: `ProductType`, `Model`, `ModelScore`, `Product`, `Attribute`, `AttributeValue`, `PriceHistory`, `BenefitHistory`
- `component_hunter/core/metrics.py` — `get_last_price`, `get_last_score`, `get_last_benefit`, `get_delta_ratio`
- `component_hunter/core/schemas.py` — Pydantic-схемы для будущего FastAPI API
- `component_hunter/workers/saver.py` — `save_product_and_attributes()`, `mark_unseen_products_inactive()`, `mark_product_seen()`, `clear_seen_products()`
- `component_hunter/parsers/dns.py` — `DNSParser` (undetected-chromedriver)
- `component_hunter/parsers/passmark.py` — `PassMarkParser` (CPU/GPU скоры)
- `dashboard/pages/` — 14 страниц Streamlit UI

## Точки входа

- `streamlit run app.py` — дашборд
- `python run_parser.py` — парсинг DNS
- `python -m component_hunter.workers.update_passmark` — PassMark скоры
- `python -m component_hunter.workers.recalc` — пересчёт скоров/benefit
- `pytest tests/` — тесты (~890)

## Правила

1. Нет импортов `streamlit`/`pandas` в `component_hunter/` — бизнес-логика независима от UI.
2. Новые типы компонентов — только в `COMPONENT_REGISTRY`, не править `component_service.py`.
3. Нет `except Exception: pass` без логирования. Критичные ошибки — с `traceback.format_exc()`.
4. Сессии БД — `SessionLocal` из `component_hunter.core.database`, закрывать после использования.
5. Тесты — `pytest tests/`, все должны проходить. Новый функционал — с тестами.
6. Миграции — Alembic, `migrations/versions/`.

## Технический долг (T.11–T.16)

- T.11 COMPONENT_REGISTRY — ✅
- T.12 Убрать дубли в component_service.py — ✅
- T.13 Упростить seen / mark_unseen_products_inactive — ✅ (убран двойной clear)
- T.14 SQL-запросы в get_all_components_with_products — ✅ (selectinload, 1 запрос на ветку)
- T.15 Обработка ошибок парсеров — ✅ частично (логгирование в dns.py)
- T.16 AGENTS.md / CLAUDE.md — ✅
