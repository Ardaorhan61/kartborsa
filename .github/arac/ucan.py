# uçan Borsi: 8 kanat karesi x 2 sıra (üst: yana uçuş, alt: öne bakış) -> img/borsi-uc.webp
import base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
s=open('/home/claude/kartborsa/kb-ada.js').read()
kod=s[s.index("  const goz = (x, y, z, w)"):s.index("  // ---- gerçek kart:")]
html='<body style="margin:0"><script src="/kb-three.js"></script><script>'+kod+'''
const gl=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});gl.setSize(960,960);gl.setClearColor(0,0);
const kam=new THREE.OrthographicCamera(-1.95,1.95,1.95,-1.95,.1,30);kam.position.set(0,1.9,9);kam.lookAt(0,1.2,0);
const kutu=(b)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(b[3],b[4],b[5]),new THREE.MeshLambertMaterial({color:b[6]}));m.position.set(b[0],b[1],b[2]);m.rotation.set(0,b[7]||0,b[8]||0);return m;};
window.ciz=(f,on)=>{const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#fff','#a99cc4',2.2));const g=new THREE.DirectionalLight('#fff3dc',2.3);g.position.set(-3,7,8);sc.add(g);const D=new THREE.Group(),G=new THREE.Group();
 const a=f/8*Math.PI*2,v=Math.sin(a);
 BORSI.forEach((b,i)=>{b=b.slice();if(b[6]==='#23806e'&&!on){b[2]-=.28;b[1]+=.04+.05*v;}G.add(kutu(b));});
 for(const s of [-1,1]){const k=new THREE.Group();k.position.set(s*.38,1.02,-.28);k.rotation.z=s*(.12+v*.75);k.rotation.y=s*.25;k.rotation.x=on?.75:0;k.add(kutu([s*.46,0,0,.92,.12,.62,'#e8503a']),kutu([s*.46,-.02,-.34,.7,.1,.2,'#c93a28']));const u=new THREE.Group();u.position.set(s*.92,0,0);u.rotation.z=s*(Math.sin(a-.9)*.6);u.add(kutu([s*.26,0,-.05,.52,.1,.5,'#e8503a']),kutu([s*.3,-.01,-.34,.36,.08,.18,'#c93a28']));k.add(u);G.add(k);}
 G.position.y=-1.1;D.position.y=1.1-v*.07;D.add(G);const P=new THREE.Group();P.position.y=0;
 if(on){D.rotation.y=.14;D.rotation.x=.06;}else{G.rotation.x=.0;D.rotation.order='YXZ';D.rotation.y=.82;D.rotation.x=.24;}
 sc.add(D);gl.render(sc,kam);return gl.domElement.toDataURL();};</script>'''
open('/home/claude/yerel2/_u.html','w').write(html)
N=240
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page();pg.on('pageerror',lambda e:print(e));pg.goto('http://localhost:8802/_u.html')
    o=Image.new('RGBA',(8*N,2*N))
    for r in(0,1):
        for f in range(8):
            o.paste(Image.open(io.BytesIO(base64.b64decode(pg.evaluate('([f,o])=>ciz(f,o)',[f,r]).split(',')[1]))).convert('RGBA').resize((N,N),Image.LANCZOS),(f*N,r*N))
    b.close()
o.save('/home/claude/kartborsa/img/borsi-uc.webp',quality=84,method=6)
z=Image.new('RGB',o.size,'#dfe7ee');z.paste(o,(0,0),o);z.save('/home/claude/u.png')
