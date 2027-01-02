/* ===== 30 Aralık 2026: "Canlı Adalar" — ana sayfanın 3B ada dünyası (herkese açık; ?ada=0 o tarayıcıda eski görünüme döner, ?ada=1 geri açar)
   - index.html: <style id="kb-ada-css"> + v-katalog başındaki yer tutucu (#adaYer) + sondaki küçük yükleyici. Bu dosya ve kb-three.js yalnız ana görünüm açıkken iner.
   - 8 element adası; her adada o türün en değerli 6 gerçek kartı. Kartları .github/scripts/ada_kart.py her yayında seçer, resimlerini /ada/ altına koyar
     (dış siteye bağlı değil, hızlı). ada.json yoksa tarayıcı kataloğu tarar ve kaynak sitenin resimlerini kullanır. Fiyat her zaman OZET'ten canlı okunur.
   - Pokémon, Cyberpunk ve Magic ana sayfasında (son ikisinin bölgeleri, canlıları ve arka planı kb-oyun.js'te); arama yapılınca ya da set açılınca kalkar.
   - Yaratıklar KartBorsa'ya özeldir (gerçek Pokémon çizilmez). Bulunanlar localStorage kb_ada_bul'da.
   - Kalite cihaza göre kendiliğinden düşer (kal 0-3, localStorage kb_ada_k'da 3 gün); ekranda değilken, pencere açıkken ve telefonda kaydırırken durur. */
(function(){
'use strict';
if(window.kbAda||typeof el!=='function')return;
const EN=document.documentElement.lang==='en',C=(tr,en)=>EN?en:tr,SUR=(document.currentScript&&document.currentScript.src.split('?')[1])||'';
document.body.classList.add('ada');

/* ---------- adalar ---------- */
const KARTLAR = [
  { id: 'orman', yar: 'Yosunto', soz: 'Sırtında ağaç büyütür.', sozEn: 'Grows a tree on its back.', gok: '#8AD14B', yazi: '#10300A', vurgu: '#1B7F43', koyu: '#04261D', ust: ['#5ecb4a', '#54bd42', '#6bd955'], alt: ['#8a5a34', '#7a4e2c', '#6b4226', '#94653c'], ot: ['#1f8f3d', '#2aa84a', '#58c93f'], kaide: ['#c9c2ad', '#e6dfca'], toz: ['#fffbb0'], tozYon: 0 },
  { id: 'kor', yar: 'Közgeç', soz: 'Kıskaçları hep sıcaktır.', sozEn: 'Its claws are always hot.', gok: '#FF7A3D', yazi: '#2A0610', vurgu: '#B3200F', koyu: '#2A0610', ust: ['#6e2a30', '#7c3034', '#61242b'], alt: ['#4a1a22', '#3a141c', '#52202a', '#421820'], ot: ['#ff9a1f', '#ffb52e', '#e8402a'], kaide: ['#2a0f18', '#431a24'], toz: ['#ffe04a'], tozYon: 1.3 },
  { id: 'dalga', yar: 'Dalgoz', soz: 'Kabuğunda deniz taşır.', sozEn: 'Carries the sea in its shell.', gok: '#4CC3EE', yazi: '#04203A', vurgu: '#0A4FA8', koyu: '#041D45', ust: ['#ffe3a8', '#ffd994', '#fbe9bd'], alt: ['#e0b46c', '#c99a55', '#d6a75f', '#b98a4a'], ot: ['#12a88a', '#1fc2a0', '#0d8f78'], golR: [-1.9, 1.9, 1.9], su: ['#1c9be6', '#29adf2', '#46bff8'], kaide: ['#0b5fae', '#1fa3e0'], toz: ['#ffffff'], tozYon: .7 },
  { id: 'simsek', yar: 'Voltekeç', soz: 'Boynuzuyla lamba yakar.', sozEn: 'Lights lamps with its horns.', gok: '#7B4DF0', yazi: '#FFFFFF', vurgu: '#3A1D9E', koyu: '#130A3A', ust: ['#5b46a8', '#6650b8', '#523e9a'], alt: ['#3b2b6e', '#322461', '#463580', '#2b1f55'], ot: ['#ffe23d', '#ffd21f', '#c9a9ff'], kaide: ['#2b1f55', '#ffd21f'], toz: ['#ffe23d'], tozYon: 0 },
  { id: 'ay', gece: 1, uc: 1, kanY: 1.3, kan: (s) => [[s * .5, .2, 0, .9, .8, .1, '#b98cf5'], [s * .5, .2, .06, .5, .44, .04, '#ffe08a'], [s * .38, -.42, 0, .6, .5, .1, '#8f5fe0']], yar: 'Aygüve', soz: 'Yalnız gece uçar.', sozEn: 'Flies only at night.', gok: '#33206E', yazi: '#FFFFFF', vurgu: '#7A2FA8', koyu: '#120824', ust: ['#7d5ad0', '#8a66de', '#7150c2'], alt: ['#4a2c8c', '#3c2275', '#553399', '#341c68'], ot: ['#ff8ad0', '#b98cf5', '#5ad0c0'], kaide: ['#2a1659', '#ffb8e2'], toz: ['#fff3b8'], tozYon: 0 },
  { id: 'kristal', yar: 'Billurkele', soz: 'Kuyruğu müzik çalar.', sozEn: 'Its tail plays music.', gok: '#FF9CC7', yazi: '#3A0B22', vurgu: '#0B7A74', koyu: '#0A2A33', ust: ['#d9f7f0', '#c4efe6', '#e8fffa'], alt: ['#1f8f8a', '#177570', '#2aa49e', '#135f5b'], ot: ['#19b8ae', '#8a6bff', '#4fe0d2'], kaide: ['#0b5e5a', '#4fe0d2'], toz: ['#ffffff'], tozYon: 0 },
  { id: 'buz', yar: 'Karyak', soz: 'Tüylerinde kar biriktirir.', sozEn: 'Gathers snow in its fur.', gok: '#A6DDF7', yazi: '#0B2540', vurgu: '#1F6FB0', koyu: '#0B2540', ust: ['#ffffff', '#eef9ff', '#e0f3fd'], alt: ['#a9dcf5', '#7cc4ee', '#93d0f2', '#5aa9dc'], ot: ['#4aa3e0', '#7cc9f7', '#2f86c6'], kaide: ['#3a86c0', '#dff4fd'], toz: ['#ffffff'], tozYon: -1 },
  { id: 'col', yar: 'Hörgüç', soz: 'Atkısını hiç çıkarmaz.', sozEn: 'Never takes its scarf off.', gok: '#FFB848', yazi: '#3A1504', vurgu: '#A8430F', koyu: '#4A1505', ust: ['#ffd98a', '#f7cb74', '#ffe3a2'], alt: ['#d98a36', '#c9762a', '#e0983f', '#b5651f'], ot: ['#e8c23a', '#d9a62a', '#b8862a'], kaide: ['#a8430f', '#f0912b'], toz: ['#fff6cf'], tozYon: .4 }
];

/* ---------- 3B sahne ---------- */
function sahne(THREE, tuval, o) {
  const TAU = Math.PI * 2, R = 17, N = 8, sakin = matchMedia('(prefers-reduced-motion: reduce)');
  const rr = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const renk = (c) => new THREE.Color(c);
  /* kalite: 0 tam (bilgisayar) · 1 gölge haritası yok (telefon/tablet başlangıcı) · 2 düşük çözünürlük, toz ve parıltı yok · 3 yalnız dokununca/dönünce çizer (yazılımsal 3B, çok eski cihaz) */
  const oran = devicePixelRatio || 1, ayar = { antialias: oran < 2, stencil: false, powerPreference: 'high-performance' };
  let gl, kal = o.kal0 || 0; try { gl = new THREE.WebGLRenderer({ canvas: tuval, ...ayar, failIfMajorPerformanceCaveat: o.kal0 == null }); } catch (e) { gl = new THREE.WebGLRenderer({ canvas: tuval, ...ayar }); kal = 3; }
  if (o.dokun && kal < 1) kal = 1;
  const PR = () => [Math.min(oran, 1.5), Math.min(oran, o.dokun ? 1.5 : 1.2), Math.min(oran, 1.1), Math.min(oran, 1)][kal];
  gl.setPixelRatio(PR()); gl.shadowMap.enabled = kal < 1; gl.shadowMap.autoUpdate = false; gl.shadowMap.type = THREE.PCFShadowMap;
  const sc = new THREE.Scene(), kam = new THREE.PerspectiveCamera(o.dar ? 44 : 34, 1, .5, 120);
  const gok = renk(o.K[0].gok); sc.background = gok; sc.fog = new THREE.Fog(gok, 24, 62); sc.fog.color = gok;
  const yari = new THREE.HemisphereLight('#ffffff', '#8a7aa8', 1.75); sc.add(yari);
  const gun = new THREE.DirectionalLight('#fff3dc', 2.5); gun.position.set(-9, 17, R + 13); gun.target.position.set(0, 0, R); gun.castShadow = kal < 1;
  gun.shadow.mapSize.set(1024, 1024); Object.assign(gun.shadow.camera, { left: -9, right: 9, top: 10, bottom: -8, near: 2, far: 44 }); gun.shadow.bias = -.0006; gun.shadow.normalBias = .03; sc.add(gun, gun.target);
  const halka = new THREE.Group(); sc.add(halka);

  // kutu listesi -> tek ag. [x,y,z, sx,sy,sz, renk, (ry), (rz)]
  const KG = new THREE.BoxGeometry(1, 1, 1), kp = KG.attributes.position, kn = KG.attributes.normal, ki = KG.index.array;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), isik = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
  /* F: hazır yüzler (govde). Kutular köşe paylaşır (24 köşe); alt köşeler biraz koyu: gölgesiz cihazda da derinlik verir */
  const ag = (L, m, F) => {
    const n = kp.count, f = F ? F.p.length / 3 : 0, T = L.length * n + f, P = new Float32Array(T * 3), Q = new Float32Array(T * 3), C = new Float32Array(T * 3), I = new Uint32Array(L.length * 36 + (F ? F.i.length : 0)), golge = !m || m === mat;
    const M = new THREE.Matrix4(), v = new THREE.Vector3(), E = new THREE.Euler(), q = new THREE.Quaternion(), c = new THREE.Color(), a = new THREE.Vector3(), b2 = new THREE.Vector3(); let j = 0, w = 0;
    if (F) { P.set(F.p); Q.set(F.n); C.set(F.c); I.set(F.i); j = f * 3; w = F.i.length; }
    for (const b of L) { const ilk = j / 3; E.set(b[9] || 0, b[7] || 0, b[8] || 0); q.setFromEuler(E); M.compose(a.set(b[0], b[1], b[2]), q, b2.set(b[3], b[4], b[5])); c.set(b[6]);
      for (let i = 0; i < n; i++, j += 3) { const ko = golge && kp.getY(i) < 0 ? .84 : 1; v.fromBufferAttribute(kp, i).applyMatrix4(M); P[j] = v.x; P[j + 1] = v.y; P[j + 2] = v.z; v.fromBufferAttribute(kn, i).applyQuaternion(q); Q[j] = v.x; Q[j + 1] = v.y; Q[j + 2] = v.z; C[j] = c.r * ko; C[j + 1] = c.g * ko; C[j + 2] = c.b * ko; }
      for (let i = 0; i < 36; i++) I[w++] = ki[i] + ilk; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
    const x = new THREE.Mesh(g, m || mat); if (golge) x.castShadow = x.receiveShadow = true; return x;
  };
  const S = .64, yer = (x, z) => Math.hypot(x, z);

  // ---- ada govdesi
  /* yalnız dışarıdan görünen yüzler üretilir (üçgen sayısı ~%80 az); köşelere komşu bloklara göre yumuşak gölge işlenir */
  const YON = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((n) => { const u = n[0] ? [0, 1, 0] : n[1] ? [0, 0, 1] : [1, 0, 0], v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]]; return { n, k: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => ({ u: u.map((x) => x * p), v: v.map((x) => x * q) })) }; });
  const govde = (k, i) => {
    const r = rr(77 + i * 991), H = new Map(), an = (x, y, z) => (x + 20) * 10000 + (y + 50) * 100 + z + 20, ust = k.ust, alt = k.alt, su = [], F = { p: [], n: [], c: [], i: [] }, c = new THREE.Color();
    for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) {
      const X = x * S, Z = z * S, d = yer(X, Z) + r() * .7; if (d > 5.7) continue;
      const gol = k.golR && yer(X - k.golR[0], Z - k.golR[1]) < k.golR[2];
      const tepe = !gol && Z < -1.5 && d > 3.9 ? (r() < .55 ? 1 : 0) + (r() < .25 ? 1 : 0) : 0;
      const kat = Math.max(1, Math.round(Math.pow(1 - d / 6, .75) * 10 + r() * 2));
      for (let y = 0; y <= kat; y++) { if (gol && y === 0) continue; const ic = y > 1 && y < kat - 1 && yer(X, Z) < 5.7 - y * .5 - 1.7; H.set(an(x, -y, z), ic ? 0 : [x, -y, z, y === 0 ? ust[(r() * ust.length) | 0] : y === 1 ? alt[0] : alt[1 + ((r() * (alt.length - 1)) | 0)]]); }
      for (let y = 0; y < tepe; y++) H.set(an(x, y + 1, z), [x, y + 1, z, ust[(r() * ust.length) | 0]]);
      if (gol) su.push([X, -.34, Z, S, .5, S, k.su[(r() * k.su.length) | 0]]);
    }
    const dolu = (x, y, z) => H.has(an(x, y, z)) ? 1 : 0;
    for (const b of H.values()) { if (!b) continue; const [x, y, z, rk] = b; c.set(rk);
      for (const { n, k: ks } of YON) { const X = x + n[0], Y = y + n[1], Zz = z + n[2]; if (dolu(X, Y, Zz)) continue; const ilk = F.p.length / 3, ao = [];
        for (const { u, v } of ks) { const a = dolu(X + u[0], Y + u[1], Zz + u[2]), e = dolu(X + v[0], Y + v[1], Zz + v[2]), t = a && e ? 3 : a + e + dolu(X + u[0] + v[0], Y + u[1] + v[1], Zz + u[2] + v[2]), ko = 1 - t * .13; ao.push(t);
          F.p.push((x + (n[0] + u[0] + v[0]) / 2) * S, (y - .5 + (n[1] + u[1] + v[1]) / 2) * S, (z + (n[2] + u[2] + v[2]) / 2) * S); F.n.push(...n); F.c.push(c.r * ko, c.g * ko, c.b * ko); }
        const [p, q] = ao[0] + ao[2] > ao[1] + ao[3] ? [1, 0] : [0, 1]; if (q) F.i.push(ilk, ilk + 1, ilk + 2, ilk, ilk + 2, ilk + 3); else F.i.push(ilk + 1, ilk + 2, ilk + 3, ilk + 1, ilk + 3, ilk); } }
    return { F, su };
  };
  const kaide = (L, c1, c2) => L.push([0, .16, -.9, 3.5, .32, 1.7, c1], [0, .46, -.9, 2.9, .3, 1.2, c2]);

  // ---- her elementin susleri  (L golgeli, P parlak, u(t) canlanan)
  const SUS = {
    kor(L, P, r) {
      for (let y = 0; y < 6; y++) { const w = 3 - y * .42; L.push([-3.1, y * .5 + .25, -2.7, w, .5, w, y % 2 ? '#4a1a22' : '#5c2028']); }
      P.push([-3.1, 3.05, -2.7, .8, .14, .8, '#ffd23f'], [-3.1, 2.1, -1.75, .3, 1.5, .3, '#ff8a1f'], [-3.1, 1, -1.35, .34, 1, .34, '#ffb52e'], [-3.4, .5, -1.15, .3, .7, .3, '#ff8a1f'], [-3.1, .06, -.8, .7, .12, .7, '#ffd23f'], [-2.7, .05, -.2, .5, .1, .7, '#ff8a1f']);
      [[3.4, -2.4, 1.6], [4, -1.5, .9], [2.7, -3.3, 1], [-4.4, .6, .8]].forEach(([x, z, h]) => { L.push([x, h / 2, z, .7, h, .7, '#3a141c', .4], [x + .3, h * .3, z + .3, .5, h * .6, .5, '#5c2028', .2]); P.push([x, h + .08, z, .3, .16, .3, '#ff8a1f', .4]); });
    },
    dalga(L, P, r) {
      [[-3.6, -2.2, '#ff7a8a'], [3.7, -2.4, '#ffb03a'], [-4.1, -.6, '#ff9ecb'], [3, -3.4, '#ff7a8a']].forEach(([x, z, c]) => { L.push([x, .7, z, .32, 1.4, .32, c], [x + .4, .9, z, .6, .26, .26, c], [x + .62, 1.2, z, .26, .7, .26, c], [x - .4, .6, z, .6, .26, .26, c], [x - .62, .95, z, .26, .8, .26, c]); });
      L.push([-2.6, .16, 2.9, .6, .32, .5, '#ffe3b0', .3], [-2.6, .4, 2.9, .34, .22, .3, '#ffc97a', .3]);
      for (let i = 0; i < 6; i++) L.push([2.6 + i * .34, .2, -1.2 - i * .3, .3, .4, .3, '#c98a4a', .7]);
    },
    simsek(L, P, r) {
      [[-3.4, -2.3, 3.2], [3.5, -2.5, 2.6], [-4.3, -.4, 1.7]].forEach(([x, z, h]) => { L.push([x, h / 2, z, .36, h, .36, '#3b2b6e']); for (let y = .7; y < h; y += .5) L.push([x, y, z, .8, .16, .8, '#ff9a3d']); P.push([x, h + .25, z, .6, .5, .6, '#ffe23d']); });
      [[4.2, -.9], [-2.7, -3.6], [2.2, -3.8], [3.9, .4]].forEach(([x, z], i) => P.push([x, .5, z, .34, 1.1, .34, '#ffe23d', .4, .2], [x + .34, .3, z + .1, .26, .6, .26, '#fff6a0', .2, -.3]));
    },
    orman(L, P, r) {
      const agac = (x, z, h, c) => { L.push([x, h * .3, z, .42, h * .6, .42, '#6b4226']); for (let y = 0; y < 4; y++) { const w = 2 - y * .46; L.push([x, h * .5 + y * .52, z, w, .52, w, c[y % 2], y * .2]); } };
      agac(-3.3, -2.3, 2.4, ['#1f8f4d', '#27a65a']); agac(3.5, -2.5, 1.9, ['#157a40', '#1f8f4d']); agac(-4.3, -.4, 1.2, ['#3cbf5a', '#2fae50']); agac(2.4, -3.7, 1.6, ['#27a65a', '#3cbf5a']);
      [[3.9, -.6, .8], [4.4, .1, .5], [-2.6, 3.2, .55]].forEach(([x, z, h]) => L.push([x, h / 2, z, .24, h, .24, '#fff1d6'], [x, h + .12, z, .8, .3, .8, '#e8402a'], [x, h + .33, z, .5, .16, .5, '#e8402a'], [x + .2, h + .29, z + .26, .18, .06, .18, '#fff'], [x - .2, h + .14, z + .41, .16, .14, .04, '#fff']));
      L.push([-3.3, .3, 1.2, 1.5, .55, .55, '#7a4a2a', .5], [-3.9, .3, 1.54, .08, .4, .4, '#e8c08a', .5]);
    },
    ay(L, P, r) {
      const m = []; for (let a = -10; a <= 10; a++) { const t = a / 10 * 2.1, w = .3 + Math.cos(t * .74) * .55; m.push([-3 - Math.cos(t) * 1.3, 4.6 + Math.sin(t) * 1.45, -2.9, w, .34, .42, a % 2 ? '#fff0c9' : '#ffe3a0', 0, 0]); } P.push(...m);
      L.push([-3.2, .5, -3, 1.2, 1, 1.2, '#5a3aa0'], [3.5, .8, -2.7, 1.1, 1.6, 1.1, '#4a2c8c'], [3.9, .4, -1.7, .9, .8, .9, '#6b48b8']);
      [[3.9, .3], [-4.2, -.5], [2.6, -3.6], [-2.5, 3.2], [4.3, -.7]].forEach(([x, z]) => { L.push([x, .4, z, .12, .8, .12, '#2f7a6a']); P.push([x, .9, z, .4, .2, .4, '#ff8ad0'], [x, 1.02, z, .2, .16, .2, '#fff6c9']); });
    },
    kristal(L, P, r) {
      const kr = (x, z, h, w, c1, c2, rz) => { L.push([x, h / 2, z, w, h, w, c1, .78, rz]); L.push([x - Math.sin(rz) * h * .5, h * .98, z, w * .66, w * .7, w * .66, c2, .78, rz]); };
      kr(-3.3, -2.5, 3.4, .95, '#ef4f9f', '#ffd1e8', .12); kr(-4.1, -1.6, 1.7, .6, '#19b8ae', '#c4fff6', .3); kr(-2.4, -3.4, 1.9, .6, '#19b8ae', '#c4fff6', -.1);
      kr(3.5, -2.5, 2.7, .85, '#19b8ae', '#c4fff6', -.14); kr(4.2, -1.5, 1.4, .55, '#ef4f9f', '#ffd1e8', -.3); kr(-4.2, .8, .8, .4, '#ef4f9f', '#ffd1e8', .2); kr(4.1, .2, .7, .38, '#8a6bff', '#e0d6ff', -.2);
    },
    buz(L, P, r) {
      for (let y = 0; y < 4; y++) for (let a = 0; a < 12; a++) { const q = Math.cos(y / 4 * 1.45) * 1.45, t = a / 12 * TAU; if (y < 2 && Math.abs(t - 1.57) < .5) continue; L.push([-3.1 + Math.cos(t) * q, y * .44 + .22, -2.2 + Math.sin(t) * q, .8 - y * .1, .44, .46, (a + y) % 2 ? '#ffffff' : '#d3edfb', -t + 1.57]); }
      L.push([-3.1, 1.86, -2.2, .7, .24, .7, '#fff'], [-3.1, .5, -2.3, 1, 1, .6, '#1d4f78']);
      [[3.4, -2.7, 2.6], [4.1, -1.7, 1.5], [2.6, -3.6, 1.6]].forEach(([x, z, h]) => { L.push([x, h * .35, z, .8, h * .7, .8, '#7cc4ee', .4], [x, h * .8, z, .5, h * .4, .5, '#b9e4fb', .4], [x, h * 1.06, z, .24, h * .22, .24, '#fff', .4]); });
      L.push([4, .35, .1, .8, .7, .8, '#fff'], [4, .95, .1, .56, .54, .56, '#fff'], [4, .97, .45, .12, .12, .3, '#ff8a1f'], [3.86, 1.08, .4, .08, .08, .06, '#17120f'], [4.14, 1.08, .4, .08, .08, .06, '#17120f'], [4, .72, .1, .66, .14, .66, '#e8402a']);
    },
    col(L, P, r) {
      for (let y = 0; y < 5; y++) { const w = 3.2 - y * .62; L.push([-3, y * .52 + .26, -2.6, w, .52, w, y % 2 ? '#d98a36' : '#eba24a']); } P.push([-3, 2.78, -2.6, .4, .36, .4, '#fff3a8', .78]);
      L.push([-3, .45, -.98, .6, .9, .1, '#6b3410']);
      [[3.5, -2.3, 2.2], [4.2, -.8, 1.2]].forEach(([x, z, h]) => L.push([x, h / 2, z, .5, h, .5, '#2fa35a'], [x + .5, h * .5, z, .5, .34, .34, '#2fa35a'], [x + .68, h * .68, z, .34, .7, .34, '#38b868'], [x - .5, h * .38, z, .5, .34, .34, '#2fa35a'], [x - .68, h * .55, z, .34, .6, .34, '#38b868'], [x, h + .1, z, .26, .2, .26, '#ff5d8a']));
      L.push([3, .3, -3.5, 1, .6, .8, '#c9762a', .3], [-4.2, .2, .8, .7, .4, .6, '#c9762a', .5], [-2.6, .12, 3, .7, .16, .16, '#fff1d6', .4], [-2.3, .12, 2.9, .16, .16, .5, '#fff1d6', .4]);
    }
  };

  // ---- yaratiklar: hepsi KartBorsa'ya ozel
  const goz = (x, y, z, w) => [[-x, y, z, w, w * 1.25, .08, '#17120f'], [x, y, z, w, w * 1.25, .08, '#17120f'], [-x + w * .2, y + w * .3, z + .05, w * .4, w * .4, .04, '#fff'], [x + w * .2, y + w * .3, z + .05, w * .4, w * .4, .04, '#fff']];
  const YAR = {
    kor: [[0, .5, 0, 1.3, .7, .95, '#2e2430'], [0, .9, -.05, 1, .2, .7, '#41333f'], [-.62, .16, .2, .16, .32, .16, '#2e2430'], [.62, .16, .2, .16, .32, .16, '#2e2430'], [-.55, .16, -.3, .16, .32, .16, '#2e2430'], [.55, .16, -.3, .16, .32, .16, '#2e2430'], [-.92, .62, .42, .3, .26, .3, '#2e2430'], [.92, .62, .42, .3, .26, .3, '#2e2430'], [-.98, .98, .6, .52, .5, .34, '#e8402a'], [.98, .98, .6, .52, .5, .34, '#e8402a'], [-.98, 1.16, .78, .14, .3, .14, '#2e2430'], [.98, 1.16, .78, .14, .3, .14, '#2e2430'], ...[-.36, 0, .36].map((x) => [x, 1.08, -.1, .2, .3, .2, '#ff9a1f']), [0, 1.2, -.1, .12, .3, .12, '#ffe04a'], [0, .36, .49, .5, .06, .04, '#ff9a1f'], ...goz(.27, .66, .5, .2)],
    dalga: [[0, .24, .1, .9, .42, 1.7, '#7fe3ea'], [0, .6, .78, .62, .66, .5, '#7fe3ea'], [-.2, 1.1, .8, .1, .46, .1, '#7fe3ea'], [.2, 1.1, .8, .1, .46, .1, '#7fe3ea'], [-.2, 1.36, .8, .2, .2, .2, '#ff8fb0'], [.2, 1.36, .8, .2, .2, .2, '#ff8fb0'], [0, .86, -.3, .86, .9, .96, '#1c5fd0'], [0, 1.42, -.42, .72, .3, .66, '#2f7df0'], [0, 1.66, -.2, .6, .24, .5, '#fff'], [0, 1.5, .1, .5, .22, .24, '#fff'], [.44, .86, -.3, .06, .5, .5, '#8fc4ff'], [-.44, .86, -.3, .06, .5, .5, '#8fc4ff'], [0, .46, 1.04, .22, .06, .04, '#17120f'], ...goz(.17, .7, 1.05, .15)],
    simsek: [[0, .74, -.1, .76, .68, 1.15, '#f3ecff'], [0, 1.24, .56, .62, .6, .56, '#f3ecff'], [0, 1.08, .92, .38, .3, .24, '#ffc9a0'], ...[[-.24, .3], [.24, .3], [-.24, -.5], [.24, -.5]].map(([x, z]) => [x, .22, z, .2, .44, .2, '#4a2fa0']), [-.26, 1.68, .5, .16, .4, .16, '#ffd21f', 0, .25], [.26, 1.68, .5, .16, .4, .16, '#ffd21f', 0, -.25], [-.44, 1.92, .5, .34, .16, .16, '#ffd21f'], [.44, 1.92, .5, .34, .16, .16, '#ffd21f'], [-.58, 2.12, .5, .16, .34, .16, '#ffd21f'], [.58, 2.12, .5, .16, .34, .16, '#ffd21f'], [-.44, 1.26, .5, .3, .14, .2, '#4a2fa0'], [.44, 1.26, .5, .3, .14, .2, '#4a2fa0'], [0, 1.08, -.1, .8, .1, .3, '#7a4bf0'], [0, 1.1, -.76, .16, .4, .16, '#7a4bf0', 0, 0, .5], [0, .84, .9, .14, .3, .1, '#f3ecff'], ...goz(.18, 1.34, .85, .15)],
    orman: [[0, .62, -.1, 1.05, .8, 1.4, '#a9713f'], [0, .86, .72, .8, .7, .66, '#b98050'], [0, .72, 1.08, .56, .4, .2, '#8f5c32'], [-.16, .78, 1.19, .1, .1, .04, '#3a2212'], [.16, .78, 1.19, .1, .1, .04, '#3a2212'], [-.3, 1.28, .6, .2, .2, .16, '#8f5c32'], [.3, 1.28, .6, .2, .2, .16, '#8f5c32'], ...[[-.34, .4], [.34, .4], [-.34, -.6], [.34, -.6]].map(([x, z]) => [x, .16, z, .28, .32, .3, '#8f5c32']), [0, 1.08, -.2, 1.12, .2, 1.3, '#4fc24a'], [.3, 1.24, -.5, .4, .2, .4, '#6fdc5c'], [-.26, 1.5, -.3, .16, .7, .16, '#6b4226'], [-.26, 1.95, -.3, .7, .4, .7, '#2fae50'], [-.26, 2.25, -.3, .4, .26, .4, '#6fdc5c'], [.34, 1.3, .1, .16, .2, .16, '#fff1d6'], [.34, 1.44, .1, .34, .12, .34, '#e8402a'], [0, .56, 1.19, .2, .05, .04, '#3a2212'], ...goz(.3, 1.02, 1.05, .14)],
    ay: [[0, 1.1, 0, .6, .7, .56, '#fff4fb'], [0, 1.6, .06, .7, .52, .6, '#fff4fb'], [0, .72, -.06, .42, .3, .42, '#d9b8ff'], [0, 1.28, .02, .72, .2, .66, '#ffd9ef'], [-.2, 2, .1, .08, .4, .08, '#7a4bd0', 0, .3], [.2, 2, .1, .08, .4, .08, '#7a4bd0', 0, -.3], [-.34, 2.24, .1, .28, .12, .12, '#ffe08a'], [.34, 2.24, .1, .28, .12, .12, '#ffe08a'], [-.46, 2.36, .1, .1, .2, .12, '#ffe08a'], [.46, 2.36, .1, .1, .2, .12, '#ffe08a'], [-.26, 1.44, .37, .14, .08, .04, '#ff9ecb'], [.26, 1.44, .37, .14, .08, .04, '#ff9ecb'], ...goz(.19, 1.62, .37, .17)],
    kristal: [[0, .5, 0, .8, .5, 1.5, '#2fc7bd'], [0, .3, 0, .6, .24, 1.3, '#c9fff4'], [0, .72, .86, .72, .56, .6, '#2fc7bd'], [0, .56, 1.2, .5, .24, .16, '#c9fff4'], ...[[-.44, .5], [.44, .5], [-.44, -.44], [.44, -.44]].map(([x, z]) => [x, .16, z, .24, .32, .26, '#1c9b93']), [0, 1.05, .2, .36, .7, .36, '#ff6fb3', .78], [0, 1.46, .2, .2, .3, .2, '#ffe0f0', .78], [0, .98, -.3, .3, .6, .3, '#ff6fb3', .78, 0, -.3], [.24, .9, -.02, .24, .4, .24, '#8a6bff', .78, -.4], [-.24, .9, -.02, .24, .4, .24, '#8a6bff', .78, .4], [0, .5, -.95, .36, .32, .5, '#2fc7bd'], [0, .7, -1.25, .26, .5, .26, '#2fc7bd'], [0, 1.06, -1.25, .3, .36, .3, '#ff6fb3', .78], [0, 1.1, .82, .2, .3, .2, '#ffe0f0', .78], ...goz(.3, .82, 1.17, .15)],
    buz: [[0, .86, -.1, 1.3, .96, 1.4, '#ffffff'], [0, .42, -.1, 1.4, .3, 1.5, '#e2f3fd'], [0, .98, .76, .8, .74, .5, '#cfe6f5'], [0, .76, 1.06, .5, .34, .16, '#8fb6cf'], [0, 1.46, .6, .9, .4, .6, '#ffffff'], [0, 1.26, .9, .5, .18, .14, '#ffffff'], [-.62, 1.3, .6, .4, .2, .2, '#4aa3e0'], [.62, 1.3, .6, .4, .2, .2, '#4aa3e0'], [-.78, 1.56, .6, .18, .44, .18, '#7cc9f7'], [.78, 1.56, .6, .18, .44, .18, '#7cc9f7'], ...[[-.4, .4], [.4, .4], [-.4, -.6], [.4, -.6]].map(([x, z]) => [x, .14, z, .3, .28, .3, '#5b7d94']), [-.12, .78, 1.15, .08, .08, .04, '#24435a'], [.12, .78, 1.15, .08, .08, .04, '#24435a'], ...goz(.24, 1.04, 1.03, .14)],
    col: [[0, .92, -.2, .84, .62, 1.3, '#e8b06a'], [0, 1.4, -.26, .56, .5, .62, '#d99a4e'], [0, 1.72, -.26, .3, .2, .36, '#8a5426'], [0, 1.2, .56, .36, .9, .34, '#e8b06a'], [0, 1.74, .74, .52, .48, .62, '#e8b06a'], [0, 1.62, 1.1, .4, .3, .22, '#f7d6a4'], [-.26, 2.04, .56, .16, .22, .12, '#d99a4e'], [.26, 2.04, .56, .16, .22, .12, '#d99a4e'], [0, 2.04, .72, .3, .16, .3, '#8a5426'], ...[[-.26, .26], [.26, .26], [-.26, -.66], [.26, -.66]].map(([x, z]) => [x, .32, z, .2, .64, .2, '#d99a4e']), [0, 1.06, .58, .52, .22, .5, '#e8402a'], [.2, .78, .84, .18, .46, .08, '#e8402a'], [0, 1.02, -.2, .9, .1, .7, '#19a7d8'], [0, 1.02, -.2, .92, .11, .2, '#ffd23f'], ...goz(.27, 1.84, .94, .13)]
  };
  const BORSI = [[0, .62, 0, .84, .84, .8, '#2a9d86'], [0, .54, .36, .54, .6, .14, '#ffe9c4'], [0, 1.4, .12, 1.02, .84, .88, '#2a9d86'], [0, 1.2, .62, .66, .38, .3, '#2a9d86'], [0, 1.06, .7, .5, .1, .2, '#ffe9c4'], [0, 1.98, .34, .24, .4, .24, '#ffe9c4'], [0, 2.24, .38, .14, .24, .14, '#fff6e2'], [-.5, 1.78, -.1, .16, .5, .4, '#e8503a', 0, .4], [.5, 1.78, -.1, .16, .5, .4, '#e8503a', 0, -.4], [0, 1.9, -.2, .14, .34, .4, '#e8503a'], [0, 1.2, -.46, .14, .34, .34, '#e8503a'], [-.28, .12, .14, .28, .26, .44, '#23806e'], [.28, .12, .14, .28, .26, .44, '#23806e'], [-.46, .7, .3, .18, .18, .36, '#2a9d86'], [.46, .7, .3, .18, .18, .36, '#2a9d86'], [0, .4, -.6, .3, .3, .6, '#2a9d86'], [0, .56, -.96, .2, .2, .3, '#e8503a'], [-.27, 1.52, .58, .26, .32, .06, '#ffd23f'], [.27, 1.52, .58, .26, .32, .06, '#ffd23f'], [-.24, 1.5, .62, .13, .24, .05, '#17120f'], [.24, 1.5, .62, .13, .24, .05, '#17120f'], [-.2, 1.58, .65, .07, .07, .03, '#fff'], [.28, 1.58, .65, .07, .07, .03, '#fff']];

  // ---- gerçek kart: yuvarlak köşeli, kalınlığı olan levha + açıya göre kayan parıltı
  const CW = 3.1, CH = CW * 88 / 63, kose = () => { const sh = new THREE.Shape(), w = CW / 2, h = CH / 2, q = .15; sh.moveTo(-w + q, -h); sh.lineTo(w - q, -h); sh.quadraticCurveTo(w, -h, w, -h + q); sh.lineTo(w, h - q); sh.quadraticCurveTo(w, h, w - q, h); sh.lineTo(-w + q, h); sh.quadraticCurveTo(-w, h, -w, h - q); sh.lineTo(-w, -h + q); sh.quadraticCurveTo(-w, -h, -w + q, -h); return sh; };
  const yuzG = new THREE.ShapeGeometry(kose(), 6), govG = new THREE.ExtrudeGeometry(kose(), { depth: .07, bevelEnabled: false, curveSegments: 6 }), uv = yuzG.attributes.uv, yp = yuzG.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, yp.getX(i) / CW + .5, yp.getY(i) / CH + .5);
  const arkaDoku = (() => { const c = document.createElement('canvas'); c.width = 252; c.height = 352; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = c.getContext('2d'), ciz = (im) => { g.fillStyle = '#17120f'; g.fillRect(0, 0, 252, 352); g.fillStyle = '#ffd23f'; g.fillRect(14, 14, 224, 324); for (let y = 0; y < 13; y++) for (let x = 0; x < 9; x++) { g.fillStyle = (x + y) % 2 ? '#1f8a77' : '#23806e'; g.fillRect(22 + x * 23.2, 22 + y * 23.8, 23.4, 24); } g.fillStyle = '#ffd23f'; g.fillRect(56, 106, 140, 140); if (im) g.drawImage(im, 62, 112, 128, 128); t.needsUpdate = true; }; ciz(); const im = new Image(); im.onload = () => ciz(im); im.src = o.logo; return t; })();
  const parV = 'varying vec2 u;varying float a;void main(){u=uv;vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);a=dot(n.xy,vec2(1.))+p.x*.03;gl_Position=projectionMatrix*p;}', parF = 'varying vec2 u;varying float a;uniform float g;void main(){float d=u.x*.9+u.y*.55-a*2.6-.3;vec3 r=.5+.5*cos(6.283*(d*1.5+vec3(0.,.33,.67)));float b=smoothstep(.34,0.,abs(fract(d*.62)-.5));gl_FragColor=vec4((r*.55+.45)*b*g,1.);}';
  const kartYap = (k) => {
    const g = new THREE.Group(), gv = new THREE.Mesh(govG, new THREE.MeshLambertMaterial({ color: '#f4f1e6' })); gv.position.z = -.075; gv.castShadow = true; g.add(gv);
    g.yuz = new THREE.Mesh(yuzG, new THREE.MeshBasicMaterial({ map: arkaDoku, fog: true })); g.add(g.yuz);
    const ar = new THREE.Mesh(yuzG, new THREE.MeshBasicMaterial({ map: arkaDoku, fog: true })); ar.rotation.y = Math.PI; ar.position.z = -.08; g.add(ar);
    const pr2 = new THREE.Mesh(yuzG, new THREE.ShaderMaterial({ vertexShader: parV, fragmentShader: parF, uniforms: { g: { value: .2 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); pr2.position.z = .006; g.add(g.par = pr2);
    return g;
  };
  /* resimler: önce kendi sunucumuz (/ada/…), olmazsa kaynak site. Hepsi aynı anda iner; gelene kadar kartın arka yüzü görünür, boş kart görünmez */
  const resim = (u) => new Promise((ok, no) => { const im = new Image(); if (u[0] !== '/') im.crossOrigin = 'anonymous'; im.decoding = 'async'; const z = setTimeout(() => { im.onload = im.onerror = null; im.src = ''; no(); }, 8000); im.onload = () => { clearTimeout(z); ok(im); }; im.onerror = () => { clearTimeout(z); no(); }; im.src = u; });
  const depo = new Map();
  const doku = (u) => { let s = depo.get(u); if (!s) { s = resim(u).then(async (im) => { try { await im.decode(); } catch (e) {} const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; s.t = t; return t; }); depo.set(u, s); s.catch(() => depo.delete(u)); if (depo.size > 26) for (const [a, x] of depo) { if (depo.size <= 20) break; if (x.t && !adalar.some((A) => A.kart.yuz.material.map === x.t)) { x.t.dispose(); depo.delete(a); } } } return s; };
  const ilki = async (l) => { for (const u of l) try { return await doku(u); } catch (e) {} return null; };
  const giydir = async (A, keskin, dene = 0) => { const c = A.k.kartlar[A.sira], no = A.sira; if (!c) return; const tak = (t, ks) => { if (!t || kap || A.sira !== no || A.keskin > ks) return; A.kart.yuz.material.map = t; A.keskin = ks; uyan(); };
    const k = ilki(c.kucuk).then((t) => { tak(t, 1); return t; }), b = keskin ? ilki(c.buyuk).then((t) => { tak(t, 2); return t; }) : null, s = [await k, await b];
    if (!s[0] && !s[1] && dene < 3 && !kap && A.sira === no) setTimeout(() => A.sira === no && !kap && giydir(A, keskin, dene + 1), 2500 * (dene + 1));
    if (keskin && !kap && A.i === sec && A.k.kartlar.length > 1) { const s2 = A.k.kartlar[(A.sira + 1) % A.k.kartlar.length]; ilki(s2.kucuk).then(() => ilki(s2.buyuk)); } };

  // ---- adalari kur
  const yuvG = new THREE.CircleGeometry(1.05, 18), golM = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .26, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const adalar = o.K.map((k, i) => { const g = new THREE.Group(), a = i / N * TAU, A = { g, k, i, faz: i * 1.13, sira: 0, cev: 0, keskin: 0 }; g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.rotation.y = a; halka.add(g); A.kart = kartYap(k); A.kart.position.set(0, 3.15, -.9); g.add(A.kart); return A; });
  /* adalar tek tek kurulur (önce görünen): sayfa açılırken donma olmaz */
  const kur = (A) => {
    const { g, k, i } = A, r = rr(31 + i * 517), L = [], { F, su } = govde(k, i), P = []; SUS[k.id](L, P, r); kaide(L, k.kaide[0], k.kaide[1]);
    g.add(ag(L, null, F)); if (P.length) g.add(A.par = ag(P, isik));
    if (su.length) { A.su = ag(su, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .88 })); A.su.castShadow = false; g.add(A.su); }
    // uzun ot
    A.ot = new THREE.Group(); A.ot.position.set(2.35, 0, 2.3); g.add(A.ot); A.bic = [];
    for (let q = 0; q < 5; q++) { const B = []; for (let e = 0; e < 13; e++) { const x = (r() - .5) * 2.7, z = (r() - .5) * 1.7, h = .8 + r() * .75; B.push([x, h / 2, z, .17, h, .17, k.ot[(r() * k.ot.length) | 0], r(), (r() - .5) * .3], [x + .1, h * .4, z + .05, .13, h * .8, .13, k.ot[(r() * k.ot.length) | 0], r(), (r() - .5) * .8]); } const m = ag(B); A.ot.add(m); A.bic.push(m); }
    // yaratik
    A.y = new THREE.Group(); const c = ag(YAR[k.id]); A.y.add(c); A.y.scale.setScalar(1.12); A.govde = c; g.add(A.y);
    if (k.kan) A.kan = [-1, 1].map((s) => { const m = ag(k.kan(s)); m.position.set(s * .28, k.kanY, k.id === 'ay' ? -.2 : 0); A.y.add(m); return m; });
    A.bul = !!k.bulundu; A.yt = 0; A.zip = 0; A.don = 0; A.gez = .55;
    const hit = (x, y, z, s, t) => { const m = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); m.position.set(x, y, z); m.userData = { t, i }; return m; };
    A.hY = hit(0, 1, 0, 1.25, 'yaratik'); A.y.add(A.hY); g.add(A.hO = hit(2.35, .7, 2.3, 1.5, 'ot'), A.hA = hit(0, 0, 0, 5.4, 'ada')); A.hK = hit(0, 3.2, -.9, 2.1, 'kart'); g.add(A.hK);
    // parcacik
    const n = 46, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: k.toz[0] }), n); im.frustumCulled = false; A.toz = im; if (o.dokun) im.count = 26; A.tz = Array.from({ length: n }, () => [(r() - .5) * 12, r() * 9, (r() - .5) * 11, .06 + r() * .1, .4 + r() * .9, r() * 9]); g.add(im);
    A.golge = new THREE.Mesh(yuvG, golM); A.golge.rotation.x = -Math.PI / 2; A.golge.position.y = .03; g.add(A.golge); A.hazir = true;
  };
  const borsi = ag(BORSI), bGrup = new THREE.Group(); bGrup.add(borsi); const kanat = [-1, 1].map((s) => { const m = ag([[s * .5, .2, 0, .9, .5, .1, '#e8503a', 0, s * .35], [s * .84, -.02, 0, .44, .4, .1, '#c93a28', 0, s * .35]]); m.position.set(s * .36, .8, -.3); bGrup.add(m); return m; }); bGrup.scale.setScalar(.78); sc.add(bGrup);
  const hB = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hB.position.y = 1; hB.userData = { t: 'borsi' }; bGrup.add(hB);
  // bulutlar
  const bulut = Array.from({ length: 9 }, (_, i) => { const r = rr(900 + i * 77), L = []; for (let q = 0; q < 5; q++) L.push([(q - 2) * 1.1, r() * .5, r() * .6, 1.5, .7 + r() * .8, 1.3, '#ffffff']); const m = ag(L, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .9 })); m.castShadow = m.receiveShadow = false; const a = i / 9 * TAU; m.position.set(Math.sin(a) * (25 + r() * 8), -5 + r() * 13, -22 - r() * 12); m.scale.setScalar(.8 + r()); sc.add(m); return m; });
  // patlama
  const pn = 40, pat = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), pn), pv = []; pat.frustumCulled = false; sc.add(pat); const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), SK = new THREE.Vector3();
  for (let i = 0; i < pn; i++) { pv.push({ p: new THREE.Vector3(0, -99, 0), v: new THREE.Vector3(), s: 0 }); pat.setColorAt(i, renk('#fff')); }
  const patla = (w, cs) => { pat.visible = true; pv.forEach((q, i) => { q.p.copy(w); q.v.set((Math.random() - .5) * 7, 3 + Math.random() * 6, (Math.random() - .5) * 7); q.s = .1 + Math.random() * .2; pat.setColorAt(i, renk(cs[i % cs.length])); pat.instanceColor.needsUpdate = true; }); };

  let sec = 0, aci = 0, hedef = 0, mod = 'genel', fx = 0, fy = 0, mx = 0, my = 0, tut = null, yol = 0, bZip = 0, gorunur = true, son = 0, t = 0, kap = false, uyanik = 0, kay = 0, olcBas = Infinity, olc = [], sayac = 0, golSay = 0;
  const uyan = (ms = 1400) => { uyanik = Math.max(uyanik, performance.now() + ms); if (planK > 1) { clearTimeout(planK - 1); planK = 0; sirada_(0); } };
  let planK = 0, uyur = 0; const sirada_ = (ms) => { if (planK) return; if (ms) planK = setTimeout(() => { planK = 1; requestAnimationFrame(kare); }, ms) + 1; else { planK = 1; requestAnimationFrame(kare); } };
  const diril = () => { if (uyur && gorunur && !document.hidden && !kap) { uyur = 0; sirada_(0); } }; document.addEventListener('visibilitychange', diril);
  const kp0 = new THREE.Vector3(), kb = new THREE.Vector3(), hp = new THREE.Vector3(), hb = new THREE.Vector3();
  const kameraHedef = () => { if (mod === 'kart') { hp.set(o.dar ? 0 : -.2, 3.5, R + (o.dar ? 11.4 : 9.6)); hb.set(o.dar ? 0 : -1.5, o.dar ? 2.2 : 3.65, R - .9); } else { hp.set(0, o.dar ? 6.8 : 5.9, R + (o.dar ? 18.5 : 17)); hb.set(o.dar ? 0 : -1.5, o.dar ? -1.15 : 1.75, R); } };
  kameraHedef(); kp0.copy(hp); kb.copy(hb);
  const boy = () => { uyan(); const w = tuval.clientWidth || 300, h = tuval.clientHeight || 300; gl.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(boy); ro.observe(tuval); boy();
  const io = new IntersectionObserver((e) => { gorunur = e[0].isIntersecting && e[0].intersectionRatio > .04; diril(); }, { threshold: [0, .05, .2] }); io.observe(tuval);
  const git = (i) => { const n = Math.round(hedef / (TAU / N)); let d = ((i - ((n % N) + N) % N) + N) % N; if (d > N / 2) d -= N; hedef = (n + d) * TAU / N; uyan(2600); bildir(); };
  const bildir = () => { const n = ((Math.round(hedef / (TAU / N)) % N) + N) % N; if (n !== sec) { sec = n; mod = 'genel'; kameraHedef(); giydir(adalar[n], true); o.degis({ sec, mod }); } };
  const modYap = (m) => { uyan(); mod = m; kameraHedef(); o.degis({ sec, mod }); };
  const ray = new THREE.Raycaster(), nok = new THREE.Vector2();
  const vur = (e) => { const b = tuval.getBoundingClientRect(); nok.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(nok, kam); const A = adalar[sec]; if (!A.hazir) return; const h = ray.intersectObjects([A.hY, A.hO, A.hK, ...(bGrup.visible ? [hB] : []), ...adalar.filter((x) => x !== A && x.hazir).map((x) => x.hA)]); const s = { yaratik: 0, ot: 1, borsi: 2, kart: 3, ada: 4 }; return h.map((x) => x.object.userData).sort((p, q) => s[p.t] - s[q.t])[0]; };
  const bulYap = () => { const A = adalar[sec]; if (!A.hazir) return; uyan(3000); if (!A.bul) { A.bul = true; A.zip = 1; A.don = 1; A.yt = 0; A.g.localToWorld(V.set(2.35, .8, 2.3)); patla(V, A.k.ot.concat('#fff')); o.bulundu(sec); } else { A.zip = 1; A.don = 1; A.y.getWorldPosition(V); V.y += 1; patla(V, ['#ff5d8a', '#fff', A.k.toz[0]]); } };
  let fareSon = 0;
  const bas = (e) => { uyan(2600); tut = [e.clientX, e.clientY]; yol = 0; };
  const ger = (e) => { uyan(tut ? 2600 : 900); const b = tuval.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width * 2 - 1; my = (e.clientY - b.top) / b.height * 2 - 1; if (tut) { const d = e.clientX - tut[0]; yol += Math.abs(d) + Math.abs(e.clientY - tut[1]); if (mod === 'genel') hedef -= d * .0046 * (o.dar ? 1.7 : 1); tut = [e.clientX, e.clientY]; } else if (e.pointerType === 'mouse' && e.timeStamp - fareSon > 70) { fareSon = e.timeStamp; const u = vur(e); tuval.style.cursor = u ? 'pointer' : 'grab'; adalar[sec].uzer = u && u.t === 'ot'; } };
  const bir = (e) => { if (!tut) return; tut = null; uyan(2600); hedef = Math.round(hedef / (TAU / N)) * TAU / N; bildir(); if (yol < 7 && e.type === 'pointerup') { const u = vur(e); if (!u) { if (mod === 'kart') modYap('genel'); return; } if (u.t === 'ot' || u.t === 'yaratik') bulYap(); else if (u.t === 'kart') o.kartAc(); else if (u.t === 'ada') git(u.i); else if (u.t === 'borsi') { bZip = 1; patla(bGrup.position, ['#ffd23f', '#e8503a', '#fff']); if (window.kbBorsi) window.kbBorsi.ac(); } } };
  tuval.addEventListener('pointerdown', bas); tuval.addEventListener('pointermove', ger); tuval.addEventListener('pointerup', bir); tuval.addEventListener('pointerleave', bir); tuval.addEventListener('pointercancel', bir);
  const kaliteUygula = () => { gl.shadowMap.enabled = gun.castShadow = kal < 1; sc.traverse((m) => { if (m.material && kal === 1) m.material.needsUpdate = true; }); gl.setPixelRatio(PR()); boy(); };
  const kayd = () => { kay = performance.now(); }; addEventListener('scroll', kayd, { passive: true });
  const gokR = o.K.map((k) => renk(k.gok));

  const kare = (z) => {
    /* 2 Ocak 2027 (hız): çizim gerekmiyorsa kare de istenmez; döngü sayfayı boşuna uyandırmaz */
    if (kap) return; planK = 0; if (!gorunur || document.hidden) { son = z; uyur = 1; return; }
    const bekle = (o.dur && o.dur()) || (o.dokun && z - kay < 110) || (kal > 2 && z > uyanik) || (o.dokun && z > uyanik + 20000); sirada_(bekle ? 180 : z < uyanik ? 0 : 22);
    if (bekle) { son = z; return; }   // telefonda sayfa kayarken çizim durur: kaydırma takılmaz
    /* 2 Ocak 2027 (hız): dokunulurken/dönerken tam hız; kendi halindeyken saniyede 30 kare; telefonda 20 sn dokunulmazsa durur (pil, ısınma, kasma) */
    const ayik = z < uyanik;
    if (z - son < (ayik ? 9.5 : 31)) return;
    const ara = z - son; if (ayik && z > olcBas && ara < 260 && olc.push(ara) === 45) { olc.sort((p, q) => p - q); const or = olc[30]; olc = []; o.kalite && o.kalite(kal, or); if (or > 23 && kal < 3) { kal++; kaliteUygula(); olcBas = z + 700; o.kalite && o.kalite(kal, or, 1); } }
    const dt = Math.min(.05, (z - son) / 1000 || .016) * (o.hiz || 1); son = z; const dur = sakin.matches; if (!dur) t += dt; const yum = dur ? 1 : 1 - Math.pow(.0025, dt), y2 = dur ? 1 : 1 - Math.pow(.02, dt);
    aci += (hedef - aci) * yum; halka.rotation.y = -aci; fx += (mx - fx) * y2; fy += (my - fy) * y2;
    kp0.lerp(hp, yum); kb.lerp(hb, yum); const c = mod === 'kart' ? 3.4 : 1.6; kam.position.set(kp0.x + (dur ? 0 : fx * c), kp0.y - (dur ? 0 : fy * c * .55), kp0.z); kam.lookAt(kb);
    gok.lerp(gokR[sec], yum); yari.intensity += ((o.K[sec].gece ? 1.15 : 1.75) - yari.intensity) * yum; gun.intensity += ((o.K[sec].gece ? 1.5 : 2.5) - gun.intensity) * yum;
    adalar.forEach((A, i) => {
      const yak = i === sec; A.g.position.y = Math.sin(t * .7 + A.faz) * .22;
      const uzak = Math.abs(((i - aci / TAU * N) % N + N + N / 2) % N - N / 2); A.canli = A.hazir && uzak < 1.6; A.g.visible = uzak < (kal > 1 ? 2.4 : 4.1); A.kart.par.visible = A.canli && kal < 2; if (A.hazir) { A.ot.visible = A.canli; A.y.visible = A.canli; A.toz.visible = A.canli && kal < 2; }
      if (A.kart) { A.kart.position.y = 3.15 + Math.sin(t * 1.3 + A.faz) * .1; A.cev = Math.max(0, A.cev - dt * 1.7); if (A.bek && A.cev < .5) { A.bek = 0; A.sira = (A.sira + 1) % A.k.kartlar.length; A.keskin = 0; if (A.siraT && A.siraT.t) { A.kart.yuz.material.map = A.siraT.t; } else A.kart.yuz.material.map = arkaDoku; giydir(A, true); } A.kart.rotation.y = Math.sin(t * .6 + A.faz) * .2 + (yak ? fx * .34 : 0) + (1 - A.cev) * TAU * (A.cev > 0 ? 1 : 0); A.kart.rotation.x = yak ? fy * .14 : 0; }
      if (!A.canli) return;
      if (A.su) A.su.position.y = Math.sin(t * 1.6) * .06; if (A.par && A.k.id === 'simsek') A.par.visible = Math.sin(t * 9) + Math.sin(t * 5.3) > -1.5;
      // ot
      const kip = !A.bul && Math.sin(t * 1.1 + A.faz) > .1 ? 1 : 0; A.bic.forEach((b, q) => { b.rotation.z = Math.sin(t * 1.5 + q) * .05 + (kip || A.uzer ? Math.sin(t * 21 + q * 1.7) * .09 : 0); b.rotation.x = Math.sin(t * 1.2 + q * 2) * .04; });
      // yaratik
      A.zip = Math.max(0, A.zip - dt * 1.25); A.don = Math.max(0, A.don - dt * 1.25); const h = Math.sin((1 - A.zip) * Math.PI) * (A.zip > 0 ? 2.4 : 0);
      if (!A.bul) { const gz = .12 + Math.max(0, Math.sin(t * 1.1 + A.faz)) * .34; A.y.position.set(2.35, gz - .55, 2.2); A.y.rotation.y = -.1 + Math.sin(t * .5) * .3; }
      else {
        A.yt += dur ? 0 : dt; const dv = A.yt * .32, dm = (Math.sin(dv * 1.7) > .35) ? 0 : 1; if (dm && A.zip <= 0) A.gez += dt * .34 * (Math.sin(dv * .6) > 0 ? 1 : -1);
        const aa = (o.dar ? -.2 : -.05) + Math.sin(A.gez * .9) * (o.dar ? .42 : .55), rd = 3.5, tx = Math.sin(aa) * rd, tz = Math.cos(aa) * rd * .95; const hz = dm && A.zip <= 0 ? Math.abs(Math.sin(t * 7)) : 0;
        const dx = tx - A.y.position.x, dz = tz - A.y.position.z, uc = A.k.uc ? .7 + Math.sin(t * 2) * .2 : 0; A.y.position.x += dx * y2; A.y.position.z += dz * y2; A.y.position.y = hz * .3 + h + uc;
        const hy = dm && Math.hypot(dx, dz) > .01 ? Math.atan2(dx, dz) * .75 : fx * .5; A.y.rotation.y += ((A.don > 0 ? hy : hy) - A.y.rotation.y) * y2 * .6; A.govde.rotation.y = A.don * TAU; const ez = 1 + (hz < .15 && dm ? -.09 : 0) + Math.sin(t * 3) * .02; A.govde.scale.set(2 - ez, ez, 2 - ez);
      }
      A.golge.visible = kal > 0 && A.bul; if (A.golge.visible) { A.golge.position.x = A.y.position.x; A.golge.position.z = A.y.position.z; A.golge.scale.setScalar(Math.max(.4, 1 - A.y.position.y * .22)); }
      if (A.kan) A.kan.forEach((m, q) => { m.rotation.y = (q ? -1 : 1) * (.35 + Math.sin(t * 9) * .6); });
      // toz
      if (!A.toz.visible) return; const f = A.k.tozYon; A.tz.forEach((p, q) => { if (q >= A.toz.count) return; let y = f > 0 ? (p[1] + t * p[4] * f) % 9 : f < 0 ? 9 - ((p[1] - t * p[4] * f) % 9) : p[1] + Math.sin(t * p[4] + p[5]) * .4; const s = p[3] * (f ? Math.min(1, y, 9 - y) : .5 + .5 * Math.sin(t * 2 * p[4] + p[5])); E.set(t * p[4], t * p[4] + p[5], 0); SK.setScalar(Math.max(.001, s)); M.compose(V.set(p[0] + Math.sin(t * p[4] + p[5]) * .5, y - .6, p[2]), Q.setFromEuler(E), SK); A.toz.setMatrixAt(q, M); }); A.toz.instanceMatrix.needsUpdate = true;
    });
    // borsi
    bGrup.visible = !(window.kbBorsi && window.kbBorsi.ucuyor()); /* Borsi ekranda uçuyorsa adada ikincisi durmasın */ bZip = Math.max(0, bZip - dt * 1.1); const bx = mod === 'kart' ? (o.dar ? -1.9 : 2.5) : (o.dar ? -2.7 : -2.9), dn = aci - hedef; V.set(bx + Math.sin(t * .8) * .22, (mod === 'kart' ? .1 : 1.15) + Math.sin(t * 2.1) * .2 + Math.sin((1 - bZip) * Math.PI) * (bZip > 0 ? 1.6 : 0), R + 2.6); bGrup.position.lerp(V, y2); if (bGrup.position.y < -50) bGrup.position.copy(V);
    bGrup.rotation.y = .42 + fx * .5 + bZip * TAU; bGrup.rotation.z = Math.max(-.5, Math.min(.5, dn * .8)); kanat.forEach((m, q) => { m.rotation.y = (q ? -1 : 1) * (.2 + Math.sin(t * 13) * .55); });
    bulut.forEach((b, i) => { b.position.x += dur ? 0 : dt * (.15 + i * .02); if (b.position.x > 34) b.position.x = -34; });
    if (pat.visible = pv[0].s > 0 || pat.visible && pv.some((q) => q.s > 0)) pv.forEach((q, i) => { if (q.s > 0) { q.v.y -= 14 * dt; q.p.addScaledVector(q.v, dt); q.s = Math.max(0, q.s - dt * .22); } E.set(t * 4 + i, t * 3, 0); M.compose(q.p, Q.setFromEuler(E), SK.setScalar(Math.max(.0001, q.s))); pat.setMatrixAt(i, M); }); pat.instanceMatrix.needsUpdate = true;
    if (kal < 1 && (Math.abs(aci - hedef) > .002 || ++golSay % 2 === 0)) gl.shadowMap.needsUpdate = true;
    gl.render(sc, kam);
    if (o.balon) { const A = adalar[sec]; if (A.bul) A.y.getWorldPosition(V), V.y += 2.5; else A.g.localToWorld(V.set(2.35, 2, 2.3)); V.project(kam); const w = tuval.clientWidth, h = tuval.clientHeight; o.balon((V.x * .5 + .5) * w, (-V.y * .5 + .5) * h, mod === 'genel' && Math.abs(aci - hedef) < .12 && !tut); }
  };
  kur(adalar[0]); sirada_(0); uyan(4000);
  const ilk = giydir(adalar[0], true), sirali = [1, 7, 2, 6, 3, 5, 4]; adalar.forEach((A, i) => { if (i) giydir(A, false); });
  const sonraki = () => { if (kap) return; const n = sirali.shift(); if (n == null) { olcBas = performance.now() + 1200; uyan(5000); return; } kur(adalar[n]); uyan(); bosta(sonraki); };
  /* uzak adalar tarayıcı boştayken tek tek kurulur: açılışta sayfa kilitlenmez */
  const bosta = (f) => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 120); setTimeout(() => bosta(sonraki), 500);
  /* olc(n): n kareyi art arda çizip ekran kartını bekler → kare başına ms (sekme gizliyken de ölçer) */
  const olcum = (n = 40) => { const c = gl.getContext(), b = new Uint8Array(4), t0 = performance.now(); for (let i = 0; i < n; i++) { gl.shadowMap.needsUpdate = kal < 1; gl.render(sc, kam); } c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, b); return { ms: +((performance.now() - t0) / n).toFixed(2), cagri: gl.info.render.calls, ucgen: gl.info.render.triangles, kal }; };
  return { ilk, olcum, kalite: () => kal, git, bulYap, modYap, sirada: () => { const A = adalar[sec]; if (A.k.kartlar.length > 1 && !A.cev) { A.cev = 1; A.bek = 1; A.siraS = (A.sira + 1) % A.k.kartlar.length; const c = A.k.kartlar[A.siraS]; A.siraT = doku(c.kucuk[0]); A.siraT.catch(() => {}); uyan(2200); return A.siraS; } return A.sira; }, sira: () => adalar[sec].sira, yon: (d) => { uyan(2600); hedef = (Math.round(hedef / (TAU / N)) + d) * TAU / N; bildir(); }, kapat: () => { kap = true; clearTimeout(planK - 1); document.removeEventListener('visibilitychange', diril); removeEventListener('scroll', kayd); ro.disconnect(); depo.forEach((s) => s.t && s.t.dispose()); depo.clear(); io.disconnect(); sc.traverse((m) => { m.geometry && m.geometry.dispose && m.geometry.dispose(); }); gl.dispose(); gl.forceContextLoss && gl.forceContextLoss(); } };
}

/* ---------- görünüm ---------- */
/* CSS index.html'deki <style id="kb-ada-css"> içinde (ilk açılışta zıplama olmasın diye); burada yalnız en sona taşınır ki diğer tasarım katmanlarını ezebilsin */
const st=document.getElementById('kb-ada-css');if(st)document.head.appendChild(st);

/* ---------- veri: her adanın gerçek kartları ---------- */
const BUZ=/\b(Articuno|Glaceon|Lapras|Regice|Kyurem|Baxcalibur|Chien-Pao|Froslass|Abomasnow|Suicune|Dewgong|Mamoswine|Vanilluxe|Avalugg|Cloyster|Glalie|Beartic|Frosmoth|Eiscue|Calyrex|Ninetales|Weavile)\b/;
const TUR={orman:'Grass',kor:'Fire',dalga:'Water',simsek:'Lightning',ay:'Darkness',kristal:'Psychic',col:'Fighting'};
const ADI={orman:['Çimen','Grass'],kor:['Ateş','Fire'],dalga:['Su','Water'],simsek:['Elektrik','Lightning'],ay:['Karanlık','Darkness'],kristal:['Psişik','Psychic'],buz:['Buz','Ice'],col:['Dövüş','Fighting']};
const YOL={orman:'M16 2L26 14H21L28 23H18V30H14V23H4L11 14H6Z',kor:'M17 1C19 8 27 12 27 20A11 11 0 0 1 5 20C5 15 8 13 9 8C12 10 13 12 13 14C16 11 17 6 17 1Z',dalga:'M16 2C21 9 26 14 26 20A10 10 0 0 1 6 20C6 14 11 9 16 2Z',simsek:'M19 1L6 18H14L11 31L26 12H17Z',ay:'M20 3A13 13 0 1 0 29 21A11 11 0 0 1 20 3Z',kristal:'M9 4H23L30 13L16 30L2 13Z',buz:'M14 1H18V8L23 4L26 7L20 13H31V18H20L26 25L23 28L18 23V31H14V23L9 28L6 25L12 18H1V13H12L6 7L9 4L14 8Z',col:'M16 5L31 28H1Z'};
/* oyun: 'pk' (İngilizce/Japonca Pokémon), 'cp', 'mg'. X = o oyunun dünyası */
const PK={K:KARTLAR,ADI,YOL,M:{defter:['Yaratık defteri','Creature notebook'],ses:['Bir şey kıpırdadı!','Something moved!'],dokun:['Otlara dokun','Tap the grass'],hepsi:['Bütün yaratıkları buldun!','You found every creature!'],sahne:['Döndürülebilen 3 boyutlu kart adaları','Rotatable 3D card islands'],ada:[' adası',' island'],onceki:['Önceki ada','Previous island'],sonraki:['Sonraki ada','Next island'],sec:['Ada seç','Pick an island']}};
let X=PK,OY='pk';const oyun=()=>DIL==='cp'||DIL==='mg'?DIL:'pk',BA=()=>'kb_ada_bul'+(OY==='pk'?'':'_'+OY),m2=k=>X.M[k][EN?1:0];
let oyP=null;const oyunYukle=()=>window.KB_OYUN?Promise.resolve():oyP||(oyP=new Promise((y,n)=>{const s=document.createElement('script');s.src='/kb-oyun.js'+(SUR?'?'+SUR:'');s.onload=y;s.onerror=()=>{oyP=null;n(new Error('oyun'));};document.head.append(s);}));
const bulOku=()=>{try{return JSON.parse(localStorage.getItem(BA())||'[]').filter(x=>X.ADI[x]);}catch(e){return [];}};
let bul=bulOku();
let HAZ={};const hazP=fetch('/ada/ada.json'+(SUR?'?'+SUR:'')).then(r=>r.ok?r.json():{}).then(j=>{HAZ=j||{};}).catch(()=>{});
function adresler(c){const k=[],b=[],s=imgSmall(c)||'';if(OY!=='pk'){const u=String(c[13]||s);return {kucuk:[px(u,367,82),u+(u.includes('?')?'&':'?')+'kb=c'],buyuk:[px(u,734,88),u+(u.includes('?')?'&':'?')+'kb=c']};}
  if(/assets\.tcgdex\.net/.test(s)){const t=s.replace(/\/(low|high)\.webp$/,'');k.push(t+'/low.webp');b.push(t+'/high.webp');}
  else{let t=null;if(/images\.scrydex\.com/.test(s))t=s.replace(/\/(small|medium|large)$/,'');else if(!String(c[14]).startsWith('ja-'))t='https://images.scrydex.com/pokemon/'+c[14];
    if(t){k.push(t+'/medium');b.push(t+'/large');}}
  if(/^https?:/.test(s)){k.push(px(s,367,82));b.push(px(imgLarge(c)||s,734,88));}
  return {kucuk:k,buyuk:b};}
/* hazır liste (ada_kart.py her yayında seçer; resimleri kendi sunucumuzda). Yoksa tarayıcı kataloğu kendisi tarar. */
const kartYaz=(i,yerel)=>{const c=CAT.cards[i],mv=OZET?mainValue(OZET.c[c[14]]):null,a=adresler(c);if(yerel){a.kucuk.unshift('/ada/'+yerel+'-k.webp');a.buyuk.unshift('/ada/'+yerel+'-b.webp');}return Object.assign({i,ad:c[0],set:setOf(c)[1]+' · #'+c[2],v:mv?mv.tl:0,p:mv?pct(mv.tl,mv.prev):null},a);};
/* Cyberpunk: önce türler (Legend, Program, Gear, Unit), kalanlar renge göre. Magic: araziler ayrı, gerisi renge göre; token ve art kartları girmez. ada_kart.py ile aynı kural */
const OK_MG={'Beyaz':'beyaz','Mavi':'mavi','Siyah':'siyah','Kırmızı':'kirmizi','Yeşil':'yesil','Çok renkli':'cok','Renksiz':'renksiz'},OK_CP={Legend:'efsane',Program:'program',Gear:'donanim',Unit:'birim'};
function oyunKartlari(){const T=[];for(let i=0;i<CAT.cards.length;i++){const c=CAT.cards[i];if(!c||dilOf(c)!==DIL||!c[13])continue;const m=mainValue(OZET&&OZET.c[c[14]]);if(m&&m.tl)T.push([m.tl,i,c]);}T.sort((a,b)=>b[0]-a[0]);
  const R={},gor=new Set();for(const k in X.ADI)R[k]=[];const koy=(k,i,c)=>{if(!k||R[k].length>5||gor.has(c[0]))return;gor.add(c[0]);R[k].push(kartYaz(i));};
  if(DIL==='mg')for(const [,i,c] of T){if(/^(Token|Art Card|Emblem|Card|Plane|Scheme|Stickers|Phenomenon)$/.test(c[4]))continue;koy(c[4]==='Land'?'arazi':OK_MG[c[5]],i,c);}
  else{for(const [,i,c] of T)koy(OK_CP[c[4]],i,c);for(const [,i,c] of T)koy(OK_MG[c[5]]||(c[5]==='Sarı'?'sari':null),i,c);}return R;}
function kartlariSec(){const h=HAZ[DIL];if(h){const R={};let tam=true;for(const k in X.ADI){R[k]=(h[k]||[]).filter(x=>BYID[x[0]]!=null).map(x=>kartYaz(BYID[x[0]],x[1]));if(!R[k].length)tam=false;}if(tam)return R;}
  if(OY!=='pk')return oyunKartlari();
  const L={};for(const k in ADI)L[k]=[];
  for(let i=0;i<CAT.cards.length;i++){const c=CAT.cards[i];if(!c||dilOf(c)!==DIL||(!c[13]&&DIL!=='en')||ozMu(setOf(c)))continue;const t=c[7]||'';if(!t)continue;
    const mv=OZET?mainValue(OZET.c[c[14]]):null,v=mv?mv.tl:0;if(OZET&&!v)continue;
    const buz=/Water/.test(t)&&BUZ.test(c[0]);let k=buz?'buz':null;if(!k)for(const x in TUR)if(t===TUR[x]){k=x;break;}if(!k)continue;
    const l=L[k];if(l.length<60||v>l[l.length-1][0]){l.push([v,i,mv]);l.sort((a,b)=>b[0]-a[0]);if(l.length>60)l.length=60;}}
  const R={};for(const k in L){const ad=new Set(),r=[];for(const [v,i,mv] of L[k]){const c=CAT.cards[i],a=c[0].replace(/\s.*\(|\)/g,' ').replace(/\b(ex|EX|GX|V|VMAX|VSTAR|Mega|M|LV\.X|Star|Prime)\b|[★δ]/g,'').trim().toLowerCase();if(ad.has(a))continue;ad.add(a);r.push(kartYaz(i));if(r.length===6)break;}R[k]=r;}
  return R;}

/* ---------- sahne kutusu ---------- */
let kutu=null,D=null,K=null,sec=0,sira=[],kur3=null,imza='';
const svg=(d,b)=>{const t=document.createElement('template');t.innerHTML='<svg width="'+b+'" height="'+b+'" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg>';return t.content.firstChild;};
const ok=(d,ad,f)=>{const b=el('button',{type:'button',class:'ok','aria-label':ad,onclick:f});b.append(svg(d,22));return b;};
const three=()=>kur3||(kur3=new Promise((y,n)=>{if(window.THREE)return y();const s=document.createElement('script');s.src='/kb-three.js'+(SUR?'?'+SUR:'');s.onload=y;s.onerror=()=>{kur3=null;n(new Error('three'));};document.head.append(s);}));
const kartO=()=>K[sec].kartlar[sira[sec]||0];
function yaz(){if(!kutu||!K)return;const k=K[sec],c=kartO(),q=kutu._q;
  q.el.textContent=X.ADI[k.id][EN?1:0];q.el.style.background=k.gok;q.el.style.color=k.yazi;kutu.style.backgroundColor=k.gok;
  q.ad.textContent=c?c.ad:'';q.set.textContent=c?c.set:'';q.f.textContent=c&&c.v?tlx(c.v):'—';q.p.innerHTML='';if(c&&c.p!=null)q.p.append(chg(c.p));
  q.nb.textContent=bul.length+'/8';q.t.forEach((b,i)=>{b.setAttribute('aria-pressed',i===sec);b.classList.toggle('var',bul.includes(K[i].id));});
  const v=bul.includes(k.id);q.bb.textContent=v?k.yar:m2('ses');q.ba.textContent=v?C(k.soz,k.sozEn):m2('dokun');q.ot.textContent=v?C(k.yar+' ile oyna','Play with '+k.yar):m2('dokun');}
const ac=()=>{const c=kartO();if(c)openCard(c.i);};
function bulundu(i){const id=K[i].id;if(bul.includes(id))return;bul.push(id);try{localStorage.setItem(BA(),JSON.stringify(bul));}catch(e){}yaz();
  if(typeof toast==='function')try{toast(bul.length===8?m2('hepsi'):K[i].yar+C(' defterine eklendi',' added to your notebook')+' ('+bul.length+'/8)');}catch(e){}}
function kutuYap(){const q={};
  const cv=el('canvas',{role:'img','aria-label':m2('sahne')});
  q.b=el('div',{class:'adB'},q.bb=el('b'),q.ba=el('span'));
  q.t=K.map((k,i)=>{const b=el('button',{type:'button','aria-label':X.ADI[k.id][EN?1:0]+m2('ada'),'aria-pressed':'false',style:'background:'+k.gok+';color:'+k.yazi,onclick:()=>D&&D.git(i)});b.append(svg(X.YOL[k.id],32),el('em',{text:X.ADI[k.id][EN?1:0]}),el('i'));return b;});
  const n=el('section',{id:'adaSahne',class:'oy-'+OY,'aria-label':C('Kart adaları','Card islands')},cv,q.b,
    el('div',{class:'adN'},el('span',{text:m2('defter')}),q.nb=el('b')),
    el('div',{class:'adP','aria-live':'polite'},q.el=el('span',{class:'adEl'}),q.ad=el('h2',{lang:'en'}),q.set=el('div',{class:'adSet'}),el('div',{class:'adF'},q.f=el('b'),q.p=el('span')),
      el('div',{class:'adD'},el('button',{type:'button',class:'adSari',onclick:ac,text:C('Karta bak','View card')}),el('button',{type:'button',class:'adBeyaz',onclick:()=>{if(D){sira[sec]=D.sirada();yaz();}},text:C('Başka kart','Next card')}))),
    el('div',{class:'adT',role:'group','aria-label':m2('sec')},...q.t),
    el('div',{class:'adO'},ok('M21 5L10 16L21 27L18 30L4 16L18 2Z',m2('onceki'),()=>D&&D.yon(-1)),q.ot=el('button',{type:'button',class:'ot',onclick:()=>D&&D.bulYap()}),ok('M11 5L22 16L11 27L14 30L28 16L14 2Z',m2('sonraki'),()=>D&&D.yon(1))));
  n._q=q;n._cv=cv;return n;}
function yerSil(){const y=document.getElementById('adaYer');if(y)y.remove();}
function kaldir(){yerSil();document.body.classList.remove('adaAcik');if(D){try{D.kapat();}catch(e){}D=null;}if(kutu){kutu.remove();kutu=null;}}
function bozuldu(e){console.warn('ada',e);kaldir();document.body.classList.remove('ada');bozuk=true;}
let bozuk=false,basliyor=false,yok='';
/* bu cihazda daha önce düşürülen kalite 3 gün hatırlanır (her açılışta baştan kasmasın) */
const kalOku=()=>{try{const [n,z]=(localStorage.getItem('kb_ada_k')||'').split('|');return z&&Date.now()-z<2592e5?+n:null;}catch(e){return null;}};
async function baslat(){if(kutu||basliyor||bozuk)return;basliyor=true;
  try{await Promise.race([hazP,new Promise(r=>setTimeout(r,2500))]);if(!evMi()){basliyor=false;return;}const dil0=DIL,ov=oyun();if(ov!=='pk')await oyunYukle();for(let i=0;ov==='mg'&&i<40&&!(OZET&&OZET.__mg);i++)await new Promise(r=>setTimeout(r,250));if(DIL!==dil0||!evMi()){basliyor=false;setTimeout(bakin,0);return;}OY=ov;X=ov==='pk'?PK:window.KB_OYUN[ov];bul=bulOku();const S=kartlariSec();K=X.K.map(k=>Object.assign({},k,{kartlar:S[k.id]||[],bulundu:bul.includes(k.id)}));if(K.some(k=>!k.kartlar.length)){basliyor=false;yok=dil0;kaldir();return;}
    sec=0;sira=[];kutu=kutuYap();{const y=document.getElementById('adaYer');if(y)y.replaceWith(kutu);else document.getElementById('v-katalog').prepend(kutu);}document.body.classList.add('adaAcik');yaz();await three();if(!kutu){basliyor=false;return;}if(DIL!==dil0){basliyor=false;kaldir();setTimeout(bakin,0);return;}
    const modal=document.getElementById('modal'),bb=kutu._q.b;
    D=(X.sahne||sahne)(window.THREE,kutu._cv,{K,dar:innerWidth<=760,dokun:matchMedia('(pointer:coarse)').matches,kal0:kalOku(),logo:'/img/logo-128.webp',degis:({sec:s})=>{sec=s;yaz();},bulundu,kartAc:ac,dur:()=>modal.classList.contains('on'),
      kalite:(n,ms,dustu)=>{window.kbAda.kalite=n;window.kbAda.ms=Math.round(ms);if(dustu)try{localStorage.setItem('kb_ada_k',n+'|'+Date.now());}catch(e){}},
      balon:(x,y,g)=>{const w=kutu?kutu.clientWidth:0;const X=Math.round(Math.max(40,Math.min(OY==='mg'&&w>760?w-(w>1180?470:405):w-190,x))),Y=Math.round(Math.max(150,y)),t='translate3d('+X+'px,'+Y+'px,0) translate(-14%,-100%)';if(bb._t!==t)bb.style.transform=bb._t=t;if(bb._g!==g){bb._g=g;bb.style.opacity=g?1:0;}}});
    window.kbAda.kalite=D.kalite?D.kalite():0;const ku=kutu;Promise.race([D.ilk,new Promise(r=>setTimeout(r,1500))]).then(()=>ku.classList.add('hazir'));
    kutu._cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(D&&kutu&&e.target===kutu._cv)bozuldu('bağlam');});
  }catch(e){bozuldu(e);}basliyor=false;}
/* ana sayfa mı? (kbhero varsa evet) — arama, set, başka oyun açılınca sahne kalkar */
const evMi=()=>!!document.querySelector('#catArea .kbhero')&&['en','ja','cp','mg'].includes(DIL)&&yok!==DIL&&!!CAT;
function bakin(){const uy=evMi();
  if(!uy){if(kutu||(CAT&&document.getElementById('adaYer')&&document.getElementById('catArea').childElementCount))kaldir();return;}
  const im=DIL+'|'+(OZET?1:0)+'|'+CAT.cards.length;if(kutu&&im!==imza&&imza[0]+imza[1]!==DIL)kaldir();
  if(!kutu&&(OZET||bekle++>16)){imza=im;baslat();}}
let bekle=0,bek=0,zs=0;const alan=document.getElementById('catArea');
new MutationObserver(()=>{if(bek)return;bek=1;requestAnimationFrame(()=>{bek=0;bakin();});}).observe(alan,{childList:true});
const zam=setInterval(()=>{bakin();if(kutu||bozuk||++zs>60){clearInterval(zam);if(!kutu)kaldir();}},400);
window.kbAda={kapat:()=>{try{localStorage.setItem('kb_ada','0');}catch(e){}location.href='/';},durum:()=>({D,K,sec,bul}),kalite:0};
})();
