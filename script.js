const storageKey = "elena-hr-kp-calculator";

const els = {
  form: document.querySelector("#calculator"),
  clientName: document.querySelector("#clientName"),
  timeline: document.querySelector("#timeline"),
  validDays: document.querySelector("#validDays"),
  note: document.querySelector("#note"),
  discountValue: document.querySelector("#discountValue"),
  discountType: document.querySelector("#discountType"),
  prepayment: document.querySelector("#prepayment"),
  quickServices: document.querySelector("#quickServices"),
  items: document.querySelector("#items"),
  template: document.querySelector("#itemTemplate"),
  subtotal: document.querySelector("#subtotal"),
  discount: document.querySelector("#discount"),
  total: document.querySelector("#total"),
  heroTotal: document.querySelector("#heroTotal"),
  prepaymentAmount: document.querySelector("#prepaymentAmount"),
  remainingAmount: document.querySelector("#remainingAmount"),
  proposalText: document.querySelector("#proposalText"),
  copyProposal: document.querySelector("#copyProposal"),
  copyStatus: document.querySelector("#copyStatus"),
  saveStatus: document.querySelector("#saveStatus"),
  addCustom: document.querySelector("#addCustom"),
  resetButton: document.querySelector("#resetButton"),
};

let state = loadState();
let saveTimer = null;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return saved && Array.isArray(saved.items) ? { ...createDefaultState(), ...saved } : createDefaultState();
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
  els.saveStatus.textContent = "Сохранено в браузере";
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    els.saveStatus.textContent = "Данные сохраняются автоматически";
  }, 1600);
}

function readStateFromScreen() {
  state = {
    ...state,
    clientName: els.clientName.value,
    timeline: els.timeline.value,
    validDays: els.validDays.value,
    note: els.note.value,
    discountValue: els.discountValue.value,
    discountType: els.discountType.value,
    prepaymentPercent: els.prepayment.value,
    items: [...document.querySelectorAll(".item")].map((item) => ({
      name: item.querySelector(".item-name").value,
      qty: item.querySelector(".item-qty").value,
      price: item.querySelector(".item-price").value,
    })),
  };
}

function renderQuickServices() {
  els.quickServices.innerHTML = "";
  HR_SERVICES.forEach((service) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "service-chip";
    button.innerHTML = `<strong>${service.shortTitle}</strong><span>${formatMoney(service.price)}</span>`;
    button.title = service.description;
    button.addEventListener("click", () => {
      state.items.push({ name: service.title, qty: 1, price: service.price });
      render();
    });
    els.quickServices.append(button);
  });
}

function renderItem(item) {
  const fragment = els.template.content.cloneNode(true);
  const node = fragment.querySelector(".item");
  const nameInput = fragment.querySelector(".item-name");
  const qtyInput = fragment.querySelector(".item-qty");
  const priceInput = fragment.querySelector(".item-price");
  const itemTotal = fragment.querySelector(".item-total");
  const removeButton = fragment.querySelector(".remove-button");

  nameInput.value = item.name;
  qtyInput.value = item.qty;
  priceInput.value = item.price;
  itemTotal.textContent = formatMoney(Number(item.qty) * Number(item.price));

  node.addEventListener("input", update);
  removeButton.addEventListener("click", () => {
    node.remove();
    update();
  });

  els.items.append(fragment);
}

function renderItems() {
  els.items.innerHTML = "";
  state.items.forEach(renderItem);
}

function renderFields() {
  els.clientName.value = state.clientName || "";
  els.timeline.value = state.timeline || "";
  els.validDays.value = state.validDays || 7;
  els.note.value = state.note || "";
  els.discountValue.value = state.discountValue || 0;
  els.discountType.value = state.discountType || "percent";
  els.prepayment.value = state.prepaymentPercent ?? 50;
}

function update() {
  readStateFromScreen();
  const totals = calculateTotals(
    state.items,
    state.discountValue,
    state.discountType,
    state.prepaymentPercent
  );

  els.subtotal.textContent = formatMoney(totals.subtotal);
  els.discount.textContent = formatMoney(totals.discount);
  els.total.textContent = formatMoney(totals.total);
  els.heroTotal.textContent = formatMoney(totals.total);
  els.prepaymentAmount.textContent = formatMoney(totals.prepaymentAmount);
  els.remainingAmount.textContent = formatMoney(totals.remainingAmount);
  els.proposalText.value = buildProposal(state);

  document.querySelectorAll(".item").forEach((item) => {
    const qty = Number(item.querySelector(".item-qty").value) || 0;
    const price = Number(item.querySelector(".item-price").value) || 0;
    item.querySelector(".item-total").textContent = formatMoney(qty * price);
  });

  saveState();
}

async function copyProposal() {
  const text = els.proposalText.value;
  try {
    await navigator.clipboard.writeText(text);
    els.copyStatus.textContent = "КП скопировано. Можно вставить в Telegram, письмо или документ.";
  } catch {
    els.proposalText.select();
    document.execCommand("copy");
    els.copyStatus.textContent = "КП выделено и скопировано запасным способом.";
  }
}

function addCustomItem() {
  state.items.push({ name: "Своя HR-услуга", qty: 1, price: 0 });
  render();
}

function resetCalculator() {
  const confirmed = window.confirm("Сбросить калькулятор к начальному состоянию?");
  if (!confirmed) return;

  localStorage.removeItem(storageKey);
  state = createDefaultState();
  render();
  els.copyStatus.textContent = "Калькулятор сброшен.";
}

function bindEvents() {
  els.form.addEventListener("input", update);
  els.addCustom.addEventListener("click", addCustomItem);
  els.copyProposal.addEventListener("click", copyProposal);
  els.resetButton.addEventListener("click", resetCalculator);
}

function render() {
  renderFields();
  renderItems();
  update();
}

renderQuickServices();
bindEvents();
render();
