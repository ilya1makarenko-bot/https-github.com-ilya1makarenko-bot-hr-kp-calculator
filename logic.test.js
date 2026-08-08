const assert = require("node:assert/strict");

const {
  calculateTotals,
  buildProposal,
  createDefaultState,
  formatMoney,
} = require("./logic.js");

function test(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    console.error(`not ok - ${name}`);
    console.error(error);
    process.exitCode = 1;
  }
}

test("calculates subtotal, percent discount, total, prepayment and remaining amount", () => {
  const result = calculateTotals(
    [
      { name: "Аудит", qty: 1, price: 45000 },
      { name: "Консультация", qty: 2, price: 12000 },
    ],
    10,
    "percent",
    50
  );

  assert.deepEqual(result, {
    subtotal: 69000,
    discount: 6900,
    total: 62100,
    prepaymentAmount: 31050,
    remainingAmount: 31050,
  });
});

test("limits fixed discount to subtotal", () => {
  const result = calculateTotals([{ name: "Документы", qty: 1, price: 30000 }], 50000, "fixed", 30);

  assert.equal(result.discount, 30000);
  assert.equal(result.total, 0);
  assert.equal(result.prepaymentAmount, 0);
  assert.equal(result.remainingAmount, 0);
});

test("formats rubles for proposal output", () => {
  assert.equal(formatMoney(62100), "62 100 ₽");
});

test("builds neutral HR proposal with services, terms and contact action", () => {
  const state = createDefaultState();
  state.clientName = "Компания";
  state.items = [{ name: "Аудит HR-процессов", qty: 1, price: 45000 }];
  state.discountValue = 5000;
  state.discountType = "fixed";
  state.prepaymentPercent = 40;
  state.validDays = 7;
  state.timeline = "5 рабочих дней";
  state.note = "Формат работы согласуем отдельно.";

  const proposal = buildProposal(state);

  assert.match(proposal, /Здравствуйте!/);
  assert.match(proposal, /Компания/);
  assert.match(proposal, /Аудит HR-процессов/);
  assert.match(proposal, /Итого к оплате: 40 000 ₽/);
  assert.match(proposal, /Предоплата 40%: 16 000 ₽/);
  assert.match(proposal, /Предложение действительно 7 дней/);
  assert.match(proposal, /5 рабочих дней/);
  assert.match(proposal, /Формат работы согласуем отдельно/);
});
