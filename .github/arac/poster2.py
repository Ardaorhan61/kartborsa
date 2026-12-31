from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for oy in('cp','mg'):
        for w,h,kal,ek,ol in((1500,900,0,'',1),(390,850,1,'T',2)):
            cx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=ol,service_workers='block',has_touch=w<800,is_mobile=w<800);pg=cx.new_page()
            pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort())
            cx.add_init_script("window.__sabit=1;localStorage.setItem('kb_dil','%s');localStorage.setItem('kb_ada_k','%d|'+Date.now())"%(oy,kal))
            pg.goto('http://localhost:8802/?ada=1');pg.wait_for_timeout(26000 if oy=='mg' else 15000)
            if w<800:pg.locator('#adaSahne').screenshot(path=f'/home/claude/m-{oy}.png')
            pg.add_style_tag(content='#adaSahne>*:not(canvas),#brU,.toast{display:none!important}#adaSahne{background:none!important}')
            pg.locator('#adaSahne').screenshot(path=f'/home/claude/p-{oy}{ek}.png');im=Image.open(f'/home/claude/p-{oy}{ek}.png').convert('RGB');im.save(f'/home/claude/kartborsa/img/ada-{oy}{ek}.webp',quality=70,method=6);print(im.size)
            if w>800:
                pg.reload();pg.wait_for_timeout(26000 if oy=='mg' else 15000);pg.set_viewport_size({'width':1280,'height':1700});pg.wait_for_timeout(2500);pg.screenshot(path=f'/home/claude/s-{oy}.png')
            cx.close()
    b.close()
W=Image.new('RGB',(2560+800,1700));W.paste(Image.open('/home/claude/s-cp.png').convert('RGB'),(0,0));W.paste(Image.open('/home/claude/s-mg.png').convert('RGB'),(1280,0))
for i,o in enumerate(('cp','mg')):
    m=Image.open(f'/home/claude/m-{o}.png').convert('RGB');m=m.resize((400,int(400*m.height/m.width)));W.paste(m,(2560+i*400,0))
W.resize((1950,int(1950*1700/3360))).save('/home/claude/w.png')
