// SpendWise frontend logic
const csrfToken = document.querySelector('meta[name="csrf-token"]').content;
const API = "/api/expenses";

let categoryChart = null;
let monthlyChart = null;

// ---------- Helpers ----------
async function api(path, options = {}) {
    const res = await fetch(path, {
        headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": csrfToken,
        },
        credentials: "same-origin",
        ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
}

function formatMoney(n) {
    return "₹" + Number(n).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

function todayISO() {
    return new Date().toISOString().slice(0, 10);
}

// ---------- Render ----------
function renderExpenses(expenses) {
    const list = document.getElementById("expenseList");
    if (!expenses.length) {
        list.innerHTML = '<div class="empty-state">No expenses yet. Add your first one!</div>';
        return;
    }
    list.innerHTML = expenses.map(e => `
        <div class="expense-item">
            <span class="desc">${escapeHtml(e.description || e.category)}</span>
            <span class="cat">${escapeHtml(e.category)} · ${e.date}</span>
            <span class="amt">${formatMoney(e.amount)}</span>
            <div class="actions">
                <button class="btn-edit" data-id="${e.id}">Edit</button>
                <button class="btn-delete" data-id="${e.id}">Delete</button>
            </div>
        </div>
    `).join("");

    list.querySelectorAll(".btn-edit").forEach(b =>
        b.addEventListener("click", () => startEdit(Number(b.dataset.id), expenses))
    );
    list.querySelectorAll(".btn-delete").forEach(b =>
        b.addEventListener("click", () => deleteExpense(Number(b.dataset.id)))
    );
}

function renderCharts(summary) {
    const catLabels = Object.keys(summary.by_category);
    const catValues = Object.values(summary.by_category);

    if (categoryChart) categoryChart.destroy();
    categoryChart = new Chart(document.getElementById("categoryChart"), {
        type: "doughnut",
        data: {
            labels: catLabels,
            datasets: [{
                data: catValues,
                backgroundColor: [
                    "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b",
                    "#10b981", "#ef4444", "#06b6d4", "#84cc16",
                ],
            }],
        },
        options: { responsive: true, plugins: { legend: { position: "bottom" } } },
    });

    const monthLabels = Object.keys(summary.by_month);
    const monthValues = Object.values(summary.by_month);

    if (monthlyChart) monthlyChart.destroy();
    monthlyChart = new Chart(document.getElementById("monthlyChart"), {
        type: "line",
        data: {
            labels: monthLabels,
            datasets: [{
                label: "Monthly Spending",
                data: monthValues,
                borderColor: "#3b82f6",
                backgroundColor: "rgba(59,130,246,0.15)",
                fill: true,
                tension: 0.3,
            }],
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } },
        },
    });
}

function renderStats(summary) {
    document.getElementById("totalSpent").textContent = formatMoney(summary.total);
    document.getElementById("totalCount").textContent = summary.count;

    const catEntries = Object.entries(summary.by_category);
    document.getElementById("topCategory").textContent = catEntries.length
        ? catEntries.sort((a, b) => b[1] - a[1])[0][0]
        : "—";
}

// ---------- Data loading ----------
async function loadAll() {
    try {
        const [expenses, summary] = await Promise.all([
            api(API),
            api(`${API}/summary`),
        ]);
        renderExpenses(expenses);
        renderStats(summary);
        renderCharts(summary);
    } catch (err) {
        console.error(err);
        document.getElementById("expenseList").innerHTML =
            `<div class="empty-state">Failed to load: ${escapeHtml(err.message)}</div>`;
    }
}

// ---------- CRUD ----------
async function submitForm(e) {
    e.preventDefault();
    const id = document.getElementById("expenseId").value;
    const payload = {
        amount: document.getElementById("amount").value,
        category: document.getElementById("category").value,
        date: document.getElementById("date").value,
        description: document.getElementById("description").value,
    };

    try {
        if (id) {
            await api(`${API}/${id}`, { method: "PUT", body: JSON.stringify(payload) });
        } else {
            await api(API, { method: "POST", body: JSON.stringify(payload) });
        }
        resetForm();
        await loadAll();
    } catch (err) {
        alert("Error: " + err.message);
    }
}

function startEdit(id, expenses) {
    const e = expenses.find(x => x.id === id);
    if (!e) return;
    document.getElementById("expenseId").value = e.id;
    document.getElementById("amount").value = e.amount;
    document.getElementById("category").value = e.category;
    document.getElementById("date").value = e.date;
    document.getElementById("description").value = e.description || "";
    document.getElementById("formTitle").textContent = "Edit Expense";
    document.getElementById("cancelEdit").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteExpense(id) {
    if (!confirm("Delete this expense?")) return;
    try {
        await api(`${API}/${id}`, { method: "DELETE" });
        await loadAll();
    } catch (err) {
        alert("Error: " + err.message);
    }
}

function resetForm() {
    document.getElementById("expenseForm").reset();
    document.getElementById("expenseId").value = "";
    document.getElementById("date").value = todayISO();
    document.getElementById("formTitle").textContent = "Add Expense";
    document.getElementById("cancelEdit").hidden = true;
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("expenseForm");
    if (!form) return;  // Not on dashboard page

    document.getElementById("date").value = todayISO();
    form.addEventListener("submit", submitForm);
    document.getElementById("cancelEdit").addEventListener("click", resetForm);
    loadAll();
});