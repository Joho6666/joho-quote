from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,zipfile
with tempfile.TemporaryDirectory() as folder,sync_playwright() as pw:
 z=zipfile.ZipFile('joho-quote/joho-quote-4.0.0.cindy');z.extractall(folder)
 b=pw.chromium.launch(channel='chrome')
 for theme,width in [('light',320),('dark',1050)]:
  p=b.new_page(viewport={'width':width,'height':900},color_scheme=theme);p.set_default_timeout(4000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(Path(folder,'quote.html').as_uri())
  p.fill('#brief','视频剪辑，预算 3000 元，修改 2 次，5 天交付');p.click('#parse');assert p.input_value('#service')=='视频制作';assert p.input_value('#revisions')=='2';assert p.input_value('#days')=='5';assert '3000' in p.input_value('#budget')
  assert p.inner_text('#amount').startswith('¥');p.select_option('#strategy','scope');assert '需协商' in p.inner_text('#amount') or p.inner_text('#amount').startswith('¥');p.select_option('#strategy','profit')
  p.click('#save');p.click('[data-page=pipeline]');assert '商机' in p.inner_text('#history');p.get_by_text('修订报价',exact=True).click();p.fill('#budget','');p.fill('#extraA','2');p.click('#save');p.click('[data-page=book]');assert '现金流与应收' in p.inner_text('#book');p.fill('#expenseAmount','66.6');p.fill('#expenseMemo','模型订阅');p.click('#pay');assert '模型订阅' in p.inner_text('#expenses');
  p.click('[data-page=pipeline]');row=p.locator('#history > div').first;row.get_by_label('成交金额 ¥').fill('3598');row.get_by_label('阶段').select_option(label='已成交');row.get_by_text('更新记录',exact=True).click();det=row.locator('details').filter(has_text='分笔收付').first;det.locator('summary').click();det.get_by_label('本次金额 ¥').fill('1000');det.get_by_text('记一笔',exact=True).click();assert '1 笔' in det.inner_text();p.click('[data-page=book]');print('FLOW2',p.inner_text('#flow'));assert '1,000' in p.inner_text('#flow')
  p.click('#backup');
  with p.expect_download() as dl: p.click('#backup')
  assert dl.value.suggested_filename.endswith('.backup.json')
  p.click('[data-page=quote]');p.click('#pdf');
  assert not errors,errors;assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');print('PASS',theme,width,'parse strategy revision pipeline cash backup PDF')
  p.close()
 b.close()
