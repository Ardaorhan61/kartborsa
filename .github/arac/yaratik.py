# yaratık resimleri: kb-ada.js'teki voxel tanımlarından 9 x 2 kareli sprite (üst sıra yürüyüş/yan, alt sıra ön) 
import re,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
s=open('/home/claude/kartborsa/kb-ada.js').read()
a=s.index("  const goz = (x, y, z, w)");b=s.index("  // ---- gerçek kart:")
kod=s[a:b]
html='<body style="margin:0"><script src="/kb-three.js"></script><script>'+kod+'''
const sira=['orman','kor','dalga','simsek','ay','kristal','buz','col','borsi'];
const kanat={ay:[[-.78,1.5,-.2,.9,.8,.1,'#b98cf5',.5],[.78,1.5,-.2,.9,.8,.1,'#b98cf5',-.5],[-.78,1.5,-.14,.5,.44,.04,'#ffe08a',.5],[.78,1.5,-.14,.5,.44,.04,'#ffe08a',-.5],[-.66,.88,-.2,.6,.5,.1,'#8f5fe0',.5],[.66,.88,-.2,.6,.5,.1,'#8f5fe0',-.5]],borsi:[[-.86,1,-.3,.9,.5,.1,'#e8503a',.3,-.35],[.86,1,-.3,.9,.5,.1,'#e8503a',-.3,.35],[-1.2,.78,-.3,.44,.4,.1,'#c93a28',.3,-.35],[1.2,.78,-.3,.44,.4,.1,'#c93a28',-.3,.35]]};
const gl=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});gl.setSize(512,512);gl.setPixelRatio(1);gl.setClearColor(0,0);
const kam=new THREE.OrthographicCamera(-1.75,1.75,3.15,-.35,.1,30);kam.position.set(0,2.6,9);kam.lookAt(0,1.55,0);kam.updateProjectionMatrix();
kam.top=1.75;kam.bottom=-1.75;kam.updateProjectionMatrix();
window.ciz=(k,yan)=>{const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#fff','#9a8ab8',2.1));const g=new THREE.DirectionalLight('#fff3dc',2.3);g.position.set(-4,7,8);sc.add(g);const G=new THREE.Group();
 for(const b of [...(k==='borsi'?BORSI:YAR[k]),...(kanat[k]||[])]){const m=new THREE.Mesh(new THREE.BoxGeometry(b[3],b[4],b[5]),new THREE.MeshLambertMaterial({color:b[6]}));m.position.set(b[0],b[1],b[2]);m.rotation.set(b[9]||0,b[7]||0,b[8]||0);G.add(m);}
 G.rotation.y=yan?.95:.12;G.scale.setScalar(1.12);sc.add(G);gl.render(sc,kam);return gl.domElement.toDataURL();};window.sira=sira;</script>'''
open('/home/claude/yerel2/_y.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page();pg.on('pageerror',lambda e:print(e));pg.goto('http://localhost:8802/_y.html')
    o=Image.new('RGBA',(9*220,440))
    for i,k in enumerate(pg.evaluate('sira')):
        for r in(1,0):
            im=Image.open(io.BytesIO(base64.b64decode(pg.evaluate('([k,y])=>ciz(k,y)',[k,r]).split(',')[1]))).convert('RGBA').resize((220,220),Image.LANCZOS);o.paste(im,(i*220,0 if r else 220))
    b.close()
o.save('/home/claude/kartborsa/img/yaratik.webp',quality=86,method=6)
z=Image.new('RGB',o.size,'#8AD14B');z.paste(o,(0,0),o);z.save('/home/claude/y.png')
