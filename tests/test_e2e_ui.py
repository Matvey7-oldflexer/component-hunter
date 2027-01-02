"""E2E тесты для HTML/JS фронтенда (задача FE.2).

Используют Selenium + Chrome через Selenium Manager.
Запускаются против запущенного uvicorn сервера на http://localhost:8000.
"""

import time
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException

BASE_URL = "http://localhost:8000"
FRONTEND_URL = BASE_URL


def _server_available() -> bool:
    import socket
    from urllib.parse import urlparse

    try:
        parsed = urlparse(BASE_URL)
        with socket.create_connection((parsed.hostname, parsed.port), timeout=1):
            return True
    except OSError:
        return False


if not _server_available():
    pytest.skip(
        f"E2E-тесты требуют запущенного uvicorn-сервера на {BASE_URL}",
        allow_module_level=True,
    )


@pytest.fixture(scope="function")
def driver():
    options = Options()
    options.add_argument("--headless")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")
    options.add_argument("--window-size=1920,1080")
    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(10)
    yield driver
    driver.quit()


def wait_for_text(driver, by, value, expected_substring, timeout=10):
    """Ждать пока в элементе появится ожидаемая подстрока."""
    WebDriverWait(driver, timeout).until(
        lambda d: expected_substring in d.find_element(by, value).text
    )


class TestE2EPages:
    """E2E тесты для основных HTML страниц."""

    def test_homepage_loads(self, driver):
        """Главная страница загружается и показывает логотип."""
        driver.get(FRONTEND_URL)
        assert "Component Hunter" in driver.title or "Component Hunter" in driver.page_source
        # Проверяем что сайдбар есть
        sidebar = driver.find_element(By.CLASS_NAME, "sidebar")
        assert sidebar.is_displayed()
        # Проверяем логотип
        logo = driver.find_element(By.CLASS_NAME, "sidebar-logo")
        assert "Component Hunter" in logo.text

    def test_summary_page(self, driver):
        """Страница светки загружается и показывает карточки категорий."""
        driver.get(FRONTEND_URL)
        # Нажать на Сводку в сайдбаре
        summary_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="summary"]')
        summary_link.click()
        time.sleep(1)
        # Проверяем заголовок
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Сводка" in h1.text or "Общая сводка" in h1.text
        # Проверяем есть карточки компонентов
        cards = driver.find_elements(By.CLASS_NAME, "card")
        assert len(cards) > 0

    def test_components_page(self, driver):
        """Страница компонентов загружается и показывает таблицу."""
        driver.get(FRONTEND_URL)
        components_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="components"]')
        components_link.click()
        time.sleep(1)
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Компоненты" in h1.text
        # Проверяем есть таблица
        table = driver.find_element(By.TAG_NAME, "table")
        assert table.is_displayed()
        # Проверяем есть заголовки таблицы
        headers = table.find_elements(By.TAG_NAME, "th")
        assert len(headers) > 0

    def test_settings_page(self, driver):
        """Страница настроек загружается и показывает чекбоксы категорий."""
        driver.get(FRONTEND_URL)
        settings_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="settings"]')
        settings_link.click()
        time.sleep(1)
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Настройки" in h1.text
        # Проверяем есть чекбоксы
        checkboxes = driver.find_elements(By.CSS_SELECTOR, 'input[type="checkbox"]')
        assert len(checkboxes) > 0

    def test_assistant_page(self, driver):
        """Страница ассистента загружается."""
        driver.get(FRONTEND_URL)
        assistant_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="assistant"]')
        assistant_link.click()
        time.sleep(1)
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Ассистент" in h1.text

    def test_parsing_page(self, driver):
        """Страница парсинга загружается и показывает кнопки."""
        driver.get(FRONTEND_URL)
        parsing_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="parsing"]')
        parsing_link.click()
        time.sleep(1)
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Парсинг" in h1.text
        # Проверяем есть кнопки запуска
        buttons = driver.find_elements(By.TAG_NAME, "button")
        assert len(buttons) > 0

    def test_analytics_page(self, driver):
        """Страница аналитики загружается и показывает графики."""
        driver.get(FRONTEND_URL)
        analytics_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="analytics"]')
        analytics_link.click()
        time.sleep(2)  # Графики могут загружаться дольше
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Аналитика" in h1.text
        # Проверяем есть canvas с графиками
        canvases = driver.find_elements(By.TAG_NAME, "canvas")
        assert len(canvases) > 0

    def test_heatmaps_page(self, driver):
        """Страница тепловых карт загружается."""
        driver.get(FRONTEND_URL)
        heatmaps_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="heatmaps"]')
        heatmaps_link.click()
        time.sleep(1)
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Тепловые карты" in h1.text

    def test_diagnostics_page(self, driver):
        """Страница диагностики загружается."""
        driver.get(FRONTEND_URL)
        diagnostics_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="diagnostics"]')
        diagnostics_link.click()
        time.sleep(1)
        h1 = driver.find_element(By.TAG_NAME, "h1")
        assert "Диагностика" in h1.text

    def test_sidebar_navigation_works(self, driver):
        """Навигация по сайдбару переключает страницы."""
        driver.get(FRONTEND_URL)
        # Переходим на разные страницы
        for nav_id in ["summary", "components", "builds", "settings"]:
            link = driver.find_element(By.CSS_SELECTOR, f'[data-nav="{nav_id}"]')
            link.click()
            time.sleep(0.5)
            h1 = driver.find_element(By.TAG_NAME, "h1")
            assert h1.is_displayed()

    def test_quick_action_buttons_visible(self, driver):
        """Кнопки быстрого запуска видны в сайдбаре без скролла."""
        driver.get(FRONTEND_URL)
        # Проверяем что кнопки быстрого запуска есть
        quick_btns = driver.find_elements(By.CLASS_NAME, "btn-sidebar")
        assert len(quick_btns) >= 4
        # Проверяем что кнопка "Полный цикл" есть
        full_cycle = driver.find_element(By.ID, "btn-sidebar-full-cycle")
        assert full_cycle.is_displayed()

    def test_settings_checkboxes_work(self, driver):
        """Чекбоксы категорий в настройках кликаются."""
        driver.get(FRONTEND_URL)
        settings_link = driver.find_element(By.CSS_SELECTOR, '[data-nav="settings"]')
        settings_link.click()
        time.sleep(1)
        checkboxes = driver.find_elements(By.CSS_SELECTOR, 'input[type="checkbox"]')
        if len(checkboxes) > 0:
            first_cb = checkboxes[0]
            first_cb.click()
            assert first_cb.is_selected()


class TestE2EAPIViaUI:
    """E2E тесты через UI для API эндпоинтов."""

    def test_health_endpoint(self, driver):
        """Проверка health endpoint через UI (косвенно через загрузку страницы)."""
        driver.get(BASE_URL + "/health")
        # API возвращает JSON, браузер покажет его как текст
        body_text = driver.find_element(By.TAG_NAME, "body").text
        assert "ok" in body_text.lower() or "status" in body_text.lower()


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
