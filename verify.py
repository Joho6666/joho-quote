from playwright.sync_api import sync_playwright
from pathlib import Path
import zipfile,json,tempfile
with tempfile.TemporaryDirectory() as folder,sync_playwright() as pw:
 z=zipfile.ZipFile('joho-quote/joho-quote-4.0.0.cindy');assert z.testzip()==None;z.extractall(folder);print('Package',z.namelist());assert json.loads(z.read('ghost.json'))['version']=='4.0.0'
 for path in z.namelist():
  if path.endswith(('.js','.html','.css')):assert z.read(path)==Path('joho-quote',path).read_bytes()
 b=pw.chromium.launch(channel='chrome');
 for theme,w in [('light',320),('dark',1050)]:
  p=b.new_page(viewport={'width':w,'height':850},color_scheme=theme);p.set_default_timeout(2400);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(Path(folder,'quote.html').as_uri());assert not errors,errors
  p.evaluate('''localStorage.setItem('quotes',JSON.stringify([{d:{title:'旧单',hours:1,rate:40},deal:'70',r:{total:44,recommended:55}}]))''');p.reload();p.select_option('#service','工作流开发');p.select_option('#promotion','new');p.fill('#tax','2');amt=p.inner_text('#amount');assert amt.startswith('¥'),p.inner_text('#reason');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.click('#save');p.locator('#history button').first.click();assert p.inner_text('#amount')==amt;p.click('[data-page=pipeline]');fields=p.locator('.edit').first.locator('input');fields.nth(2).fill('3000');fields.nth(3).fill('3100');p.get_by_text('更新记录',exact=True).first.click();assert '不能超过' in p.inner_text('#history');fields.nth(3).fill('500');fields.nth(4).fill('9');p.get_by_text('更新记录',exact=True).first.click();p.reload();p.click('[data-page=finance]');stats=p.inner_text('#stats');assert '3,070' in stats and '2,570' in stats,stats
  with p.expect_download() as dl:p.click('#export')
  assert '工作流开发' in dl.value.path().read_text();assert not errors,errors;assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');print('PASS',theme,w,'legacy, quote reload',amt,'payments, dashboard, CSV')
  p.evaluate("""()=>{const d=normalize({service:'论文辅导'});localStorage.setItem('quotes',JSON.stringify([320,330,340].map(deal=>({schema:22,d,deal,actual:2.5,r:estimate(d)}))))}""");p.reload();p.select_option('#service','论文辅导');p.click('#cal button');assert p.input_value('#hours')=='2.5' and p.input_value('#low')=='320' and p.input_value('#high')=='340';assert p.inner_text('#amount')=='¥320';print('PASS calibration UI',theme);p.close()
 b.close()
