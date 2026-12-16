from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 a=b.new_page(viewport={'width':1280,'height':880});a.set_default_timeout(30000)
 a.on('pageerror',lambda e:print(e))
 a.evaluate('()=>{const Original=Audio; window.Audio=function(){return window.track=new Original()}}')
 a.set_content(Path('public/index.html').read_text())
 for scene in ['slide','ice','town']:
  if scene!='slide':a.click('#'+scene)
  a.click('#voice')
  a.wait_for_function('track.currentTime>0.1 && !track.paused')
  print(scene,a.inner_text('#caption'),flush=True)
  a.click('#play');assert a.evaluate('track.paused')
  a.click('#voice');assert a.is_hidden('#caption')
 for key in ['valley','ice','town']:
  for n in range(5):
   assert Path(f'audio/{key}{n}.mp3').stat().st_size>3000
