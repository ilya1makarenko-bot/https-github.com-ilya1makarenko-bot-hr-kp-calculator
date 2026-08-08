const HR_SERVICES = [
  {
    id: "audit",
    title: "Аудит HR-процессов",
    shortTitle: "Аудит",
    price: 45000,
    description: "Проверка текущих HR-процессов, рисков и зон роста.",
  },
  {
    id: "recruitment",
    title: "Подбор специалиста",
    shortTitle: "Подбор",
    price: 60000,
    description: "Подбор кандидата под согласованный профиль позиции.",
  },
  {
    id: "consulting",
    title: "HR-консультация",
    shortTitle: "Консультация",
    price: 12000,
    description: "Разбор ситуации, рекомендации и план ближайших действий.",
  },
  {
    id: "documents",
    title: "Разработка HR-документов",
    shortTitle: "Документы",
    price: 30000,
    description: "Подготовка регламентов, шаблонов и рабочих документов.",
  },
];

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

function clampPercent(value) {
  return Math.min(toNumber(value), 100);
}

function formatMoney(value) {
  return `${new Intl.NumberFormat("ru-RU", {
    maximumFractionDigits: 0,
  }).format(Math.round(toNumber(value))).replace(/\u00A0/g, " ")} ₽`;
}

function createDefaultState() {
  return {
    clientName: "",
    validDays: 7,
    timeline: "после согласования состава работ",
    note: "",
    discountValue: 0,
    discountType: "percent",
    prepaymentPercent: 50,
    items: [
      { name: "Аудит HR-процессов", qty: 1, price: 45000 },
      { name: "HR-консультация", qty: 1, price: 12000 },
    ],
  };
}

function normalizeItems(items) {
  return Array.isArray(items)
    ? items
        .map((item) => ({
          name: String(item.name || "").trim(),
          qty: toNumber(item.qty) || 1,
          price: toNumber(item.price),
        }))
        .filter((item) => item.name || item.price > 0)
    : [];
}

function calculateTotals(items, discountValue, discountType, prepaymentPercent) {
  const normalizedItems = normalizeItems(items);
  const subtotal = normalizedItems.reduce((sum, item) => sum + item.qty * item.price, 0);
  const rawDiscount =
    discountType === "fixed" ? toNumber(discountValue) : subtotal * (clampPercent(discountValue) / 100);
  const discount = Math.min(rawDiscount, subtotal);
  const total = Math.max(subtotal - discount, 0);
  const prepaymentAmount = total * (clampPercent(prepaymentPercent) / 100);
  const remainingAmount = Math.max(total - prepaymentAmount, 0);

  return {
    subtotal: Math.round(subtotal),
    discount: Math.round(discount),
    total: Math.round(total),
    prepaymentAmount: Math.round(prepaymentAmount),
    remainingAmount: Math.round(remainingAmount),
  };
}

function buildProposal(state) {
  const items = normalizeItems(state.items);
  const totals = calculateTotals(
    items,
    state.discountValue,
    state.discountType,
    state.prepaymentPercent
  );

  const recipient = String(state.clientName || "").trim();
  const recipientLine = recipient ? `\nДля: ${recipient}` : "";
  const servicesText = items.length
    ? items
        .map((item, index) => {
          const amount = item.qty * item.price;
          return `${index + 1}. ${item.name} — ${item.qty} × ${formatMoney(item.price)} = ${formatMoney(amount)}`;
        })
        .join("\n")
    : "Позиции будут добавлены после согласования состава работ.";

  const timeline = String(state.timeline || "").trim() || "после согласования состава работ";
  const validDays = Math.max(Math.round(toNumber(state.validDays)) || 1, 1);
  const note = String(state.note || "").trim();
  const noteLine = note ? `\nКомментарий: ${note}` : "";
  const prepaymentPercent = clampPercent(state.prepaymentPercent);

  return `Здравствуйте!${recipientLine}

Направляю коммерческое предложение по HR-услугам.

Состав работ:
${servicesText}

Сумма услуг: ${formatMoney(totals.subtotal)}
Скидка: ${formatMoney(totals.discount)}
Итого к оплате: ${formatMoney(totals.total)}
Предоплата ${prepaymentPercent}%: ${formatMoney(totals.prepaymentAmount)}
Остаток после предоплаты: ${formatMoney(totals.remainingAmount)}

Срок выполнения: ${timeline}.
Предложение действительно ${validDays} дней.${noteLine}

После согласования состава работ и стоимости можно перейти к планированию сроков и формата взаимодействия.`;
}

if (typeof module !== "undefined") {
  module.exports = {
    HR_SERVICES,
    calculateTotals,
    buildProposal,
    createDefaultState,
    formatMoney,
    normalizeItems,
  };
}
