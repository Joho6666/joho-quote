from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,zipfile
with tempfile.TemporaryDirectory() as folder,sync_playwright() as pw:
 zipfile.ZipFile('joho-quote/joho-quote-4.0.0.cindy').extractall(folder)
 b=pw.chromium.launch(channel='chrome');p=b.new_page(viewport={'width':320,'height':800});p.set_default_timeout(3500);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path(folder,'quote.html').as_uri());p.evaluate('''()=>{window.fetch=async()=>({ok:true});window.calls=0;window.ch=new BroadcastChannel('quote-market');ch.onmessage=({data:m})=>{calls++;ch.postMessage({type:'ack',id:m.id});const result=cacheMarket(m.service,m.provider,[320,340,360].map(n=>({published_date:today(),title:'整单报价'+n+'元',url:'https://example.org/'+n})));ch.postMessage({id:m.id,type:'done',result})}}''');p.select_option('#provider','brave',force=True) if False else None
 p.click('#market summary');p.select_option('#provider','brave');p.check('#autoMarket');p.select_option('#service','论文辅导');p.wait_for_selector('#samples .entry');assert p.input_value('#low')=='';p.select_option('#customerType','business');p.click('#lookup');p.wait_for_selector('#samples .entry');assert p.evaluate('calls')==1
 for i in range(3):
  assert p.is_disabled('#applyMarket');p.locator('#samples input[type=checkbox]').nth(i).check()
 p.click('#applyMarket');assert p.input_value('#low')=='320' and p.input_value('#high')=='360';p.fill('#discount','30');p.fill('#commission','5');p.fill('#validDays','3');assert '3 天' in p.input_value('#out');assert p.evaluate('document.documentElement.scrollWidth<=innerWidth');p.click('#save');p.reload();p.click('[data-page=pipeline]');assert '挂牌依据' in p.inner_text('#history');assert not errors,errors;print('PASS automatic lookup via simulated bridge, cache, selection, stored sources, 320px')
 b.close()
