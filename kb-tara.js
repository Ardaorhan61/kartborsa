/* ===== 2 Ocak 2027: Kart tarama (baştan yazıldı) =====
   Neden: eski tarama her karede bütün kataloğu SAYFANIN iş parçacığında karşılaştırıyordu (bilgisayarda kare başına ~160 ms, tanımada 0,7–3 sn; telefonda 5–10 kat uzun).
   Ekran donuyor, 9 sn'lik süre doluyor ve kart tanınmadan yazı okumaya (Tesseract) düşüyordu.
   Şimdi: bütün hesap ayrı iş parçacığında (Worker) ve yalnız düz dizilerle yapılır (OffscreenCanvas gerekmez); sayfa yalnız kameranın karesini verir.
   Akış: kare → kartın kenarları → görsel iz ile en yakın kartlar → katalog resmiyle piksel hizalaması (khKur) → karar.
   Dosya yalnız "Kart tara" açılınca iner (index.html'deki openTara). İzler: tara/izler2.json (Pokémon + Cyberpunk), tara/izler_mg.json (Magic); kart_izi.py üretir.
   Deneme: kbTara.tani(canvas,'pk') → {i,genel,adaylar,gor}. */
(function(){
'use strict';
if(window.kbTara)return;

/* ---------- motor: işçide (gerekirse sayfada) çalışır, dışarıya bağımlı değildir ---------- */
function motorKur(khKur,gonder){
  const KH=khKur(),ORAN=88/63,IZ={},FF={};let F=null,ALT=null;/* FF: kamera ve fotoğraf kareleri ayrı durur, biri diğerinin karşılaştırmasını bozmaz */
  const dct=n=>{const m=[];for(let u=0;u<8;u++){const r=new Float64Array(n);for(let x=0;x<n;x++)r[x]=Math.cos(Math.PI*(2*x+1)*u/(2*n));m.push(r);}return m;},D44=dct(44),D32=dct(32),D18=dct(18),D26=dct(26);
  const TT=new Float64Array(44*8),ff=new Float64Array(64),ss=new Float64Array(63);
  function phash(g,h,w,dy,dx,o,k){
    for(let y=0;y<h;y++)for(let v=0;v<8;v++){let s=0;const r=dx[v],b=y*w;for(let x=0;x<w;x++)s+=g[b+x]*r[x];TT[y*8+v]=s;}
    for(let u=0;u<8;u++){const r=dy[u];for(let v=0;v<8;v++){let s=0;for(let y=0;y<h;y++)s+=r[y]*TT[y*8+v];ff[u*8+v]=s;}}
    for(let i=0;i<63;i++)ss[i]=ff[i+1];ss.sort();const med=ss[31];let hi=0,lo=0;
    for(let i=0;i<64;i++){const b=i>0&&ff[i]>med?1:0;if(i<32)hi=((hi<<1)|b)>>>0;else lo=((lo<<1)|b)>>>0;}o[k]=hi;o[k+1]=lo;}
  const pc=x=>{x-=(x>>>1)&0x55555555;x=(x&0x33333333)+((x>>>2)&0x33333333);return Math.imul((x+(x>>>4))&0x0F0F0F0F,0x01010101)>>>24;};

  /* iz dosyası: id → 64 haneli onaltılık; oyunlara göre ayrı dizinler */
  const oyunOf=id=>id.startsWith('cp-')?'cp':id.startsWith('mg-')?'mg':'pk';
  async function yukle(u){const r=await fetch(u);if(!r.ok)throw new Error('Kart izleri indirilemedi ('+r.status+')');const d=(await r.json()).d||{},L={};
    const hx=c=>c<58?c-48:(c|32)-87;
    for(const id in d){const s=d[id];if(typeof s!=='string'||s.length!==64||id.startsWith('tp-'))continue;const o=oyunOf(id),q=L[o]||(L[o]={id:[],h:[]});
      q.id.push(id);for(let k=0;k<8;k++){let v=0;for(let j=0;j<8;j++)v=v*16+hx(s.charCodeAt(k*8+j));q.h.push(v>>>0);}}
    for(const o in L)IZ[o]={id:L[o].id,h:Uint32Array.from(L[o].h),n:L[o].id.length};}

  /* kare: tam boy gri + yarı boy renk düzlemleri */
  function kareAl(buf,w,h){const d=new Uint8ClampedArray(buf),G=new Float32Array(w*h),W=w>>1,H=h>>1,Y=new Float32Array(W*H),B=new Float32Array(W*H),R=new Float32Array(W*H);let patlak=0;
    for(let i=0,j=0;i<G.length;i++,j+=4)G[i]=d[j]*.299+d[j+1]*.587+d[j+2]*.114;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*2*w+x*2)*4,j=i+w*4,r=(d[i]+d[i+4]+d[j]+d[j+4])/4,g=(d[i+1]+d[i+5]+d[j+1]+d[j+5])/4,b=(d[i+2]+d[i+6]+d[j+2]+d[j+6])/4,k=y*W+x;
      Y[k]=r*.299+g*.587+b*.114;B[k]=-.168736*r-.331264*g+.5*b;R[k]=.5*r-.418688*g-.081312*b;if(r>=250&&g>=250&&b>=250)patlak++;}
    F={w,h,G,W,H,Y,B,R,S:null,patlak:patlak/(W*H),bul:null,fo:{}};}
  /* alan ortalamasıyla küçültme (toplam tablosu) */
  const toplam=(G,w,h)=>{const S=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++){let a=0;for(let x=0;x<w;x++){a+=G[y*w+x];S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+a;}}return S;};
  function kucult(S,w,h,x0,y0,sw,sh,W,H){const o=new Float32Array(W*H),n=w+1,X=[],P=[];
    for(let i=0;i<=W;i++){const u=Math.max(0,Math.min(w,x0+sw*i/W));X.push(u|0);P.push(u-(u|0));}
    const sat=y=>{const v=Math.max(0,Math.min(h,y0+sh*y/H)),b=v|0,f=v-b,c=Math.min(h,b+1),r=new Float64Array(W+1);
      for(let i=0;i<=W;i++){const a=X[i],p=P[i],q=Math.min(w,a+1);r[i]=(S[b*n+a]*(1-p)+S[b*n+q]*p)*(1-f)+(S[c*n+a]*(1-p)+S[c*n+q]*p)*f;}r.v=v;return r;};
    let once=sat(0);for(let y=0;y<H;y++){const al=sat(y+1),dy=Math.max(1e-6,al.v-once.v);for(let x=0;x<W;x++){const dx=Math.max(1e-6,(X[x+1]+P[x+1])-(X[x]+P[x]));o[y*W+x]=(al[x+1]-al[x]-once[x+1]+once[x])/(dx*dy);}once=al;}
    return o;}
  const ST=()=>F.S||(F.S=toplam(F.G,F.w,F.h));

  /* kesimin izi: [x,y,w,h,açı] tam boy piksel */
  const g1=new Float64Array(44*32),g2=new Float64Array(44*32),g3=new Float64Array(44*32),alt=new Float64Array(18*26);
  function iz(r,o){const W=F.W,H=F.H,t=(r[4]||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t),cw=r[2]/2,ch=r[3]/2,cx=(r[0]+r[2]/2)/2-.5,cy=(r[1]+r[3]/2)/2-.5,ax=cw*c/128,ay=cw*s/128,bx=-ch*s/176,by=ch*c/176;
    for(let Y=0;Y<44;Y++)for(let X=0;X<32;X++){let a=0,b=0,e=0;
      for(let y=0;y<4;y++){const v=Y*4+y-87.5;for(let x=0;x<4;x++){const u=X*4+x-63.5,px=Math.round(cx+u*ax+v*bx),py=Math.round(cy+u*ay+v*by);
        if(px<0||py<0||px>=W||py>=H){a+=128;continue;}const k=py*W+px;a+=F.Y[k];b+=F.B[k];e+=F.R[k];}}
      const k=Y*32+X;g1[k]=a/16;g2[k]=b/16;g3[k]=e/16;}
    for(let y=0;y<18;y++)for(let x=0;x<26;x++)alt[y*26+x]=g1[(y+4)*32+x+3];
    phash(g1,44,32,D44,D32,o,0);phash(alt,18,26,D18,D26,o,2);phash(g2,44,32,D44,D32,o,4);phash(g3,44,32,D44,D32,o,6);}

  /* kartın kenarları: gri küçük resimde eğimli çizgi çiftleri → [x,y,w,h,açı] (verilen bölgede) */
  function kartBul(x0,y0,bw,bh){
    const s=300/Math.max(bw,bh),w=Math.max(8,Math.round(bw*s)),h=Math.max(8,Math.round(bh*s)),G0=kucult(ST(),F.w,F.h,x0,y0,bw,bh,w,h),G=new Float32Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=x?-1:0,b=x<w-1?1:0,c=y?-w:0,d=y<h-1?w:0,i=y*w+x;G[i]=(G0[i]*4+(G0[i+a]+G0[i+b]+G0[i+c]+G0[i+d])*2+G0[i+a+c]+G0[i+b+c]+G0[i+a+d]+G0[i+b+d])/16;}
    const M=new Float32Array(w*h),E=[];let top=0;const gx=new Float32Array(w*h),gy=new Float32Array(w*h);
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,a=G[i-w-1],b=G[i-w],c=G[i-w+1],d=G[i-1],f=G[i+1],g=G[i+w-1],k=G[i+w],l=G[i+w+1];
      const sx=(c+2*f+l)-(a+2*d+g),sy=(g+2*k+l)-(a+2*b+c);gx[i]=sx;gy[i]=sy;top+=M[i]=Math.sqrt(sx*sx+sy*sy);}
    const esik=Math.max(top/(w*h)*2,18);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(M[i]>=esik)E.push(x,y,gx[i],gy[i]);}
    /* kenar haritası bir piksel genişletilir: kenar denetimi tek bakışta */
    const K=new Uint8Array(w*h);for(let i=0;i<E.length;i+=4){const p=E[i+1]*w+E[i];for(let a=-w;a<=w;a+=w)for(let b=-1;b<=1;b++)K[p+a+b]=1;}
    const aday=[],o=w+h,U=new Float32Array(2*o),V=new Float32Array(2*o);
    const tepe=A=>{const p=[];for(let i=2;i<A.length-2;i++){const v=A[i-1]+A[i]+A[i+1];if(v>4&&v>=A[i-2]+A[i-1]+A[i]&&v>=A[i]+A[i+1]+A[i+2])p.push([i-o,v]);}return p.sort((q,r)=>r[1]-q[1]).slice(0,9).sort((q,r)=>q[0]-r[0]);};
    for(let ad=-16;ad<=16;ad+=2){const a=ad*Math.PI/180,co=Math.cos(a),si=Math.sin(a);U.fill(0);V.fill(0);
      for(let i=0;i<E.length;i+=4){const x=E[i],y=E[i+1],p=Math.abs(E[i+2]*co+E[i+3]*si),q=Math.abs(-E[i+2]*si+E[i+3]*co);if(p>q*1.6)U[Math.round(x*co+y*si)+o]++;else if(q>p*1.6)V[Math.round(-x*si+y*co)+o]++;}
      const pu=tepe(U),pv=tepe(V),en=Math.min(w,h)*.2;
      for(let i=0;i<pu.length;i++)for(let j=i+1;j<pu.length;j++){const u1=pu[i][0],u2=pu[j][0],cw=u2-u1;if(cw<en)continue;
        for(let k=0;k<pv.length;k++)for(let l=k+1;l<pv.length;l++){const v1=pv[k][0],v2=pv[l][0],ch=v2-v1,or=cw/ch;if(or<.6||or>.84)continue;
          let say=0,tp=0;const yan=(ua,va,ub,vb)=>{const n=Math.max(8,Math.round(Math.hypot(ub-ua,vb-va)/2.5));let s2=0;for(let t=0;t<=n;t++){const uu=ua+(ub-ua)*t/n,vv=va+(vb-va)*t/n,X=Math.round(uu*co-vv*si),Y=Math.round(uu*si+vv*co);if(X>0&&Y>0&&X<w-1&&Y<h-1&&K[Y*w+X])s2++;}tp+=n+1;say+=s2;return s2/(n+1);};
          const a1=yan(u1,v1,u2,v1);if(a1<.25)continue;const a2=yan(u1,v2,u2,v2);if(a2<.25||a1+a2<.8)continue;yan(u1,v1,u1,v2);yan(u2,v1,u2,v2);
          const des=say/tp;if(des<.5)continue;aday.push({p:des*(.7+.3*Math.min(1,cw*ch/(w*h*.35))),u1,u2,v1,v2,co,si,ad});}}}
    aday.sort((p,q)=>q.p-p.p);const sec=[];
    for(const e of aday){const uc=(e.u1+e.u2)/2,vc=(e.v1+e.v2)/2,cx=(uc*e.co-vc*e.si)/s+x0,cy=(uc*e.si+vc*e.co)/s+y0,cw=(e.u2-e.u1)/s,ch=(e.v2-e.v1)/s;
      if(sec.some(z=>Math.hypot(z.cx-cx,z.cy-cy)<cw*.05&&Math.abs(z.cw/cw-1)<.07))continue;sec.push({cx,cy,cw,r:[cx-cw/2,cy-ch/2,cw,ch,e.ad],p:e.p});if(sec.length>=6)break;}
    return sec;}

  const o8=new Uint32Array(8);
  /* bütün izlerle karşılaştır; en[] kart başına en iyi uzaklık (x4), ek[] hangi kesim */
  function ara(I,A,r,k,en,ek){iz(r,o8);const h=I.h,[a,b,c,d,e,f,g,l]=o8,n=A?A.length:I.n;let m=65535;
    for(let q=0;q<n;q++){const i=A?A[q]:q,o=i*8;let t=(pc(h[o]^a)+pc(h[o+1]^b)+pc(h[o+2]^c)+pc(h[o+3]^d))*2;if(t>=en[i]&&t>=m)continue;
      t+=(pc(h[o+4]^e)+pc(h[o+5]^f)+pc(h[o+6]^g)+pc(h[o+7]^l))*2;if(t<en[i]){en[i]=t;ek[i]=k;}if(t<m)m=t;}return m;}
  function enYakin(I,A,en,ek,kes,kac){const n=A?A.length:I.n,S=[];let esik=1e9;
    for(let q=0;q<n;q++){const i=A?A[q]:q,t=en[i];if(t>=esik)continue;let j=S.length;S.push(0);while(j&&en[S[j-1]]>t){S[j]=S[j-1];j--;}S[j]=i;if(S.length>kac){S.pop();}if(S.length===kac)esik=en[S[kac-1]];}
    return S.map(i=>({id:I.id[i],d:en[i]/4,k:kes[ek[i]]}));}
  function kalite(){const w=126,h=176,L=kucult(ST(),F.w,F.h,0,0,F.w,F.h,w,h);let top=0,s=0,s2=0,n=0;for(const v of L)top+=v;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,v=4*L[i]-L[i-1]-L[i+1]-L[i-w]-L[i+w];s+=v;s2+=v*v;n++;}
    return {ort:top/(w*h),yansima:F.patlak,netlik:s2/n-(s/n)**2};}
  const ALTD=I=>{if(!ALT)return null;if(ALT.I!==I){ALT.I=I;const k=new Set(ALT.id);ALT.d=[];I.id.forEach((x,i)=>{if(k.has(x))ALT.d.push(i);});}return ALT.d;};

  function bak(oyun,derin){const I=IZ[oyun];if(!I||!I.n)return {liste:[],bulunan:0,q:kalite()};const A=ALTD(I),n=I.n,en=new Uint16Array(n).fill(65535),ek=new Uint16Array(n),kes=[],sk=[];
    const t=r=>{kes.push(r);sk.push(ara(I,A,r,kes.length-1,en,ek));};
    const ince=([x,y,w,h,a],gen)=>{const cx=x+w/2,cy=y+h/2;for(const f of gen?[.94,.97,1,1.03,1.06]:[.965,1,1.035])for(const d of gen?[-3,-1.5,0,1.5,3]:[-2,0,2])if(f!==1||d)t([cx-w*f/2,cy-h*f/2,w*f,h*f,a+d]);
      for(const [p,q] of [[-.02,0],[.02,0],[0,-.02],[0,.02]])t([x+p*w,y+q*h,w,h,a]);};
    const B=F.bul=F.bul||kartBul(0,0,F.w,F.h);for(const b of B.slice(0,derin?6:4))t(b.r);
    const or=63/88;let bw=F.w,bh=F.h;if(bw/bh>or)bw=bh*or;else bh=bw/or;const ort=(k,a=0)=>[(F.w-bw*k)/2,(F.h-bh*k)/2,bw*k,bh*k,a];
    for(const k of derin?[1,.95,.9,.85,.8,.75,.7,.65,.6,.5]:[.98,.9,.82,.74,.66])t(ort(k));
    const enIyi=m=>sk.map((v,k)=>[v,k]).sort((p,q)=>p[0]-q[0]).slice(0,m).map(x=>kes[x[1]]);
    for(const r of enIyi(derin?3:2))ince(r,derin);
    /* ters tutulan kart */
    if(Math.min(...sk)>26*4){const k0=sk.length;for(const b of B.slice(0,2))t([...b.r.slice(0,4),b.r[4]+180]);t(ort(.9,180));t(ort(.78,180));let m=k0;for(let k=k0;k<sk.length;k++)if(sk[k]<sk[m])m=k;if(sk[m]<30*4)ince(kes[m]);}
    return {liste:enYakin(I,A,en,ek,kes,derin?40:24),bulunan:B.length,q:kalite()};}

  /* ---------- piksel hizalaması ---------- */
  const REF=new Map();
  function sablonEkle(id,G){const L={},GR={384:G};REF.delete(id);const yari=W=>{if(GR[W])return GR[W];const g=yari(W*2),w=W*2,H=Math.round(W*ORAN),h=Math.round(w*ORAN),o=new Float32Array(W*H);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=Math.min(h-2,y*2)*w+x*2;o[y*W+x]=(g[i]+g[i+1]+g[i+w]+g[i+w+1])/4;}return GR[W]=o;};
    REF.set(id,{al(W){if(L[W])return L[W];const H=Math.round(W*ORAN),N=KH.norm(yari(W),W,H,Math.max(3,Math.round(W/16))),J=new Float32Array(W*H*8),A=Array.from({length:8},()=>new Float64Array(8)),v8=new Float64Array(8);
      for(let Y=1;Y<H-1;Y++){const y=((Y+.5)/H-.5)*ORAN;for(let X=1;X<W-1;X++){const x=(X+.5)/W-.5,i=Y*W+X,gx=(N[i+1]-N[i-1])*W/2,gy=(N[i+W]-N[i-W])*W/2,k=i*8;
        v8[0]=gx*x;v8[1]=gx*y;v8[2]=gx;v8[3]=gy*x;v8[4]=gy*y;v8[5]=gy;v8[6]=-(gx*x*x+gy*x*y);v8[7]=-(gx*x*y+gy*y*y);
        for(let a=0;a<8;a++){const v=J[k+a]=v8[a];if(v){const s=A[a];for(let b=a;b<8;b++)s[b]+=v*v8[b];}}}}
      for(let a=0;a<8;a++)for(let b=0;b<a;b++)A[a][b]=A[b][a];return L[W]={W,H,N,J,A};}});
    while(REF.size>28)REF.delete(REF.keys().next().value);}
  const foto=en=>({al(W){const s=Math.min(1,W*1.15/en),w=Math.max(8,Math.round(F.w*s)),h=Math.max(8,Math.round(F.h*s)),a=w+'x'+h;return F.fo[a]||(F.fo[a]={G:w===F.w?F.G:kucult(ST(),F.w,F.h,0,0,F.w,F.h,w,h),w,h,s:w/F.w});}});
  function dogrula(adaylar){const s=[];let ilk=null,fo=null;
    for(const a of adaylar){const T=REF.get(a.id);if(!T)continue;let r;
      if(ilk)r=KH.hizala(fo,T,ilk,[96,192]);
      if(!r||r.skor<.45){const bas=[a.k,...(F.bul||[]).slice(0,3).map(b=>a.k&&Math.abs(a.k[4])>90?[...b.r.slice(0,4),b.r[4]+180]:b.r)].filter(Boolean);let en=null;
        for(const k of bas){const f=foto(k[2]),y=KH.hizala(f,T,KH.kesimden(k),[48],10);if(!en||y.skor>en.skor)en={...y,f};if(en.skor>.78)break;}
        if(!en)continue;const y=KH.bul(en.f,T,en.M,[96,192]);if(!r||y.skor>r.skor){r=y;if(y.skor>.5){ilk=y.M;fo=en.f;}else if(!fo)fo=en.f;}r.f=en.f;}
      s.push({id:a.id,T,M:r.M,f:r.f||fo,genel:r.skor});}
    if(!s.length)return [];s.sort((a,b)=>b.genel-a.genel);const iyi=s.filter(x=>x.genel>s[0].genel-.3).slice(0,5),W=384,H=Math.round(W*ORAN);
    if(s[0].genel>=.3&&iyi.length>1){
      for(const x of iyi){const r=KH.hizala(x.f,x.T,x.M,[384]);x.M=r.M;x.genel=r.skor;const f=x.f.al(W),d=1/W,G=new Float32Array(W*H),M=x.M;
        for(let Y=0;Y<H;Y++){const y=((Y+.5)/H-.5)*ORAN;for(let X=0;X<W;X++){const q=(X+.5)*d-.5,z=M[6]*q+M[7]*y+M[8];let u=(M[0]*q+M[1]*y+M[2])/z*f.s-.5,v=(M[3]*q+M[4]*y+M[5])/z*f.s-.5;u=u<0?0:u>f.w-1.001?f.w-1.001:u;v=v<0?0:v>f.h-1.001?f.h-1.001:v;
          const a=u|0,b=v|0,p=u-a,t=v-b,i=b*f.w+a;G[Y*W+X]=(f.G[i]*(1-p)+f.G[i+1]*p)*(1-t)+(f.G[i+f.w]*(1-p)+f.G[i+f.w+1]*p)*t;}}
        x.I=KH.norm(G,W,H,24);x.N=x.T.al(W).N;}
      for(const x of iyi)x.fark=Math.min(...iyi.filter(y=>y!==x).map(y=>{const m=new Float32Array(W*H);let n=0;for(let i=0;i<m.length;i++){const d=Math.abs(x.N[i]-y.N[i]);if(d>.9){m[i]=Math.min(2,d);n++;}}
        return n<60?0:KH.ncc(x.I,x.N,W,H,m)-KH.ncc(y.I,y.N,W,H,m);}));
      iyi.sort((a,b)=>b.fark-a.fark);}
    else for(const x of iyi)x.fark=1;
    return [...iyi,...s.filter(x=>!iyi.includes(x))].map(x=>({id:x.id,genel:x.genel,fark:x.fark,M:Array.from(x.M)}));}

  /* yan yana birden çok kart: kare bütün ve dört parça halinde aranır */
  function coklu(oyun){const I=IZ[oyun];if(!I||!I.n)return {gruplar:[],q:kalite()};const A=ALTD(I),W=F.w,H=F.h,hep=[...kartBul(0,0,W,H)],ow=W*.6,oh=H*.6;
    for(const [x,y] of [[0,0],[W-ow,0],[0,H-oh],[W-ow,H-oh]])hep.push(...kartBul(x,y,ow,oh));
    const ort=(a,b)=>{const i=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));return i/Math.min(a[2]*a[3],b[2]*b[3]);};
    hep.sort((a,b)=>b.p-a.p);const tek=[];for(const k of hep){if(!tek.some(z=>Math.hypot(z.cx-k.cx,z.cy-k.cy)<k.cw*.05&&Math.abs(z.cw/k.cw-1)<.07))tek.push(k);if(tek.length>=34)break;}
    /* hangi çerçevenin gerçekten kart olduğuna kenar değil, iz karar verir: önce en iyi uyanlar yerleşir, üst üste binenler atılır */
    const en=new Uint16Array(I.n),ek=new Uint16Array(I.n);for(const k of tek){en.fill(65535);k.d=ara(I,A,k.r,0,en,ek);}
    tek.sort((a,b)=>a.d-b.d);const c=[];for(const g of tek){if(g.d>32*4||c.length>=9)break;if(c.some(z=>ort(z.r,g.r)>.3))continue;en.fill(65535);const kes=[g.r];let m=ara(I,A,g.r,0,en,ek),mk=0;
      const t=r=>{kes.push(r);const v=ara(I,A,r,kes.length-1,en,ek);if(v<m){m=v;mk=kes.length-1;}};
      const [x,y,w,h,a]=g.r,cx=x+w/2,cy=y+h/2;for(const f of [.97,1.03])t([cx-w*f/2,cy-h*f/2,w*f,h*f,a]);for(const q of [-2,2])t([x,y,w,h,a+q]);
      c.push({r:kes[mk],liste:enYakin(I,A,en,ek,kes,8).map(z=>({id:z.id,d:z.d}))});}
    return {gruplar:c,q:kalite()};}

  return async m=>{try{let r=true;
      if(m.tur==='yukle')await yukle(m.u);
      else if(m.tur==='alt')ALT=m.id?{id:m.id}:null;
      else if(m.tur==='sablon')sablonEkle(m.id,m.G);
      else{const yer=m.yer||'kam';if(m.buf){kareAl(m.buf,m.w,m.h);FF[yer]=F;}else F=FF[yer];r=m.tur==='bak'?bak(m.oyun,m.derin):m.tur==='dogrula'?dogrula(m.aday):coklu(m.oyun);}
      gonder({no:m.no,r});}catch(e){gonder({no:m.no,hata:String(e&&e.message||e)});}};}

/* ---------- işçi bağlantısı ---------- */
let is=null,no=0;const B=new Map(),cevapla=d=>{const b=B.get(d.no);if(!b)return;B.delete(d.no);d.hata?b[1](new Error(d.hata)):b[0](d.r);};
function motor(){if(is)return is;const sayfada=()=>{const f=motorKur(khKur,cevapla);return is=(m)=>setTimeout(()=>f(m),0);};
  try{const w=new Worker(URL.createObjectURL(new Blob(['const f=('+motorKur+')('+khKur+',(d)=>postMessage(d));onmessage=e=>f(e.data);'],{type:'text/javascript'})));
    w.onmessage=e=>cevapla(e.data);
    w.onerror=e=>{console.warn('tarama işçisi',e&&e.message);for(const b of B.values())b[1](new Error('Tarama motoru durdu'));B.clear();for(const k in YUK)delete YUK[k];VAR.clear();altSon=null;sayfada();};
    is=(m,t)=>w.postMessage(m,t||[]);}catch(e){sayfada();}
  return is;}
const sor=(m,t)=>new Promise((ok,h)=>{const n=++no;B.set(n,[ok,h]);motor()({...m,no:n},t);});
const YUK={},dosyaOf=o=>o==='mg'?'tara/izler_mg.json':'tara/izler2.json',mutlak=u=>new URL(window.veriYolu?window.veriYolu(u):u,location.origin+'/').href;
/* izleri işçi indirir ve açar; katalog bu sırada hazır olmalı (kart kimliği → kart) */
function hazirla(oyun){const d=dosyaOf(oyun);return YUK[d]||(YUK[d]=(async()=>{const iz=sor({tur:'yukle',u:mutlak(d)});iz.catch(()=>{});
    if(oyun==='mg'){if(!mgVarMi()&&!await mgYukle())throw new Error('Magic kataloğu açılamadı');}else{await window.__katalog;await window.__ikinciDil;}
    await iz;return true;})().catch(e=>{delete YUK[d];throw e;}));}
let altSon=null;const altKur=k=>{const s=k?k.join():null;if(s===altSon)return;altSon=s;sor({tur:'alt',id:k}).catch(()=>{});};
function pikseller(cv){const d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height);return {buf:d.data.buffer,w:cv.width,h:cv.height};}
const kartNo=id=>{const i=BYID[id];return i===undefined?null:i;};
const cevir=l=>{const o=[];for(const x of l){const i=kartNo(x.id);if(i!=null)o.push({...x,i});}return o;};
async function bak(cv,oyun,derin,yer){const p=pikseller(cv),r=await sor({tur:'bak',oyun,derin,yer,...p},[p.buf]);r.liste=cevir(r.liste);return r;}
async function cokluBak(cv,oyun){const p=pikseller(cv),r=await sor({tur:'coklu',oyun,...p},[p.buf]);for(const g of r.gruplar)g.liste=cevir(g.liste);return r;}
/* katalog resmi → 384 px gri; işçide saklanır */
const VAR=new Map();
function sablon(i){const c=CAT.cards[i],id=c[14];if(VAR.has(id)){const v=VAR.get(id);VAR.delete(id);VAR.set(id,v);return v;}
  const p=(async()=>{const im=await KH.resim(c);if(!im)return false;const G=KH.gri(im,384,536);await sor({tur:'sablon',id,G},[G.buffer]);return true;})().catch(()=>false);
  VAR.set(id,p);p.then(x=>{if(!x)VAR.delete(id);});while(VAR.size>24)VAR.delete(VAR.keys().next().value);return p;}
const sure=(p,ms,d)=>Promise.race([p,new Promise(r=>setTimeout(r,ms,d))]);
/* son bakılan karede adayları katalog resimleriyle karşılaştır → {i, genel, adaylar, eslesti} */
async function dogrula(liste,kac=6,yer){const ilk=liste[0];if(!ilk)return {i:null,adaylar:[]};const ad=liste.filter(x=>x.d<=ilk.d+9).slice(0,kac),h=await Promise.all(ad.map(x=>sure(sablon(x.i),6000,false)));
  const var_=ad.filter((x,k)=>h[k]),yok=ad.filter((x,k)=>!h[k]&&x.d<=ilk.d+4),r=var_.length?cevir(await sor({tur:'dogrula',yer,aday:var_.map(x=>({id:x.id,k:x.k}))})):[],b=r[0];
  if(!b){/* hiçbir resim açılamadı: iz çok yakın ve rakipsizse yine kabul edilir */const s=liste.find(x=>x.d>ilk.d&&x.i!==ilk.i);return ilk.d<=13&&(!s||s.d>=ilk.d+8)?{i:ilk.i,guclu:true,genel:0,adaylar:[ilk.i],eslesti:true,kes:ilk.k}:{i:null,genel:0,adaylar:ilk.d<=22?ad.filter(x=>x.d<=ilk.d+3).slice(0,4).map(x=>x.i):[],eslesti:false};}
  /* guclu: tek karede kabul; yalnız emin: kamerada iki karede aynı sonuç istenir (yanlış baskı seçilmesin) */
  const enG=Math.max(...r.map(x=>x.genel)),guclu=!yok.length&&b.genel>=.74&&b.fark>=.12,emin=guclu||!yok.length&&(b.genel>=.7&&b.fark>=.1||b.genel>=.45&&b.fark>=.18&&b.genel>=enG-.02),k=(ad.find(x=>x.i===b.i)||ilk).k;
  return {i:emin?b.i:null,guclu,genel:b.genel,fark:b.fark,kes:k,eslesti:b.genel>=.45,adaylar:emin?[b.i]:b.genel>=.45?[...r.filter(x=>x.genel>b.genel-.2).map(x=>x.i),...yok.map(x=>x.i)].slice(0,4):[]};}
/* tek resim: önce hızlı, olmazsa ayrıntılı arama (fotoğraftan tara ve ilan orijinallik kontrolü) */
function kareYap(src,en=1100){const k=Math.min(1,en/Math.max(src.width,src.height)),c=document.createElement('canvas');c.width=Math.max(2,Math.round(src.width*k)&~1);c.height=Math.max(2,Math.round(src.height*k)&~1);const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);c._k=k;return c;}
async function tani(src,oyun){await hazirla(oyun);const cv=kareYap(src);let g=await bak(cv,oyun,false,'foto'),t=g.liste.length&&g.liste[0].d<=40?await dogrula(g.liste,6,'foto'):{i:null,adaylar:[]};
  if(t.i==null){const g2=await bak(cv,oyun,true,'foto'),t2=g2.liste.length&&g2.liste[0].d<=42?await dogrula(g2.liste,8,'foto'):t;if(t2.i!=null||(t2.genel||0)>(t.genel||0)){t=t2;g=g2;}}
  const k=t.kes||(g.liste[0]&&g.liste[0].k);return {...t,gor:{liste:g.liste,kesim:k?[k[0]/cv._k,k[1]/cv._k,k[2]/cv._k,k[3]/cv._k,k[4]>90?k[4]-180:k[4]]:null}};}

/* ---------- görünüm ---------- */
const st=document.createElement('style');st.textContent=`
.trB{display:flex;align-items:center;gap:10px;margin-bottom:10px}.trB h2{margin:0;flex:1;font-size:22px}
.trM{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--panel2);margin:0 auto 12px;max-width:440px}
.trM button{flex:1;min-height:42px;border:0;border-radius:10px;background:none;color:var(--text);font:600 14.5px/1.15 inherit;font-family:inherit;cursor:pointer;padding:0 6px;box-shadow:none}
.trM button[aria-pressed=true]{background:var(--accent);color:#17120f}
.trG{display:grid;gap:14px}
.trK{position:relative;width:min(100%,calc((100dvh - 250px)*63/88),460px);min-width:min(100%,230px);aspect-ratio:63/88;margin:0 auto;border-radius:16px;overflow:hidden;background:#0b0d12;touch-action:manipulation;isolation:isolate}
.trK.genis{aspect-ratio:3/4;width:min(100%,calc((100dvh - 250px)*3/4),620px)}
.trK video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.trK .ks{position:absolute;inset:4%;pointer-events:none;--r:rgba(255,255,255,.85);transition:--r .2s}
.trK .ks i{position:absolute;width:15%;height:11%;border:4px solid var(--r);transition:border-color .18s}
.trK .ks i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0;border-radius:12px 0 0}.trK .ks i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0;border-radius:0 12px 0 0}
.trK .ks i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0;border-radius:0 0 0 12px}.trK .ks i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0;border-radius:0 0 12px}
.trK .ks.yakin{--r:#ffd23f}.trK .ks.tamam{--r:#22c55e}.trK.genis .ks{opacity:.35}
.trK .kt{position:absolute;inset:0;pointer-events:none}
.trK .kt>div{position:absolute;left:0;top:0;border:3px solid var(--r);border-radius:8px;transition:transform .16s linear,width .16s linear,height .16s linear}
.trK .kt b{position:absolute;left:-3px;top:-25px;max-width:200%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;padding:2px 7px;border-radius:6px;background:var(--r);color:#06240f}
.trK .dr{position:absolute;left:10px;right:10px;bottom:10px;z-index:1;padding:9px 12px;border-radius:12px;background:rgba(8,10,18,.82);color:#fff;font-size:14.5px;line-height:1.35;text-align:center;pointer-events:none}
.trK .dr.hata{background:#8f1d16}.trK .dr.iyi{background:#0f6b34}
.trK .ar{position:absolute;right:8px;top:8px;z-index:2;display:flex;flex-direction:column;gap:8px}
.trK .ar button{width:44px;height:44px;min-height:0;padding:0;border:0;border-radius:50%;background:rgba(8,10,18,.62);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:none}.trK .ar button[aria-pressed=true]{background:#ffd23f;color:#17120f}.trK .ar svg{width:21px;height:21px}
.trK .od{position:absolute;width:58px;height:58px;margin:-29px 0 0 -29px;border:2px solid #fff;border-radius:50%;pointer-events:none;opacity:0;transition:opacity .4s}
.trK .yk{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;padding:20px 20px 70px;text-align:center;color:#fff;background:#0b0d12}.trK .yk[hidden]{display:none}.trK .yk p{margin:0;max-width:34ch;line-height:1.45}
.trZ{display:flex;align-items:center;gap:10px;width:min(100%,460px);margin:10px auto 0}.trZ[hidden]{display:none}.trZ input{flex:1}
.trF{display:flex;justify-content:center;margin-top:10px}
.trR{animation:trG .22s ease-out}.trS{display:flex;gap:14px;align-items:flex-start}@keyframes trG{from{transform:translateY(10px);opacity:0}}
.trS .rs{width:104px;flex:none;cursor:pointer}.trS .f{font-size:26px;font-weight:800;margin:6px 0 2px}.trD{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.trD .btn{min-height:42px;flex:1 1 auto}
.trO{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}.trO button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font-size:13px;line-height:1.3;border-radius:10px;padding:4px}.trO button:focus-visible{outline:3px solid var(--accent)}
.trL{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}.trL .mn{width:46px;flex:none;cursor:pointer}.trL .ad{flex:1;min-width:0}.trL .ad b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.trL select{font-size:13px;padding:3px 6px;width:auto;max-width:160px;min-height:0}.trL .sy{display:flex;align-items:center;gap:4px}.trL .sy button{width:38px;height:38px;min-height:0;padding:0;justify-content:center}
.trA{display:grid;gap:10px;margin-top:10px}.trA label{display:flex;gap:10px;align-items:center}.trA label select{flex:1;min-width:0}.trA input[type=checkbox]{width:20px;height:20px;margin:0;flex:none;accent-color:var(--accent)}
@media (min-width:860px){.trG{grid-template-columns:minmax(0,1fr) minmax(300px,400px);align-items:start}.modal>.card:has(.trG){max-width:960px}}
@media (max-width:760px){.trK{border-radius:12px}.trK,.trK.genis{width:min(100%,calc((100dvh - 262px)*63/88))}.trK.genis{width:min(100%,calc((100dvh - 262px)*3/4))}}
@media (prefers-reduced-motion:reduce){.trR{animation:none}.trK *{transition:none!important}}`;document.head.append(st);
const IK={fener:'<path d="M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12zM6 6h12M12 12v1"/>',cevir:'<path d="M20 11A8 8 0 0 0 6 5.300L3 8M3 3v5h5M4 13a8 8 0 0 0 14 5.700l3-2.700M21 21v-5h-5"/>',ses:'<path d="M11 5 6 9H2v6h4l5 4zM15.500 8.500a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',sessiz:'<path d="M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>'};
const ik=n=>{const t=document.createElement('template');t.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IK[n]+'</svg>';return t.content.firstChild;};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
let oturum=0;

function ac(){
  const b=$('#modalBody');b.innerHTML='';taraKamDurdur();const ben=++oturum;
  try{TARA_SES=TARA_SES||new (window.AudioContext||window.webkitAudioContext)();if(TARA_SES.state==='suspended')TARA_SES.resume();}catch(e){}
  const oyun=taraSimdi(),oyunAdi={pk:'Pokémon',cp:'Cyberpunk TCG',mg:'Magic: The Gathering'}[oyun],SERI_K='kb_tara_seri_'+oyun,SET_K='kb_tara_set_'+oyun;
  let hazir=false,motorHata=null;
  let mod=taraAyarOku('kb_tara_mod','tek');if(mod==='seri'&&taraAyarOku('kb_tara_coklu','0')==='1')mod='coklu';if(!['tek','seri','coklu'].includes(mod))mod='tek';
  let vDurum=TARA_DURUMLAR.includes(taraAyarOku('kb_tara_durum',''))?taraAyarOku('kb_tara_durum',''):'Near Mint';
  let seri=taraDepoOku(SERI_K).filter(x=>x&&typeof x.id==='string'&&x.n>0),geriAl=[],kilitSet=null;
  const acik=()=>ben===oturum&&document.body.contains(video)&&$('#modal').classList.contains('on')&&taraSimdi()===oyun;
  const birak=()=>{taraKamDurdur();};

  /* kamera alanı */
  const video=el('video',{playsinline:'',muted:'',autoplay:'','aria-label':'Kamera'});video.muted=true;
  const cer=el('div',{class:'ks'},el('i'),el('i'),el('i'),el('i')),kat=el('div',{class:'kt'}),durumEl=el('div',{class:'dr',role:'status','aria-live':'polite'}),odak=el('div',{class:'od'}),ykYazi=el('p'),ykBtn=el('button',{class:'btn',type:'button'},'Yeniden dene'),yk=el('div',{class:'yk',hidden:''},ykYazi,ykBtn);
  let sonYazi='';const durum=(t,s)=>{const k=(s||'')+t;if(k===sonYazi)return;sonYazi=k;durumEl.className='dr'+(s?' '+s:'');durumEl.textContent=t;},hata=t=>durum(t,'hata');
  let rz=0;const renk=d=>{clearTimeout(rz);cer.className='ks'+(d?' '+d:'');if(d==='tamam')rz=setTimeout(()=>renk(''),900);};
  const kutuCiz=l=>{while(kat.childElementCount>l.length)kat.lastChild.remove();l.forEach(({r,renk:c,yazi},n)=>{let k=kat.children[n];if(!k){k=el('div',{},el('b'));kat.append(k);}k.style.cssText='--r:'+c+';width:'+r[2].toFixed(0)+'px;height:'+r[3].toFixed(0)+'px;transform:translate('+r[0].toFixed(0)+'px,'+r[1].toFixed(0)+'px) rotate('+(((r[4]||0)+90)%180-90).toFixed(1)+'deg)';const e=k.firstChild;if(e.textContent!==(yazi||''))e.textContent=yazi||'';e.style.display=yazi?'':'none';});};
  const ara=(ic,ad,f)=>{const x=el('button',{type:'button',title:ad,'aria-label':ad,onclick:e=>{e.stopPropagation();f(x);}});x.append(ik(ic));return x;};
  const izKanal=()=>TARA.stream&&TARA.stream.getVideoTracks()[0];
  let fener=false,odakVar=false,kams=[],kamNo=-1;
  const fenerB=ara('fener','Fener',async x=>{const t=izKanal();if(!t)return;try{fener=!fener;await t.applyConstraints({advanced:[{torch:fener}]});}catch(e){fener=false;toast('Bu cihazda fener açılamıyor');}x.setAttribute('aria-pressed',String(fener));});
  const cevirB=ara('cevir','Kamerayı değiştir',()=>{if(kams.length<2)return;kamNo=(kamNo+1)%kams.length;kameraAc(kams[kamNo].deviceId);});
  const sesB=ara(taraSesAcik()?'ses':'sessiz','Ses ve titreşim',x=>{const a=!taraSesAcik();taraAyarYaz('kb_tara_ses',a?'1':'0');x.replaceChildren(ik(a?'ses':'sessiz'));if(a)taraBip();});
  fenerB.style.display=cevirB.style.display='none';
  const kutu=el('div',{class:'trK'},video,cer,kat,odak,durumEl,yk,el('div',{class:'ar'},fenerB,cevirB,sesB));
  const zoom=el('input',{type:'range',min:'1',max:'1',step:'0.1','aria-label':'Yakınlaştır'}),zoomK=el('div',{class:'trZ',hidden:''},el('span',{class:'small',text:'Yakınlaştır'}),zoom);
  zoom.addEventListener('input',()=>{const t=izKanal();if(t)t.applyConstraints({advanced:[{zoom:+zoom.value}]}).catch(()=>{});});
  kutu.addEventListener('click',async e=>{if(!yk.hidden)return;const r=kutu.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,t=izKanal();if(!t)return;if(video.paused)video.play().catch(()=>{});if(!odakVar)return;
    odak.style.left=x*100+'%';odak.style.top=y*100+'%';odak.style.opacity='1';setTimeout(()=>{odak.style.opacity='0';},600);
    try{await t.applyConstraints({advanced:[{focusMode:'single-shot',pointsOfInterest:[{x,y}]}]});setTimeout(()=>t.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{}),2500);}catch(_){t.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});}});
  const NEDEN={NotAllowedError:'Kamera izni kapalı. Adres çubuğundaki kilit ya da ayar simgesine dokun, Kamera → İzin ver de ve yeniden dene.',NotFoundError:'Bu cihazda kamera bulunamadı. Aşağıdaki “Fotoğraftan tara” ile kart fotoğrafı seçebilirsin.',NotReadableError:'Kamerayı şu an başka bir uygulama kullanıyor. Onu kapatıp yeniden dene.'};
  NEDEN.SecurityError=NEDEN.PermissionDeniedError=NEDEN.NotAllowedError;NEDEN.TrackStartError=NEDEN.AbortError=NEDEN.NotReadableError;NEDEN.DevicesNotFoundError=NEDEN.NotFoundError;
  const kamYok=e=>{const n=e&&e.name;ykYazi.textContent=NEDEN[n]||'Kamera açılamadı. Yeniden dene ya da aşağıdan kart fotoğrafı seç.';ykBtn.style.display=navigator.mediaDevices?'':'none';yk.hidden=false;durumEl.style.display='none';cer.style.display='none';};
  let aciliyor=false;
  async function kameraAc(devId){if(aciliyor)return;aciliyor=true;yk.hidden=true;durumEl.style.display='';cer.style.display='';durum('Kamera açılıyor…');
    try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Object.assign(new Error(),{name:'Yok'});
      if(TARA.stream){TARA.stream.getTracks().forEach(t=>t.stop());TARA.stream=null;}
      const boy={width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}};let s;
      try{s=await navigator.mediaDevices.getUserMedia({audio:false,video:devId?{deviceId:{exact:devId},...boy}:{facingMode:{ideal:'environment'},...boy}});}
      catch(e){if(!/Overconstrained|ConstraintNot/.test(e.name||''))throw e;s=await navigator.mediaDevices.getUserMedia({audio:false,video:true});}
      if(!acik()){s.getTracks().forEach(t=>t.stop());return;}
      TARA.stream=s;video.srcObject=s;video.play().catch(()=>{});const t=s.getVideoTracks()[0];let c={};try{c=t.getCapabilities?t.getCapabilities():{};}catch(e){}
      t.addEventListener('ended',()=>{if(acik()&&TARA.stream===s)kamYok({name:'NotReadableError'});});
      fener=false;fenerB.setAttribute('aria-pressed','false');fenerB.style.display=c.torch?'':'none';
      if(c.zoom&&c.zoom.max>c.zoom.min){zoom.min=c.zoom.min;zoom.max=Math.min(c.zoom.max,8);zoom.step=c.zoom.step||.1;let q={};try{q=t.getSettings();}catch(e){}zoom.value=q.zoom||c.zoom.min;zoomK.hidden=false;}else zoomK.hidden=true;
      odakVar=!!(c.focusMode&&c.focusMode.length);if(odakVar&&c.focusMode.includes('continuous'))t.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
      try{kams=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');if(kamNo<0){let id=null;try{id=t.getSettings().deviceId;}catch(e){}kamNo=Math.max(0,kams.findIndex(d=>d.deviceId===id));}cevirB.style.display=kams.length>1?'':'none';}catch(e){}
      durum(hazir?YONERGE():'Kart listesi hazırlanıyor…');
    }catch(e){if(acik())kamYok(e);}finally{aciliyor=false;}}
  ykBtn.addEventListener('click',e=>{e.stopPropagation();kameraAc();});
  const YONERGE=()=>mod==='coklu'?'Kartları yan yana koy, hepsini birden tanırım.':mod==='seri'?'Sıradaki kartı çerçeveye koy.':'Kartı çerçeveye koy, kendiliğinden tanırım.';

  /* set kilidi */
  const dolu=new Set();for(const c of CAT.cards)dolu.add(c[1]);
  const setler=CAT.sets.map((s,i)=>({s,i})).filter(({s,i})=>dolu.has(i)&&!String(s[0]).startsWith('tp-')&&taraOyunOf(String(s[0])+'-x')===oyun).sort((x,y)=>String(y.s[3]||'').localeCompare(String(x.s[3]||'')));
  {const f=setler.find(x=>String(x.s[0])===taraAyarOku(SET_K,''));if(f)kilitSet=f.i;}
  const kilitUygula=()=>{if(kilitSet==null)return altKur(null);const l=[];for(const c of CAT.cards)if(c[1]===kilitSet)l.push(c[14]);altKur(l);};

  const sonucEl=el('div'),seriEl=el('div'),gecmisEl=el('details',{style:'margin-top:14px'});
  const kartAc=i=>{birak();openCard(i);};
  const sonucCiz=i=>{const c=CAT.cards[i],s=setOf(c),v=taraDeger(c[14]),kol=COLL.filter(x=>x.card_id===c[14]).reduce((t,x)=>t+x.qty,0),dg=v>=TARA_DEGERLI;
    sonucEl.replaceChildren(el('div',{class:'buybox trR',style:dg?'box-shadow:0 0 0 2px #facc15':''},el('div',{class:'trS'},el('div',{class:'rs',onclick:()=>kartAc(i)},cardImg(c)),
      el('div',{style:'flex:1;min-width:0'},dg?el('div',{style:'font-weight:700;color:#facc15',text:'💎 Değerli kart!'}):null,el('div',{style:'font-weight:700;font-size:18px;line-height:1.2',text:c[0]}),el('div',{class:'muted small',text:`${s[1]} · #${c[2]}${c[3]?' · '+c[3]:''}`}),
        v?el('div',{class:'f',text:tlx(v)}):el('div',{class:'muted',style:'margin-top:6px',text:'Henüz fiyat yok'}))),
        el('div',{class:'trD'},el('button',{class:'btn',type:'button',onclick:async e=>{const bt=e.currentTarget;if(await addToCollection(i,1,vDurum)){const n=COLL.filter(x=>x.card_id===c[14]).reduce((t,x)=>t+x.qty,0);bt.textContent=`✓ Koleksiyonda (${n})`;}}},kol?`Koleksiyona bir tane daha (${kol})`:'+ Koleksiyona ekle'),
          el('button',{class:'btn sec',type:'button',onclick:()=>kartAc(i)},'Fiyat geçmişi'),
          el('button',{class:'btn sec',type:'button',onclick:()=>{if(TARA.stream&&window.kbCanliOrj){canliBasla(i);kutu.scrollIntoView({block:'nearest',behavior:'smooth'});}else{birak();orjKontrol(i);}}},'🛡 Orijinal mi?'),
          el('button',{class:'btn sec',type:'button',onclick:()=>{birak();closeModal();pickForListing(i);go('ver');}},'İlan ver'))));};

  const seriKaydet=()=>taraDepoYaz(SERI_K,seri);
  const seriEkle=(i,alt)=>{const id=CAT.cards[i][14],x=seri.find(y=>y.id===id&&(y.c||vDurum)===vDurum);
    if(x){x.n++;seri=[x,...seri.filter(y=>y!==x)];}else seri.unshift({id,n:1,c:vDurum,alt:alt&&alt.length>1?alt.map(j=>CAT.cards[j][14]):undefined});
    geriAl.push(seri[0]);if(geriAl.length>50)geriAl.shift();seriKaydet();seriCiz();};
  let silOnay=0;
  const hepsiniEkle=async e=>{if(!USER)return needLogin('Koleksiyona eklemek için giriş yap');const l=seri.filter(x=>BYID[x.id]!==undefined);if(!l.length)return;
    const bt=e.currentTarget,yz=bt.textContent;bt.disabled=true;bt.textContent='Ekleniyor…';let r;
    try{r=await SB.from('collection').insert(l.map(x=>({card_id:x.id,qty:x.n,cond:TARA_DURUMLAR.includes(x.c)?x.c:'Near Mint',paid:null}))).select();}catch(h){r={error:h};}
    if(r.error){toast('Eklenemedi: '+r.error.message);bt.disabled=false;bt.textContent=yz;return;}
    COLL.unshift(...(r.data||[]));toast(`${l.reduce((t,x)=>t+x.n,0)} kart koleksiyona eklendi ✓`);seri=seri.filter(x=>!l.includes(x));geriAl=[];seriKaydet();seriCiz();};
  const csvIndir=()=>{const l=seri.filter(x=>BYID[x.id]!==undefined);if(!l.length)return;const q=v=>{const s=String(v??'');return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;},say=v=>v==null?'':Number(v).toFixed(2).replace('.',',');
    const S=[['Oyun','Kart','Set','Numara','Nadirlik','Durum','Adet','Birim fiyat (TL)','Toplam (TL)','Kart kimliği']];for(const x of l){const c=CAT.cards[BYID[x.id]],v=taraDeger(x.id);S.push([oyunAdi,c[0],setOf(c)[1],c[2],c[3]||'',x.c||vDurum,x.n,say(v),say(v!=null?v*x.n:null),x.id]);}
    const a=el('a',{href:URL.createObjectURL(new Blob(['\ufeff'+S.map(r=>r.map(q).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'})),download:`kartborsa-tarama-${new Date().toISOString().slice(0,10)}.csv`});document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);};
  const seriCiz=()=>{seriEl.replaceChildren();if(mod==='tek')return;const l=seri.filter(x=>BYID[x.id]!==undefined);let top=0,adet=0,yok=0;for(const x of l){const v=taraDeger(x.id);adet+=x.n;if(v)top+=v*x.n;else yok+=x.n;}
    const d=l.length?{}:{disabled:''};
    seriEl.append(el('div',{class:'buybox'},el('div',{class:'muted small',text:'Taranan kartlar'}),el('div',{style:'font-weight:800;font-size:22px',text:`${adet} kart · ${tl(top)}`}),yok?el('div',{class:'muted small',text:`${yok} kartın fiyatı henüz yok`}):null,
      el('div',{class:'trD',style:'margin-bottom:10px'},el('button',{class:'btn',type:'button',...d,onclick:hepsiniEkle},'Hepsini koleksiyona ekle'),
        el('button',{class:'btn sec',type:'button',...(geriAl.length?{}:{disabled:''}),onclick:()=>{const x=geriAl.pop();if(!x||!seri.includes(x))return seriCiz();x.n--;if(x.n<=0)seri=seri.filter(y=>y!==x);seriKaydet();seriCiz();toast('Son tarama geri alındı');}},'Geri al'),
        el('button',{class:'btn sec',type:'button',...d,onclick:csvIndir},'CSV indir'),
        el('button',{class:'btn sec',type:'button',...d,onclick:e=>{if(!silOnay){e.currentTarget.textContent='Emin misin? Tekrar dokun';silOnay=setTimeout(()=>{silOnay=0;seriCiz();},3000);return;}clearTimeout(silOnay);silOnay=0;seri=[];geriAl=[];seriKaydet();seriCiz();}},'Temizle')),
      ...(l.length?l.map(x=>{const i=BYID[x.id],c=CAT.cards[i],s=setOf(c),v=taraDeger(x.id),ds=el('select',{'aria-label':'Kart durumu'},...TARA_DURUMLAR.map(d=>el('option',{value:d},d)));ds.value=x.c||vDurum;ds.addEventListener('change',()=>{x.c=ds.value;seriKaydet();});
        const al=(x.alt||[]).filter(a=>BYID[a]!==undefined),bs=al.length>1?el('select',{'aria-label':'Baskıyı değiştir',title:'Bu kartın neredeyse aynı görünen başka baskıları var'},...al.map(a=>{const q=CAT.cards[BYID[a]];return el('option',{value:a},`${setOf(q)[1]} #${q[2]}`);})):null;
        if(bs){bs.value=x.id;bs.addEventListener('change',()=>{x.id=bs.value;seriKaydet();seriCiz();});}
        return el('div',{class:'trL'},el('div',{class:'mn',onclick:()=>kartAc(i)},cardImg(c)),el('div',{class:'ad'},el('b',{text:(v>=TARA_DEGERLI?'💎 ':'')+c[0]}),el('div',{class:'muted small',text:`${s[1]} · #${c[2]} · ${v?tlx(v):'fiyat yok'}`}),el('div',{style:'display:flex;gap:6px;flex-wrap:wrap;margin-top:5px'},ds,bs)),
          el('div',{class:'sy'},el('button',{class:'btn sec',type:'button','aria-label':'Bir azalt',onclick:()=>{x.n--;if(x.n<=0)seri=seri.filter(y=>y!==x);seriKaydet();seriCiz();}},'−'),el('b',{style:'min-width:20px;text-align:center',text:String(x.n)}),el('button',{class:'btn sec',type:'button','aria-label':'Bir artır',onclick:()=>{x.n++;seriKaydet();seriCiz();}},'+')));})
        :[el('div',{class:'muted',text:mod==='coklu'?'Kartları masaya yan yana koy. Tanınan her kart buraya eklenir.':'Kartları sırayla göster, her biri buraya eklenir. Aynı karttan bir tane daha eklemek için kartı çekip yeniden göster.'})])));};
  const gecmisCiz=()=>{const o=gecmisEl.open,g=taraDepoOku(TARA_GECMIS).filter(x=>x&&BYID[x.id]!==undefined&&taraOyunOf(x.id)===oyun);gecmisEl.replaceChildren(el('summary',{style:'cursor:pointer;font-weight:600',text:`Son taranan kartlar (${g.length})`}));
    const ic=()=>{if(gecmisEl.childElementCount>1)return;if(!g.length){gecmisEl.append(el('div',{class:'muted small',style:'margin-top:6px',text:'Henüz kart taramadın.'}));return;}
      gecmisEl.append(el('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:8px;margin-top:8px'},...g.slice(0,24).map(x=>{const i=BYID[x.id],c=CAT.cards[i];return el('div',{style:'cursor:pointer',title:c[0],onclick:()=>kartAc(i)},cardImg(c));})),el('button',{class:'btn sec',type:'button',style:'margin-top:8px',onclick:()=>{taraDepoYaz(TARA_GECMIS,taraDepoOku(TARA_GECMIS).filter(x=>x&&taraOyunOf(x.id)!==oyun));gecmisCiz();}},'Geçmişi temizle'));};
    gecmisEl.ontoggle=()=>{if(gecmisEl.open)ic();};gecmisEl.open=o;if(o)ic();};

  /* ---- tanıma ---- */
  let canli=null,orjAcik=taraAyarOku('kb_tara_orj','1')!=='0',sonKesim=null,sonBak=null,bekliyor=false,foto=false,grup=new Set(),bos=0,belirsiz=0,zayif=null,dene=0;
  const canliDur=()=>{if(canli){canli.dur();canli=null;}durumEl.style.visibility='';};
  const canliBasla=(i,src)=>{canliDur();if(!window.kbCanliOrj)return;const ort={i,kutu,sonucEl,durum:t=>durum(t),fener:()=>fenerB.style.display===''};
    if(src){kbCanliOrj.foto({...ort,src});return;}if(!TARA.stream||!video.videoWidth)return;kutuCiz([]);durumEl.style.visibility='hidden';sonBak=null;
    canli=kbCanliOrj.basla({...ort,ek:sonKesim,video,olcu,bak:()=>sonBak,benzer:j=>j===i||grup.has(j),yeniden:()=>canliBasla(i),bitti:()=>{canli=null;durumEl.style.visibility='';}});};
  const bulundu=(i,t,src)=>{belirsiz=0;bos=0;dene=0;grup=new Set([i,...((t&&t.adaylar)||[])]);const v=taraDeger(CAT.cards[i][14]),dg=v>=TARA_DEGERLI;taraBip(dg);renk('tamam');taraGecmiseEkle(CAT.cards[i][14]);gecmisCiz();
    if(mod==='tek'){sonucCiz(i);durum('✓ '+CAT.cards[i][0]+(v?' · '+tlx(v):''),'iyi');if(src||orjAcik)canliBasla(i,src);if(innerWidth<860&&!canli)setTimeout(()=>sonucEl.scrollIntoView({block:'nearest',behavior:'smooth'}),60);}
    else{sonucEl.replaceChildren();seriEkle(i,t&&t.ikiz);durum('✓ '+CAT.cards[i][0]+' eklendi','iyi');}};
  const secenek=(ad,src)=>{bekliyor=true;renk('yakin');durum(ad.length>1?'Hangisi? Aşağıdan seç.':'Bu kart mı? Aşağıdan onayla.');
    sonucEl.replaceChildren(el('div',{class:'buybox'},el('div',{style:'font-weight:700;margin-bottom:10px',text:ad.length>1?'Bu kartlar birbirine çok benziyor. Hangisi?':'Bu kart mı?'}),
      el('div',{class:'trO'},...ad.map(j=>{const c=CAT.cards[j];return el('button',{type:'button',onclick:()=>{bekliyor=false;sonucEl.replaceChildren();bulundu(j,{adaylar:ad},src);}},cardImg(c),el('div',{style:'margin-top:5px;font-weight:600',text:c[0]}),el('div',{class:'muted',text:`${setOf(c)[1]} · #${c[2]}`}));})),
      el('button',{class:'btn sec',type:'button',style:'margin-top:12px',onclick:()=>{bekliyor=false;sonucEl.replaceChildren();grup=new Set(ad);belirsiz=dene=0;durum(YONERGE());}},'Hiçbiri, yeniden tara')));
    if(innerWidth<860)setTimeout(()=>sonucEl.scrollIntoView({block:'nearest',behavior:'smooth'}),60);};
  const ayniKart=ad=>{const no=j=>String(CAT.cards[j][2]).replace(/\D/g,'').replace(/^0+(?=\d)/,'');return ad.length>1&&ad.every(j=>CAT.cards[j][0]===CAT.cards[ad[0]][0]&&no(j)===no(ad[0]));};
  const olcu=()=>{const vw=video.videoWidth,vh=video.videoHeight,cw=kutu.clientWidth,ch=kutu.clientHeight,sc=Math.max(cw/vw,ch/vh);return {vw,vh,cw,ch,sc,sw:cw/sc,sh:ch/sc,sx:(vw-cw/sc)/2,sy:(vh-ch/sc)/2};};
  const IC=.02,K1=document.createElement('canvas'),K2=document.createElement('canvas');K1.width=630;K1.height=880;
  const kare=()=>{const o=olcu(),g=K1.getContext('2d',{willReadFrequently:true});g.drawImage(video,o.sx+o.sw*IC,o.sy+o.sh*IC,o.sw*(1-2*IC),o.sh*(1-2*IC),0,0,630,880);return K1;};
  const tam=()=>{const o=olcu(),k=Math.min(1,1180/Math.max(o.sw,o.sh)),w=Math.round(o.sw*k)&~1,h=Math.round(o.sh*k)&~1;if(K2.width!==w||K2.height!==h){K2.width=w;K2.height=h;}K2.getContext('2d',{willReadFrequently:true}).drawImage(video,o.sx,o.sy,o.sw,o.sh,0,0,w,h);return K2;};
  const ekran=(r,w,h,ic)=>{const cw=kutu.clientWidth,ch=kutu.clientHeight,fx=cw*(1-2*ic)/w,fy=ch*(1-2*ic)/h;return [cw*ic+r[0]*fx,ch*ic+r[1]*fy,r[2]*fx,r[3]*fy,r[4]];};
  const ipucu=q=>q.ort<60?'Ortam karanlık, ışığı artır'+(fenerB.style.display===''?' ya da feneri aç.':'.'):q.yansima>.03?'Işık yansıyor, kartı hafifçe eğ.':q.netlik<500?'Görüntü bulanık, kartı biraz uzaklaştırıp sabit tut.':null;
  async function tekAdim(){const r=await bak(kare(),oyun,bos>2&&bos%3===0);if(!acik()||bekliyor||foto||mod==='coklu')return;const b=r.liste[0],var_=b&&b.d<=(bos>2?38:33);
    if(!var_){kutuCiz([]);if(++bos>=3){grup=new Set();renk('');}if(bos>=2)durum(bos>=4&&ipucu(r.q)||YONERGE());return;}
    sonKesim=b.k?[...b.k.slice(0,4),b.k[4]>90?b.k[4]-180:b.k[4]]:null;if(b.d<=33&&b.k)kutuCiz([{r:ekran(b.k,630,880,IC),renk:grup.has(b.i)?'#22c55e':'#ffd23f',yazi:grup.has(b.i)?CAT.cards[b.i][0]:''}]);
    if(grup.has(b.i)){bos=0;return;}renk('yakin');durum('Kart tanınıyor…');
    const t=await dogrula(r.liste,bos>2?8:6);if(!acik()||bekliyor||foto||mod==='coklu')return;
    if(t.i!=null){if(grup.has(t.i)){bos=0;return;}if(!t.guclu&&zayif!==t.i){zayif=t.i;return;}zayif=null;bulundu(t.i,t);return;}
    if(t.eslesti&&t.adaylar.length){bos=0;if(t.adaylar.every(j=>grup.has(j)))return;belirsiz++;if(belirsiz<3){durum('Birden çok baskısı var, kartı sabit tut…');return;}
      if(mod==='seri'&&ayniKart(t.adaylar)){bulundu(t.adaylar[0],{...t,ikiz:t.adaylar});return;}secenek(t.adaylar);return;}
    bos++;if(++dene>=6&&t.adaylar.length){dene=0;secenek(t.adaylar);return;}durum(ipucu(r.q)||(dene>2?'Kartı düz ve net göster, parmağın kartı kapatmasın.':'Kart tanınıyor…'));}
  const gorunen=new Map(),goruldu=new Map();
  async function cokAdim(){const cv=tam(),r=await cokluBak(cv,oyun);if(!acik()||mod!=='coklu'||foto)return;const simdi=new Map(),adK=i=>String((String(CAT.cards[i][14]).startsWith('ja-')&&CAT.cards[i][15])||CAT.cards[i][0]).replace(/\s*\([^()]*\)\s*$/,'').toLowerCase().replace(/[^a-z0-9\u00c0-\uffff]/g,'');
    for(const g of r.gruplar){let b=g.liste[0];if(!b||b.d>23)continue;if(g.liste.find(z=>z.d<=b.d+3&&adK(z.i)!==adK(b.i)))continue;const ikiz=g.liste.filter(z=>z.d<=b.d+2&&adK(z.i)===adK(b.i)),ja=i=>String(CAT.cards[i][14]).startsWith('ja-'),t=ikiz.find(z=>ja(z.i)===(DIL==='ja'));if(t)b=t;if(!simdi.has(b.i))simdi.set(b.i,{r:g.r,ikiz:ikiz.map(z=>z.i)});}
    const c=[];for(const [i,v] of simdi){const n=(goruldu.get(i)||0)+1;goruldu.set(i,n);if(!gorunen.has(i)&&n>=2){gorunen.set(i,0);bulundu(i,{ikiz:v.ikiz});}if(gorunen.has(i))gorunen.set(i,0);c.push({r:ekran(v.r,cv.width,cv.height,0),renk:gorunen.has(i)?'#22c55e':'#ffd23f',yazi:gorunen.has(i)?CAT.cards[i][0]:''});}
    for(const [i,k] of [...gorunen])if(!simdi.has(i)){if(k>=8){gorunen.delete(i);goruldu.delete(i);}else gorunen.set(i,k+1);}for(const i of [...goruldu.keys()])if(!simdi.has(i)&&!gorunen.has(i))goruldu.delete(i);
    kutuCiz(c);durum(simdi.size?`${simdi.size} kart görülüyor. Eklenenler yeşil.`:r.gruplar.length&&ipucu(r.q)||YONERGE());}
  async function dongu(){let pes=0;while(ben===oturum){if(!acik()){if(!document.body.contains(video)||!$('#modal').classList.contains('on'))break;await bekle(300);continue;}
      if(!hazir||bekliyor||foto||document.hidden||!video.videoWidth||!TARA.stream){await bekle(140);continue;}
      const z=performance.now();try{
        if(canli){const r=await bak(kare(),oyun,false);sonBak=r.liste[0]||null;await bekle(700);continue;}
        mod==='coklu'?await cokAdim():await tekAdim();pes=0;
      }catch(e){console.warn('tara',e);if(++pes>4){hata('Tarama durdu, yeniden başlatılıyor…');await hazirla(oyun).catch(()=>{});kilitUygula();await bekle(800);}}
      /* yavaş telefonda sayfaya ve kameraya nefes payı */
      await bekle(Math.max(40,Math.min(260,(performance.now()-z)*.35)));}
    if(ben===oturum)birak();}

  /* fotoğraftan */
  const dosya=el('input',{type:'file',accept:'image/*',style:'display:none'}),fotoB=el('button',{class:'btn sec',type:'button',onclick:()=>dosya.click()},'🖼️ Fotoğraftan tara');
  dosya.addEventListener('change',async()=>{const f=dosya.files[0];if(!f)return;dosya.value='';bekliyor=false;foto=true;canliDur();grup=new Set();sonucEl.replaceChildren(el('div',{class:'muted',style:'text-align:center;padding:14px',text:'Fotoğraftaki kart aranıyor…'}));fotoB.disabled=true;
    try{const bm=await createImageBitmap(f,{imageOrientation:'from-image'}).catch(()=>createImageBitmap(f)),cv=kareYap(bm,1800);if(!hazir)await hazirla(oyun);const t=await tani(cv,oyun);if(!acik())return;sonucEl.replaceChildren();
      if(mod==='coklu')mod='seri',modCiz();
      if(t.i!=null&&(t.guclu||t.genel>=.6))bulundu(t.i,t,cv);else{const ad=t.i!=null?[t.i,...t.gor.liste.filter(x=>x.i!==t.i).slice(0,3).map(x=>x.i)]:t.adaylar.length?t.adaylar:t.gor.liste.filter(x=>x.d<=30).slice(0,4).map(x=>x.i);if(ad.length)secenek(ad,cv);else sonucEl.replaceChildren(el('div',{class:'buybox'},el('b',{text:'Bu fotoğrafta kart bulamadım.'}),el('div',{class:'muted',style:'margin-top:4px',text:'Kartın tamamı görünsün, düz ve net olsun. '+(kilitSet!=null?'Set kilidi açık, ayarlardan “Tüm setler”i de deneyebilirsin.':'Farklı oyunun kartıysa önce yukarıdan o oyuna geç.')})));}
    }catch(e){console.warn('foto',e);if(acik())sonucEl.replaceChildren(el('div',{class:'buybox',text:'Fotoğraf açılamadı. Başka bir fotoğraf dene.'}));}finally{foto=false;fotoB.disabled=false;}});

  /* ayarlar */
  const setS=el('select',{'aria-label':'Set kilidi'},el('option',{value:''},'Tüm setler'),...setler.map(({s})=>el('option',{value:String(s[0])},`${s[1]}${s[3]?' · '+String(s[3]).slice(0,4):''}`)));setS.value=kilitSet!=null?String(CAT.sets[kilitSet][0]):'';
  const setBilgi=el('div',{class:'small',style:'text-align:center;margin-bottom:8px'}),setYaz=()=>{setBilgi.style.display=kilitSet==null?'none':'';setBilgi.replaceChildren(...(kilitSet==null?[]:['Yalnız ',el('b',{text:CAT.sets[kilitSet][1]}),' setinde aranıyor. ',el('a',{href:'#',onclick:e=>{e.preventDefault();setS.value='';setS.dispatchEvent(new Event('change'));}},'Kaldır')]));};
  setS.addEventListener('change',()=>{const f=setler.find(x=>String(x.s[0])===setS.value);kilitSet=f?f.i:null;taraAyarYaz(SET_K,f?setS.value:null);kilitUygula();grup=new Set();belirsiz=dene=0;gorunen.clear();goruldu.clear();setYaz();});
  const durS=el('select',{'aria-label':'Varsayılan kart durumu'},...TARA_DURUMLAR.map(d=>el('option',{value:d},d)));durS.value=vDurum;durS.addEventListener('change',()=>{vDurum=durS.value;taraAyarYaz('kb_tara_durum',vDurum);});
  const orjK=el('input',{type:'checkbox'});orjK.checked=orjAcik;orjK.addEventListener('change',()=>{orjAcik=orjK.checked;taraAyarYaz('kb_tara_orj',orjAcik?'1':'0');if(!orjAcik)canliDur();});
  const modK=el('div',{class:'trM',role:'group','aria-label':'Tarama biçimi'}),modCiz=()=>{modK.replaceChildren(...[['tek','Tek kart'],['seri','Seri'],['coklu','Çoklu']].map(([m,t])=>el('button',{type:'button','aria-pressed':String(mod===m),onclick:()=>{if(mod===m)return;canliDur();mod=m;taraAyarYaz('kb_tara_mod',m);taraAyarYaz('kb_tara_coklu',m==='coklu'?'1':'0');bekliyor=false;grup=new Set();belirsiz=dene=bos=0;gorunen.clear();goruldu.clear();kutuCiz([]);renk('');sonucEl.replaceChildren();modCiz();durum(YONERGE());}},t)));kutu.classList.toggle('genis',mod==='coklu');seriCiz();};
  modCiz();gecmisCiz();setYaz();kilitUygula();
  b.append(el('div',{class:'trB'},el('h2',{text:'Kart tara'}),el('span',{class:'muted small',text:oyunAdi}),el('button',{class:'btn sec',type:'button',onclick:()=>{birak();closeModal();}},'Kapat')),modK,
    el('div',{class:'trG'},el('div',{},setBilgi,kutu,zoomK,el('div',{class:'trF'},fotoB,dosya)),
      el('div',{},sonucEl,seriEl,
        el('details',{style:'margin-top:14px'},el('summary',{style:'cursor:pointer;font-weight:600',text:'Tarama ayarları'}),el('div',{class:'trA'},el('label',{},'Yalnız şu set',setS),el('label',{},'Kart durumu',durS),el('label',{},orjK,el('span',{text:'Tek kartta orijinalliği de kendiliğinden kontrol et'})))),
        gecmisEl,
        el('details',{style:'margin-top:14px'},el('summary',{style:'cursor:pointer;font-weight:600',text:'İyi tarama için'}),el('ul',{style:'margin:8px 0 0 18px;padding:0;line-height:1.6'},el('li',{text:'Kartı düz ve sade bir zemine koy, tamamı görünsün.'}),el('li',{text:'Işık yandan gelsin; parlak kartta yansıma olursa kartı hafifçe eğ.'}),el('li',{text:'Aynı setten çok kart tarıyorsan ayarlardan o seti seç.'}))))));
  $('#modal').classList.add('on');b.scrollTop=0;if(b.parentElement)b.parentElement.scrollTop=0;
  TARA.timer=setInterval(()=>{if(ben!==oturum||!document.body.contains(video)||!$('#modal').classList.contains('on')){if(ben===oturum)birak();}},500);
  const gor=()=>{if(ben!==oturum||!document.body.contains(video)){document.removeEventListener('visibilitychange',gor);return;}if(document.hidden)return;const t=izKanal();if(!t||t.readyState==='ended')kameraAc();else video.play().catch(()=>{});};document.addEventListener('visibilitychange',gor);
  kameraAc();
  hazirla(oyun).then(()=>{hazir=true;if(acik()&&TARA.stream)durum(YONERGE());}).catch(e=>{motorHata=e;if(acik()){hata('Kart listesi indirilemedi. İnternetini kontrol edip yeniden aç.');console.warn('tara',e);}});
  dongu();
}
window.kbTara={ac,tani,hazirla,bak,dogrula,cokluBak,kareYap};
})();
