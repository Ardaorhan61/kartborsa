from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for w,h,kal,ad,ol in((1500,900,0,'ada-poster',1),(390,850,1,'ada-posterT',2)):
        cx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=ol,service_workers='block',has_touch=w<800,is_mobile=w<800);pg=cx.new_page()
        pg.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url and not('/ada/' in r.request.url and '.webp' in r.request.url) else r.abort())
        cx.add_init_script("localStorage.setItem('kb_ada_k','%d|'+Date.now())"%kal)
        pg.goto('http://localhost:8802/');pg.wait_for_timeout(6000)
        pg.add_style_tag(content='#adaSahne>*:not(canvas){display:none!important}#adaSahne{background:none!important}')
        pg.locator('#adaSahne').screenshot(path=f'/home/claude/{ad}.png');cx.close()
    b.close()
from PIL import Image
for ad in('ada-poster','ada-posterT'):
    im=Image.open(f'/home/claude/{ad}.png').convert('RGB');print(im.size);im.save(f'/home/claude/kartborsa/img/{ad}.webp',quality=72,method=6)
