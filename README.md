# Joho Quote · 报价与销售财务

给个人工作室用的 Cindy 插件。输入工时、时薪和交付范围，就能看到客户报价、最低可接价、首尾款和预计利润。成交后可登记收款、返工、实际支出和退款，按业务查看有效时薪。

[下载 v3.0.1 安装包](https://github.com/Joho6666/joho-quote/raw/refs/heads/main/joho-quote/joho-quote-3.0.1.cindy)

在 Cindy 0.1.174 或更高版本中导入本地安装包，打开「报价与销售财务」。离线报价无需配置 API。

## 试算一笔视频订单

选择「视频制作」，沿用模板的 6 小时基准工时、260 元时薪、1.15 难度倍数和 10% 风险预留。首轮修改已计入，标准报价为 2,467 元。改为 5 轮修改后，额外 4 轮各计 0.75 小时，合计 9 小时，标准报价为 3,701 元。若工时已包含全部修改，把后续每轮工时设为 0。

模板参数仅供试算。另有论文辅导、毕设调试、小结、工作流、电路仿真、小程序、销售系统、软件、Agent 和 Skill 服务。报价前请核对范围、交期与预算。客户文案可单独复制，内部时薪和利润留在报价页。

## 行情与数据

联网查询可选，第三方服务可能计费。支持 Brave、Tavily、TikHub 和从聊天导入 Web Search 结果。选择相同口径的近期人民币整单报价后再采用参考区间。挂牌价不能证明成交。

macOS 上，TikHub 默认尝试读取系统钥匙串中项目报价专用条目，使用系统 Python 3 和 curl 请求 TikHub。可切换到仅使用插件保险库。仓库不含密钥。v3.0.1 实测 TikHub 小红书搜索返回 HTTP 400，原因尚未确定，暂不建议依赖这个来源。其他独立接口的自动化测试使用模拟响应。

历史记录保存在本机。经营报表按成交日归集订单累计金额，缺少成交日时以报价日为准。导出的 CSV 含业务数据，请勿提交到公开仓库。

## 开发与验证

插件源码及清单在 [joho-quote](joho-quote/)，可从该目录用 Cindy Forge 打包。根目录的 update.py、upgrade.py、view.py 和 refinements.py 是历史改版脚本，会改写旧版文件，当前版本无需运行。旧版安装包和 ZIP 仅供追溯。

在仓库根目录运行以下命令。界面测试需 Python 3、Playwright 和 Google Chrome，测试期间使用独立的浏览器数据。


```sh
node check.js
node market-check.js
node v3-test.js
python3 -m pip install playwright
python3 verify.py
python3 market-verify.py
python3 v3-ui.py
```
