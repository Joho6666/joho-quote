from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,zipfile
with tempfile.TemporaryDirectory() as folder,sync_playwright() as pw:
 z=zipfile.ZipFile('joho-quote/joho-quote-3.0.1.cindy');z.extractall(folder)
 b=pw.chromium.launch(channel='chrome');p=b.new_page(viewport={'width':320,'height':800});p.set_default_timeout(2500);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path(folder,'quote.html').as_uri());p.select_option('#service','视频制作');print(p.inner_text("#amount"),p.inner_text("#reason"))
 assert p.inner_text('#amount')=='¥2,467';p.fill('#revisions','5');print(p.inner_text("#amount"),p.inner_text("#reason"))
 assert p.inner_text('#amount')=='¥3,701';p.fill('#budget','2800');print(p.inner_text("#amount"),p.inner_text("#reason"))
 assert '需协商' in p.inner_text('#amount');p.get_by_text('载入基础版').click();print(p.inner_text("#amount"),p.inner_text("#reason"))
 assert p.input_value('#revisions')=='1';p.fill('#budget','');p.fill('#fee','5');p.fill('#commission','5');p.click('#save');
 for name,value in [('成交金额',3000),('累计收款',2500),('实际工时',6),('已退金额',300),('核销坏账',100),('其他支出',10),('API ¥',40),('模型 ¥',100),('服务器 ¥',50),('返工小时',1)]:p.get_by_label(name).first.fill(str(value))
 p.get_by_text('更新记录',exact=True).click();p.reload();p.click('[data-page=finance]');p.fill('#goal','4400');p.press('#goal','Tab');stats=p.inner_text('#review');print(stats[:170]);assert '50%' in stats and '580' in stats and '356.67' in stats and '2,200' in stats,stats
 for period in ['day','year','all']:p.select_option('#period',period);assert '580' in p.inner_text('#review')
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors;print('PASS package UI flow at 320px: video, negotiation, finance reload, target, daily/yearly reports');b.close()
