from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 a=b.new_page(viewport=dict(width=1380,height=950));a.set_default_timeout(20000)
 a.on('pageerror',lambda e:print(e))
 a.set_content(Path('public/index.html').read_text())
 a.click('#steps button:nth-child(3)')
 a.click('#steps button:last-child');print(a.inner_text('#stats'))
 a.click('#choices input:nth-child(1)');a.click('#choices label:nth-child(2)');print(a.inner_text('#stats'))
 a.click('#compare');print(a.inner_text('#body'));a.click('#close')
 a.set_viewport_size(dict(width=360,height=820));a.click('#lang');print(a.evaluate('document.documentElement.scrollWidth'))
 assert a.evaluate('document.documentElement.scrollWidth')==360
 a.click('#lang');a.click('#back');assert a.inner_text('#stats').startswith('0 /')
 a.click('#steps button:last-child');assert a.inner_text('#stats').startswith('40 /')
 a.click('#choices label:nth-child(2)');assert a.inner_text('#stats').startswith('80 /')
 a.click('#choices label:nth-child(3)');assert a.inner_text('#stats').startswith('40 /')
 a.click('#replay');a.wait_for_timeout(900);a.click('#play');assert 0<float(a.input_value('#time'))<100
 a.click('#ice');assert 'ice' in a.inner_text('#title')
 a.click('#steps button:nth-child(3)');assert 'wave' in a.inner_text('#title')
 a.click('#lang');assert 'छाल' in a.inner_text('#title')
 assert a.evaluate('document.documentElement.scrollWidth')==360
 a.click('#cases');assert a.locator('#body a').count()==2
 a.click('#close');a.click('#tour');a.click('#slide');assert a.input_value('#time')=='0'
 a.click('#town');a.click('#steps button:last-child');assert a.input_value('#time')=='100'
 a.click('#town');assert a.input_value('#time')=='100'
