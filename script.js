(function () {
  const budgetInput = document.getElementById("budgetInput");
  const setBudgetBtn = document.getElementById("setBudgetBtn");
  const expenseTitle = document.getElementById("expenseTitle");
  const expenseCost = document.getElementById("expenseCost");
  const addExpenseBtn = document.getElementById("addExpenseBtn");
  const totalBudgetEl = document.getElementById("totalBudget");
  const totalExpensesEl = document.getElementById("totalExpenses");
  const balanceEl = document.getElementById("balance");
  const expenseListEl = document.getElementById("expenseList");
  const emptyMsg = document.getElementById("emptyMsg");

  const STORAGE_KEY = "budget_app_state_v1";

  let state = {
    budget: 0,
    expenses: [], // { id, title, cost }
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state = JSON.parse(raw);
    } catch (e) {}
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  const pencilSVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 20h9"/>
      <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>
    </svg>`;
  const trashSVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="3 6 5 6 21 6"/>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
      <path d="M10 11v6M14 11v6"/>
      <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>
    </svg>`;

  function totalExpenses() {
    return state.expenses.reduce((s, e) => s + Number(e.cost || 0), 0);
  }

  function render() {
    const exp = totalExpenses();
    totalBudgetEl.textContent = state.budget;
    totalExpensesEl.textContent = exp;
    balanceEl.textContent = state.budget - exp;

    expenseListEl.innerHTML = "";
    if (state.expenses.length === 0) {
      emptyMsg.classList.remove("hidden");
    } else {
      emptyMsg.classList.add("hidden");
      state.expenses.forEach((item) => {
        const li = document.createElement("li");
        li.className = "expense-item";
        li.innerHTML = `
          <span class="title">${escapeHtml(item.title)}</span>
          <span class="amount">${item.cost}</span>
          <button class="icon-btn" data-action="edit" data-id="${item.id}" aria-label="Edit">${pencilSVG}</button>
          <button class="icon-btn" data-action="delete" data-id="${item.id}" aria-label="Delete">${trashSVG}</button>
        `;
        expenseListEl.appendChild(li);
      });
    }
    save();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  setBudgetBtn.addEventListener("click", () => {
    const v = parseFloat(budgetInput.value);
    if (isNaN(v) || v < 0) {
      alert("Please enter a valid budget amount.");
      return;
    }
    state.budget = v;
    budgetInput.value = "";
    render();
  });

  addExpenseBtn.addEventListener("click", () => {
    const title = expenseTitle.value.trim();
    const cost = parseFloat(expenseCost.value);
    if (!title) {
      alert("Please enter a product title.");
      return;
    }
    if (isNaN(cost) || cost <= 0) {
      alert("Please enter a valid cost.");
      return;
    }
    if (totalExpenses() + cost > state.budget) {
      alert("Expense exceeds your budget!");
      return;
    }
    state.expenses.push({ id: Date.now().toString(), title, cost });
    expenseTitle.value = "";
    expenseCost.value = "";
    render();
  });

  expenseListEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    const idx = state.expenses.findIndex((x) => x.id === id);
    if (idx < 0) return;

    if (action === "delete") {
      state.expenses.splice(idx, 1);
      render();
    } else if (action === "edit") {
      const item = state.expenses[idx];
      const newTitle = prompt("Edit title:", item.title);
      if (newTitle === null) return;
      const newCostStr = prompt("Edit cost:", item.cost);
      if (newCostStr === null) return;
      const newCost = parseFloat(newCostStr);
      if (!newTitle.trim() || isNaN(newCost) || newCost <= 0) {
        alert("Invalid values.");
        return;
      }
      const others = totalExpenses() - item.cost;
      if (others + newCost > state.budget) {
        alert("Updated expense exceeds budget!");
        return;
      }
      item.title = newTitle.trim();
      item.cost = newCost;
      render();
    }
  });

  load();
  render();
})();