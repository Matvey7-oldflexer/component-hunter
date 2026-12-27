import api from "../api.js";

export const forms = {
  async render(container, api) {
    container.innerHTML = `
      <div class="section-header">
        <h1><i class="fas fa-pencil-alt"></i> Формы ввода данных</h1>
        <p>Заполнение и редактирование форм компонентов</p>
      </div>
      <div id="forms-list" class="card"></div>
      <div id="form-editor" class="hidden card" style="margin-top: 1rem; height: auto;">
        <h3 id="form-title">Редактирование формы</h3>
        <div id="form-fields"></div>
        <div style="margin-top: 1rem; display: flex; gap: 0.75rem;">
          <button class="btn btn-primary" id="btn-save-form">Сохранить</button>
          <button class="btn btn-secondary" id="btn-cancel-form">Отмена</button>
        </div>
      </div>
    `;

    const listEl = document.getElementById("forms-list");
    const editorEl = document.getElementById("form-editor");
    const titleEl = document.getElementById("form-title");
    const fieldsEl = document.getElementById("form-fields");
    const saveBtn = document.getElementById("btn-save-form");
    const cancelBtn = document.getElementById("btn-cancel-form");

    let currentFormId = null;

    async function loadForms() {
      try {
        const forms = await api.getForms();
        renderForms(forms);
      } catch (e) {
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка загрузки форм: ${msg}`);
      }
    }

    function renderForms(forms) {
      if (!forms || forms.length === 0) {
        listEl.innerHTML = '<div class="table-empty"><i class="fas fa-pencil-alt"></i><h3>Нет доступных форм</h3><p>Формы не найдены.</p></div>';
        return;
      }
      let html = "<ul>";
      for (const f of forms) {
        const fieldsBadges = f.fields
          .map((field) => `<span class="badge badge-info" style="font-size: 0.7rem; margin: 0.15rem;">${fieldLabel(field)}</span>`)
          .join("");
        html += `
          <li style="padding: 0.5rem; border-bottom: 1px solid var(--border);">
            <strong>${f.name}</strong> (${f.id})
            <button class="btn btn-secondary btn-sm" style="float: right;" onclick="editForm('${f.id}')">Редактировать</button>
            <div style="margin-top: 0.5rem;">${fieldsBadges}</div>
          </li>
        `;
      }
      html += "</ul>";
      listEl.innerHTML = html;
    }

    window.editForm = (formId) => {
      currentFormId = formId;
      loadForms().then(() => {
        api.getForms().then((forms) => {
          const f = forms.find((x) => x.id === formId);
          if (f) {
            titleEl.textContent = f.name;
            fieldsEl.innerHTML = f.fields
              .map(
                (field) => `
              <div style="margin-bottom: 0.75rem;">
                <label style="display: block; margin-bottom: 0.25rem; font-size: 0.85rem; color: var(--text-secondary); font-weight: 500;">${fieldLabel(field)}</label>
                <input type="text" id="field-${field}" placeholder="Значение для ${fieldLabel(field)}" class="input" style="width: 100%;">
              </div>
            `
              )
              .join("");
            editorEl.classList.remove("hidden");
          }
        });
      });
    };

    cancelBtn.addEventListener("click", () => {
      editorEl.classList.add("hidden");
      currentFormId = null;
    });

    saveBtn.addEventListener("click", async () => {
      if (!currentFormId) {
        return;
      }
      const data = {};
      const inputs = fieldsEl.querySelectorAll("input");
      for (const input of inputs) {
        const fieldName = input.id.replace("field-", "");
        data[fieldName] = input.value;
      }
      try {
        await api.createFormData(currentFormId, data);
        window.app.showAlert(container, "Данные формы сохранены!", "success");
        editorEl.classList.add("hidden");
      } catch (e) {
        const msg = e.message || String(e) || "Неизвестная ошибка";
        window.app.showAlert(container, `Ошибка сохранения: ${msg}`, "error");
      }
    });

    loadForms();
  },
};

window.app.pages.forms = forms;
