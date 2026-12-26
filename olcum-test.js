(async()=>{
const sirala=async u=>{const im=new Image();im.crossOrigin='anonymous';im.src=u;await im.decode();return im;};
window.rnd=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;})(42);
window.kareYap=async(im,[sx,sy,sw,sh],zor,p,holo)=>{const W=1080,H=1508,r=rnd,j=()=>(r()-.5);const c0=document.createElement('canvas');c0.width=sw;c0.height=sh;c0.getContext('2d').drawImage(im,sx,sy,sw,sh,0,0,sw,sh);const S=c0.getContext('2d').getImageData(0,0,sw,sh).data;
 const M=[p.g*Math.cos(p.a),-p.g*Math.sin(p.a),540+p.x,p.g*Math.sin(p.a),p.g*Math.cos(p.a),754+p.y,p.px,p.py,1];
 const [a,b,c,d,e,f,g,h,i]=M,A=e*i-f*h,B=c*h-b*i,C=b*f-c*e,D=a*A+d*B+g*C,I=[A,B,C,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d].map(v=>v/D);
 const o=document.createElement('canvas');o.width=W;o.height=H;const G=o.getContext('2d'),m=G.createImageData(W,H),E=m.data,z=[60+r()*90,55+r()*80,50+r()*70];const gx=j()*.35,gy=j()*.35,par=.82+r()*.25,ren=[1+j()*.14,1,1+j()*.18];
 for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const q=I[6]*X+I[7]*Y+I[8],u=((I[0]*X+I[1]*Y+I[2])/q+.5)*sw-.5,v=((I[3]*X+I[4]*Y+I[5])/q/(88/63)+.5)*sh-.5,t=(Y*W+X)*4,l=par*(1+gx*(X/W-.5)+gy*(Y/H-.5));
  if(u<0||v<0||u>=sw-1||v>=sh-1){for(let n=0;n<3;n++)E[t+n]=z[n]*l;}else{const x=u|0,y=v|0,fu=u-x,fv=v-y,s=(y*sw+x)*4,w=s+sw*4;for(let n=0;n<3;n++)E[t+n]=((S[s+n]*(1-fu)+S[s+4+n]*fu)*(1-fv)+(S[w+n]*(1-fu)+S[w+4+n]*fu)*fv)*l*ren[n];}
  const nz=j()*(zor?16:9);E[t]+=nz;E[t+1]+=nz;E[t+2]+=nz;E[t+3]=255;}
 G.putImageData(m,0,0);if(r()<(zor?.8:.4)){const x=200+r()*680,y=200+r()*1100,R=60+r()*(zor?230:120),q=G.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(255,255,255,.98)');q.addColorStop(.45,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');G.fillStyle=q;G.fillRect(0,0,W,H);}
 const o2=document.createElement('canvas');o2.width=W;o2.height=H;const g2=o2.getContext('2d');g2.filter='blur('+(.5+r()*(zor?2.2:1.1)).toFixed(2)+'px)';g2.drawImage(o,0,0);const bl=await new Promise(k=>o2.toBlob(k,'image/jpeg',.72));const bm=await createImageBitmap(bl);G.drawImage(bm,0,0);return o;};
window.dene=async(id,im,kes,zor,tur='on')=>{const c=CAT.cards[BYID[id]],ad=tur==='on'?id:'arka-en';if(tur==='on'){if(!await kbCanliOrj._on(c))return {id,hata:'şablon'};}else await kbCanliOrj._arka('en');
 const r=rnd,poz={g:640+r()*260,a:(r()-.5)*.22,x:(r()-.5)*50,y:(r()-.5)*70,px:(r()-.5)*(zor?.22:.1),py:(r()-.5)*(zor?.22:.1)},K=[];let M=null,d=0,ms=0,yok=0,n2=0;
 for(let n=0;n<16;n++){Object.assign(poz,{x:poz.x+(r()-.5)*24,y:poz.y+(r()-.5)*24,a:poz.a+(r()-.5)*.02,g:poz.g*(1+(r()-.5)*.03)});const src=await kareYap(im,kes,zor,poz),t=performance.now(),q=await kbCanliOrj._olc('kare',ad,src,{M,d,renk:tur!=='on',derin:yok===2,donus:[0,2]});ms+=performance.now()-t;n2++;
  if(q.yok){M=null;yok++;if(yok>6)return {id,sonuc:'bulunamadı',ms:ms/n2|0};continue;}M=q.M;d=q.d;K.push(q);const z=kbCanliOrj._karar(tur,K,'en');if(z.hazir&&(z.sonuc!=='belirsiz'||K.length>=12)){const f=x=>x==null?null:Math.round(x*1000)/1000;return {id,sonuc:z.sonuc,neden:z.neden,n:K.length,yok,med:f(z.r.med),oran:f(z.r.oran),kotu:f(z.r.kotu),kay:f(z.r.kayma),kap:f(z.r.kapsam),ton:f(z.r.ton),doy:f(z.r.doy),ms:ms/n2|0};}}
 return {id,sonuc:'bitmedi',n:K.length,yok,ms:ms/n2|0};};
window.sahteYap=(im,tur)=>{const W=im.naturalWidth,H=im.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,0,0);
 if(tur==='kayik')g.drawImage(im,W*.06,H*.56,W*.88,H*.30,W*.075,H*.572,W*.88,H*.30);
 if(tur==='yazi')for(const [y,h] of [[.60,.055],[.68,.055],[.75,.05]]){const d=g.getImageData(W*.5|0,(H*y-4)|0,1,1).data;g.fillStyle='rgb('+d[0]+','+d[1]+','+d[2]+')';g.fillRect(W*.12,H*y,W*.74,H*h);g.fillStyle='#111';g.font='600 '+(H*.024|0)+'px Arial';g.fillText('This attack does 20 more damage for each',W*.13,H*(y+.022));g.fillText('Energy attached to this Pokemon now.',W*.13,H*(y+.045));}
 if(tur==='buyuk')g.drawImage(im,W*.05,H*.52,W*.9,H*.42,W*.02,H*.50,W*.96,H*.45);
 return c;};
const setTd={sv1:'sv/sv01',sv3:'sv/sv03',sv5:'sv/sv05',sv9:'sv/sv09',swsh1:'swsh/swsh1',swsh7:'swsh/swsh7',sm1:'sm/sm1',sm8:'sm/sm8',xy1:'xy/xy1',xy7:'xy/xy7',xy12:'xy/xy12',bw1:'bw/bw1',bw5:'bw/bw5',hgss1:'hgss/hgss1',pl2:'pl/pl2',pl4:'pl/pl4',dp1:'dp/dp1',dp3:'dp/dp3',ex6:'ex/ex6',ex13:'ex/ex13',base1:'base/base1',base2:'base/base2',base3:'base/base3',neo1:'neo/neo1'};
window.kosu=async(NO,sadece)=>{window.SON=[];window.ADIM='';const lx=await sirala('https://archives.bulbagarden.net/media/upload/3/3a/Counterfeit_Luxray_card.png').catch(()=>null),lp=await sirala('https://archives.bulbagarden.net/media/upload/6/68/Counterfeit_TCG_comparison.png').catch(()=>null);ADIM='örnek '+!!lx+!!lp;
 const lpi=CAT.cards.findIndex(c=>c[0]==='Lapras'&&/^dp|^pl/.test(CAT.sets[c[1]][0]));
 for(let k=0;k<6;k++){if(lx)SON.push({t:'GERCEKSAHTE-lux',...await dene('pl2-9',lx,[0,0,481,691],k>3)});if(lp)SON.push({t:'GERCEKSAHTE-lap',...await dene(CAT.cards[lpi][14],lp,[0,0,490,694],k>3)});}
 const T=await T_sab('en'),a=T.src,B=[0,0,a.width,a.height];for(let q=0;q<10;q++)SON.push({t:'arka-gercek',...await dene('base1-36',a,B,q>5,'arka')});
 for(const f of ['hue-rotate(28deg)','saturate(.55)','logo']){const c=document.createElement('canvas');c.width=a.width;c.height=a.height;const g=c.getContext('2d');if(f!=='logo')g.filter=f;g.drawImage(a,0,0);if(f==='logo')g.drawImage(a,a.width*.1,a.height*.03,a.width*.8,a.height*.25,a.width*.12,a.height*.045,a.width*.8,a.height*.25);for(let q=0;q<4;q++)SON.push({t:'arka-sahte '+f,...await dene('base1-36',c,B,false,'arka')});}
 let n=0;for(const s in setTd)for(const no of NO){const id=s+'-'+no;if(BYID[id]==null)continue;let im;try{im=await sirala('https://assets.tcgdex.net/en/'+setTd[s]+'/'+(/^sv/.test(s)?String(no).padStart(3,'0'):no)+'/high.webp');}catch(e){continue;}const b=[0,0,im.naturalWidth,im.naturalHeight];ADIM=id;
  SON.push({t:'gercek-orta',...await dene(id,im,b,false)});SON.push({t:'gercek-zor',...await dene(id,im,b,true)});if(n++%2===0)for(const tur of ['kayik','yazi','buyuk']){const f=sahteYap(im,tur);SON.push({t:'sahte-'+tur,...await dene(id,f,[0,0,f.width,f.height],false)});}}
 ADIM='bitti';};
window.ozet=()=>{const o={};for(const x of SON){const k=x.t;(o[k]=o[k]||{})[x.sonuc||x.hata]=(o[k][x.sonuc||x.hata]||0)+1;}return {ADIM,o,ms:SON.reduce((t,x)=>t+(x.ms||0),0)/SON.length|0};};
})();
