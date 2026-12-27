import api from "../api.js";

export const assistant = {
  sessionId: null,
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-robot"></i> Ассистент подбора ПК</h1>
        <p>Поэтапный подбор совместимых компонентов</p>
      </div>
      <div id="assistant-loading" class="card">
        <div class="spinner"></div> Инициализация...
      </div>
      <div id="assistant-content" class="hidden">
        <div class="grid grid-cols-3">
          <div class="metric-card">
            <div class="metric-header">
              <div class="metric-icon">
                <i class="fas fa-rupee-sign"></i>
              </div>
              <span class="metric-label">Общая стоимость</span>
            </div>
            <div class="metric-value" id="assistant-total-price">—</div>
          </div>
          <div class="metric-card">
            <div class="metric-header">
              <div class="metric-icon">
                <i class="fas fa-fire"></i>
              </div>
              <span class="metric-label">TDP системы</span>
            </div>
            <div class="metric-value" id="assistant-total-tdp">—</div>
          </div>
          <div class="metric-card">
            <div class="metric-header">
              <div class="metric-icon">
                <i class="fas fa-plug"></i>
              </div>
              <span class="metric-label">Реком. БП</span>
            </div>
            <div class="metric-value" id="assistant-psu">—</div>
          </div>
        </div>
        <div style="display: flex; gap: 1rem; margin-bottom: 1rem;">
          <button class="btn btn-secondary" id="assistant-reset"><i class="fas fa-undo"></i> Сбросить</button>
          <button class="btn btn-success" id="assistant-start" style="display: none;"><i class="fas fa-play"></i> Начать сборку</button>
        </div>
        <div id="assistant-steps"></div>
        <div id="assistant-current-step"></div>
        <div id="assistant-violations" style="margin-top: 1rem;"></div>
        <div id="assistant-summary" style="margin-top: 1rem;"></div>
      </div>
    `;

    const loading = document.getElementById("assistant-loading");
    const content = document.getElementById("assistant-content");
    const stepsEl = document.getElementById("assistant-steps");
    const currentStepEl = document.getElementById("assistant-current-step");
    const violationsEl = document.getElementById("assistant-violations");
    const summaryEl = document.getElementById("assistant-summary");
    const resetBtn = document.getElementById("assistant-reset");
    const startBtn = document.getElementById("assistant-start");

    const storedSessionId = localStorage.getItem("assistant_session_id");
    if (storedSessionId) {
      this.sessionId = parseInt(storedSessionId, 10);
    } else {
      this.sessionId = Date.now();
      localStorage.setItem("assistant_session_id", String(this.sessionId));
    }

    resetBtn.addEventListener("click", () => {
      api.resetBuild(this.sessionId).then((state) => renderState(state));
    });

    startBtn.addEventListener("click", () => {
      api.startBuild(this.sessionId).then((state) => {
        startBtn.style.display = "none";
        renderState(state);
      });
    });

    async function renderState(state) {
      document.getElementById("assistant-total-price").textContent = window.app.formatPrice(state.total_price);
      document.getElementById("assistant-total-tdp").textContent = state.total_tdp + " Вт";
      document.getElementById("assistant-psu").textContent = Math.round(state.total_tdp * 1.5) + " Вт";

      const steps = await api.getSteps();
      let stepsHtml = "<div style=\"display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem;\">";
      for (const step of steps) {
        const isSelected = state.selected_components?.[step] ? "selected" : "";
        const isCurrent = state.current_step === step ? "current" : "";
        stepsHtml += `<button class="btn btn-secondary step-btn ${isSelected} ${isCurrent}" onclick="selectStep('${step}')">${step}</button>`;
      }
      stepsHtml += "</div>";
      stepsEl.innerHTML = stepsHtml;

      if (state.current_step && !state.is_complete) {
        const options = await api.getOptions(this.sessionId, state.current_step);
        renderCurrentStep(state.current_step, options);
      } else if (state.is_complete) {
        currentStepEl.innerHTML = "<h3>Сборка завершена!</h3>";
        const summary = await api.getBuildSummary(this.sessionId);
        renderSummary(summary);
      } else {
        currentStepEl.innerHTML = "<p>Нажмите 'Начать сборку' для начала.</p>";
        startBtn.style.display = "inline-block";
      }

      renderViolations(state.violations || []);
    }

    window.selectStep = async (step) => {
      const options = await api.getOptions(this.sessionId, step);
      renderCurrentStep(step, options);
    };

    function renderCurrentStep(step, options) {
      const stepNames = {
        CPU: "Процессор",
        GPU: "Видеокарта",
        Motherboard: "Материнская плата",
        RAM: "ОЗУ",
        Case: "Корпус",
        Cooler: "Кулер",
        PSU: "БП",
        Storage: "Накопитель",
      };
      let html = `<h3>Шаг: ${stepNames[step] || step}</h3>`;
      if (!options || options.length === 0) {
        html += "<p>Нет доступных вариантов.</p>";
      } else {
        html += "<div class=\"grid grid-cols-3\">";
        for (const opt of options) {
          html += `<div class="metric-card">
            <div class="metric-header">
              <div class="metric-icon">
                <i class="fas ${getComponentIcon(opt.type || step)}"></i>
              </div>
              <span class="metric-label">${opt.name}</span>
            </div>
            <div class="metric-value">${window.app.formatPrice(opt.price)}</div>
            <button class="btn btn-success btn-sm" style="width: 100%; margin-top: 0.5rem;" onclick="selectComponent('${step}', ${opt.id})">Выбрать</button>
          </div>`;
        }
        html += "</div>";
      }
      currentStepEl.innerHTML = html;
    }

    window.selectComponent = async (step, productId) => {
      try {
        const state = await api.selectComponent(this.sessionId, step, productId);
        renderState(state);
      } catch (e) {
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка выбора компонента: ${msg}`);
      }
    };

    function renderViolations(violations) {
      const critical = violations.filter((v) => v.severity === "critical");
      const warnings = violations.filter((v) => v.severity === "warning");
      let html = "";
      if (critical.length > 0) {
        html += "<h4 style=\"color: var(--error);\">Критические ошибки:</h4><ul>";
        for (const v of critical) {
          html += `<li>${v.message}</li>`;
        }
        html += "</ul>";
      }
      if (warnings.length > 0) {
        html += "<h4 style=\"color: var(--warning);\">Предупреждения:</h4><ul>";
        for (const v of warnings) {
          html += `<li>${v.message}</li>`;
        }
        html += "</ul>";
      }
      violationsEl.innerHTML = html;
    }

    function renderSummary(summary) {
      if (!summary.is_complete) {
        return;
      }
      let html = `<h3>Итоговая сборка</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Тип</th><th>Название</th><th>Цена</th><th>Benefit</th></tr></thead><tbody>`;
      for (const comp of summary.components) {
        html += `<tr><td>${comp.type}</td><td>${comp.name}</td><td class="price">${window.app.formatPrice(comp.price)}</td><td>${comp.benefit?.toFixed(4) || "—"}</td></tr>`;
      }
      html += `</tbody></table>`;
      html += `<div class="metric" style="margin-top: 1rem;"><span class="metric-label">Итоговая стоимость</span><span class="metric-value">${window.app.formatPrice(summary.total_price)}</span></div>`;
      html += `<button class="btn btn-success" onclick="saveBuildFromAssistant()">Сохранить сборку</button>`;
      summaryEl.innerHTML = html;
    }

    window.saveBuildFromAssistant = async () => {
      const name = prompt("Введите название сборки:", "Сборка");
      if (!name) {
        return;
      }
      const summary = await api.getBuildSummary(this.sessionId);
      try {
        await api.createBuild({
          name,
          components_json: summary.components,
          total_price: summary.total_price,
          total_benefit: summary.components.reduce((s, c) => s + (c.benefit || 0), 0),
          total_tdp: summary.total_tdp,
          recommended_psu_power: Math.round(summary.total_tdp * 1.5),
        });
        window.app.showAlert(container, "Сборка сохранена!", "success");
        window.app.navigateTo("builds");
      } catch (e) {
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка сохранения: ${msg}`);
      }
    };

    loading.classList.add("hidden");
    content.classList.remove("hidden");
    api
      .getAssistantState(this.sessionId)
      .then((state) => {
        if (state && state.selected_components) {
          renderState(state);
        } else {
          renderState({
            selected_components: {},
            current_step: null,
            is_complete: false,
            total_price: 0,
            total_tdp: 0,
            violations: [],
          });
        }
      })
      .catch(() => {
        renderState({
          selected_components: {},
          current_step: null,
          is_complete: false,
          total_price: 0,
          total_tdp: 0,
          violations: [],
        });
      });
  },
};

function getComponentIcon(type) {
  const icons = {
    CPU: "fa-microchip",
    GPU: "fa-vr-cardboard",
    Motherboard: "fa-border-all",
    RAM: "fa-memory",
    Case: "fa-desktop",
    Cooler: "fa-fan",
    PSU: "fa-plug",
    Storage: "fa-hdd",
  };
  return icons[type] || "fa-table";
}

window.app.pages.assistant = assistant;
