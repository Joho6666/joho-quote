const a = require("node:assert/strict"),
  m = require("./joho-quote/main"),
  fs = require("fs"),
  vm = require("vm");
const { normalize, estimate, calibrate, ledger, analyzeHistory, salesCopy } = m;
const manifest = require("./joho-quote/ghost.json");
a.deepEqual(
  Object.keys(m.SERVICE_PRESETS),
  manifest.tools[0].parameters.properties.service.enum,
);
let count = 0;
for (const service of Object.keys(m.SERVICE_PRESETS))
  for (const promotion of ["new", "bundle", "seasonal", "none"])
    for (const discount of [0, 3.55, 50])
      for (const fee of [0, 5.12, 55])
        for (const tax of [0, 1.2, 8])
          for (const deposit of [0, 33.33, 100]) {
            const d = normalize({
                service,
                promotion,
                discount,
                fee,
                tax,
                deposit,
                end: "2099-12-31",
                revisions: 0,
              }),
              r = estimate(d);
            a.deepEqual(d, normalize(d));
            a.deepEqual(r, estimate(normalize(JSON.parse(JSON.stringify(d)))));
            a.ok(r.recommended >= r.minSafe && r.margin >= 10);
            a.equal(
              Math.round(100 * (r.deposit + r.balance)),
              100 * r.recommended,
            );
            a.ok(!salesCopy(d, r).includes("利润"));
            a.match(salesCopy(d, r), /0 轮/);
            a.equal(
              estimate({ ...d, budget: r.minSafe - 1 }).recommended,
              null,
            );
            count++;
          }
console.log("PASS", count, "pricing combinations across 11 services");
const d = normalize({ service: "论文辅导" }),
  r = estimate(d);
for (const opt of [
  { hours: "" },
  { rate: -1 },
  { fee: 55, tax: 10 },
  { low: 200 },
  { factor: 0 },
  { promotion: "seasonal", end: "2020-01-01" },
  { discount: 51 },
  { service: "constructor" },
  { revisions: 1.5 },
])
  a.throws(() => normalize({ ...d, ...opt }));
let rows = [300, 320, 340].map((deal, i) => ({
  d,
  r,
  deal,
  paid: 100,
  actual: i + 2,
}));
a.throws(() => ledger({ ...rows[0], paid: 400 }));
a.deepEqual(calibrate(rows, d), {
  n: 3,
  hours: 3,
  rate: 106.67,
  low: 300,
  high: 340,
  median: 320,
});
a.equal(calibrate(rows, { ...d, region: "桂林" }).n, 0);
let s = analyzeHistory([...rows, { d, r }]);
a.equal(s.revenue, 960);
a.equal(s.profit, 240);
a.equal(s.due, 660);
a.equal(s.conversion, 75);
a.ok(m.csv([{ d, r, client: "=1" }]).includes("'=1"));
console.log("PASS validation, calibration, cash, margins, CSV");
let handler, receipt, incoming;
vm.runInNewContext(fs.readFileSync("joho-quote/main.js", "utf8"), {
  cindy: { onHostMessage: (f) => (handler = f), send: (x) => (receipt = x) },
  localStorage: { setItem: (k, v) => (incoming = JSON.parse(v)) },
});
handler({
  type: "tool-call",
  tool: "estimate",
  args: { title: "旧接口", hours: 2, rate: 40 },
});
a.equal(receipt.result.recommended, 110);
a.equal(incoming.title, "旧接口");
console.log("PASS simulated Cindy estimate");
