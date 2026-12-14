const a = require("node:assert/strict"),
  m = require("./joho-quote/main");
for (const service of Object.keys(m.SERVICE_PRESETS)) {
  const d = m.normalize({ service }),
    base = m.estimate(d);
  a.equal(m.offer(d).options.length, 3);
  for (const change of [
    { extraA: 1 },
    { extraB: 1 },
    { extraC: 1 },
    { revisions: 5 },
  ])
    a.ok(m.estimate({ ...d, ...change }).recommended > base.recommended);
  const x = { ...d,strategy:"scope", extraB: 2, revisions: 3, budget: base.recommended };
  const n = m.offer(x).maxHours;
  if (n) a.ok(m.estimate({ ...x, hours: n }).recommended);
  a.equal(m.estimate({ ...x, hours: n + 0.01 }).recommended, null);
}
const d = m.normalize({ service: "视频制作", fee: 5, commission: 5 }),
  r = m.estimate(d),
  v = {
    d,
    r,
    deal: 3000,
    paid: 2500,
    refund: 300,
    bad: 100,
    actual: 6,
    rework: 1,
    spent: 10,
    apiCost: 40,
    serverCost: 50,
    modelCost: 100,
    closedDate: "2026-12-07",
    client: "A",
  };
a.deepEqual(m.ledger(v), {
  deal: 3000,
  paid: 2200,
  due: 400,
  hours: 6,
  cost: 1760,
  direct: 200,
  refund: 300,
  bad: 100,
  income: 2600,
  charges: 260,
  profit: 580,
});
a.throws(() => m.ledger({ ...v, bad: 501 }));
a.throws(() => m.ledger({ ...v, refund: 2501 }));
a.equal(m.calibrate([v, v, v], d).n, 0);
const rep = m.review(
  [
    v,
    v,
    v,
    { ...v, closedDate: "2025-12-07" },
    { d, r, stage: "已失单", lost: "交期", date: "2026-12-07" },
  ],
  "2026-12",
);
a.equal(rep.stats.profit, 1740);
a.equal(rep.ranked[0].hourly, 356.67);
a.equal(rep.ranked[0].ratio, 1);
a.equal(rep.repeat[0][1], 3);
a.equal(rep.losses[0][0], "交期");
const list = [100, 110, 120, 10000, 1].map((price) => ({
  price,
  date: "2026-11-12",
}));
list.push(
  { price: 90, date: "2020-01-01" },
  { price: 91, date: "" },
  { price: 93, date: "2099-01-01" },
);
a.equal(m.screen(list, 30, "2026-12-14").filter((x) => !x.reason).length, 0);
a.deepEqual(
  m
    .screen(list, 90, "2026-12-14")
    .filter((x) => !x.reason)
    .map((x) => x.price),
  [100, 110, 120],
);
console.log(
  "PASS 11 service models, 3 packages, budget boundaries, aging, outliers, refunds, bad debt, costs, repeat business, profit",
);
