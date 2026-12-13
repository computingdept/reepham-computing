#!/usr/bin/env python3
"""Read-only H446 Do Now screen-fit audit using a real Chromium browser."""
import argparse
import csv
import json
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

MEASURE = """() => {
 const phase=document.querySelector('#do-now');
 const visible=e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden' && !e.closest('[hidden]');
 if(!visible(phase))return {active:false};
 const stages=[...phase.querySelectorAll('.donow-stage')], stage=stages.find(visible);
 if(!stage)return {active:false};
 const index=stages.indexOf(stage), panel=stage.querySelector('.donow-review-answer');
 const regions=panel?[panel]:[...stage.querySelectorAll('.donow-question')];
 const stepper=stage.querySelector('.lesson-stepper');
 const status=stepper?.querySelector('.pk-status')?.textContent||'';
 let bottom=innerHeight;
 for(const nav of document.querySelectorAll('.navwrap,.lesson-footer')){
  if(!visible(nav))continue;
  const b=nav.getBoundingClientRect();
  if(b.top>innerHeight/2 && b.bottom>=innerHeight-8 && b.width>innerWidth/2)bottom=Math.min(bottom,b.top);
 }
 let vertical=0,horizontal=0,offenders=[];
 for(const region of regions){
  for(const e of [region,...region.querySelectorAll('pre,table,svg,.pilot-final,.pk-detail,.pilot-step')]){
   if(!visible(e))continue;
   const b=e.getBoundingClientRect();
   const v=Math.max(0,b.bottom-bottom,e.scrollHeight-e.clientHeight);
   const h=Math.max(0,b.right-innerWidth,-b.left,e.scrollWidth-e.clientWidth);
   vertical=Math.max(vertical,v);horizontal=Math.max(horizontal,h);
   if(v>4||h>4)offenders.push(e.tagName+':'+(e.getAttribute('class')||'')+' v='+Math.round(v)+' h='+Math.round(h));
  }
 }
 return {active:true,index,status,worked:!!panel?.querySelector('.worked-pilot'),vertical:Math.round(vertical),horizontal:Math.round(horizontal),offenders:offenders.join('; ')};
}"""

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--base',default='http://localhost:8000')
    p.add_argument('--lessons',default='',help='Comma-separated IDs; default all bank lessons except protected exceptions')
    p.add_argument('--sizes',default='1280x720,1366x768,1920x1080,390x844')
    p.add_argument('--out',default='h446-do-now-fit.csv')
    p.add_argument('--screenshots',default='')
    a=p.parse_args()
    base=a.base.rstrip('/')
    with urlopen(base+'/data/do-now/h446-q34-sources.json',timeout=20) as f:
        bank=json.load(f)['lessons']
    ids=[str(int(n)).zfill(3) for n in a.lessons.split(',') if n.strip()] if a.lessons else sorted(bank)
    ids=[n for n in ids if n not in ('036','037') and not 161<=int(n)<=180]
    totals={}
    with sync_playwright() as pw, open(a.out,'w',newline='',encoding='utf-8') as output:
        browser=pw.chromium.launch()
        writer=csv.writer(output)
        writer.writerow(['lesson','viewport','stage','step','status','vertical_px','horizontal_px','details'])
        def emit(n,size,stage,step,status,v=0,h=0,details=''):
            writer.writerow([n,size,stage,step,status,v,h,details])
            totals[status]=totals.get(status,0)+1
        for size in a.sizes.split(','):
            width,height=map(int,size.split('x'))
            page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
            for n in ids:
                try:
                    response=page.goto(f'{base}/lessons/h446/lesson-{n}/index.html#do-now',wait_until='domcontentloaded',timeout=20000)
                    if response is None or not response.ok: raise RuntimeError('Lesson HTTP failure')
                    page.wait_for_selector('#do-now[data-h446-q34-reviewed="true"]',state='attached',timeout=10000)
                    page.wait_for_function("!document.querySelector('#do-now .worked-pilot') || [...document.styleSheets].some(s=>s.href?.includes('do-now-worked-answers.css'))",timeout=10000)
                    page.evaluate("document.fonts.ready")
                    seen=set()
                    photographed=False
                    for i in range(100):
                        data=page.evaluate(MEASURE)
                        if not data['active']: break
                        idx,step=data['index'],data['status']
                        seen.add(idx)
                        if idx in (0,3,4):
                            q=bank.get(n,{}).get('q'+str(idx),{}).get('replacement',{})
                            expected=idx in (3,4) and bool(q.get('worked'))
                            v,h=data['vertical'],data['horizontal']
                            status='overlay-missing' if expected and not data['worked'] else ('overflow' if v>4 or h>4 else 'fit')
                            if width<901 and status=='overflow' and h<=4: status='mobile-vertical'
                            emit(n,size,idx,step,status,v,h,data['offenders'])
                            if a.screenshots and status in ('overflow','overlay-missing') and not photographed:
                                target=Path(a.screenshots);target.mkdir(parents=True,exist_ok=True)
                                page.screenshot(path=str(target/f'{n}-{size}.png'))
                                photographed=True
                        button=page.locator('#advance')
                        if not button.is_enabled():
                            emit(n,size,idx,step,'navigation-stalled',details='Advance disabled')
                            break
                        button.click()
                        page.evaluate("() => new Promise(resolve => requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
                    else:
                        emit(n,size,'','','navigation-stalled',details='100-stage safety limit')
                    if not {0,3,4}.issubset(seen):
                        emit(n,size,'','','coverage-missing',details='Question board or Q3/Q4 not visited')
                except Exception as error:
                    emit(n,size,'','','load-error',details=str(error).splitlines()[0])
                output.flush()
            page.close()
        browser.close()
    print(json.dumps(totals,indent=2))
    print(f'Report: {a.out}')

if __name__=='__main__':
    main()
