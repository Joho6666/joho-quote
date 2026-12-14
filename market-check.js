const m = require("./joho-quote/main"),
  a = require("node:assert/strict");
const service = "工作流开发";
for (const [customerType, cap] of Object.entries({
  business: 5,
  student_direct: 10,
  individual: 8,
  small_team: 8,
  intermediary: 5,
})) {
  const d = m.normalize({
      service,
      customerType,
      promotion: "repeat",
      commission: 10,
      discount: 30,
      validDays: 3,
    }),
    r = m.estimate(d);
  a.ok(r.discount <= cap);
  a.equal(r.charges, Math.round(r.recommended * 10) / 100);
  a.equal(m.estimate({ ...d, budget: r.minSafe - 1 }).recommended, null);
  a.match(m.salesCopy(d, r), /有效期 3 天/);
  a.equal(m.ledger({ d, r, deal: r.recommended }).profit, r.profit);
}
a.throws(() => m.normalize({ service, commission: 64, fee: 1 }));
a.throws(() => m.normalize({ service, validDays: 0 }));
const web = [
  "整单报价￥3,600",
  "预算800元",
  "成交500元",
  "600元起",
  "¥100/分钟",
  "500-600元",
  "¥300起",
  "整单报价￥3,600",
  "800元",
  "整单价格未定",
].map((title, i) => ({
  title,
  url: i === 8 ? "javascript:alert(1)" : "https://example.org/" + i,
}));
const filtered = m.sampleItems(web, "web");
a.equal(filtered.length, 8);
a.deepEqual(
  filtered.filter((x) => x.price).map((x) => x.price),
  [3600],
);
let calls = 0;
global.cindy = {
  fetch: async (o) => {
    calls++;
    a.equal(o.callId, "abc");
    const raw = o.url.includes("tikhub")
      ? {
          code: 200,
          data: { notes: [{ note_id: "a".repeat(24), title: "整单3600元" }] },
        }
      : o.url.includes("brave")
        ? { web: { results: web } }
        : { results: web };
    return { ok: true, status: 200, body: JSON.stringify(raw) };
  },
};
(async () => {
  for (const p of ["brave", "tavily", "tikhub"]) {
    let r = await m.marketSearch(service, p, "abc");
    a.equal(r.items[0].price, 3600);
  }
  a.equal(calls, 3);
  await a.rejects(m.marketSearch("客户电话", "brave"));
  a.equal(calls, 3);
  global.cindy.fetch = async () => ({ ok: true, status: 401 });
  await a.rejects(m.marketSearch(service, "brave"), /401/);
  console.log(
    "PASS 5 profiles, commissions, validity, filters, 3 simulated APIs, 401, privacy",
  );
})();
