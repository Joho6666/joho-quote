const $ = (id) => document.getElementById(id);
function el(tag, text, parent) {
  const a = document.createElement(tag);
  a.textContent = text;
  parent.append(a);
  return a;
}
function btn(parent, text, fn) {
  const a = el("button", text, parent);
  a.onclick = fn;
  return a;
}
function note(t) {
  $("notice").textContent = t;
}
function show(id) {
  document.querySelectorAll("article").forEach((x) => (x.hidden = x.id !== id));
  for (const x of $("tabs").children)
    x.setAttribute("aria-pressed", x.dataset.page === id);
  note("");
  if (id === "book" && typeof drawDesk === "function") drawDesk();
  window.scrollTo(0, 0);
}
for (const x of $("tabs").children) x.onclick = () => show(x.dataset.page);
show("quote");
const labels = {
  service: "服务模板",
  title: "项目名称",
  customerType: "客群策略",
  customer: "客群备注",
  validDays: "有效期（天）",
  commission: "渠道佣金 %",
  region: "地区",
  scope: "交付范围与排除项",
  days: "交付天数（选填）",
  revisions: "含修改轮次",
  hours: "基准工时（含首轮）",
  revisionHours: "后续每轮小时",
  extraA: "增量 A",
  extraB: "增量 B",
  extraC: "增量 C",
  rate: "内部时薪 ¥",
  factor: "难度倍数",
  risk: "人工预留 %",
  rush: "加急人工 %",
  cost: "直接费用 ¥",
  fee: "平台抽成 %",
  tax: "有效税负 %",
  promotion: "活动（确认符合条件后选择）",
  end: "活动截止日",
  discount: "手动减免 %",
  deposit: "预付比例 %",
  strategy: "报价策略",
  budget: "客户预算 ¥",
  packageFloor: "套餐底价 ¥",
  low: "参考下限 ¥",
  high: "参考上限 ¥",
  source: "参考来源与日期",
};
const area = $("fields");
for (const [k, label] of Object.entries(labels)) {
  const heading = {
    hours: "成本与工时",
    promotion: "优惠与付款",
    budget: "预算与可比区间 · 选填",
  }[k];
  if (heading) el("h2", heading, area).className = "wide";
  if (k === "hours")
    el(
      "small",
      "以下增量仅填超出基准范围的部分。若已含所有修改，每轮小时填 0。模板仅为试算。已按实际难度估时，请将倍数设为 1。",
      area,
    ).className = "wide";
  if (k === "promotion")
    el(
      "small",
      "活动与手动减免取较大值。最终按底价保护，客户仅看到实际优惠。",
      area,
    ).className = "wide";
  const l = el("label", label, area),
    x = el(
      ["service", "promotion", "customerType", "strategy"].includes(k)
        ? "select"
        : k === "scope"
          ? "textarea"
          : "input",
      "",
      l,
    );
  x.id = k;
  if (
    [
      "title",
      "scope",
      "service",
      "promotion",
      "end",
      "budget",
      "source",
    ].includes(k)
  )
    l.className = "wide";
  if (k === "strategy") {
    l.className = "wide";
    for (const [v, t] of Object.entries({
      profit: "利润优先 · 保留报价并提示差额",
      close: "成交优先 · 允许预算内让利",
      scope: "预算优先 · 超预算先缩范围",
    }))
      el("option", t, x).value = v;
  } else if (k === "customerType") {
    for (const [id, c] of Object.entries(CUSTOMER_TYPES))
      el(
        "option",
        c.label + (id === "general" ? "" : " · 减免≤" + c.discountCap + "%"),
        x,
      ).value = id;
  } else if (k === "service") {
    el("option", "自定义项目", x).value = "";
    for (const s of Object.keys(SERVICE_PRESETS)) el("option", s, x).value = s;
  } else if (k === "promotion") {
    for (const [id, p] of Object.entries(PROMOTIONS))
      el(
        "option",
        p.label + (p.discount ? " · 减 " + p.discount + "%" : ""),
        x,
      ).value = id;
  } else if (k === "end") x.type = "date";
  else if (["title", "customer", "region", "source", "scope"].includes(k)) {
    x.maxLength = 240;
    if (k === "scope") x.rows = 3;
  } else {
    x.type = "number";
    x.min = 0;
    x.step = "any";
  }
}
const offersBox = document.createElement("section");
offersBox.id = "offers";
$("summary").after(offersBox);
el("div", "", area).id = "cal";
$("cal").className = "wide";
let rows = [],
  current,
  snapshot,
  locked = false;
function migrate(d) {
  const x = { ...d };
  if (x.schema !== 22 && x.promotion && own(PROMOTIONS, x.promotion))
    x.discount = Math.max(
      0,
      round(x.discount - PROMOTIONS[x.promotion].discount),
    );
  return x;
}
try {
  snapshot = localStorage.getItem("quotes");
  const saved = JSON.parse(snapshot ?? "[]");
  rows = saved.map((v) => {
    if (!v.d.title || !Number.isFinite(v.r.total)) throw Error();
    const x = { ...v, d: migrate({ ...v.d, schema: v.schema }), schema: 22 };
    ledger(x);
    return Biz.identify(x);
  });
} catch {
  locked = true;
  note("旧记录无法读取，已暂停写入以保护数据。仍可试算。");
}
function persist(next) {
  try {
    if (locked) throw Error("记录受保护");
    if (localStorage.getItem("quotes") !== snapshot)
      throw Error("记录已在另一窗口更新，请重开后再编辑");
    const raw = JSON.stringify(next);
    localStorage.setItem("quotes", raw);
    snapshot = raw;
    rows = next;
  } catch (e) {
    note("保存失败，" + e.message);
    $("notice").scrollIntoView();
    return false;
  }
  historyView();
  note("已保存");
  return true;
}
function fill(v) {
  resetMarket();
  $("revision").textContent = editing
    ? "正在修订商机 " + editing.slice(0, 8)
    : "";
  marketEvidence = v.evidence || [];
  const w = workload(v.service);
  ["extraA", "extraB", "extraC"].forEach(
    (k, i) =>
      ($(k).parentNode.firstChild.nodeValue =
        "额外" + w[i] + " · " + w[3 + i] + "h/项"),
  );
  if (v.revisionHours === undefined)
    v = { ...v, revisionHours: v.revisions > 1 ? 0 : w[6] };
  if (marketEvidence.length) {
    $("age").value = String(marketEvidence[0].windowDays || 90);
    if (screen(marketEvidence, +$("age").value).some((x) => x.reason)) {
      v = { ...v, low: "", high: "", source: "" };
      marketEvidence = [];
      note("历史行情已过期或日期不明，本次副本改用成本试算。");
    }
  }
  const data = { ...defaults, hours: "", rate: "", ...v };
  for (const k in labels) $(k).value = data[k] ?? "";
  render();
}
function render() {
  current = null;
  offersBox.replaceChildren();
  offersBox.hidden = true;
  for (const id of ["tiers", "details", "cal"]) $(id).replaceChildren();
  $("amount").textContent = "—";
  $("out").value = "";
  $("pdf").disabled = $("copy").disabled = $("save").disabled = true;
  $("save").textContent = "保存至销售跟进";
  $("end").parentNode.hidden = $("promotion").value !== "seasonal";
  try {
    const d = normalize(
        Object.fromEntries(Object.keys(labels).map((k) => [k, $(k).value])),
      ),
      r = estimate(d),
      c = calibrate(rows, d);
    if (
      marketEvidence.length &&
      screen(marketEvidence, +$("age").value).some((x) => x.reason)
    )
      throw Error("行情已过期，请重新查询或清空区间");
    $("reason").textContent =
      r.reason +
      " · 合计 " +
      r.totalHours +
      " h（含增量 " +
      r.extraHours +
      " h）";
    drawOffers(d, r);
    $("amount").textContent = r.recommended ? yuan(r.recommended) : "需协商";
    for (const [k, t] of [
      ["competitive", "竞争 10%"],
      ["standard", "标准 20%"],
      ["premium", "高配 35%"],
    ])
      el("b", yuan(r[k]), el("div", t, $("tiers")));
    for (const [k, t] of Object.entries({
      labor: "人工",
      rush: "加急",
      reserve: "风险预留",
      total: "含直接费用总成本",
      floor: "保本价",
      minSafe: "最低可接价",
      list: "优惠前",
      saved: "实际减免",
      charges: "抽成、佣金及预估税费",
      profit: "预计利润",
      margin: "利润率",
      deposit: "预付",
      balance: "尾款",
    }))
      el(
        "b",
        r[k] === null ? "—" : k === "margin" ? r[k] + "%" : yuan(r[k]),
        el("div", t, $("details")),
      );
    if (d.service) {
      const box = $("cal");
      el(
        "small",
        "同类成交 " +
          c.n +
          " 单 · 同策略、客群、地区、范围、轮次、难度和加急，工时差不超过 25%，最近 20 单。",
        box,
      );
      if (c.n < 3) el("p", "满 3 单并填入实际工时后可校准。", box);
      else {
        el(
          "p",
          "实际工时中位数 " +
            c.hours +
            " h，扣费及直接费用后每小时收入中位数 " +
            yuan(c.rate) +
            "。成交中位数 " +
            yuan(c.median) +
            "，四分位参考 " +
            yuan(c.low) +
            " 至 " +
            yuan(c.high) +
            "。",
          box,
        );
        if (c.hours <= increments(d))
          el("p", "历史总工时小于增量，请先核对范围。", box);
        else
          btn(box, "采用工时与参考区间", () => {
            marketEvidence = [];
            $("hours").value = round(c.hours - increments(d));
            $("factor").value = 1;
            $("low").value = c.low;
            $("high").value = c.high;
            $("source").value = "本机同类成交 " + c.n + " 单 · " + today();
            render();
          });
      }
    }
    if (r.recommended) {
      current = { d, r, evidence: marketEvidence };
      $("out").value = salesCopy(d, r);
      $("pdf").disabled = $("copy").disabled = false;
      $("save").disabled = locked;
    }
  } catch (e) {
    $("reason").textContent = e.message;
  }
}
area.oninput = (e) => {
  if (
    marketEvidence.length &&
    [
      "scope",
      "extraA",
      "extraB",
      "extraC",
      "revisions",
      "days",
      "region",
      "customerType",
      "customer",
      "rush",
    ].includes(e.target.id)
  ) {
    marketEvidence = [];
    $("low").value = $("high").value = $("source").value = "";
    note("交付范围或客群有变化，请重新核对行情。");
  }
  if (["source", "low", "high"].includes(e.target.id)) {
    if (marketEvidence.length && e.target.id !== "source")
      $("source").value = "";
    marketEvidence = [];
  }
  render();
};
area.onchange = (e) => {
  if (e.target.id === "service") {
    const service = e.target.value;
    fill(service ? normalize({ service }) : {});
    if (service) startMarket();
  }
};
$("fresh").onclick = () => {
  show("quote");
  editing = null;
  fill({});
};
$("save").onclick = () => {
  if (
    marketEvidence.length &&
    screen(marketEvidence, +$("age").value).some((x) => x.reason)
  ) {
    render();
    return;
  }
  if (
    current &&
    current.d.promotion === "seasonal" &&
    current.d.end < today()
  ) {
    render();
    return;
  }
  if (current && saveQuote(current)) {
    $("save").disabled = true;
    $("save").textContent = "已保存";
    show("pipeline");
  }
};
async function copy(x) {
  x.focus();
  x.select();
  try {
    await navigator.clipboard.writeText(x.value);
    note("已复制");
  } catch {
    note("已选中，请手动复制");
  }
}
$("copy").onclick = () => {
  if (
    marketEvidence.length &&
    screen(marketEvidence, +$("age").value).some((x) => x.reason)
  ) {
    render();
    return;
  }
  if (
    current &&
    current.d.promotion === "seasonal" &&
    current.d.end < today()
  ) {
    render();
    return;
  }
  copy($("out"));
};
function historyView() {
  if (current) render();
  drawDesk();
  const box = $("history");
  box.replaceChildren();
  $("count").textContent = rows.length + " 份";
  if (!rows.length)
    el("p", "保存第一份报价后，在这里跟进客户、登记成交和收款。", box);
  rows.forEach((v, i) => {
    const row = el("div", "", box),
      f = ledger(v),
      stage = f.deal ? "已成交" : v.stage || "已报价";
    btn(row, v.d.title + " ↗", () => {
      show("quote");
      editing = null;
      fill({ ...v.d, evidence: v.evidence });
      note("已载入副本，保存会新增一份报价。");
    });
    el(
      "small",
      [
        v.date,
        v.client,
        stage,
        v.r.recommended ? yuan(v.r.recommended) : "待协商",
      ]
        .filter(Boolean)
        .join(" · "),
      row,
    );
    dealTools(row, v, i);
    if (v.next && v.next <= today() && stage !== "已失单" && (!f.deal || f.due))
      el("b", "待跟进 " + v.next, row).className = "warn";
    if (f.deal)
      el(
        "b",
        "待收 " +
          yuan(f.due) +
          " · 预计利润 " +
          yuan(f.profit) +
          (f.profit < 0
            ? " · 亏损"
            : f.profit / f.deal < 0.1
              ? " · 低于 10%"
              : ""),
        row,
      ).className = f.profit / f.deal < 0.1 ? "warn" : "";
    const form = el("div", "", row);
    form.className = "edit";
    const controls = {};
    for (const [k, t] of Object.entries({
      client: "客户代号",
      stage: "阶段",
      next: "下次跟进",
      deal: "成交金额 ¥",
      paid: "累计收款 ¥（退款前）",
      actual: "实际工时 h",
      memo: "沟通备注",
      closedDate: "成交日",
      spent: "其他支出 ¥（任填一项，四项合计替代预估）",
      modelCost: "模型 ¥",
      apiCost: "API ¥",
      serverCost: "服务器 ¥",
      rework: "返工小时（已含在实际工时）",
      refund: "已退金额 ¥",
      bad: "核销坏账 ¥",
      lost: "失单原因",
      dueDate: "应收截止日",
      intent: "购买意向（高、中、低）",
    })) {
      const l = el("label", t, form),
        x = (controls[k] = el(k === "stage" ? "select" : "input", "", l));
      if (k === "stage")
        for (const z of ["已报价", "洽谈中", "已成交", "已失单"])
          el("option", z, x);
      else if (k === "next" || k === "closedDate" || k === "dueDate")
        x.type = "date";
      else if (
        [
          "deal",
          "paid",
          "actual",
          "spent",
          "modelCost",
          "apiCost",
          "serverCost",
          "rework",
          "refund",
          "bad",
        ].includes(k)
      ) {
        x.type = "number";
        x.min = 0;
        x.step = ".01";
      } else x.maxLength = 240;
      x.value = k === "stage" ? stage : (v[k] ?? "");
    }
    if (v.evidence?.length) {
      const box = el("details", "", row);
      el("summary", "挂牌依据 · " + v.evidence.length + " 条", box);
      for (const x of v.evidence)
        el("p", x.provider + " · " + yuan(x.price) + " · " + x.url, box);
    }
    const err = el("small", "", row);
    err.className = "warn";
    btn(row, "更新记录", () => {
      try {
        const u = { ...v };
        for (const [k, x] of Object.entries(controls)) {
          if (!x.validity.valid) throw Error("请核对数字");
          u[k] = x.value;
        }
        const a = ledger(u);
        if (
          (a.deal && u.stage === "已失单") ||
          (!a.deal && u.stage === "已成交")
        )
          throw Error("请核对成交金额与阶段");
        if (+u.rework > a.hours) throw Error("返工不能超过实际工时");
        if (u.closedDate > today()) throw Error("成交日不能在未来");
        if (a.deal) {
          u.stage = "已成交";
          if (!u.closedDate && !f.deal) u.closedDate = today();
        } else u.closedDate = "";
        const updated = Biz.reconcile(v, u, today());
        if (Biz.totals(v.events).spent > Number(u.spent || 0))
          throw Error("其他支出不能低于已记录的项目付款");
        persist(rows.map((y, j) => (i === j ? updated : y)));
      } catch (e) {
        err.textContent = e.message;
      }
    });
    if (stage !== "已失单") {
      const x = el("textarea", "", row);
      x.readOnly = true;
      x.rows = 3;
      x.value =
        f.bad || f.refund
          ? "您好，关于" +
            v.d.title +
            "，想和您核对一下最新结算明细，方便时请回复。"
          : f.deal
            ? f.due
              ? "您好，" +
                v.d.title +
                " 已收到 " +
                yuan(f.paid) +
                "，剩余 " +
                yuan(f.due) +
                "，方便确认一下付款时间吗？"
              : "款项已收齐，谢谢。交付后有问题请集中发给我，方便一起核对。"
            : "您好，关于" +
              v.d.title +
              "，交付范围和时间是否合适？如果预算有限，您最想先保留哪几项？我可以按优先级重新核价。";
      btn(row, "复制跟进话术", () => copy(x));
    }
    const del = btn(row, "移除", () => {
      del.textContent = "确认移除本条";
      del.onclick = () => persist(rows.filter((_, j) => j !== i));
    });
  });
  drawReview();
  const s = analyzeHistory(rows);
  $("stats").replaceChildren();
  $("csv").hidden = true;
  $("csv").value = "";
  for (const [k, t] of Object.entries({
    quotes: "商机数",
    closed: "成交数",
    conversion: "商机转化率",
    avgDeal: "客单价",
    revenue: "成交额",
    paid: "净收款",
    refund: "退款",
    bad: "坏账",
    income: "预计净收入",
    due: "待收款",
    profit: "预计利润",
  }))
    el(
      "b",
      k === "conversion"
        ? s[k] + "%"
        : ["quotes", "closed"].includes(k)
          ? s[k]
          : yuan(s[k]),
      el("div", t, $("stats")),
    );
  for (const [id, group] of [
    ["services", s.byService],
    ["campaigns", s.byPromo],
  ]) {
    const z = $(id);
    z.replaceChildren();
    if (!rows.length) el("p", "暂无报价", z);
    for (const [name, a] of Object.entries(group)) {
      const b = el(
        "div",
        name +
          " · " +
          a.closed +
          "/" +
          a.quotes +
          " 单成交 · " +
          a.conversion +
          "%",
        z,
      );
      b.className = "entry";
      el("b", "成交 " + yuan(a.revenue) + " · 预计利润 " + yuan(a.profit), b);
      el("small", "客单价 " + yuan(a.avgDeal) + " · 待收 " + yuan(a.due), b);
    }
  }
}
$("export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "销售财务-" + today() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("showcsv").onclick = () => {
  $("csv").value = csv(rows);
  $("csv").hidden = false;
  copy($("csv"));
};
function check() {
  try {
    $("incoming").hidden = !localStorage.getItem("incoming");
  } catch {
    $("incoming").hidden = true;
  }
}
$("incoming").onclick = () => {
  try {
    const d = migrate(JSON.parse(localStorage.getItem("incoming")));
    show("quote");
    editing = null;
    fill(d);
  } catch {
    note("聊天记录无法读取");
  }
};
$("asof").value = today();
$("period").onchange = $("asof").onchange = drawReview;
$("goal").onchange = () => {
  try {
    const n = num($("goal").value || 0);
    localStorage.setItem("goal:" + $("asof").value.slice(0, 7), String(n));
    drawReview();
  } catch {
    note("目标金额无效或无法保存");
  }
};
window.addEventListener("storage", check);
window.addEventListener("focus", check);
check();
initDesk();
historyView();
fill({});
bindMarket();
function drawOffers(d, r) {
  const box = offersBox;
  box.hidden = false;
  const o = offer(d);
  el("h2", "套餐与预算", box);
  if (o.maxHours !== null)
    el(
      "p",
      "预算内最多可排 " +
        o.maxHours +
        " 基准小时，已计增量和利润底线，未套用行情区间。" +
        (o.maxHours < d.hours
          ? "需减少至少 " +
            round(d.hours - o.maxHours) +
            " 小时的工作，或提高预算。"
          : ""),
      box,
    );
  el(
    "small",
    "基础版取消增量，最多一次修改。无增量时可去掉首轮修改，预计节省不超过基准工时的 20%。增值版多一轮修改和一小时" +
      o.addon +
      "。换范围后清除原行情及组合优惠。",
    box,
  );
  for (const z of o.options) {
    const a = el(
      "div",
      z.name +
        "（" +
        z.input.revisions +
        " 轮）" +
        " · " +
        (z.price ? yuan(z.price) : "需协商，最低 " + yuan(z.minimum)),
      box,
    );
    a.className = "entry";
    if (z.name !== "标准")
      btn(a, "载入" + z.name + "版", () => {
        fill(z.input);
        $("summary").scrollIntoView();
      });
  }
  const cheaper = o.options.find(
    (x) =>
      x.name === "基础" &&
      x.price &&
      (!r.recommended || x.price < r.recommended),
  );
  const scripts = [
    [
      "客户嫌贵",
      "您最看重哪些交付项？如果要控制总价，我们可以先保留核心内容，再逐项核对其他需求。",
    ],
    [
      "缩减范围",
      cheaper
        ? "可去掉额外数量，保留 " +
          cheaper.input.revisions +
          " 轮修改，基础版合计 " +
          yuan(cheaper.price) +
          "。您看这样是否够用？"
        : "可以把需求分成首期和后续两次交付。请先确认首期必需项，我按缩小后的范围重新报价。",
    ],
    [
      "加购与组合",
      "如果还需要" +
        o.addon +
        "，可以和本单一起安排。另一项服务也可单独列价，确认范围后再核对组合优惠。",
    ],
  ];
  const out = el("textarea", "", box);
  out.readOnly = true;
  out.rows = 4;
  out.value = scripts[0][1];
  out.setAttribute("aria-label", "议价回复");
  for (const [name, msg] of scripts) btn(box, name, () => (out.value = msg));
  btn(box, "复制回复", () => copy(out));
  const h = review(rows).ranked.find((x) => x.name === d.service);
  if (h?.ratio) {
    const adjusted = round(
      d.hours + Math.min(0.25, Math.max(0, h.ratio - 1)) * r.totalHours,
    );
    if (
      adjusted > d.hours &&
      adjusted <= 10000 &&
      !d.source &&
      !d.low &&
      !d.high &&
      d.hours === SERVICE_PRESETS[d.service]?.minHours
    ) {
      btn(
        box,
        "按历史超时调至 " + adjusted + " 基准小时（最多加 25% 总工时）",
        () => {
          $("hours").value = adjusted;
          render();
        },
      );
    }
    el(
      "p",
      "同业务 " +
        h.valid +
        " 笔有工时记录，实际耗时为预计的 " +
        h.ratio +
        " 倍。" +
        (h.ratio > 1.1
          ? "常有超时，建议核对返工并上调工时。"
          : "按同范围成交校准更准确。"),
      box,
    );
  }
}
function drawReview() {
  const box = $("review");
  box.replaceChildren();
  const date = $("asof").value || today(),
    period = $("period").value,
    prefix = date.slice(0, { month: 7, year: 4, day: 10, all: 0 }[period]);
  const a = review(rows, prefix),
    s = a.stats;
  $("goal").parentNode.hidden = period !== "month";
  let goal = 0;
  try {
    goal = +localStorage.getItem("goal:" + date.slice(0, 7));
  } catch {}
  $("goal").value = goal || "";
  el(
    "b",
    (prefix || "全部") +
      " · 成交 " +
      s.closed +
      " 单 · 预计利润 " +
      yuan(s.profit),
    box,
  );
  el(
    "p",
    "成交 " +
      yuan(s.revenue) +
      " · 净收 " +
      yuan(s.paid) +
      " · 待收 " +
      yuan(s.due) +
      " · 退款 " +
      yuan(s.refund) +
      " · 坏账 " +
      yuan(s.bad),
    box,
  );
  if (period === "month" && goal)
    el(
      "b",
      "净收目标完成 " +
        round((s.paid / goal) * 100) +
        "% · 还差 " +
        yuan(Math.max(0, round(goal - s.paid))),
      box,
    );
  el(
    "p",
    "有代号客户 " +
      a.clients +
      " 位 · 复购 " +
      a.repeat.length +
      " 位" +
      (a.clients
        ? "（" + round((a.repeat.length * 100) / a.clients) + "%）"
        : "") +
      a.repeat
        .slice(0, 5)
        .map(([k, n]) => k + " " + n + " 单")
        .join("、"),
    box,
  );
  if (a.losses.length)
    el(
      "p",
      "失单原因 · " + a.losses.map(([k, n]) => k + " " + n + " 单").join("、"),
      box,
    );
  el("h2", "业务利润排名", box);
  if (a.unknown) el("small", a.unknown + " 单缺少成交日，按报价日归集。", box);
  if (!a.ranked.length) el("small", "所选周期暂无记录", box);
  for (const h of a.ranked) {
    const item = el(
      "div",
      h.name + " · " + h.count + " 单 · 预计利润 " + yuan(h.profit),
      box,
    );
    item.className = "entry";
    el(
      "b",
      "有效时薪 " +
        (h.hourly === null ? "待填工时" : yuan(h.hourly)) +
        " · 返工 " +
        round(h.rework) +
        " h",
      item,
    );
    el(
      "small",
      "亏损 " +
        h.loss +
        " 单 · 待收 " +
        yuan(h.due) +
        (h.ratio ? " · 实耗/预计 " + h.ratio + " 倍" : ""),
      item,
    );
    if (h.loss || h.ratio > 1.1)
      el("p", "优先复核返工与报价，暂缓扩大折扣。", item).className = "warn";
  }
  const strong = a.ranked.find(
    (h) => h.count >= 3 && h.profit > 0 && !h.loss && h.ratio && h.ratio <= 1.1,
  );
  if (strong)
    el(
      "p",
      "优先跟进 " +
        strong.name +
        " 的老客户。该业务本期至少 3 单有工时记录、无亏损单，且平均超时不超过 10%。",
      box,
    );
  const promo = Object.entries(s.byPromo)
    .filter(([name, v]) => v.quotes >= 3 && v.closed >= 2 && v.profit > 0)
    .sort((a, b) => b[1].profit / b[1].quotes - a[1].profit / a[1].quotes)[0];
  if (promo)
    el(
      "p",
      "每份报价预计利润领先 · " +
        promo[0] +
        " " +
        yuan(round(promo[1].profit / promo[1].quotes)) +
        "，仅比较至少 3 次报价、2 单成交且盈利的组。",
      box,
    );
}
