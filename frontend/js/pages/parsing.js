import api from "../api.js";

export const parsing = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-download"></i> Парсинг и обновление данных</h1>
        <p>Сбор товаров с DNS-Shop.ru и обновление скоров CPU/GPU из PassMark</p>
      </div>
      <div class="grid grid-cols-3">
        <div class="card">
          <h3><i class="fas fa-download"></i> DNS-Shop парсер</h3>
          <p>Парсинг товаров с DNS-Shop.ru</p>
          <div style="margin-top: auto;">
            <button class="btn btn-secondary" id="btn-dns"><i class="fas fa-download"></i> Запустить DNS парсинг</button>
            <div id="dns-status" style="margin-top: 1rem;"></div>
          </div>
        </div>
        <div class="card">
          <h3><i class="fas fa-chart-bar"></i> PassMark бенчмарк</h3>
          <p>Обновление скоров CPU и GPU</p>
          <div style="margin-bottom: 1rem; display: flex; gap: 1rem; flex-wrap: wrap;">
            <label class="checkbox-item" style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
              <input type="checkbox" id="cb-cpu" checked style="accent-color: var(--accent); width: 1rem; height: 1rem; flex-shrink: 0;">
              <span>CPU</span>
            </label>
            <label class="checkbox-item" style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
              <input type="checkbox" id="cb-gpu" checked style="accent-color: var(--accent); width: 1rem; height: 1rem; flex-shrink: 0;">
              <span>GPU</span>
            </label>
          </div>
          <div style="margin-top: auto;">
            <button class="btn btn-secondary" id="btn-passmark"><i class="fas fa-chart-bar"></i> Обновить PassMark</button>
            <div id="passmark-status" style="margin-top: 1rem;"></div>
          </div>
        </div>
        <div class="card">
          <h3><i class="fas fa-calculator"></i> Пересчёт баллов</h3>
          <p>Пересчёт Benefit для всех компонентов</p>
          <div style="margin-top: auto;">
            <button class="btn btn-secondary" id="btn-recalc"><i class="fas fa-calculator"></i> Запустить пересчёт</button>
            <div id="recalc-status" style="margin-top: 1rem;"></div>
          </div>
        </div>
      </div>
      <div class="card" style="margin-top: 1rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <h3><i class="fas fa-sync-alt"></i> Полный цикл</h3>
        </div>
        <div style="margin-top: 1rem;">
          <p style="font-size: 0.85rem; color: var(--text-secondary);">DNS → PassMark → Пересчёт баллов</p>
          <button class="btn btn-success btn-sm" id="btn-full-cycle"><i class="fas fa-sync-alt"></i> Запустить полный цикл</button>
          <div id="full-cycle-status" style="margin-top: 1rem;"></div>
        </div>
      </div>
    `;

    const statusDivs = {
      dns: document.getElementById("dns-status"),
      passmark: document.getElementById("passmark-status"),
      recalc: document.getElementById("recalc-status"),
      full: document.getElementById("full-cycle-status"),
    };

    function showStatus(div, message, type = "info") {
      div.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    }

    // Хранилище интервалов опроса статуса по taskId
    const intervals = {};

    function showProgress(div, taskId) {
      div.innerHTML = `
        <div class="progress-bar"><div class="progress-fill" id="progress-${taskId}"></div></div>
        <div id="status-${taskId}">Обработка...</div>
      `;
      // Очищаем старый интервал для этого taskId, если есть
      if (intervals[taskId]) {
        clearInterval(intervals[taskId]);
      }
      const id = setInterval(async () => {
        try {
          const status = await api.getParsingStatus(taskId);
          const fill = document.getElementById(`progress-${taskId}`);
          const statusText = document.getElementById(`status-${taskId}`);
          if (fill) {
            fill.style.width = status.progress + "%";
          }
          if (statusText) {
            statusText.textContent = status.message;
          }
          if (status.status === "completed" || status.status === "error") {
            clearInterval(id);
            delete intervals[taskId];
            showStatus(div, status.message, status.status === "error" ? "error" : "success");
          }
        } catch (e) {
          clearInterval(id);
          delete intervals[taskId];
        }
      }, 1000);
      intervals[taskId] = id;
      return id;
    }

    document.getElementById("btn-dns").addEventListener("click", async () => {
      try {
        const result = await api.startDnsParsing();
        showStatus(statusDivs.dns, "Задача создана, запуск...", "info");
        showProgress(statusDivs.dns, result.task_id);
      } catch (e) {
        showStatus(statusDivs.dns, `Ошибка: ${e.message}`, "error");
      }
    });

    document.getElementById("btn-passmark").addEventListener("click", async () => {
      const cpu = document.getElementById("cb-cpu").checked;
      const gpu = document.getElementById("cb-gpu").checked;
      try {
        const result = await api.startPassmark(cpu, gpu);
        showStatus(statusDivs.passmark, "Задача создана, запуск...", "info");
        showProgress(statusDivs.passmark, result.task_id);
      } catch (e) {
        showStatus(statusDivs.passmark, `Ошибка: ${e.message}`, "error");
      }
    });

    document.getElementById("btn-recalc").addEventListener("click", async () => {
      try {
        const result = await api.startRecalc();
        showStatus(statusDivs.recalc, "Задача создана, запуск...", "info");
        showProgress(statusDivs.recalc, result.task_id);
      } catch (e) {
        showStatus(statusDivs.recalc, `Ошибка: ${e.message}`, "error");
      }
    });

    document.getElementById("btn-full-cycle").addEventListener("click", async () => {
      try {
        const result = await api.startFullCycle();
        showStatus(statusDivs.full, "Задача создана, запуск...", "info");
        showProgress(statusDivs.full, result.task_id);
      } catch (e) {
        showStatus(statusDivs.full, `Ошибка: ${e.message}`, "error");
      }
    });
  },
};

window.app.pages.parsing = parsing;
