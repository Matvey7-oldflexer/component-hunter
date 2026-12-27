import api from "../api.js";

export const diagnostics = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-hospital"></i> Диагностика системы</h1>
        <p>Состояние базы данных, диска и целостности системы</p>
      </div>
      <div class="grid grid-cols-3">
        <div class="card">
          <h3><i class="fas fa-database"></i> База данных</h3>
          <div id="db-status" class="card" style="margin-top: 0.5rem; padding: 1rem;">Загрузка...</div>
        </div>
        <div class="card">
          <h3><i class="fas fa-hdd"></i> Диск</h3>
          <div id="disk-status" class="card" style="margin-top: 0.5rem; padding: 1rem;">Загрузка...</div>
        </div>
        <div class="card">
          <h3><i class="fas fa-shield-alt"></i> Целостность SQLite</h3>
          <div id="integrity-status" class="card" style="margin-top: 0.5rem; padding: 1rem;">Загрузка...</div>
        </div>
      </div>
      <div class="card" style="margin-top: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h3>Временная метка сервера</h3>
        </div>
        <div id="timestamp" class="card" style="margin-top: 0.5rem; padding: 1rem;">—</div>
      </div>
    `;

    try {
      const data = await api.getSystemDiagnostics();
      document.getElementById("timestamp").textContent = data.timestamp ? formatDateTime(data.timestamp) : "—";

      // Database
      const dbEl = document.getElementById("db-status");
      const db = data.database || {};
      if (db.status === "ok") {
        const tables = db.tables || {};
        dbEl.innerHTML = `
          <span style="color: var(--success);">● OK</span><br>
          Товары: <strong>${tables.products || 0}</strong><br>
          Модели: <strong>${tables.models || 0}</strong><br>
          Типы: <strong>${tables.product_types || 0}</strong><br>
          Изменения: <strong>${tables.changelog || 0}</strong>
        `;
      } else {
        dbEl.innerHTML = `<span style="color: var(--error);">● ОШИБКА</span><br>${db.error || "—"}`;
      }

      // Disk
      const diskEl = document.getElementById("disk-status");
      const disk = data.disk || {};
      if (disk.status === "ok") {
        diskEl.innerHTML = `
          <span style="color: var(--success);">● OK</span><br>
          Всего: <strong>${(disk.total_bytes / 1e9).toFixed(2)} ГБ</strong><br>
          Использовано: <strong>${(disk.used_bytes / 1e9).toFixed(2)} ГБ</strong><br>
          Свободно: <strong>${(disk.free_bytes / 1e9).toFixed(2)} ГБ</strong> (${disk.free_percent}%)
          <div style="margin-top: 0.5rem;">
            <div style="background-color: var(--border); border-radius: var(--radius-md); height: 8px; width: 100%; overflow: hidden;">
              <div style="background-color: var(--accent); height: 100%; width: ${disk.free_percent}%; transition: width 0.5s ease;"></div>
            </div>
          </div>
        `;
      } else {
        diskEl.innerHTML = `<span style="color: var(--error);">● ОШИБКА</span><br>${disk.error || "—"}`;
      }

      // Integrity
      const integrityEl = document.getElementById("integrity-status");
      const integrity = data.sqlite_integrity || {};
      if (integrity.status === "ok") {
        integrityEl.innerHTML =
          "<span style=\"color: var(--success);\">● OK</span><br>Целостность подтверждена";
      } else {
        integrityEl.innerHTML = `<span style="color: var(--error);">● ОШИБКА</span><br>${integrity.error || "—"}`;
      }
    } catch (e) {
      const msg = e.message || String(e) || "Неизвестная ошибка";
      window.app.showAlert(container, `Ошибка загрузки диагностики: ${msg}`);
    }
  },
};

/**
 * Форматировать ISO-дату в человеческий вид: 27 декабря 2026, 14:32:23 (МСК)
 */
function formatDateTime(isoString) {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Europe/Moscow",
    });
  } catch (e) {
    return isoString;
  }
}

window.app.pages.diagnostics = diagnostics;
