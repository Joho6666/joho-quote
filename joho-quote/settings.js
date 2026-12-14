const statusText = document.getElementById("status");
async function draw() {
  try {
    const r = await fetch("/secrets");
    if (!r.ok) throw Error();
    const saved = await r.json(),
      box = document.getElementById("keys");
    box.replaceChildren();
    for (const [key, name] of Object.entries({
      tikhub: "TikHub",
      brave: "Brave",
      tavily: "Tavily",
    })) {
      const section = document.createElement("section"),
        label = document.createElement("label"),
        x = document.createElement("input"),
        save = document.createElement("button"),
        clear = document.createElement("button"),
        exists = saved.some((s) => s.key === key && s.saved);
      label.textContent = name + (exists ? " · 已保存" : " · 未配置");
      if (key === "tikhub") {
        label.textContent =
          "TikHub · 插件保险库" + (exists ? "已保存" : "未配置");
        const mode = document.createElement("select");
        mode.add(
          new Option("优先用 Mac 项目报价钥匙串，缺失时用保险库", "mac"),
        );
        mode.add(new Option("仅使用插件保险库", "vault"));
        mode.value = localStorage.getItem("tikMode") || "mac";
        mode.onchange = () => {
          localStorage.setItem("tikMode", mode.value);
          statusText.textContent = "来源已切换，请使用重新查询验证。";
        };
        section.append(mode);
      }
      x.type = "password";
      x.autocomplete = "off";
      label.append(x);
      save.textContent = exists ? "替换" : "保存";
      clear.textContent = "清除";
      clear.hidden = !exists;
      section.append(label, save, clear);
      box.append(section);
      async function write(remove) {
        if (!remove && !x.value.trim()) return;
        save.disabled = clear.disabled = true;
        try {
          const req = fetch(
            "/secrets/" + key,
            remove
              ? { method: "DELETE" }
              : {
                  method: "PUT",
                  body: JSON.stringify({ value: x.value.trim() }),
                },
          );
          x.value = "";
          if (!(await req).ok) throw Error();
          statusText.textContent = remove ? "已清除" : "已保存，尚未验证连接";
          await draw();
        } catch {
          statusText.textContent = "操作失败，请重试";
        } finally {
          x.value = "";
          save.disabled = clear.disabled = false;
        }
      }
      save.onclick = () => write(false);
      clear.onclick = () => {
        clear.textContent = "确认清除";
        clear.onclick = () => write(true);
      };
    }
  } catch {
    statusText.textContent = "无法读取配置状态";
  }
}
draw();
