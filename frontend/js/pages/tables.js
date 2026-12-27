import api from "../api.js";

export const tables = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-database"></i> Таблицы БД</h1>
        <p>Прямой доступ к таблицам базы данных</p>
      </div>
      <div class="card" style="margin-bottom: 1rem;">
        <div style="display: flex; align-items: center; gap: 1rem; flex-wrap: wrap;">
          <label style="font-size: 0.9rem; color: var(--text-secondary); font-weight: 500; white-space: nowrap;">
            Таблица
          </label>
          <select id="table-select" class="input" style="width: auto; min-width: 200px;"></select>
          <button class="btn btn-secondary" id="btn-refresh-tables"><i class="fas fa-refresh"></i> Обновить таблицы</button>
          <button class="btn btn-secondary" id="btn-refresh-data"><i class="fas fa-refresh"></i> Обновить данные</button>
        </div>
      </div>
      <div id="tables-loading" class="card" style="display: none;">
        <div class="spinner"></div> Загрузка данных...
      </div>
      <div id="tables-content" class="hidden">
        <div id="tables-info"></div>
        <div id="tables-data"></div>
      </div>
    `;

    const tableSelect = document.getElementById("table-select");
    const loading = document.getElementById("tables-loading");
    const content = document.getElementById("tables-content");
    const info = document.getElementById("tables-info");
    const data = document.getElementById("tables-data");
    const btnRefreshTables = document.getElementById("btn-refresh-tables");
    const btnRefreshData = document.getElementById("btn-refresh-data");

    let currentTable = null;

    btnRefreshTables.addEventListener("click", loadTables);
    btnRefreshData.addEventListener("click", loadData);
    tableSelect.addEventListener("change", (e) => {
      currentTable = e.target.value;
      loadData();
    });

    async function loadTables() {
      try {
        const tables = await api.getTables();
        tableSelect.innerHTML = tables.map((t) => `<option value="${t}">${t}</option>`).join("");
        currentTable = tables[0] || null;
        if (currentTable) {
          tableSelect.value = currentTable;
        }
        loadData();
      } catch (e) {
        window.app.showAlert(container, `Ошибка загрузки таблиц: ${e.message}`);
      }
    }

    async function loadData() {
      if (!currentTable) {
        return;
      }
      loading.classList.remove("hidden");
      content.classList.add("hidden");
      try {
        const [countResp, dataResp] = await Promise.all([
          api.getTableCount(currentTable),
          api.getTableData(currentTable, 50, 0),
        ]);
        info.innerHTML = `<p>Таблица: <strong>${currentTable}</strong> · Всего записей: <strong>${countResp.count}</strong></p>`;
        renderTable(dataResp);
        loading.classList.add("hidden");
        content.classList.remove("hidden");
      } catch (e) {
        loading.classList.add("hidden");
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка загрузки данных: ${msg}`);
      }
    }

    function renderTable(rows) {
      const dataEl = document.getElementById("tables-data");
      if (!rows || rows.length === 0) {
        dataEl.innerHTML = `
          <div class="table-empty">
            <i class="fas fa-database"></i>
            <h3>Нет данных</h3>
            <p>В таблице <strong>${currentTable || "—"}</strong> пока нет записей.</p>
          </div>
        `;
        return;
      }
      const cols = Object.keys(rows[0]);
      let html = `<div class="table-wrap"><table class="data-table"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>`;
      for (const row of rows) {
        html += `<tr>${cols.map((c) => {
          let val = row[c] !== null ? row[c] : "—";
          // Benefit бейдж для числовых полей benefit
          if (c === "benefit" && typeof val === "number") {
            const badgeClass = val > 2 ? "benefit-badge-high" : val > 0.5 ? "benefit-badge-med" : "benefit-badge-low";
            val = `<span class="benefit-badge ${badgeClass}">${val.toFixed(4)}</span>`;
          }
          return `<td>${val}</td>`;
        }).join("")}</tr>`;
      }
      html += "</tbody></table></div>";
      dataEl.innerHTML = html;
    }

    loadTables();
  },
};

window.app.pages.tables = tables;
