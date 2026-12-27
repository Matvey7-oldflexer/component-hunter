import api from "../api.js";

export const analytics = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-chart-pie"></i> Аналитика</h1>
        <p>Ключевые показатели и динамика рынка</p>
      </div>
      <div class="grid grid-cols-3">
        <div class="metric-card">
          <div class="metric-header">
            <div class="metric-icon">
              <i class="fas fa-database"></i>
            </div>
            <span class="badge badge-info" style="font-size: 0.7rem;">Всего компонентов</span>
          </div>
          <div class="metric-value" id="total-components">—</div>
        </div>
        <div class="metric-card">
          <div class="metric-header">
            <div class="metric-icon">
              <i class="fas fa-cube"></i>
            </div>
            <span class="badge badge-info" style="font-size: 0.7rem;">Всего сборок</span>
          </div>
          <div class="metric-value" id="total-builds">—</div>
        </div>
        <div class="metric-card">
          <div class="metric-header">
            <div class="metric-icon">
              <i class="fas fa-chart-line"></i>
            </div>
            <span class="badge badge-info" style="font-size: 0.7rem;">Средний Benefit</span>
          </div>
          <div class="metric-value" id="avg-benefit">—</div>
        </div>
      </div>
      <div class="grid grid-cols-2" style="margin-top: 1.5rem; gap: 1rem;">
        <div class="card" style="grid-column: span 2;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h3>Динамика цен (₽)</h3>
          </div>
          <canvas id="chart-price" height="240"></canvas>
        </div>
        <div class="card" style="grid-column: span 2;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
            <h3>Динамика Benefit</h3>
          </div>
          <canvas id="chart-benefit" height="240"></canvas>
        </div>
      </div>
      <div class="card" style="margin-top: 1.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h3>Топ компоненты по Benefit</h3>
        </div>
        <div id="top-components"></div>
      </div>
    `;

    try {
      const data = await api.getAnalytics();
      document.getElementById("total-components").textContent = data.total_components || 0;
      document.getElementById("total-builds").textContent = data.total_builds || 0;
      document.getElementById("avg-benefit").textContent = (data.average_benefit || 0).toFixed(2);

      const topEl = document.getElementById("top-components");
      const top = data.top_components || [];
      if (top.length === 0) {
        topEl.innerHTML = '<div class="table-empty"><i class="fas fa-chart-line"></i><h3>Нет данных</h3><p>Запустите парсинг для сбора статистики</p></div>';
      } else {
        let html = "<ul>";
        for (const c of top) {
          html += `<li style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #1F2937; font-family: 'JetBrains Mono', monospace;">
            <span>${c.name || "—"}</span>
            <span class="badge badge-info">${c.benefit ? c.benefit.toFixed(2) : "—"}</span>
          </li>`;
        }
        html += "</ul>";
        topEl.innerHTML = html;
      }

      // UI.6: Графики во временном ряде
      await this._renderCharts(api);
    } catch (e) {
      window.app.showAlert(container, `Ошибка загрузки аналитики: ${e.message}`);
    }
  },

  /**
   * Рендерить графики динамики цен и benefit (UI.6)
   */
  async _renderCharts(api) {
    try {
      const logs = await api.getChangeLog("product", undefined, 200);

      // Группировать по датам для цен
      const priceByDate = {};
      const benefitByDate = {};

      for (const log of logs) {
        if (!log.changed_at || !log.new_values) continue;
        const date = log.changed_at.split("T")[0];

        if (log.new_values.product_price !== undefined) {
          if (!priceByDate[date]) priceByDate[date] = [];
          priceByDate[date].push(log.new_values.product_price);
        }
        if (log.new_values.benefit !== undefined) {
          if (!benefitByDate[date]) benefitByDate[date] = [];
          benefitByDate[date].push(log.new_values.benefit);
        }
      }

      const dates = Object.keys(priceByDate).sort();
      const priceData = dates.map((d) => {
        const vals = priceByDate[d];
        return vals.reduce((a, b) => a + b, 0) / vals.length;
      });
      const benefitData = dates.map((d) => {
        const vals = benefitByDate[d] || [];
        return vals.reduce((a, b) => a + b, 0) / vals.length;
      });

      // График цен — если нет данных, показать заглушку
      const priceCtx = document.getElementById("chart-price");
      if (priceCtx) {
        if (dates.length === 0 || priceData.length === 0) {
          priceCtx.getContext("2d").clearRect(0, 0, priceCtx.width, priceCtx.height);
          priceCtx.getContext("2d").fillStyle = "#9CA3AF";
          priceCtx.getContext("2d").font = "14px Inter";
          priceCtx.getContext("2d").textAlign = "center";
          priceCtx.getContext("2d").fillText("Недостаточно данных для построения графика (нужен парсинг)", priceCtx.width / 2, priceCtx.height / 2);
        } else {
          new Chart(priceCtx.getContext("2d"), {
            type: "line",
            data: {
              labels: dates,
              datasets: [{
                label: "Средняя цена (₽)",
                data: priceData,
                borderColor: "#10B981",
                backgroundColor: "rgba(16, 185, 129, 0.1)",
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointHoverRadius: 5,
                borderWidth: 2,
              }],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: "#111827",
                  titleColor: "#F9FAFB",
                  bodyColor: "#9CA3AF",
                  borderColor: "#1F2937",
                  borderWidth: 1,
                },
              },
              scales: {
                y: {
                  grid: { color: "rgba(255,255,255,0.05)" },
                  ticks: { color: "#9CA3AF" },
                  title: {
                    display: true,
                    text: "Цена (₽)",
                    color: "#9CA3AF",
                    font: { size: 11, weight: 600 },
                  },
                },
                x: {
                  grid: { display: false },
                  ticks: { color: "#9CA3AF", maxRotation: 45 },
                  title: {
                    display: true,
                    text: "Дата",
                    color: "#9CA3AF",
                    font: { size: 11, weight: 600 },
                  },
                },
              },
            },
          });
        }
      }

      // График benefit — если нет данных, показать заглушку
      const benefitCtx = document.getElementById("chart-benefit");
      if (benefitCtx) {
        if (dates.length === 0 || benefitData.length === 0) {
          benefitCtx.getContext("2d").clearRect(0, 0, benefitCtx.width, benefitCtx.height);
          benefitCtx.getContext("2d").fillStyle = "#9CA3AF";
          benefitCtx.getContext("2d").font = "14px Inter";
          benefitCtx.getContext("2d").textAlign = "center";
          benefitCtx.getContext("2d").fillText("Недостаточно данных для построения графика (нужен парсинг)", benefitCtx.width / 2, benefitCtx.height / 2);
        } else {
          new Chart(benefitCtx.getContext("2d"), {
            type: "line",
            data: {
              labels: dates,
              datasets: [{
                label: "Средний Benefit",
                data: benefitData,
                borderColor: "#3B82F6",
                backgroundColor: "rgba(59, 130, 246, 0.1)",
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointHoverRadius: 5,
                borderWidth: 2,
              }],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: "#111827",
                  titleColor: "#F9FAFB",
                  bodyColor: "#9CA3AF",
                  borderColor: "#1F2937",
                  borderWidth: 1,
                },
              },
              scales: {
                y: {
                  grid: { color: "rgba(255,255,255,0.05)" },
                  ticks: { color: "#9CA3AF" },
                  title: {
                    display: true,
                    text: "Benefit",
                    color: "#9CA3AF",
                    font: { size: 11, weight: 600 },
                  },
                },
                x: {
                  grid: { display: false },
                  ticks: { color: "#9CA3AF", maxRotation: 45 },
                  title: {
                    display: true,
                    text: "Дата",
                    color: "#9CA3AF",
                    font: { size: 11, weight: 600 },
                  },
                },
              },
            },
          });
        }
      }
    } catch (e) {
      console.error("Error rendering charts:", e);
    }
  },
};

window.app.pages.analytics = analytics;
