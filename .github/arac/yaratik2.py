# Cyberpunk / Magic canlı resimleri: kb-oyun.js'ten 9x2 kare (yaratik.webp ile aynı düzen; 9. sütun Borsi)
import base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
s=open('/home/claude/kartborsa/kb-ada.js').read();a=s.index("  const BORSI = [[");kod=s[a:s.index("\n",a)]
html='<body style="margin:0"><script src="/kb-three.js"></script><script src="/kb-oyun.js"></script><script>'+kod+'''
const gl=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});gl.setSize(512,512);gl.setClearColor(0,0);
const kam=new THREE.OrthographicCamera(-1.75,1.75,1.75,-1.75,.1,30);kam.position.set(0,2.6,9);kam.lookAt(0,1.55,0);
const BK=[[-.86,1,-.3,.9,.5,.1,'#e8503a',.3,-.35],[.86,1,-.3,.9,.5,.1,'#e8503a',-.3,.35],[-1.2,.78,-.3,.44,.4,.1,'#c93a28',.3,-.35],[1.2,.78,-.3,.44,.4,.1,'#c93a28',-.3,.35]];
window.sira=o=>KB_OYUN[o].K.map(k=>k.id);
window.ciz=(o,id,yan)=>{const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#fff','#9a8ab8',2.1));const g=new THREE.DirectionalLight('#fff3dc',2.3);g.position.set(-4,7,8);sc.add(g);const G=new THREE.Group();
 const k=KB_OYUN[o].K.find(x=>x.id===id),L=id==='borsi'?[...BORSI,...BK]:[...KB_OYUN[o].YAR[id]];if(k&&k.kan)for(const s of[-1,1])k.kan(s).forEach(b=>{b=b.slice();b[0]+=s*.28;b[1]+=k.kanY;L.push(b);});
 for(const b of L){const m=new THREE.Mesh(new THREE.BoxGeometry(b[3],b[4],b[5]),new THREE.MeshLambertMaterial({color:b[6]}));m.position.set(b[0],b[1],b[2]);m.rotation.set(b[9]||0,b[7]||0,b[8]||0);G.add(m);}
 G.rotation.y=yan?.95:.12;G.scale.setScalar(1.12);sc.add(G);gl.render(sc,kam);return gl.domElement.toDataURL();};</script>'''
open('/home/claude/yerel2/_y.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page();pg.on('pageerror',lambda e:print(e));pg.goto('http://localhost:8802/_y.html');Z=[]
    for oy in('cp','mg'):
        o=Image.new('RGBA',(9*220,440))
        for i,k in enumerate(pg.evaluate('sira("%s")'%oy)+['borsi']):
            for r in(1,0):
                o.paste(Image.open(io.BytesIO(base64.b64decode(pg.evaluate('([o,k,y])=>ciz(o,k,y)',[oy,k,r]).split(',')[1]))).convert('RGBA').resize((220,220),Image.LANCZOS),(i*220,0 if r else 220))
        o.save(f'/home/claude/kartborsa/img/yaratik-{oy}.webp',quality=86,method=6);z=Image.new('RGB',o.size,'#5a5f8a' if oy=='cp' else '#8AB0D0');z.paste(o,(0,0),o);Z.append(z)
    b.close()
W=Image.new('RGB',(1980,880));W.paste(Z[0],(0,0));W.paste(Z[1],(0,440));W.save('/home/claude/y.png')
