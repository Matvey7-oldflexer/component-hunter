"""Создать тестовые данные для CI (продукт CPU с id=1)."""
from component_hunter.core.database import SessionLocal
from component_hunter.core.models import ProductType, Model, Product, Attribute, AttributeValue

db = SessionLocal()
cpu = ProductType(name='CPU')
db.add(cpu)
db.flush()
m = Model(name='Test CPU', type_id=cpu.id)
db.add(m)
db.flush()
p = Product(name='Test CPU Product', type_id=cpu.id, model_id=m.id, url='http://example.com')
db.add(p)
db.flush()
attr = Attribute(name='Сокет', type_id=cpu.id)
db.add(attr)
db.flush()
av = AttributeValue(product_id=p.id, attribute_id=attr.id, value_text='AM4')
db.add(av)
db.commit()
db.close()
print('Seed data created: CPU product id=1')
