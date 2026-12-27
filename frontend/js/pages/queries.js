import api from "../api.js";

export const queries = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-search"></i> Запросы к данным</h1>
        <p>Выберите тип компонента для просмотра данных из базы</p>
      </div>
      <div class="card" style="margin-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <label style="font-size: 0.9rem; color: var(--text-secondary); font-weight: 500; white-space: nowrap;">
            Тип компонента
          </label>
          <select id="query-type-select" class="input" style="width: auto; min-width: 200px;"></select>
          <button class="btn btn-primary" id="btn-load-query"><i class="fas fa-search"></i> Загрузить</button>
        </div>
      </div>
      <div id="queries-loading" class="card" style="display: none;">
        <div class="spinner"></div> Загрузка данных...
      </div>
      <div id="queries-content" class="hidden">
        <div id="queries-table"></div>
      </div>
    `;

    const typeSelect = document.getElementById("query-type-select");
    const loadBtn = document.getElementById("btn-load-query");
    const loading = document.getElementById("queries-loading");
    const content = document.getElementById("queries-content");
    const tableEl = document.getElementById("queries-table");

    async function loadTypes() {
      try {
        const types = await api.getQueryTypes();
        typeSelect.innerHTML = types
          .map((t) => `<option value="${t.name}">${t.name}</option>`)
          .join("");
      } catch (e) {
        window.app.showAlert(container, `Ошибка загрузки типов: ${e.message}`);
      }
    }

    loadBtn.addEventListener("click", async () => {
      const type = typeSelect.value;
      if (!type) {
        return;
      }
      try {
        loadBtn.disabled = true;
        loadBtn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Загрузка...';
        loading.style.display = "block";
        content.classList.add("hidden");
        const data = await api.getQueryData(type);
        loadBtn.disabled = false;
        loadBtn.innerHTML = '<i class="fas fa-search"></i> Загрузить';
        loading.style.display = "none";
        content.classList.remove("hidden");
        renderData(data);
      } catch (e) {
        loadBtn.disabled = false;
        loadBtn.innerHTML = '<i class="fas fa-search"></i> Загрузить';
        loading.style.display = "none";
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка загрузки данных: ${msg}`);
      }
    });

    function renderData(data) {
      const tableEl = document.getElementById("queries-table");
      if (!data || data.length === 0) {
        tableEl.innerHTML = `
          <div class="table-empty">
            <i class="fas fa-search"></i>
            <h3>Нет данных</h3>
            <p>По выбранному типу запроса записей не найдено.</p>
          </div>
        `;
        return;
      }
      const cols = Object.keys(data[0]);
      let html = `<div class="table-wrap"><table class="data-table"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>`;
      for (const row of data) {
        html += `<tr>${cols.map((c) => {
          let val = row[c] !== null ? row[c] : "—";
          if (c === "benefit" && typeof val === "number") {
            const badgeClass = val > 2 ? "benefit-badge-high" : val > 0.5 ? "benefit-badge-med" : "benefit-badge-low";
            val = `<span class="benefit-badge ${badgeClass}">${val.toFixed(4)}</span>`;
          }
          return `<td>${val}</td>`;
        }).join("")}</tr>`;
      }
      html += "</tbody></table></div>";
      tableEl.innerHTML = html;
    }

    loadTypes();
  },
};

window.app.pages.queries = queries;
