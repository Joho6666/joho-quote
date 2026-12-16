const SERVICE_PRESETS = {
  论文辅导: {
    rate: 80,
    factor: 1,
    minHours: 3,
    scope: "选题/结构/文献/格式辅导",
  },
  毕设调试: {
    rate: 140,
    factor: 1.15,
    minHours: 5,
    scope: "环境配置、调试、测试与讲解",
  },
  "小结/课程作业": {
    rate: 70,
    factor: 0.95,
    minHours: 2,
    scope: "资料整理、分析、排版与讲解",
  },
  工作流开发: {
    rate: 220,
    factor: 1.2,
    minHours: 8,
    scope: "需求梳理、节点开发、重试日志与交付培训",
  },
  视频制作: {
    rate: 260,
    factor: 1.15,
    minHours: 6,
    scope: "脚本/剪辑/字幕/封面",
  },
  电路仿真: {
    rate: 180,
    factor: 1.2,
    minHours: 5,
    scope: "模型搭建、参数扫描、波形分析与报告讲解",
  },
  小程序开发: {
    rate: 150,
    factor: 1,
    minHours: 10,
    scope: "单页表单、数据提交与真机测试，不含后台及认证费",
  },
  销售系统开发: {
    rate: 180,
    factor: 1,
    minHours: 10,
    scope: "客户登记、商机阶段、跟进提醒与基础报表，不含外部接口",
  },
  软件开发: {
    rate: 150,
    factor: 1,
    minHours: 8,
    scope: "单功能实现、测试与部署说明",
  },
  "Agent 搭建": {
    rate: 160,
    factor: 1,
    minHours: 5,
    scope: "单助手配置与样例测试，不含调用费",
  },
  "Skill 定制": {
    rate: 130,
    factor: 1,
    minHours: 3,
    scope: "规则整理、示例测试与安装说明",
  },
};
const PROMOTIONS = {
  repeat: { label: "老客复购", discount: 6 },
  none: { label: "无活动", discount: 0 },
  new: { label: "新客首单", discount: 5 },
  bundle: { label: "两项及以上打包", discount: 8 },
  seasonal: { label: "限时活动", discount: 10 },
};
const workloads = {
  论文辅导: [
    "千字",
    "统计分析项",
    "深改章节",
    0.3,
    2,
    0.8,
    0.5,
    "引用与格式复核",
  ],
  毕设调试: ["功能模块", "环境配置", "联调场景", 2, 1, 1.5, 1, "部署演示"],
  "小结/课程作业": ["千字", "图表", "资料组", 0.4, 0.3, 0.5, 0.25, "版式复核"],
  工作流开发: ["流程节点", "接口", "异常分支", 0.4, 1.5, 0.5, 1, "运维交接"],
  视频制作: ["成片分钟", "镜头", "特效镜头", 1, 0.1, 0.6, 0.75, "竖版适配"],
  电路仿真: [
    "元件",
    "参数扫描组",
    "波形分析项",
    0.1,
    0.8,
    0.4,
    0.75,
    "参数对照表",
  ],
  小程序开发: ["页面", "接口", "部署环境", 2, 1, 1.5, 1, "上线协助"],
  销售系统开发: ["业务流程", "接口", "报表", 2, 1.5, 1, 1, "操作培训"],
  软件开发: ["模块", "接口", "部署环境", 2, 1.5, 2, 1, "交付培训"],
  "Agent 搭建": ["知识库", "工具", "评测组", 1, 1.5, 0.5, 0.5, "使用培训"],
  "Skill 定制": ["规则", "脚本", "测试组", 0.2, 1, 0.5, 0.5, "安装演示"],
};
function workload(service) {
  return (
    workloads[service] || ["任务", "接口", "交付项", 1, 1, 1, 0.5, "交付讲解"]
  );
}
function increments(d) {
  const w = workload(d.service);
  return round(
    d.extraA * w[3] +
      d.extraB * w[4] +
      d.extraC * w[5] +
      Math.max(0, d.revisions - 1) * d.revisionHours,
  );
}
const defaults = {
  extraA: 0,
  extraB: 0,
  extraC: 0,
  revisionHours: 0.5,
  customerType: "general",
  commission: 0,
  title: "",
  service: "",
  region: "",
  customer: "",
  scope: "",
  source: "",
  hours: 0,
  rate: 0,
  factor: 1,
  risk: 10,
  fee: 0,
  cost: 0,
  low: "",
  high: "",
  budget: "",strategy:"profit",packageFloor:0,
  discount: 0,
  promotion: "none",
  rush: 0,
  deposit: 50,
  revisions: 1,
  tax: 0,
  days: "",
  end: "",
  validDays: 7,
};
const CUSTOMER_TYPES = {
  general: { label: "通用", minDeposit: 0, discountCap: 50 },
  student_direct: { label: "学生直客", minDeposit: 50, discountCap: 10 },
  individual: { label: "个人客户", minDeposit: 40, discountCap: 8 },
  small_team: { label: "中小团队", minDeposit: 40, discountCap: 8 },
  intermediary: { label: "中介结算", minDeposit: 70, discountCap: 5 },
  business: { label: "企业采购", minDeposit: 50, discountCap: 5 },
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const yuan = (n) =>
  "¥" + n.toLocaleString("zh-CN", { maximumFractionDigits: 2 });
const today = () => {
  const t = new Date();
  return new Date(+t - t.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};
function num(v, max = 1e8) {
  if (
    !["string", "number"].includes(typeof v) ||
    !/^\d+(\.\d{1,2})?$/.test(String(v)) ||
    +v > max
  )
    throw Error("请填非负数，最多两位小数，检查数值上限");
  return +v;
}
function normalize(input = {}) {
  const d = { ...defaults },
    s = input.service || "";
  if (s && !own(SERVICE_PRESETS, s)) throw Error("请选择有效服务");
  if (s) {
    const p = SERVICE_PRESETS[s];
    d.revisionHours = workload(s)[6];
    Object.assign(d, {
      title: s,
      scope: p.scope,
      hours: p.minHours,
      rate: p.rate,
      factor: p.factor,
    });
  }
  for (const k in d) {
    const v = input[k];
    if (v === undefined) continue;
    if (
      [
        "title",
        "service",
        "scope",
        "customer",
        "customerType","strategy",
        "region",
        "source",
        "promotion",
        "end",
      ].includes(k)
    ) {
      if (typeof v !== "string" || v.length > 240) throw Error("文本限 240 字");
      d[k] = v.trim();
      continue;
    }
    if (v === "" && ["budget", "low", "high", "days"].includes(k)) {
      d[k] = "";
      continue;
    }
    d[k] = num(
      v,
      {
        extraA: 10000,
        extraB: 10000,
        extraC: 10000,
        revisionHours: 100,
        factor: 10,
        hours: 10000,
        rate: 100000,
        risk: 100,
        rush: 100,
        discount: 50,
        deposit: 100,
        revisions: 100,
        days: 3650,
        validDays: 365,
      }[k],
    );
  }
  if (!d.title || !d.hours || !d.rate || !d.factor)
    throw Error("请填写项目名、正工时和时薪");
  if (
    !Number.isInteger(d.revisions) ||
    (d.days !== "" && (!Number.isInteger(d.days) || !d.days))
  )
    throw Error("轮次和交付天数请填整数，交付至少 1 天");
  if (round(d.tax + d.fee + d.commission) >= 65)
    throw Error("抽成、佣金与税负合计需低于 65%");
  if(!["profit","close","scope"].includes(d.strategy))throw Error("未知报价策略");
  if (!own(CUSTOMER_TYPES, d.customerType)) throw Error("请选择有效客户类型");
  if (!Number.isInteger(d.validDays) || d.validDays < 1)
    throw Error("报价有效期请填正整数天数");
  if ((d.low === "") !== (d.high === "") || d.low > d.high)
    throw Error("请填完整且有序的参考区间");
  if (!own(PROMOTIONS, d.promotion)) throw Error("未知活动");
  if (
    d.promotion === "seasonal" &&
    (!/^\d{4}-\d\d-\d\d$/.test(d.end) ||
      !Number.isFinite(Date.parse(d.end)) ||
      new Date(d.end).toISOString().slice(0, 10) !== d.end ||
      d.end < today())
  )
    throw Error("请填写有效的活动截止日，过期请取消活动");
  return d;
}
function finance(d, total, deal) {
  const charges = round((deal * round(d.fee + d.tax + d.commission)) / 100),
    net = round(deal - charges),
    profit = round(net - total);
  return { charges, net, profit, margin: round((profit / deal) * 100) };
}
function estimate(d) {
  const extraHours = increments(d),
    totalHours = round(d.hours + extraHours),
    labor = round(totalHours * d.rate * d.factor),
    rush = round((labor * d.rush) / 100),
    reserve = round(((labor + rush) * d.risk) / 100),
    total = round(labor + rush + reserve + d.cost);
  if (!labor || total > 1e8)
    throw Error("人工不足一分或总成本超过一亿元，请调整工时");
  const price = (m) =>
    Math.ceil(
      (Math.round(total * 100) * 100) /
        Math.round((100 - d.tax - d.fee - d.commission - m) * 100),
    );
  const floor = price(0),
    competitive = price(10),
    standard = price(20),
    premium = price(35);
  const list = Math.max(standard, Math.ceil(+d.low),d.packageFloor||0),
    minSafe = Math.max(
      competitive,d.packageFloor||0,
      Math.ceil(+d.low),
      Math.ceil(
        (list * (100 - CUSTOMER_TYPES[d.customerType].discountCap)) / 100,
      ),
    ),
    cap = Math.floor(
      Math.min(...[d.high, d.budget].map((x) => (x === "" ? Infinity : x))),
    );
  const p = PROMOTIONS[d.promotion],
    profile = CUSTOMER_TYPES[d.customerType],
    cappedDiscount = Math.min(
      Math.max(p.discount, d.discount),
      profile.discountCap,
    ),
    request = cappedDiscount,
    discounted = Math.ceil(
      (list * (10000 - Math.round(request * 100))) / 10000,
    );
  const target=Math.max(minSafe,discounted),overBudget=d.budget!==''&&target>+d.budget,marketConflict=d.high!==''&&target>+d.high;
  const recommended = cap<minSafe||((marketConflict||d.strategy==='scope'&&overBudget)&&d.strategy!=='close')?null:d.strategy==='close'?Math.min(cap,target):target,
    ok = recommended !== null;
  const saved = ok ? list - recommended : 0,
    deposit = ok ? round((recommended * d.deposit) / 100) : null;
  const promotion = !saved
    ? "无优惠"
    : recommended < discounted
      ? (d.high!==""&&recommended===Math.floor(d.high)?"参考区间调整":"预算协商")
      : request > p.discount
        ? "单独优惠"
        : p.label;
  const reason = !ok
    ? "当前范围超出预算或参考区间，请缩减范围后再报价"
    : [
        overBudget&&d.strategy==="profit"?"超过预算 "+yuan(round(target-d.budget))+"，保留标准报价":"",Math.max(p.discount, d.discount) > profile.discountCap
          ? "客群减免上限 " + profile.discountCap + "%"
          : "",
        d.deposit < profile.minDeposit
          ? "建议预付至少 " + profile.minDeposit + "%"
          : "",
        d.low === "" ? "成本试算" : "已采用参考区间",
        recommended > discounted ? "优惠已按底价收窄" : promotion,
        request && d.discount && p.discount ? "优惠择优，不叠加" : "",
      ]
        .filter(Boolean)
        .join(" · ");
  return {
    overBudget,extraHours,
    totalHours,
    labor,
    rush,
    reserve,
    total,
    floor,
    competitive,
    standard,
    premium,
    minSafe,
    list,
    discounted,
    discount: round((saved / list) * 100),
    requestedDiscount: Math.max(p.discount, d.discount),
    discountCap: profile.discountCap,
    customerType: profile.label,
    validDays: d.validDays,
    saved,
    promotion,
    recommended,
    deposit,
    balance: ok ? round(recommended - deposit) : null,
    reason,
    ...(ok
      ? finance(d, total, recommended)
      : { charges: null, net: null, profit: null, margin: null }),
  };
}
function transparentCopy(d, r) {
  if (r.recommended == null) return '';
  // Split the rounded total without losing a cent across fee categories.
  const platform = round(r.recommended * d.fee / 100);
  const channels = round(r.recommended * round(d.fee + d.commission) / 100);
  return [
    salesCopy(d, r),
    '费用明细（已含在总价内）',
    '人工 ' + r.totalHours + ' 小时 × ' + yuan(d.rate) + '/小时 × 难度系数 ' + d.factor + ' = ' + yuan(r.labor),
    '加急 ' + yuan(r.rush) + ' · 外付费用 ' + yuan(d.cost),
    '风险预留（估算） ' + yuan(r.reserve),
    '平台费 ' + yuan(platform) + ' · 渠道佣金 ' + yuan(round(channels - platform)) + ' · 预计税费 ' + yuan(round(r.charges - channels)),
    '预计利润 ' + yuan(r.profit),
  ].join('\n');
}
function salesCopy(d, r) {
  if (!r.recommended) return "";
  return [
    "【" + d.title + "】",
    ...["extraA", "extraB", "extraC"].map((k, i) =>
      d[k] ? "增补" + workload(d.service)[i] + " × " + d[k] : "",
    ),
    d.scope || "范围待确认，以下为试算",
    r.saved
      ? "原价 " + yuan(r.list) + "，" + r.promotion + "减 " + yuan(r.saved)
      : "",
    "合计 " +
      yuan(r.recommended) +
      "，" +
      (r.deposit === 0
        ? "验收时全款结清"
        : r.balance === 0
          ? "全款到账后排期"
          : "预付 " + yuan(r.deposit) + " 后排期，验收付 " + yuan(r.balance)),
    d.days
      ? "资料齐全并排期后 " + d.days + " 天交付。"
      : "交期请在下单前确认。",
    "含 " + d.revisions + " 轮范围内修改，新增需求另计。",
    d.promotion === "seasonal"
      ? "报价有效期 " + d.validDays + " 天，最晚至 " + d.end
      : "报价有效期 " + d.validDays + " 天。",
  ]
    .filter(Boolean)
    .join("\n");
}
function offer(d) {
  const w = workload(d.service), options = [],standardQuote=estimate(d),anchor=standardQuote.recommended||Math.max(standardQuote.discounted,standardQuote.minSafe);
  for (const [name, change] of [
    [
      "基础",
      { revisions: Math.min(d.revisions, 1), extraA: 0, extraB: 0, extraC: 0 },
    ],
    ["标准", {}],
    [
      "增值",
      {
        hours: round(d.hours + 1),
        revisions: d.revisions + 1,
        scope: d.scope + "，另含一小时" + w[7],
      },
    ],
  ]) {
    const next = { ...d, ...change };
    if (name === "基础" && !increments(d) && d.revisions <= 1) {
      if (!d.revisions) continue;
      next.revisions = 0;
      next.hours = round(d.hours - Math.min(d.hours * 0.2, d.revisionHours));
      if (next.hours <= 0 || next.hours === d.hours) continue;
    }
    if (name !== "标准") {
      Object.assign(next, { low: "", high: "", source: "",packageFloor:0 });
      if(name==='增值')next.packageFloor=anchor+Math.max(1,estimate({...next,budget:''}).standard-standardQuote.standard);
      if (next.promotion === "bundle") next.promotion = "none";
    }
    try {
      const input = normalize(next),
        r = estimate(input);
      if(name==="基础"&&r.recommended!==null&&r.recommended>=anchor)continue;
      options.push({
        name,
        input,
        price: r.recommended,
        minimum: r.minSafe,
        copy: salesCopy(input, r),
      });
    } catch {}
  }
  let maxHours = null;
  if (d.budget !== "") {
    let lo = 0,
      hi = 1000000;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      let pass = false;
      try {
        pass =
          estimate({ ...d,strategy:d.strategy==="close"?"close":"scope", hours: mid / 100, low: "", high: "" })
            .recommended !== null;
      } catch {}
      if (pass) lo = mid;
      else hi = mid - 1;
    }
    maxHours = lo / 100;
  }
  return { options, maxHours, addon: w[7] };
}
function ledger(v) {
  const deal = num(v.deal || 0, 1e10),
    paid = num(v.paid || 0, 1e10),
    hours = num(v.actual || 0, 10000),
    refund = num(v.refund || 0, 1e10),
    bad = num(v.bad || 0, 1e10);
  if (paid > deal || refund > paid || bad > round(deal - paid))
    throw Error("收款不能超过成交额，退款不能超过收款，坏账不能超过未收余额");
  const actualCosts = ["spent", "modelCost", "apiCost", "serverCost"];
  const entered = actualCosts.some((k) => v[k] != null && v[k] !== "");
  const direct = entered
      ? round(actualCosts.reduce((sum, k) => sum + num(v[k] || 0), 0))
      : Number(v.d.cost || 0),
    cost = round(
      (hours ? hours * v.d.rate : v.r.total - Number(v.d.cost || 0)) + direct,
    ),
    cash = round(paid - refund),
    due = round(deal - paid - bad),
    income = round(cash + due),
    charges = round(
      (income *
        round((v.d.fee || 0) + (v.d.tax || 0) + (v.d.commission || 0))) /
        100,
    );
  return {
    deal,
    paid: cash,
    due,
    hours,
    cost,
    direct,
    refund,
    bad,
    income,
    charges,
    profit: deal
      ? round(income - charges - cost)
      : entered || hours
        ? round(-(hours * v.d.rate + (entered ? direct : 0)))
        : 0,
  };
}
function analyzeHistory(rows) {
  const blank = () => ({
    quotes: 0,
    closed: 0,
    revenue: 0,
    paid: 0,
    due: 0,
    profit: 0,
    refund: 0,
    bad: 0,
    income: 0,
    avgDeal: 0,
    conversion: 0,
  });
  const s = blank(),
    byService = Object.create(null),
    byPromo = Object.create(null);
  for (const v of rows) {
    const f = ledger(v);
    for (const x of [
      s,
      (byService[v.d.service || "未分类"] ??= blank()),
      (byPromo[v.r.promotion || "无优惠"] ??= blank()),
    ]) {
      x.quotes++;
      if (f.deal) {
        x.closed++;
        x.revenue = round(x.revenue + f.deal);
        x.avgDeal = round(x.revenue / x.closed);
      }
      for (const k of ["paid", "due", "profit", "refund", "bad", "income"])
        x[k] = round(x[k] + f[k]);
      x.conversion = round((100 * x.closed) / x.quotes);
    }
  }
  return { ...s, byService, byPromo };
}
function calibrate(rows, d) {
  const samples = rows
    .filter(
      (v) =>
        d.service &&
        v.d.service === d.service &&
        (v.d.customerType || "general") === d.customerType &&
        v.d.customer === d.customer &&
        v.d.region === d.region &&
        v.d.scope?.replace(/\s/g, "") === d.scope.replace(/\s/g, "") &&
        ["extraA", "extraB", "extraC", "revisionHours"].every(
          (k) =>
            (v.d[k] ?? (k === "revisionHours" ? workload(d.service)[6] : 0)) ===
            d[k],
        ) &&
        !+v.refund &&
        !+v.bad &&
        v.d.revisions === d.revisions &&
        v.d.rush === d.rush &&
        v.d.factor === d.factor &&
        v.deal > 0 &&
        v.actual > 0 &&
        Math.abs(v.d.hours / d.hours - 1) <= 0.25,
    )
    .sort((a, b) =>
      String(b.closedDate || b.date || "").localeCompare(
        String(a.closedDate || a.date || ""),
      ),
    )
    .slice(0, 20);
  const n = samples.length;
  if (n < 3) return { n };
  function median(a) {
    a.sort((a, b) => a - b);
    return round((a[Math.floor(n / 2)] + a[Math.floor((n - 1) / 2)]) / 2);
  }
  const hours = median(samples.map((v) => +v.actual)),
    rates = samples.map(
      (v) =>
        (ledger(v).deal *
          (1 -
            ((v.d.tax || 0) + (v.d.fee || 0) + (v.d.commission || 0)) / 100) -
          ledger(v).direct) /
        v.actual,
    );
  const rate = median(rates),
    prices = samples.map((v) => +v.deal).sort((a, b) => a - b);
  return {
    n,
    hours,
    rate,
    low: prices[Math.floor((n - 1) / 4)],
    high: prices[Math.ceil((n - 1) * 0.75)],
    median: median(prices),
  };
}
function csv(rows) {
  const data = [
    [
      "报价日",
      "服务",
      "项目",
      "客户",
      "阶段",
      "跟进日",
      "建议价",
      "活动",
      "成交",
      "净收款",
      "待收",
      "实际小时",
      "成本估计",
      "利润估计",
      "客群类型",
      "渠道佣金估计",
      "行情依据",
      "退款",
      "坏账",
      "预计净收入",
      "直接成本",
      "成交日",
      "失单原因",
      "返工小时",
      "其他支出",
      "模型支出",
      "API 支出",
      "服务器支出",
    ],
    ...rows.map((v) => {
      const f = ledger(v);
      return [
        v.date,
        v.d.service,
        v.d.title,
        v.client,
        f.deal ? "已成交" : v.stage,
        v.next,
        v.r.recommended,
        v.r.promotion,
        f.deal,
        f.paid,
        f.due,
        v.actual,
        f.cost,
        f.profit,
        CUSTOMER_TYPES[v.d.customerType || "general"]?.label,
        round((f.income * (v.d.commission || 0)) / 100),
        v.d.source,
        f.refund,
        f.bad,
        f.income,
        f.direct,
        v.closedDate,
        v.lost,
        v.rework,
        v.spent,
        v.modelCost,
        v.apiCost,
        v.serverCost,
      ];
    }),
  ];
  return (
    "\ufeff" +
    data
      .map((row) =>
        row
          .map(
            (x) =>
              '"' +
              (typeof x === "string" && /^\s*[=+@-]/.test(x) ? "'" : "") +
              String(x ?? "").replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
if (typeof module !== "undefined")
  module.exports = {
    normalize,
    estimate,
    analyzeHistory,
    salesCopy,
    transparentCopy,
    calibrate,
    ledger,
    csv,
    SERVICE_PRESETS,
    offer,
    workload,
    screen,
    review,
  };
if (
  typeof cindy !== "undefined" &&
  typeof cindy.onHostMessage === "function" &&
  (typeof document === "undefined" || !document.getElementById("fields"))
)
  cindy.onHostMessage(async (msg) => {
    if (
      msg.type !== "tool-call" ||
      !["estimate", "market_search", "tikhub_status"].includes(msg.tool)
    )
      return;
    const reply = { type: "tool-result", callId: msg.callId };
    try {
      if (msg.tool === "tikhub_status") {
        const result = await localTik("status", "", msg.callId);
        return cindy.send({ ...reply, ok: true, result });
      }
      if (msg.tool === "market_search") {
        const result = await marketSearch(
          msg.args.service,
          msg.args.provider,
          msg.callId,
        );
        return cindy.send({
          ...reply,
          ok: true,
          result: {
            ...result,
            items: screen(result.items).map((x) =>
              x.reason ? { ...x, kind: x.reason, price: null } : x,
            ),
          },
        });
      }
      let d = normalize(msg.args);
      let marketEvidence = [];
      if (msg.args.marketResults?.length && d.service) {
        const cached = cacheMarket(d.service, "web", msg.args.marketResults);
        marketEvidence = cached.items;
        const valid = screen(cached.items).filter((x) => !x.reason);
        if (valid.length >= 3) {
          const prices = valid.map((x) => x.price).sort((a, b) => a - b);
          d.low = prices[Math.floor((prices.length - 1) * 0.25)];
          d.high = prices[Math.ceil((prices.length - 1) * 0.75)];
          d.source = d.source || "同行挂牌 " + valid.length + " 条 · Web Search · " + today();
        }
      }
      const r = estimate(d);
      let imported = false;
      try {
        localStorage.setItem("incoming", JSON.stringify({ ...d, schema: 22 }));
        imported = true;
      } catch {}
      reply.ok = true;
      reply.result = {
        ...r,
        currency: "CNY",
        title: d.title,
        service: d.service,
        inputs: d,
        options: offer(d),
        marketEvidence,
        marketRange: d.low !== '' && d.high !== '' ? { low: +d.low, high: +d.high } : null,
        salesCopy: salesCopy(d, r),
        transparentCopy: transparentCopy(d, r),
        imported,
      };
    } catch (e) {
      reply.ok = false;
      reply.error = e.message;
    }
    await cindy.send(reply);
  });
function sampleItems(raw, provider) {
  const list = [],
    seen = new Set();
  function visit(x, depth = 0) {
    if (!x || typeof x !== "object" || depth > 10 || list.length >= 15) return;
    if (Array.isArray(x))
      return x.slice(0, 40).forEach((y) => visit(y, depth + 1));
    const id = x.note_id || x.id;
    let url =
      provider === "tikhub"
        ? /^[a-f0-9]{24}$/i.test(id)
          ? "https://www.xiaohongshu.com/explore/" + id
          : ""
        : x.url;
    if(provider==='bili'&&/^BV[a-zA-Z0-9]{10}$/.test(x.bvid))url='https://www.bilibili.com/video/'+x.bvid;
    if(provider==='douyin'&&/^\d{15,22}$/.test(x.aweme_id))url='https://www.douyin.com/video/'+x.aweme_id;
    if (url) {
      try {
        const u = new URL(url);
        if (
          !["https:", "http:"].includes(u.protocol) ||
          u.username ||
          u.password ||
          u.href.length > 1800
        )
          return;
        u.hash = "";
        for (const k of [...u.searchParams.keys()])
          if (/^utm_|^(ref|tracking|fbclid)$/i.test(k))
            u.searchParams.delete(k);
        url = u.href;
      } catch {
        return;
      }
      const content = [
        x.title || x.display_title,
        x.snippet || x.description || x.desc || x.content,
      ]
        .filter((v) => typeof v === "string")
        .join(" ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 550);
      if (content && !seen.has(url) && !seen.has(content)) {
        seen.add(url);
        seen.add(content);
        const prices = [
          ...new Set(
            [
              ...content
                .replace(/(\d),(?=\d{3}\b)/g, "$1")
                .matchAll(
                  /(?:[¥￥]\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)\s*元)/g,
                ),
            ].map((m) => Number(m[1] || m[2])),
          ),
        ];
        const kind =
          /代写|包过|免费|引流|起步|元起|[0-9]\s*起|起价|低至|面议/.test(
            content,
          )
            ? "起价或广告"
            : /预算|悬赏/.test(content)
              ? "预算"
              : /成交|实付/.test(content)
                ? "成交线索"
                : /USD|JPY|美元|日元|[¥￥]\s*[\d,.]+\s*[/／]|元\s*[-~—至]|\d\s*[-~—至]\s*[¥￥]|港元|台币|每小时|每分钟|每月|每千字|每页|每秒|每条|元\s*[/／]|元一|[0-9]\s*[-~—至]\s*\d/.test(
                      content.toUpperCase(),
                    )
                  ? "单位或范围待核"
                  : prices.length === 1 && prices[0] > 0 && prices[0] <= 1e8
                    ? "挂牌候选"
                    : "金额待核";
        let date =
          x.pubdate||x.create_time||x.publish_time ||
          x.time ||
          x.published_date ||
          x.page_age ||
          x.date ||
          "";
        if (/^\d{10,13}$/.test(date))
          date = new Date(+date * (+date < 1e11 ? 1000 : 1))
            .toISOString()
            .slice(0, 10);
        list.push({
          url,
          content,
          kind,
          price: kind === "挂牌候选" ? prices[0] : null,
          provider,
          date: String(date).slice(0, 24),
        });
      }
    }
    if (["bili","douyin","tikhub"].includes(provider))
      Object.values(x).forEach((y) => visit(y, depth + 1));
  }
  visit(raw);
  return list;
}
function cacheMarket(service, provider, raw) {
  const result = {
    service,
    provider,
    at: Date.now(),
    items: sampleItems(raw, provider),
  };
  try {
    localStorage.setItem(
      "market:" + service + ":" + provider,
      JSON.stringify(result),
    );
  } catch {
    result.unsaved = true;
  }
  return result;
}
async function localTik(action, service, callId) {
  const res = await cindy.node.request({
    method: "tikhub/" + action,
    params: { service },
    timeoutMs: 21500,
    ...(callId ? { callId, cancelWithCall: true } : {}),
  });
  if (!res.ok) throw Error("本机 TikHub 连接器无法启动");
  return res.result;
}
async function marketSearch(service, provider, callId) {
  if (
    !own(SERVICE_PRESETS, service) ||
    !["brave", "tavily", "tikhub","bili","douyin","web"].includes(provider)
  )
    throw Error("请选择模板和来源");
  if (provider === "web") {
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem("market:" + service + ":web") || "null"); } catch {}
    if (!cached?.items?.length)
      throw Error("请先在聊天中联网搜索同行价格，再把结果作为 marketResults 导入报价插件");
    return cached;
  }
  if (
    ["tikhub","bili","douyin"].includes(provider) &&
    typeof cindy.node?.request === "function" &&
    localStorage.getItem("tikMode") !== "vault"
  ) {
    const res = await localTik(provider==="tikhub"?"search":provider, service, callId);
    if (res.error)
      return { service, provider, at: Date.now(), items: [], error: res.error };
    if (res.available) {
      const result = cacheMarket(service, provider, res.notes);
      return {
        ...result,
        connection: "mac-keychain",
        http: 200,
        received: res.notes.length,
      };
    }
  }
  const query = service + " 服务 报价 人民币",
    q = encodeURIComponent(query),
    opts = { timeoutMs: 18000, headers: { Accept: "application/json" } };
  if (callId) opts.callId = callId;
  if (provider === "tikhub")
    opts.url =
      "https://api.tikhub.io/api/v1/xiaohongshu/app_v2/search_notes?keyword=" +
      q +
      "&page=1";
  else if(provider==='bili')opts.url='https://api.tikhub.io/api/v1/bilibili/web/fetch_general_search?keyword='+encodeURIComponent(service+'报价')+'&page=1&page_size=20&order=totalrank';
  else if(provider==='douyin')Object.assign(opts,{url:'https://api.tikhub.io/api/v1/douyin/search/fetch_video_search_v5',method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({keyword:service+'报价',page:1,offset:0,search_id:'',backtrace:''})});
  else if (provider === "brave")
    opts.url =
      "https://api.search.brave.com/res/v1/web/search?q=" + q + "&count=10";
  else
    Object.assign(opts, {
      url: "https://api.tavily.com/search",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, max_results: 10, search_depth: "basic" }),
    });
  const r = await cindy.fetch(opts);
  if (!r.ok) throw Error(r.message || "无法连接，请检查授权");
  if (r.status !== 200 || r.truncated)
    throw Error("接口响应异常 HTTP " + r.status + "，请检查凭证、余额或网络");
  let b;
  try {
    b = JSON.parse(r.body);
  } catch {
    throw Error("接口响应格式异常");
  }
  const raw =
    ["bili","douyin","tikhub"].includes(provider)
      ? String(b.code ?? 200) === "200" && b.data
      : provider === "brave"
        ? b.web?.results
        : b.results;
  if (!raw || typeof raw !== "object") throw Error("服务未返回有效数据");
  return cacheMarket(service, provider, raw);
}
if (
  typeof cindy !== "undefined" &&
  typeof cindy.fetch === "function" &&
  typeof BroadcastChannel !== "undefined" &&
  (typeof document === "undefined" || !document.getElementById("fields"))
) {
  const channel = new BroadcastChannel("quote-market"),
    jobs = new Set();
  channel.onmessage = async ({ data: m }) => {
    if (m?.type !== "lookup" || !m.id) return;
    channel.postMessage({ id: m.id, type: "ack" });
    if (jobs.has(m.id)) return;
    jobs.add(m.id);
    try {
      const result = await marketSearch(m.service, m.provider);
      channel.postMessage({ id: m.id, type: "done", result });
    } catch (e) {
      channel.postMessage({ id: m.id, type: "done", error: e.message });
    } finally {
      setTimeout(() => jobs.delete(m.id), 60000);
    }
  };
}
if (typeof module !== "undefined")
  Object.assign(module.exports, { sampleItems, marketSearch });
function screen(items, days = 90, now = today()) {
  const list = items.map((x) => {
    let reason = "";
    const date = String(x.date || "").slice(0, 10),
      stamp = Date.parse(date),
      age = (Date.parse(now) - stamp) / 86400000;
    if (!x.price) reason = x.kind;
    else if (
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(stamp) ||
      new Date(stamp).toISOString().slice(0, 10) !== date
    )
      reason = "日期待核";
    else if (age < 0 || age >= days) reason = "超出时段";
    return { ...x, reason };
  });
  const prices = list
      .filter((x) => !x.reason)
      .map((x) => x.price)
      .sort((a, b) => a - b),
    mid = prices[Math.floor(prices.length / 2)];
  if (prices.length >= 3)
    for (const x of list)
      if (!x.reason && (x.price < mid / 3 || x.price > mid * 3))
        x.reason = "异常价格";
  return list;
}
function review(records, prefix = "") {
  const groups = new Map(),
    clients = new Map(),
    losses = new Map(),
    rows = [],
    known = new Set();
  let unknown = 0;
  for (const v of records) {
    const f = ledger(v),
      date = String(f.deal ? v.closedDate || v.date : v.date).replace(
        /^(\d{4})\/(\d+)\/(\d+)$/,
        (_, y, m, d) => y + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0"),
      );

    if (!date.startsWith(prefix)) continue;
    if (f.deal && !v.closedDate) unknown++;
    rows.push(v);
    if (v.stage === "已失单") {
      const key = v.lost?.trim() || "原因未填";
      losses.set(key, (losses.get(key) || 0) + 1);
    }
    if (f.income > 0 && v.client?.trim()) {
      const k = v.client.trim();
      clients.set(k, (clients.get(k) || 0) + 1);
    }
    const k = v.d.service || "未分类",
      x = groups.get(k) || {
        name: k,
        count: 0,
        hours: 0,
        profit: 0,
        net: 0,
        rework: 0,
        loss: 0,
        base: 0,
        valid: 0,
        due: 0,
      };
    groups.set(k, x);
    x.profit = round(x.profit + f.profit);
    x.due = round(x.due + f.due);
    if (!f.deal) continue;
    x.count++;
    if (f.profit < 0) x.loss++;
    if (f.hours) {
      x.valid++;
      x.hours += f.hours;
      x.base += v.r.totalHours || v.d.hours;
      x.net += f.income - f.charges - f.direct;
      x.rework += Number(v.rework || 0);
    }
  }
  const ranked = [...groups.values()]
    .map((x) => ({
      ...x,
      hourly: x.hours ? round(x.net / x.hours) : null,
      ratio: x.valid >= 3 && x.base ? round(x.hours / x.base) : null,
    }))
    .sort((a, b) => b.profit - a.profit);
  return {
    stats: analyzeHistory(rows),
    ranked,
    unknown,
    losses: [...losses].sort((a, b) => b[1] - a[1]),
    clients: clients.size,
    repeat: [...clients].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]),
  };
}
