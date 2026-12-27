import api from "../api.js";

// Маппинг имён полей на русские
const FIELD_LABELS = {
  name: "Название",
  socket: "Сокет",
  tdp: "TDP",
  cores: "Ядра",
  threads: "Потоки",
  price: "Цена",
  score: "Балл",
  benefit: "Benefit",
  image_url: "Изображение",
  url: "Ссылка",
  type: "Тип",
  model: "Модель",
};

function fieldLabel(field) {
  return FIELD_LABELS[field] || field;
}

export const settings = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-cogs"></i> Настройки</h1>
        <p>Конфигурация категорий для парсинга и PassMark</p>
      </div>
      <div class="card">
        <h3>Категории DNS для парсинга</h3>
        <p class="text-secondary" style="margin-bottom: 1rem; font-size: 0.9rem;">Выберите категории, которые нужно парсить с DNS-Shop:</p>
        <div id="dns-categories" class="checkbox-grid"></div>
      </div>
      <div class="card" style="margin-top: 1rem;">
        <h3>Категории PassMark</h3>
        <p class="text-secondary" style="margin-bottom: 1rem; font-size: 0.9rem;">Выберите категории для обновления скоров CPU/GPU:</p>
        <div id="passmark-categories" class="checkbox-grid"></div>
      </div>
      <button class="btn btn-success" id="btn-save-form">Сохранить настройки</button>
    `;

    const dnsCatEl = document.getElementById("dns-categories");
    const pmCatEl = document.getElementById("passmark-categories");
    const btnSave = document.getElementById("btn-save-form");

    btnSave.addEventListener("click", async () => {
      try {
        const dnsSelected = Array.from(
          dnsCatEl.querySelectorAll('input[type="checkbox"]:checked')
        ).map((cb) => cb.value);

        const pmSelected = Array.from(
          pmCatEl.querySelectorAll('input[type="checkbox"]:checked')
        ).map((cb) => cb.value);

        await api.setSetting("dns_selected_categories", dnsSelected);
        await api.setSetting("passmark_selected_categories", pmSelected);
        window.app.showAlert(container, "Настройки сохранены!", "success");
      } catch (e) {
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка сохранения: ${msg}`, "error");
      }
    });

    async function loadSettings() {
      try {
        const settings = await api.getSettings();
        const dnsSelected = settings.dns_selected_categories || [];
        const pmSelected = settings.passmark_selected_categories || [];

        const dnsCats = await api.getDnsCategories();
        dnsCatEl.innerHTML = dnsCats
          .map(
            (c) => `
          <label class="checkbox-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 0.75rem; border: 1px solid var(--border); border-radius: var(--radius-md); margin-bottom: 0.5rem; cursor: pointer; transition: all 0.2s; background: var(--card-bg);">
            <input type="checkbox" value="${c.key}" ${dnsSelected.includes(c.key) ? "checked" : ""} style="accent-color: var(--accent); width: 1rem; height: 1rem; flex-shrink: 0;">
            <span style="flex: 1;">${c.key} → ${c.type}</span>
            <span style="font-size: 0.8rem; color: var(--text-muted);">${c.url}</span>
          </label>
        `
          )
          .join("");

        const pmCats = await api.getPassmarkCategories();
        pmCatEl.innerHTML = pmCats
          .map(
            (c) => `
          <label class="checkbox-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 0.75rem; border: 1px solid var(--border); border-radius: var(--radius-md); margin-bottom: 0.5rem; cursor: pointer; transition: all 0.2s; background: var(--card-bg);">
            <input type="checkbox" value="${c.key}" ${pmSelected.includes(c.key) ? "checked" : ""} style="accent-color: var(--accent); width: 1rem; height: 1rem; flex-shrink: 0;">
            <span style="flex: 1;">${c.key} → ${c.type}</span>
            <span style="font-size: 0.8rem; color: var(--text-muted);">${c.url}</span>
          </label>
        `
          )
          .join("");

        dnsCatEl.querySelectorAll(".checkbox-item").forEach((item) => {
          item.addEventListener("mouseenter", () => {
            item.style.borderColor = "var(--accent)";
            item.style.background = "var(--accent-muted)";
          });
          item.addEventListener("mouseleave", () => {
            item.style.borderColor = "var(--border)";
            item.style.background = "var(--card-bg)";
          });
        });
        pmCatEl.querySelectorAll(".checkbox-item").forEach((item) => {
          item.addEventListener("mouseenter", () => {
            item.style.borderColor = "var(--accent)";
            item.style.background = "var(--accent-muted)";
          });
          item.addEventListener("mouseleave", () => {
            item.style.borderColor = "var(--border)";
            item.style.background = "var(--card-bg)";
          });
        });
      } catch (e) {
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка загрузки настроек: ${msg}`);
      }
    }

    loadSettings();
  },
};

window.app.pages.settings = settings;
