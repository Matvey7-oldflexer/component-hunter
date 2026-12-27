import api from "../api.js";

export const queries = {
  async render(container, api) {
    container.innerHTML = `
      <h1><i class="fas fa-search"></i> Запросы к данным</h1>
      <div class="card" style="margin-bottom: 1rem;">
        <select id="query-type-select" style="width: auto; margin-right: 1rem;"></select>
        <button class="btn btn-primary" id="btn-load-query">Загрузить</button>
      </div>
      <div id="queries-loading" class="card">
        <div class="spinner"></div> Загрузка...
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
        loading.classList.remove("hidden");
        content.classList.add("hidden");
        const data = await api.getQueryData(type);
        renderData(data);
        loading.classList.add("hidden");
        content.classList.remove("hidden");
      } catch (e) {
        window.app.showAlert(container, `Ошибка загрузки данных: ${e.message}`);
        loading.classList.add("hidden");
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
      let html = `<div class="table-wrap"><table><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>`;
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
