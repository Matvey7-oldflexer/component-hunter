import api from "../api.js";

export const heatmaps = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-th"></i> Тепловые карты совместимости</h1>
        <p>Матрицы совместимости компонентов по сокету, питанию и другим параметрам</p>
      </div>
      <div class="card" style="margin-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <label style="font-size: 0.9rem; color: var(--text-secondary); font-weight: 500; white-space: nowrap;">
            Тип компонента
          </label>
          <select id="heatmap-type-select" class="input" style="width: auto; min-width: 200px;"></select>
          <button class="btn btn-primary" id="btn-load-heatmap">
            <i class="fas fa-sync-alt"></i> Загрузить карту
          </button>
        </div>
        <div id="heatmap-empty" class="table-empty" style="display: none;">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>Нет данных</h3>
          <p>Запустите парсинг и пересчёт скоров, чтобы построить тепловую карту совместимости.</p>
          <button class="btn btn-primary" onclick="window.app.navigateTo('parsing')">Перейти к парсингу</button>
        </div>
      </div>
      <div id="heatmap-loading" class="card" style="display: none;">
        <div class="spinner"></div> Загрузка данных...
      </div>
      <div id="heatmap-content" class="hidden">
        <div id="heatmap-list"></div>
      </div>
    `;

    const typeSelect = document.getElementById("heatmap-type-select");
    const loadBtn = document.getElementById("btn-load-heatmap");
    const loading = document.getElementById("heatmap-loading");
    const content = document.getElementById("heatmap-content");
    const listEl = document.getElementById("heatmap-list");
    const emptyEl = document.getElementById("heatmap-empty");

    const componentTypes = ["CPU", "GPU", "Motherboard", "RAM", "PSU", "Storage", "Case", "Cooler"];

    async function loadTypes() {
      typeSelect.innerHTML = componentTypes
        .map((t) => `<option value="${t}">${t}</option>`)
        .join("");
    }

    loadBtn.addEventListener("click", async () => {
      const type = typeSelect.value;
      try {
        loadBtn.disabled = true;
        loadBtn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Загрузка...';
        loading.style.display = "block";
        content.classList.add("hidden");
        emptyEl.style.display = "none";

        const heatmap = await api.getHeatmap(type);

        loading.style.display = "none";
        loadBtn.disabled = false;
        loadBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Загрузить карту';

        if (!heatmap || heatmap.length === 0) {
          emptyEl.style.display = "flex";
          return;
        }

        content.classList.remove("hidden");
        renderHeatmap(heatmap);
      } catch (e) {
        loading.style.display = "none";
        loadBtn.disabled = false;
        loadBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Загрузить карту';
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка загрузки тепловой карты: ${msg}`);
      }
    });

    function renderHeatmap(heatmap) {
      if (!heatmap || heatmap.length === 0) {
        listEl.innerHTML = '<div class="table-empty"><i class="fas fa-exclamation-triangle"></i><h3>Нет данных</h3><p>Тепловая карта пуста.</p></div>';
        return;
      }
      let html = "<ul>";
      for (const row of heatmap) {
        html += `<li style="margin-bottom: 1rem; padding: 1rem; border: 1px solid var(--border); border-radius: var(--radius-md); background: var(--card-bg);">
          <div style="display: flex; justify-content: space-between; align-items: start;">
            <div>
              <strong>${row.product_name || row.component_name || "—"}</strong><br>
              <span style="font-size: 0.85rem; color: var(--text-secondary);">Тип: ${row.component_type || "—"}</span>
            </div>
            <span class="badge badge-info" style="font-size: 0.75rem;">${row.socket || "—"}</span>
          </div>
          <div style="margin-top: 0.75rem;">
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem;">Совместимость:</div>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">`;
        const compat = row.compatibility || {};
        for (const [otherType, result] of Object.entries(compat)) {
          const icon =
            result.compatible === true ? "✅" : result.compatible === false ? "❌" : "⚠️";
          const colorClass =
            result.compatible === true ? "badge-success" : result.compatible === false ? "badge-error" : "badge-warning";
          html += `<span style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.85rem;">
            ${icon} ${otherType}: <span class="badge ${colorClass}">${result.compatible === true ? "Совместимо" : result.compatible === false ? "Не совместимо" : "Неизвестно"}</span>
          </span>`;
          if (result.violations && result.violations.length > 0) {
            html += `<div style="margin-top: 0.3rem; font-size: 0.8rem; color: var(--text-secondary); padding-left: 1.5rem;">
              ${result.violations.map((v) => v.message).join(", ")}
            </div>`;
          }
        }
        html += `</div></div></li>`;
      }
      html += "</ul>";
      listEl.innerHTML = html;
    }

    loadTypes();
  },
};

window.app.pages.heatmaps = heatmaps;
