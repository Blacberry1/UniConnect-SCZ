const $ = (id) => document.getElementById(id);

let opportunities = [];
let applications = [];
let editingId = null;
let selectedOpportunity = null;
let validationVersion = 0;

const labels = {
    PRACTICE: "Práctica profesional",
    JOB: "Oferta laboral",
    OPEN: "Abierta",
    CLOSED: "Cerrada",
    PENDING: "Pendiente",
    REVIEW: "En revisión",
    APPROVED: "Aprobada",
    REJECTED: "Rechazada",
    ACTIVE: "Activo",
    INACTIVE: "Inactivo",
    GRADUATED: "Graduado"
};

const universities = {
    A: "UPSA",
    B: "UCB",
    C: "UPDS"
};

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

async function api(path, options = {}) {
    const response = await fetch(path, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    if (response.status === 204) return null;

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error(`Respuesta no válida (${response.status}).`);
    }

    if (!response.ok) {
        let detail = data.detail || "La operación no se pudo realizar.";

        if (Array.isArray(detail)) {
            detail = detail.map(item => item.msg).join("\n");
        }

        if (Array.isArray(data.reasons)) {
            detail += "\n" + data.reasons.join("\n");
        }

        throw new Error(detail);
    }

    return data;
}

function showFeedback(message, type = "success") {
    const feedback = $("feedback");

    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
    feedback.hidden = false;
}

function formError(id, message = "") {
    const error = $(id);

    error.textContent = message;
    error.hidden = !message;
}

function badge(status) {
    return `<span class="badge ${escapeHtml(status)}">
        ${escapeHtml(labels[status] || status)}
    </span>`;
}

function renderStats() {
    $("total-opportunities").textContent = opportunities.length;

    $("open-opportunities").textContent =
        opportunities.filter(o => o.status === "OPEN").length;

    $("total-applications").textContent = applications.length;

    $("approved-applications").textContent =
        applications.filter(a => a.status === "APPROVED").length;
}

function renderOpportunities() {
    const search = $("search").value.trim().toLocaleLowerCase();
    const kind = $("kind-filter").value;
    const status = $("status-filter").value;

    const filtered = opportunities.filter(item => {
        const text = `${item.title} ${item.company} ${item.area}`
            .toLocaleLowerCase();

        return text.includes(search)
            && (!kind || item.kind === kind)
            && (!status || item.status === status);
    });

    $("opportunity-list").innerHTML = filtered.length
        ? filtered.map(item => `
            <article class="opportunity-card">
                <div class="card-top">
                    ${badge(item.kind)}
                    ${badge(item.status)}
                </div>

                <div>
                    <h3>${escapeHtml(item.title)}</h3>
                    <p class="company">${escapeHtml(item.company)}
                        · ${escapeHtml(item.area)}</p>
                </div>

                <p class="description">
                    ${escapeHtml(item.description)}
                </p>

                <div class="requirements">
                    <span>Promedio mínimo: ${escapeHtml(item.min_average)}/100</span>
                    <span>Semestre mínimo: ${escapeHtml(item.min_semester)}</span>
                </div>

                <div class="card-actions">
                    <button class="button primary small"
                            data-op-action="apply"
                            data-id="${Number(item.id)}"
                            ${item.status !== "OPEN" ? "disabled" : ""}>
                        Postular
                    </button>
                    <button class="button secondary small"
                            data-op-action="edit"
                            data-id="${Number(item.id)}">Editar</button>
                    <button class="button danger small"
                            data-op-action="delete"
                            data-id="${Number(item.id)}">Eliminar</button>
                </div>
            </article>
        `).join("")
        : '<p class="empty">No se encontraron oportunidades.</p>';
}

function applicationActions(item) {
    const id = Number(item.id);

    if (item.status === "PENDING") {
        return `
            <button class="button secondary small"
                data-action="REVIEW" data-id="${id}">Revisar</button>
            <button class="button danger small"
                data-action="REJECT" data-id="${id}">Rechazar</button>
        `;
    }

    if (item.status === "REVIEW") {
        return `
            <button class="button primary small"
                data-action="APPROVE" data-id="${id}">Aprobar</button>
            <button class="button danger small"
                data-action="REJECT" data-id="${id}">Rechazar</button>
        `;
    }

    return '<span class="company">Finalizada</span>';
}

function renderApplications() {
    const status = $("application-filter").value;

    const filtered = applications.filter(
        item => !status || item.status === status
    );

    $("application-list").innerHTML = filtered.length
        ? filtered.map(item => `
            <tr>
                <td>
                    <strong>${escapeHtml(item.student_name)}</strong>
                    <small>${escapeHtml(item.enrolment)}</small>
                </td>
                <td>${escapeHtml(universities[item.university_id]
                    || item.university_id)}</td>
                <td>
                    ${escapeHtml(item.opportunity_title)}
                    <small>${escapeHtml(item.company)}</small>
                </td>
                <td>${badge(item.status)}</td>
                <td><div class="table-actions">
                    ${applicationActions(item)}
                </div></td>
            </tr>
        `).join("")
        : '<tr><td colspan="5" class="empty">No hay postulaciones.</td></tr>';
}

async function reload() {
    $("refresh").disabled = true;

    try {
        [opportunities, applications] = await Promise.all([
            api("/api/opportunities"),
            api("/api/applications")
        ]);

        renderStats();
        renderOpportunities();
        renderApplications();

    } catch (error) {
        showFeedback(error.message, "error");
    } finally {
        $("refresh").disabled = false;
    }
}

function openOpportunity(item = null) {
    editingId = item ? item.id : null;

    const form = $("opportunity-form");
    form.reset();

    formError("opportunity-error");

    $("opportunity-dialog-title").textContent =
        item ? "Editar oportunidad" : "Nueva oportunidad";

    if (item) {
        for (const key of [
            "title", "company", "area", "description",
            "kind", "min_average", "min_semester", "status"
        ]) {
            form.elements.namedItem(key).value = item[key];
        }
    }

    $("opportunity-dialog").showModal();
}

$("opportunity-form").addEventListener("submit", async event => {
    event.preventDefault();

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const button = form.querySelector('button[type="submit"]');

    data.min_average = Number(data.min_average);
    data.min_semester = Number(data.min_semester);

    button.disabled = true;
    formError("opportunity-error");

    try {
        await api(
            editingId
                ? `/api/opportunities/${editingId}`
                : "/api/opportunities",
            {
                method: editingId ? "PUT" : "POST",
                body: JSON.stringify(data)
            }
        );

        $("opportunity-dialog").close();

        showFeedback(editingId
            ? "Oportunidad actualizada."
            : "Oportunidad registrada.");

        await reload();

    } catch (error) {
        formError("opportunity-error", error.message);
    } finally {
        button.disabled = false;
    }
});

function invalidateEligibility() {
    validationVersion++;
    $("eligibility-result").hidden = true;
    $("submit-application").disabled = true;
    formError("application-error");
}

function openApplication(item) {
    selectedOpportunity = item;

    $("application-form").reset();

    $("selected-opportunity").textContent =
        `${item.title} — ${item.company}`;

    invalidateEligibility();

    $("application-dialog").showModal();
}

function applicationPayload() {
    const values = Object.fromEntries(
        new FormData($("application-form"))
    );

    return {
        opportunity_id: selectedOpportunity.id,
        university_id: values.university_id,
        enrolment: values.enrolment.trim()
    };
}

$("application-form").addEventListener("input", invalidateEligibility);

$("check-eligibility").addEventListener("click", async () => {
    const form = $("application-form");

    if (!form.reportValidity()) return;

    const payload = applicationPayload();
    const ticket = ++validationVersion;

    $("check-eligibility").disabled = true;
    $("submit-application").disabled = true;
    formError("application-error");

    try {
        const result = await api("/api/eligibility/check", {
            method: "POST",
            body: JSON.stringify(payload)
        });

        if (ticket !== validationVersion
            || !$("application-dialog").open) return;

        const student = result.student;
        const panel = $("eligibility-result");

        panel.className = `eligibility-result ${
            result.eligible ? "success" : "error"
        }`;

        panel.textContent = [
            result.eligible ? "Estudiante elegible" : "No elegible",
            student.full_name,
            `${student.average}/100 · ${labels[student.status]}`,
            ...result.reasons
        ].join("\n");

        panel.hidden = false;

        $("submit-application").disabled = !result.eligible;

    } catch (error) {
        if (ticket === validationVersion) {
            formError("application-error", error.message);
        }
    } finally {
        $("check-eligibility").disabled = false;
    }
});

$("application-form").addEventListener("submit", async event => {
    event.preventDefault();

    const button = $("submit-application");

    if (button.disabled) return;

    button.disabled = true;
    formError("application-error");

    try {
        await api("/api/applications", {
            method: "POST",
            body: JSON.stringify(applicationPayload())
        });

        $("application-dialog").close();

        showFeedback("Postulación registrada correctamente.");

        await reload();

    } catch (error) {
        formError("application-error", error.message);
        button.disabled = false;
    }
});

$("opportunity-list").addEventListener("click", async event => {
    const button = event.target.closest("[data-op-action]");

    if (!button) return;

    const item = opportunities.find(
        value => value.id === Number(button.dataset.id)
    );

    if (!item) return;

    switch (button.dataset.opAction) {
        case "edit":
            openOpportunity(item);
            break;

        case "apply":
            openApplication(item);
            break;

        case "delete":
            if (!confirm(`¿Eliminar "${item.title}"?`)) return;

            button.disabled = true;

            try {
                await api(`/api/opportunities/${item.id}`, {
                    method: "DELETE"
                });

                showFeedback("Oportunidad eliminada.");

                await reload();
            } catch (error) {
                showFeedback(error.message, "error");
            } finally {
                button.disabled = false;
            }
            break;
    }
});

$("application-list").addEventListener("click", async event => {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = Number(button.dataset.id);

    if (action === "REJECT" && !confirm("¿Rechazar la postulación?")) {
        return;
    }

    button.disabled = true;

    try {
        await api(`/api/applications/${id}/status`, {
            method: "PATCH",
            body: JSON.stringify({action})
        });

        showFeedback("Estado de postulación actualizado.");

        await reload();

    } catch (error) {
        showFeedback(error.message, "error");
    } finally {
        button.disabled = false;
    }
});

document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => {
        const target = button.dataset.view;

        $("opportunities-panel").hidden = target !== "opportunities";
        $("applications-panel").hidden = target !== "applications";

        document.querySelectorAll("[data-view]").forEach(tab => {
            const active = tab === button;

            tab.classList.toggle("active", active);
            tab.setAttribute("aria-pressed", String(active));
        });
    });
});

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        $(button.dataset.close).close();
    });
});

$("application-dialog").addEventListener("close", () => {
    invalidateEligibility();
    selectedOpportunity = null;
});

$("search").addEventListener("input", renderOpportunities);
$("kind-filter").addEventListener("change", renderOpportunities);
$("status-filter").addEventListener("change", renderOpportunities);
$("application-filter").addEventListener("change", renderApplications);

$("refresh").addEventListener("click", reload);
$("new-opportunity").addEventListener("click", () => openOpportunity());

reload();
