
// ==========================================
// SMARTBUDGET - SHARED ACTION MODALS
// ==========================================

function createModal() {
    const overlay = document.createElement("div");
    overlay.className = "sb-modal-overlay";

    const modal = document.createElement("div");
    modal.className = "sb-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    return { overlay, modal };
}

// ==========================================
// EDIT MODAL
// ==========================================

export function showEditModal({ title, fields }) {
    return new Promise((resolve) => {
        const { overlay, modal } = createModal();
        modal.setAttribute("aria-label", title);

        modal.innerHTML = `
            <div class="sb-modal-header">
                <h2>${title}</h2>
                <button type="button" class="sb-modal-close" aria-label="Close">&times;</button>
            </div>

            <form class="sb-modal-form">
                <div class="sb-modal-fields"></div>

                <div class="sb-modal-actions">
                    <button type="button" class="sb-btn sb-btn-cancel">
                        Cancel
                    </button>
                    <button type="submit" class="sb-btn sb-btn-primary">
                        Save Changes
                    </button>
                </div>
            </form>
        `;

        const fieldsContainer = modal.querySelector(".sb-modal-fields");

        fields.forEach((field) => {
            const group = document.createElement("div");
            group.className = "sb-modal-field";

            const label = document.createElement("label");
            label.textContent = field.label;
            label.htmlFor = `sb-field-${field.name}`;

            const input = document.createElement(
                field.type === "select" ? "select" : "input"
            );

            input.id = `sb-field-${field.name}`;
            input.name = field.name;
            input.required = field.required !== false;

            if (field.type === "select") {
                field.options.forEach((option) => {
                    const optionElement = document.createElement("option");
                    optionElement.value = option;
                    optionElement.textContent = option;
                    input.appendChild(optionElement);
                });
            } else {
                input.type = field.type || "text";

                if (field.min !== undefined) {
                    input.min = field.min;
                }

                if (field.max !== undefined) {
                    input.max = field.max;
                }

                if (field.step !== undefined) {
                    input.step = field.step;
                } else if (input.type === "number") {
                    input.step = "0.01";
                }
            }

            input.value = field.value;
            group.append(label, input);
            fieldsContainer.appendChild(group);
        });

        function handleKeydown(event) {
            if (event.key === "Escape") {
                close(null);
            }
        }

        function close(result) {
            document.removeEventListener("keydown", handleKeydown);
            overlay.remove();
            resolve(result);
        }

        document.addEventListener("keydown", handleKeydown);
        modal.querySelector("input, select").focus();

        modal.querySelector(".sb-modal-close")
            .addEventListener("click", () => close(null));

        modal.querySelector(".sb-btn-cancel")
            .addEventListener("click", () => close(null));

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) close(null);
        });

        modal.querySelector("form").addEventListener("submit", (event) => {
            event.preventDefault();

            const result = {};

            fields.forEach((field) => {
                result[field.name] = modal.querySelector(
                    `[name="${field.name}"]`
                ).value.trim();
            });

            close(result);
        });
    });
}

// ==========================================
// DELETE CONFIRMATION MODAL
// ==========================================

export function showDeleteModal(message) {
    return new Promise((resolve) => {
        const { overlay, modal } = createModal();
        modal.setAttribute("aria-label", "Confirm Delete");

        modal.innerHTML = `
            <div class="sb-delete-icon">!</div>

            <h2>Confirm Delete</h2>

            <p class="sb-delete-message"></p>

            <div class="sb-modal-actions">
                <button type="button" class="sb-btn sb-btn-cancel">
                    Cancel
                </button>

                <button type="button" class="sb-btn sb-btn-danger">
                    <svg class="action-button-icon" viewBox="0 0 16 16"
                        aria-hidden="true" focusable="false">
                        <path d="M3.5 4.5h9M6 4.5V3h4v1.5m2 0-.5 8.5h-7L4 4.5m2.5 2.5v4m3-4v4"></path>
                    </svg>
                    Delete
                </button>
            </div>
        `;

        modal.querySelector(".sb-delete-message").textContent = message;

        function close(result) {
            overlay.remove();
            resolve(result);
        }

        modal.querySelector(".sb-btn-cancel")
            .addEventListener("click", () => close(false));

        modal.querySelector(".sb-btn-danger")
            .addEventListener("click", () => close(true));

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) close(false);
        });
    });
}
