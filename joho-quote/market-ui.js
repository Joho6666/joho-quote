let seqMarket = 0,
  selectedMarket = [];
function resetMarket() {
  seqMarket++;
  selectedMarket = [];
  $("samples").replaceChildren();
  $("marketStatus").textContent = "";
  $("applyMarket").disabled = true;
  $("lookup").disabled = $("refresh").disabled = false;
}
async function queryMarket(service, provider, force) {
  const saved = localStorage.getItem("market:" + service + ":" + provider),
    cached = saved && JSON.parse(saved);
  if (
    cached &&
    cached.at <= Date.now() &&
    !force &&
    Date.now() - cached.at < 86400000
  )
    return cached;
  if (provider === "web")
    throw Error("请先在聊天中查询并导入该模板的 Web Search 结果");
  const wake = await fetch("/wake");
  if (!wake.ok) throw Error("无法唤醒插件，请检查启用状态");
  return new Promise((resolve, reject) => {
    const ch = new BroadcastChannel("quote-market"),
      id = Date.now() + "-" + Math.random(),
      send = () => ch.postMessage({ type: "lookup", id, service, provider });
    const interval = setInterval(send, 400),
      timer = setTimeout(
        () => finish({ error: "查询超时，未自动重试" }),
        24000,
      );
    function finish(m) {
      clearTimeout(timer);
      clearInterval(interval);
      ch.close();
      if (m.error) reject(Error(m.error));
      else resolve(m.result);
    }
    ch.onmessage = ({ data: m }) => {
      if (m.id !== id) return;
      clearInterval(interval);
      if (m.type === "done") finish(m);
    };
    send();
  });
}
async function lookupMarket(force = false) {
  resetMarket();
  const service = $("service").value,
    provider = $("provider").value,
    status = $("marketStatus"),
    ticket = seqMarket;
  if (!service) {
    status.textContent = "请先选择服务模板";
    return;
  }
  $("lookup").disabled = $("refresh").disabled = true;
  status.textContent = "正在查找公开报价…";
  const providers = provider === "dual" ? ["tikhub", "tavily"] : [provider];
  const responses = await Promise.allSettled(
    providers.map((p) => queryMarket(service, p, force)),
  );
  if (ticket !== seqMarket) return;
  $("lookup").disabled = $("refresh").disabled = false;
  const seen = new Set(),
    summary = [];
  const pool = responses.flatMap((r) =>
    r.status === "fulfilled" ? r.value.items : [],
  );
  const unique = pool.filter((x) => {
    if (seen.has(x.url) || seen.has(x.content)) return false;
    seen.add(x.url);
    seen.add(x.content);
    return true;
  });
  seen.clear();
  const filtered = new Map(
    screen(unique, +$("age").value).map((x) => [x.url, x]),
  );
  for (const [i, res] of responses.entries()) {
    if (res.status === "rejected") {
      summary.push(providers[i] + " · " + res.reason.message);
      continue;
    }
    if (res.value.error) {
      summary.push(res.value.error);
      continue;
    }
    const { items, at } = res.value;
    summary.push(
      providers[i] +
        " · " +
        new Date(at).toLocaleString("zh-CN") +
        " · " +
        items.length +
        " 条",
    );
    for (const x of items) {
      x.reason = filtered.get(x.url)?.reason || "";
      x.retrieved = new Date(at).toISOString();
      if (seen.has(x.url) || seen.has(x.content)) continue;
      seen.add(x.url);
      seen.add(x.content);
      const row = el("div", "", $("samples"));
      row.className = "entry";
      const l = el(
        "label",
        (x.reason || x.kind) +
          (x.price ? " · " + yuan(x.price) : "") +
          " · " +
          x.provider +
          " · " +
          (x.date || "发布日期未知"),
        row,
      );
      if (x.price && !x.reason) {
        const input = el("input", "", l);
        input.type = "checkbox";
        l.prepend(input);
        input.onchange = () => {
          selectedMarket = selectedMarket.filter((y) => y !== x);
          if (input.checked) selectedMarket.push(x);
          $("applyMarket").disabled = selectedMarket.length < 3;
        };
      }
      el("p", x.content, row);
      const link = el("input", "", row);
      link.value = x.url;
      link.readOnly = true;
      link.setAttribute("aria-label", "可复制来源网址");
      link.onclick = () => link.select();
    }
  }
  status.textContent = summary.join(" / ") + "。未自动更改报价。";
}
function startMarket() {
  if ($("autoMarket").checked) {
    $("market").open = true;
    lookupMarket();
  }
}
function bindMarket() {
  $("age").onchange = () => {
    resetMarket();
    if (marketEvidence.length) {
      marketEvidence = [];
      $("source").value = $("low").value = $("high").value = "";
      render();
    }
  };
  $("lookup").onclick = () => lookupMarket();
  $("refresh").onclick = () => lookupMarket(true);
  $("provider").onchange = () => {
    resetMarket();
    $("autoMarket").checked = false;
    $("refresh").hidden = $("provider").value === "web";
  };
  $("applyMarket").onclick = () => {
    if (selectedMarket.length < 3) return;
    if (screen(selectedMarket, +$("age").value).some((x) => x.reason)) {
      $("marketStatus").textContent = "所选样本中有过期或异常价格，请重新核对";
      return;
    }
    const amounts = selectedMarket.map((x) => x.price).sort((a, b) => a - b),
      n = amounts.length;
    $("low").value = amounts[Math.floor((n - 1) * 0.25)];
    $("high").value = amounts[Math.ceil((n - 1) * 0.75)];
    $("source").value =
      "人工核对挂牌 · " +
      n +
      " 条 · " +
      today() +
      " · " +
      [...new Set(selectedMarket.map((x) => x.provider))].join("+");
    marketEvidence = selectedMarket.map((x) => ({
      ...x,
      windowDays: +$("age").value,
    }));
    render();
    $("summary").scrollIntoView();
  };
}
let marketEvidence = [];
