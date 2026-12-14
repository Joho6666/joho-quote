const { execFile } = require("node:child_process"),
  path = require("node:path");
const names =
  require("../ghost.json").tools[0].parameters.properties.service.enum;
require("node:readline")
  .createInterface({ input: process.stdin })
  .on("line", (line) => {
    let req;
    try {
      req = JSON.parse(line);
    } catch {
      return;
    }
    if (req.id == null) return;
    const reply = (result) =>
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: req.id, result }) + "\n",
      );
    const service = req.params?.service,
      check = req.method === "tikhub/status";
    if (!check && (req.method !== "tikhub/search" || !names.includes(service)))
      return reply({ error: "请选择服务模板" });
    if (process.platform !== "darwin") return reply({ available: false });
    execFile(
      "/usr/bin/python3",
      [
        "-I",
        "-B",
        path.join(__dirname, "market.py"),
        check ? "status" : "search",
        check ? "" : service,
      ],
      {
        timeout: 20000,
        maxBuffer: 600000,
        env: { PATH: "/usr/bin:/bin", LANG: "en_US.UTF-8" },
      },
      (err, out) => {
        try {
          if (!err) return reply(JSON.parse(out));
        } catch {}
        reply({ error: "Mac 钥匙串连接器不可用" });
      },
    );
  });
