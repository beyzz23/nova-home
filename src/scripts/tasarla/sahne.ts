/* Tasarlanan evin üç boyutlu sahnesi. Plan değişince ev baştan kurulur (birkaç milisaniye), eşyalar tek bir model dosyasından kopyalanır.
   Oda içi ışık, gölgelendiricide odanın kutusundan hesaplanır: pencereden uzaklaştıkça azalan gün ışığı, köşe gölgesi ve tavandaki lamba. */
import { ACESFilmicToneMapping, Box3, Color, DataTexture, DirectionalLight, DoubleSide, EquirectangularReflectionMapping, Group, InstancedMesh, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoColorSpace, PCFShadowMap, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Raycaster, RepeatWrapping, RingGeometry, Scene, SphereGeometry, SRGBColorSpace, TextureLoader, Vector2, Vector3, Vector4, WebGLRenderer, CatmullRomCurve3, type Material, type Object3D, type Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { camMalzeme, gokMalzeme, ortak, suMalzeme } from '../villa/malzeme';
import { Izgara, type Nokta } from '../villa/izgara';
import { duvarlar, H, HOL, kapi, KOR, kumaslar, planla, T, type Ahsap, type Plan, type PlanOda, type Tasarim, type Zemin } from './plan';
import { dosenmis } from './esya';
import { insaEt, type Bina } from './yapi';

export type Gorunum = 'plan' | 'dis' | 'ic';
export interface Durum { gorunum: Gorunum; oda: number | null; geziyor: boolean }
interface Secenek { tuval: HTMLCanvasElement; kok: string; villaKok: string; kucuk: boolean; sabit: boolean; azHareket: () => boolean; ilerleme: (o: number) => void; durum: (d: Durum) => void; odaSecildi: (id: number) => void }

const GOZ = 1.6, ENOK = 12;
const V = (x: number, y: number, z: number) => new Vector3(x, z, -y);
const kis = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const aciFark = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const bakis = (v: Vector3) => ({ yon: Math.atan2(v.x, -v.z), egim: Math.atan2(v.y, Math.hypot(v.x, v.z)) });

const ev = {
  uKutu: { value: Array.from({ length: ENOK }, () => new Vector4(9999, 9999, 9999, 9999)) }, uLambalar: { value: Array.from({ length: ENOK }, () => new Vector4()) },
  uAcik: { value: 1 }, uGunIc: { value: new Color(1, 1, 1) }, uLambaIc: { value: 0 }, uGokDis: { value: new Color(1, 1, 1) }, uYerDis: { value: new Color(0.3, 0.3, 0.25) }, uYansiIc: { value: 1 },
};

function evIsigi<M extends MeshStandardMaterial>(m: M, tur = ''): M {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, ev, { uZaman: ortak.uZaman });
    s.vertexShader = 'varying vec3 vYer, vNor;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 yerK = vec4(transformed, 1.);\nvec3 norK = objectNormal;\n#ifdef USE_INSTANCING\nyerK = instanceMatrix * yerK; norK = mat3(instanceMatrix) * norK;\n#endif\nvYer = (modelMatrix * yerK).xyz; vNor = mat3(modelMatrix) * norK;');
    s.fragmentShader = `varying vec3 vYer, vNor; uniform vec4 uKutu[${ENOK}], uLambalar[${ENOK}]; uniform float uAcik, uLambaIc, uYansiIc, uZaman; uniform vec3 uGunIc, uGokDis, uYerDis;
      ${tur === 'havuz' ? 'float kostik(vec2 p){ float t = uZaman * .5; mat2 d = mat2(.8,.6,-.6,.8); float k = 0.; for (int i = 0; i < 3; i++) { p = d * p * 1.25 + vec2(t * .3, -t * .22); vec2 q = p + .55 * sin(p.yx * 1.7 + t + float(i)); k = max(k, 1. - abs(sin(q.x) + sin(q.y)) * .9); } return pow(max(k, 0.), 3.); }' : ''}
      vec3 evdeIsik(vec3 p, vec3 n) {
        vec3 q = p + n * .1, dis = mix(uYerDis, uGokDis, n.y * .5 + .5); float parla = 0.;
        for (int i = 0; i < ${ENOK}; i++) {
          vec4 k = uKutu[i], l = uLambalar[i];
          vec2 c = max(max(k.xy - q.xz, q.xz - k.zw), 0.); 
          if (c.x + c.y > 0. || q.y > ${H.toFixed(2)}) { parla = max(parla, exp(-length(c) / 1.6) * step(q.y, 3.)); continue; }
          vec2 a = min(p.xz - k.xy, k.zw - p.xz); vec3 w = 1. - abs(n);
          float ao = (1. - .34 * w.x * exp(-max(a.x, 0.) / .22)) * (1. - .34 * w.z * exp(-max(a.y, 0.) / .22)) * (1. - .3 * w.y * exp(-max(min(p.y, uAcik > .5 ? 9. : ${H.toFixed(2)} - p.y), 0.) / .25));
          float u = abs(p.z - l.w), g = .3 + 1.15 * exp(-u / 2.) * (.72 + .28 * n.z * sign(l.w - p.z));
          if (l.w > 900.) g = .5;
          g = mix(g, .74 + .22 * n.y + .1 * exp(-u / 2.), uAcik);
          vec3 d = vec3(l.x, l.y, l.z) - p; float r = dot(d, d), y = max(dot(n, d) / sqrt(r), 0.);
          return ao * (uGunIc * g + uLambaIc * vec3(1., .72, .45) * (.16 + 1.5 * (y * .75 + .25) / (1. + r * .42)));
        }
        return dis + uLambaIc * vec3(1., .62, .32) * parla * .3 * (n.y * .4 + .6);
      }
      ` + s.fragmentShader.replace('#include <lights_fragment_maps>', `
        vec3 isik = evdeIsik(vYer, normalize(vNor) * (gl_FrontFacing ? 1. : -1.));
        ${tur === 'havuz' ? 'isik *= .8 + kostik(vYer.xz * 1.5 + vYer.y); isik += uLambaIc * vec3(.25, .5, .5);' : ''}
        #ifdef USE_NORMALMAP_TANGENTSPACE
          vec3 yonG = normalize((viewMatrix * vec4(-.3, .75, .55, 0.)).xyz + nonPerturbedNormal); isik *= clamp(1. + (dot(geometryNormal, yonG) - dot(nonPerturbedNormal, yonG)) * 1.5, .4, 1.6);
        #endif
        irradiance += isik * PI;
        #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
          float acik = clamp(dot(isik, vec3(.3, .6, .1)) * 1.2, 0., 1.); radiance += getIBLRadiance(geometryViewDir, geometryNormal, material.roughness) * uYansiIc * mix(.1, 1., acik * acik);
        #endif`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${tur === 'ampul' ? 'totalEmissiveRadiance += vec3(1., .74, .46) * (uLambaIc * 3.5);' : tur === 'abajur' ? 'totalEmissiveRadiance += vec3(1., .66, .36) * uLambaIc * .75;' : ''}`);
  };
  m.customProgramCacheKey = () => `ev-${tur}`; return m;
}

const zamanlar = {
  sabah: { gunes: 2.6, gunesRenk: '#fff1dc', gok: [0.78, 0.88, 1.02], yer: [0.34, 0.33, 0.25], gunIc: [1, 0.985, 0.95], lamba: 0.06, aksam: 0, gece: 0, poz: 0.92, pozIc: 1.12, yansi: 1 },
  aksam: { gunes: 0.5, gunesRenk: '#ffb58a', gok: [0.24, 0.2, 0.29], yer: [0.11, 0.09, 0.1], gunIc: [0.15, 0.13, 0.17], lamba: 1.05, aksam: 1, gece: 0, poz: 1.15, pozIc: 0.95, yansi: 0.5 },
};
export type Zaman = keyof typeof zamanlar;

export async function kur({ tuval, kok, villaKok, kucuk, sabit, azHareket, ilerleme, durum, odaSecildi }: Secenek, ilk: Tasarim) {
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  cizer.toneMapping = ACESFilmicToneMapping; cizer.shadowMap.enabled = true; cizer.shadowMap.type = PCFShadowMap; cizer.shadowMap.autoUpdate = false;
  let yogunluk = Math.min(devicePixelRatio, kucuk ? 1.6 : 2);
  const sahne = new Scene(), kamera = new PerspectiveCamera(38, 1, 0.08, 400);
  let gelen = 0; const say = <A,>(s: Promise<A>) => s.then((v) => { gelen++; ilerleme(gelen / 4); return v; });
  const gokDoku = async (ad: string) => { const t = await say(new TextureLoader().loadAsync(`${villaKok}gok-${ad}.webp`)); t.colorSpace = NoColorSpace; t.wrapS = RepeatWrapping; t.generateMipmaps = false; t.minFilter = LinearFilter; return t; };
  const [glb, g1, g2, agacDoku] = await Promise.all([say(new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`${kok}mobilya.glb`)), gokDoku('sabah'), gokDoku('aksam'), say(new TextureLoader().loadAsync(`${villaKok}uzak-agac.webp`))]);
  ortak.uGunduzGok.value = g1; ortak.uAksamGok.value = g2; agacDoku.colorSpace = SRGBColorSpace;

  // ---- malzemeler
  const ham: Record<string, MeshStandardMaterial> = {}, model: Record<string, Object3D> = {}, yuzey = Math.min(8, cizer.capabilities.getMaxAnisotropy());
  for (const n of [...glb.scene.children]) model[n.name] = n;
  glb.scene.traverse((o) => { const m = (o as Mesh).material as MeshStandardMaterial | undefined; if (m && !ham[m.name]) { ham[m.name] = m; if (m.map) m.map.anisotropy = yuzey; } });
  const depo = new Map<string, Material>();
  const cozum = (ad: string): Material => {
    const boya = (kaynak: string, renk?: string | [number, number, number], duz = false) => { const m = ham[kaynak].clone(); m.vertexColors = false; if (duz) { m.map = null; m.normalScale = m.normalScale.clone().multiplyScalar(0.5); } if (renk) Array.isArray(renk) ? m.color.setRGB(...renk) : m.color.set(renk); return evIsigi(m); };
    if (ad === 'cam') return camMalzeme('cameraPosition.y < 2.6 && cameraPosition.y > .3 && abs(cameraPosition.z) < 5.45'); if (ad === 'su') return suMalzeme();
    if (ad.startsWith('duvar:')) { const m = boya('siva', duvarlar[ad.slice(6) as keyof typeof duvarlar] ?? ad.slice(6), true); m.normalMap = null; return m; }
    if (ad.startsWith('zemin:')) { const z = ad.slice(6) as Zemin; return { mese: () => boya('parke', [1.75, 1.72, 1.7]), parke: () => boya('parke'), koyu: () => boya('parke', [0.34, 0.3, 0.3]), karo: () => boya('karo'), terra: () => boya('karo', '#c78468'), mermer: () => boya('mermer'), beton: () => boya('beton', [1.15, 1.13, 1.1]), hali: () => boya('hali') }[z](); }
    const duz = (renk: string, puruz: number, metal = 0) => evIsigi(new MeshStandardMaterial({ color: renk, roughness: puruz, metalness: metal }));
    switch (ad) {
      case 'siva': return boya('siva'); case 'murdum': return boya('siva', '#7a3f55', false); case 'sedir': case 'sofit': return boya('sedir'); case 'tas': return boya('kaplama'); case 'beton': return boya('beton');
      case 'cim': return boya('cim'); case 'deck': return boya('deck'); case 'havuz': { const m = ham.havuz.clone(); m.vertexColors = false; return evIsigi(m, 'havuz'); }
      case 'kesit': { const m = duz('#431d2d', 0.9); m.envMapIntensity = 0; return m; } case 'cerceve': return duz('#211b1c', 0.45, 0.2); case 'tavan': return duz('#eeeae4', 0.95);
      case 'catiust': return duz('#8d8781', 0.95); case 'kiremitcati': return duz('#6e3b33', 0.8); default: return duz('#ece6de', 0.8);
    }
  };
  const malz = (ad: string) => { let m = depo.get(ad); if (!m) { m = cozum(ad); depo.set(ad, m); } return m; };
  /** Eşya malzemesi: kumaş ve ahşap odanın seçimine göre boyanır */
  const esyaMalz = (ad: string, kumas: string, ahsap: Ahsap) => {
    const k = ad === 'kumas' ? `e:kumas:${kumas}` : ad === 'ahsap' || ad === 'mese' || ad === 'ceviz' ? `e:ahsap:${ahsap}` : `e:${ad}`; let m = depo.get(k); if (m) return m;
    if (ad === 'cam') m = malz('cam');
    else {
      let h = (ham[ad] ?? ham.siyah).clone(); h.vertexColors = true;
      if (ad === 'kumas') { h.color.set(kumaslar[kumas as keyof typeof kumaslar] ?? '#cccccc').multiplyScalar(1.1); }
      if (k.startsWith('e:ahsap')) { h = (ahsap === 'mese' ? ham.mese : ham.ahsap).clone(); h.vertexColors = true; if (ahsap === 'beyaz' || ahsap === 'siyah') { h.map = null; h.color.set(ahsap === 'beyaz' ? '#e9e4dc' : '#262223'); h.normalMap = null; } }
      if (ad === 'celik') { h.metalness = 0.35; h.roughness = 0.35; h.color.set('#c9c8c6'); } if (ad === 'ayna') { h.metalness = 0; h.color.set('#cfd6d6'); h.roughness = 0.1; } if (/leaves|shrub/.test(ad)) { h.alphaTest = ad.startsWith('shrub') ? 0.15 : 0.4; h.transparent = false; h.side = DoubleSide; } if (['keten', 'abajur'].includes(ad)) h.side = DoubleSide;
      m = evIsigi(h, ad === 'ampul' || ad === 'abajur' ? ad : '');
    }
    depo.set(k, m); return m;
  };
  const esya = (ad: string, kumas: string, ahsap: Ahsap) => {
    const g = new Group(), k = model[ad].clone(true); g.add(k);
    k.traverse((o) => { const m = o as Mesh; if (m.isMesh) { m.material = esyaMalz((m.material as Material).name, kumas, ahsap); m.castShadow = !/hali|yolluk|sarkit/i.test(ad); m.receiveShadow = true; } });
    return g;
  };

  // ---- gökyüzü, uzak çevre
  const gok = new Mesh(new SphereGeometry(1, 32, 24), gokMalzeme()); gok.frustumCulled = false; gok.renderOrder = -1; sahne.add(gok);
  const uzak = new MeshBasicMaterial({ transparent: true }), uzakRenk = new Color('#667a40'), halka = new Mesh(new RingGeometry(66, 320, 48, 6), uzak); halka.rotation.x = -Math.PI / 2; halka.position.y = -0.34;
  uzak.onBeforeCompile = (s) => { s.vertexShader = 'varying float vU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = length(position.xy);'); s.fragmentShader = 'varying float vU;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a *= 1. - smoothstep(75., 300., vU);\n#include <opaque_fragment>'); };
  sahne.add(halka);
  const agacMalz = new MeshBasicMaterial({ map: agacDoku, alphaTest: 0.45, side: DoubleSide }), rs = (n: number) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
  const kart = [0, 1].map((n) => { const p = new PlaneGeometry(1, 1).translate(0, 0.5, 0), uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + n) / 2); return p; });
  const uzakAgac = new Group(); // büyük evde kamera da uzaklaştığı için halka genişler
  kart.forEach((p, n) => { const k = new InstancedMesh(p, agacMalz, 40); for (let i = 0; i < 40; i++) { const a = (i + n * 0.5 + rs(i + n * 50) * 0.5) / 40 * Math.PI * 2, r = 34 + rs(i * 3 + n) * 30, b = 6 + rs(i * 7 + n) * 6, m = new Matrix4().makeRotationY(-a - Math.PI / 2); m.scale(new Vector3(b, b, b)); m.setPosition(Math.cos(a) * r, -0.4, Math.sin(a) * r); k.setMatrixAt(i, m); } k.frustumCulled = false; uzakAgac.add(k); }); sahne.add(uzakAgac);
  const pmrem = new PMREMGenerator(cizer);
  const ortam = (t: Texture, kay: number, alt: number[]) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d', { willReadFrequently: true })!, o = Math.round((((kay % 1) + 1) % 1) * 256); x.drawImage(t.image as CanvasImageSource, -o, 0, 256, 64); x.drawImage(t.image as CanvasImageSource, 256 - o, 0, 256, 64); x.fillStyle = `rgb(${alt.join(' ')})`; x.fillRect(0, 64, 256, 64);
    const e = new DataTexture(x.getImageData(0, 0, 256, 128).data, 256, 128); e.flipY = true; e.colorSpace = SRGBColorSpace; e.mapping = EquirectangularReflectionMapping; e.minFilter = e.magFilter = LinearFilter; e.needsUpdate = true; const r = pmrem.fromEquirectangular(e).texture; e.dispose(); return r;
  };
  const ortamlar = { sabah: ortam(g1, -0.27, [96, 104, 70]), aksam: ortam(g2, 0.39, [52, 46, 46]) }; pmrem.dispose();
  const gunes = new DirectionalLight('#fff', 1); gunes.castShadow = true; gunes.shadow.mapSize.setScalar(kucuk ? 1024 : 2048); gunes.shadow.bias = -0.0004; gunes.shadow.normalBias = 0.03; gunes.shadow.radius = 4; sahne.add(gunes, gunes.target);

  // ---- ev
  let plan: Plan = planla(ilk), bina: Bina | null = null, izgara!: Izgara, tasarim = ilk; const evKok = new Group(), mobilya = new Group(), cevre = new Group(); sahne.add(evKok, mobilya, cevre);
  const canli: { g: Group; t: number; z: number; olcek: Vector3 }[] = []; let onceki = new Map<string, string>();
  const secili = new Group(); const cizgiMalz = new MeshBasicMaterial({ color: '#f3a65b', toneMapped: false }); sahne.add(secili); let seciliId: number | null = null;
  const at = (g: Group) => { g.traverse((o) => { const m = o as Mesh; if (m.isMesh && g !== mobilya) m.geometry.dispose(); }); g.clear(); };

  const secimCiz = () => {
    at(secili); const o = plan.odalar.find((a) => a.id === seciliId); if (!o || gorunum !== 'plan') return;
    const [a, b, c, d] = o.kutu, k = T / 2 + 0.005; for (const [x0, x1, y0, y1] of [[a - k, b + k, c - k, c + k], [a - k, b + k, d - k, d + k], [a - k, a + k, c + k, d - k], [b - k, b + k, c + k, d - k]]) { const m = new Mesh(new PlaneGeometry(x1 - x0, y1 - y0), cizgiMalz); m.rotation.x = -Math.PI / 2; m.position.copy(V((x0 + x1) / 2, (y0 + y1) / 2, H + 0.012)); secili.add(m); }
  };
  const uygula = (t: Tasarim, canlandir = true) => {
    tasarim = t; plan = planla(t); at(evKok); at(cevre); mobilya.clear(); canli.length = 0;
    bina = insaEt(plan, t, malz); bina.cati.traverse((o) => { const m = (o as Mesh).material as Material | undefined; if (m) m.shadowSide = DoubleSide; }); evKok.add(bina.yapi, bina.cati); cevre.add(bina.bahce); // bahçe de yeniden kurulur, havuz evin enine uyar
    // gölgelendiricinin bildiği odalar
    ev.uKutu.value.forEach((v, i) => {
      const o = plan.odalar[i]; if (!o) { v.set(9999, 9999, 9999, 9999); return; } const [a, b, c, d] = o.kutu, h = o.tur === 'koridor' ? T / 2 : 0; v.set(a, -d - h, b, -c + h);
      const l = ev.uLambalar.value[i], x = (a + b) / 2, y = (c + d) / 2; l.set(o.tur === 'koridor' ? plan.hol[0] + HOL / 2 : x, 2.1, -y, o.tur === 'koridor' ? 999 : o.sira ? -d : -c); if (o.tur === 'koridor') l.y = 2.4;
    });
    // eşya
    const dolu: [number, number, number, number][] = [], yeni = new Map<string, string>(), koy = (ad: string, x: number, y: number, z: number, don: number, kumas: string, ahsap: Ahsap, anahtar = '', olcek?: [number, number, number]) => {
      const g = esya(ad, kumas, ahsap); g.position.copy(V(x, y, z)); g.rotation.y = (don * Math.PI) / 180; if (olcek) g.scale.set(olcek[0], olcek[2], olcek[1]); mobilya.add(g);
      if (anahtar) { const iz = `${ad}|${kumas}|${ahsap}|${x.toFixed(1)}|${y.toFixed(1)}`; yeni.set(anahtar, iz); if (canlandir && onceki.size && onceki.get(anahtar) !== iz && !azHareket()) canli.push({ g, t: -canli.length * 0.02, z: g.position.y, olcek: g.scale.clone() }); }
      return g;
    };
    for (const o of plan.odalar) {
      if (!o.secim) continue; const ayri = !!plan.odalar.find((k) => k.sira === o.sira && k.tur !== 'koridor' && Math.abs(o.sira ? k.kutu[0] - o.kutu[1] : k.kutu[1] - o.kutu[0]) < 0.01);
      const yanPencere = !ayri && ['salon', 'yemek', 'mutfak', 'calisma'].includes(o.tur);
      dosenmis(o, !yanPencere).forEach((e, i) => {
        koy(e.ad, e.x, e.y, e.z ?? 0, e.don, o.secim!.kumas, o.secim!.ahsap, `${e.anahtar}-${i}`, e.olcek);
        if (e.engel) { const c = Math.cos((e.don * Math.PI) / 180), s = Math.sin((e.don * Math.PI) / 180), orta = ['kanepe', 'koseli', 'berjer', 'sehpa', 'ada', 'masa', 'saksi1', 'saksi2', 'lambader', 'cadir'].includes(e.ad) ? 0 : -e.engel[1] / 2, cx = e.x - s * orta, cy = e.y + c * orta, w = (Math.abs(c) * e.engel[0] + Math.abs(s) * e.engel[1]) / 2, h = (Math.abs(s) * e.engel[0] + Math.abs(c) * e.engel[1]) / 2; dolu.push([cx - w, cx + w, cy - h, cy + h]); }
      });
    }
    const ilkSecim = t.odalar[0], ah = ilkSecim.ahsap, ku = ilkSecim.kumas, [h0, h1, hy0, hy1] = plan.hol;
    koy('holkonsol', h1 - T / 2, hy0 + 2.4, 0, -90, ku, ah); dolu.push([h1 - 0.5, h1, hy0 + 1.8, hy0 + 3]); koy('sarkitk', (h0 + h1) / 2, hy0 + 2.2, H, 0, ku, ah); koy('yolluk', (h0 + h1) / 2 - 0.2, hy0 + 2.3, 0, 90, ku, ah);
    const yk = hy1 + 0.85; for (let x = -plan.en / 2 + 2.2; x < plan.en / 2 - 1.4; x += 3.6) { koy('yolluk', x, yk, 0, 0, ku, ah); koy('sarkitk', x, yk, H, 0, ku, ah); }
    const tx = (h0 + h1) / 2, arka = plan.odalar.find((o) => o.sira === 1 && tx > o.kutu[0] && tx < o.kutu[1]); if (arka) { const k = kapi(arka); if (tx + 0.6 < k[0] || tx - 0.6 > k[1]) koy('tablo2', tx, hy1 + KOR - T / 2 - 0.015, 1.6, 0, ku, ah); }
    for (const k of bina.kapilar) koy(k.ad, k.x, k.y, 0, k.don, ku, ah);
    if (plan.teras) { const [a, b, c, d] = plan.teras; if (b - a > 1.7) koy('bistro', (a + b) / 2, (c + d) / 2, 0, 90, 'krem', 'mese'); }
    const on = -plan.boy / 2; koy('bistro', (plan.hol[0] < 0 ? -1 : 1) * 0 + (-plan.en / 2 + 1.6), on - 1.8, -0.03, 80, 'krem', 'mese');
    if (bina.havuz) for (const i of [0, 1]) koy('sezlong', bina.havuz[1] - 1.2 - i * 1.3, on - 2.05, -0.03, 180, 'krem', 'mese');
    const cali = (x: number, y: number, b: number, n: number) => { const g = koy('cali', 0, 0, -0.32, 0, 'krem', 'mese'); g.children[0].position.x -= caliOrta.x; g.children[0].position.z -= caliOrta.z; g.position.copy(V(x, y, -0.32)); g.rotation.y = n * 2.4; g.scale.setScalar(b); };
    for (let i = 0; i < 4; i++) { cali(-plan.en / 2 - 1.4, on + 1.6 + i * 2.7, 0.62 + rs(i) * 0.3, i); cali(plan.en / 2 + 1.5, on + 1.2 + i * 2.8, 0.6 + rs(i + 5) * 0.3, i + 4); }
    if (t.agac) [[-1, 2.5, 7.5], [-1, 8, 9], [1, 9.5, 8], [1, 1.5, 7], [-1, 13, 9], [1, 15, 9]].forEach(([s, y, b], i) => { for (const c of [0, 1]) { const m = new Mesh(kart[i % 2].clone(), agacMalz); m.scale.setScalar(b); m.position.copy(V(s * (plan.en / 2 + 4.2 + (i % 3) * 1.3), y, -0.4)); m.rotation.y = c * Math.PI / 2 + i; m.castShadow = true; m.name = 'agac'; cevre.add(m); } });
    uzakAgac.scale.setScalar(Math.max(1, plan.en / 14)); onceki = yeni;
    // yürünebilir alan
    const ad = 0.12, X = -plan.en / 2, Y = -plan.boy / 2, en = Math.ceil(plan.en / ad), boy = Math.ceil(plan.boy / ad), bit = new Uint8Array(Math.ceil((en * boy) / 8)), r = 0.26;
    const ici = plan.odalar.map(({ kutu: [a, b, c, d] }) => [a + T / 2 + r, b - T / 2 - r, c + T / 2 + r, d - T / 2 - r]).concat(bina.gecit.map(([a, b, c, d]) => [a + 0.2, b - 0.2, c - 0.3, d + 0.3]));
    for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) { const x = X + (i + 0.5) * ad, y = Y + (j + 0.5) * ad, n = j * en + i; if (ici.some((k) => x > k[0] && x < k[1] && y > k[2] && y < k[3]) && !dolu.some((k) => x > k[0] - 0.18 && x < k[1] + 0.18 && y > k[2] - 0.18 && y < k[3] + 0.18)) bit[n >> 3] |= 1 << (n & 7); }
    izgara = new Izgara({ x: X, y: Y, adim: ad, en, boy, bit: btoa(String.fromCharCode(...bit)) });
    if (gorunum === 'ic') { const h = izgara.enYakin(yer.x, -yer.z, 6) ?? [(h0 + h1) / 2, hy0 + 1.5]; gezi = null; yer.set(h[0], GOZ, -h[1]); }
    const s = Math.hypot(plan.en, plan.boy) / 2 + 3; Object.assign(gunes.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 70 }); gunes.shadow.camera.updateProjectionMatrix();
    gorunumUygula(); secimCiz(); uyan();
  };
  const caliKutu = new Box3().setFromObject(model.cali), caliOrta = caliKutu.getCenter(new Vector3());

  // ---- ışık
  let zaman: Zaman = 'sabah', poz = 1;
  const zamanSec = (z: Zaman) => {
    zaman = z; const a = zamanlar[z]; gunes.intensity = a.gunes; gunes.color.set(a.gunesRenk); gunes.position.set(-14, z === 'sabah' ? 24 : 13, 15); ev.uGokDis.value.setRGB(...(a.gok as [number, number, number])); ev.uYerDis.value.setRGB(...(a.yer as [number, number, number])); ev.uGunIc.value.setRGB(...(a.gunIc as [number, number, number])); ev.uLambaIc.value = a.lamba; ev.uYansiIc.value = a.yansi;
    ortak.uAksam.value = a.aksam; ortak.uGece.value = a.gece; ortak.uGun.value.setScalar(a.aksam ? 0.05 : 1); ortak.uLamba.value.setScalar(a.aksam ? 0.75 : 0.1); sahne.environment = ortamlar[z];
    const p = a.aksam ? 0.3 : 1.55; agacMalz.color.setRGB(p, p * (a.aksam ? 0.88 : 1), p); uzak.color.copy(uzakRenk).multiplyScalar(a.aksam ? 0.24 : 1); golge = true; uyan();
  };

  // ---- kamera
  let gorunum: Gorunum = 'plan', oda: number | null = null, golge = true, fov = 38, hfov = 38, yon = 0, egim = 0; const yer = new Vector3();
  const yor = { a: -0.5, e: 0.95, r: 26, ha: -0.5, he: 0.95, hr: 26 }, dikey = () => kamera.aspect < 1;
  const sigdir = (e: number) => { const yarim = Math.tan((19 * Math.PI) / 180), k = gorunum === 'dis' ? 1.16 : 1; return kis(Math.max((plan.en * 0.5 + 1.2) / (yarim * kamera.aspect), (plan.boy * 0.5 * Math.sin(e) + 2.4) / yarim) * k + plan.boy * 0.55, 12, 60); };
  const merkez = () => (gorunum === 'plan' ? V(0, -0.5, 0.6) : V(0, -1.5, 1.2));
  const yorYer = () => { const m = merkez(); return new Vector3(m.x + Math.sin(yor.a) * Math.cos(yor.e) * yor.r, Math.max(0.6, m.y + Math.sin(yor.e) * yor.r), m.z + Math.cos(yor.a) * Math.cos(yor.e) * yor.r); };
  const gorunumUygula = () => { if (!bina) return; const cati = gorunum !== 'plan' && !(gezi?.kesit); bina.cati.visible = cati; cevre.children.forEach((m) => { if (m.name === 'agac') m.visible = cati; }); // kart ağaçlar tepeden bakınca belli olur
    ev.uAcik.value = gorunum === 'plan' ? 1 : 0; mobilya.children.forEach((g) => { if (g.children[0]?.name.startsWith('sarkit')) g.visible = cati; }); golge = true; };
  const icFov = () => (dikey() ? 78 : 62);
  interface Gezi { egri: CatmullRomCurve3; sure: number; t: number; son: { yon: number; egim: number }; bitince?: () => void; kesit?: boolean } let gezi: Gezi | null = null, donY = 0, donE = 0;
  const gez = (nk: Vector3[], son: Gezi['son'], hiz: number, bitince?: () => void) => {
    const p = nk.filter((n, i) => !i || n.distanceTo(nk[i - 1]) > 0.05); hareket.clear();
    if (p.length < 2 || azHareket()) { yer.copy(nk[nk.length - 1]); yon = son.yon; egim = son.egim; gezi = null; bitince?.(); uyan(); return; }
    const sik = [p[0]]; for (let i = 1; i < p.length; i++) { const n = Math.max(1, Math.round(p[i].distanceTo(p[i - 1]) / 0.8)); for (let k = 1; k <= n; k++) sik.push(p[i - 1].clone().lerp(p[i], k / n)); }
    const egri = new CatmullRomCurve3(sik, false, 'centripetal'); egri.arcLengthDivisions = Math.max(200, sik.length * 12); gezi = { egri, sure: kis(egri.getLength() / hiz, 1, 7), t: 0, son, bitince }; uyan();
  };
  const odaNoktasi = (o: PlanOda): { yer: Nokta; bak: { yon: number; egim: number } } => {
    const [a, b, c, d] = o.kutu; if (!o.secim) { const n = izgara.enYakin((a + b) / 2 - 0.3, c + 1, 4) ?? [(a + b) / 2, c + 1]; return { yer: n, bak: { yon: 0, egim: -0.08 } }; }
    // kapının yanından odanın çapraz köşesine bakılır
    const s = o.sira ? -1 : 1, x = o.sira ? b - 0.75 : a + 0.75, y = o.sira ? c + 0.75 : d - 0.75, n = izgara.enYakin(x, y, 4) ?? [x, y];
    return { yer: n, bak: bakis(V((o.sira ? a : b) - s * 0.9, (o.sira ? d : c) + s * 1.3, 0.85).sub(V(n[0], n[1], GOZ))) };
  };
  const yol = (b: Nokta) => (izgara.yol([yer.x, -yer.z], b) ?? [[yer.x, -yer.z] as Nokta, b]).map(([x, y]) => V(x, y, GOZ));
  const odayaGit = (id: number) => { const o = plan.odalar.find((k) => k.id === id); if (!o) return; if (gorunum !== 'ic') { gorunumSec('ic', id); return; } const n = odaNoktasi(o); oda = id; gez([yer.clone(), ...yol(n.yer).slice(1)], n.bak, 2.7, bildir); bildir(); };
  const gorunumSec = (g: Gorunum, id?: number) => {
    const once = gorunum; if (g === once) return; gorunum = g;
    if (g === 'ic') {
      gezi = null; hfov = icFov(); const kx = plan.hol[0] + HOL / 2 - 0.2, on = -plan.boy / 2, hol = plan.odalar.find((o) => o.tur === 'hol')!, n = odaNoktasi(hol); gorunumUygula(); oda = -1;
      gez([yer.clone(), V(kx, on - 8, 2.6), V(kx, on - 3, GOZ), V(kx, on + 0.4, GOZ), V(...n.yer, GOZ)], n.bak, 7, () => { bildir(); if (id && id !== -1) odayaGit(id); });
    } else {
      gezi = null; hfov = 38; oda = null; const e = g === 'plan' ? 0.95 : 0.2, a = g === 'plan' ? -0.5 : -0.55, r = sigdir(e); Object.assign(yor, { ha: a, he: e, hr: r }); if (once === 'ic') Object.assign(yor, { a, e: e + 0.12, r: r * 0.8 }); if (azHareket()) Object.assign(yor, { a, e, r }); gorunumUygula(); fov = once === 'ic' ? hfov : fov;
    }
    secimCiz(); bildir(); uyan();
  };
  let sonDurum = ''; const bildir = () => { const d: Durum = { gorunum, oda, geziyor: !!gezi }, s = JSON.stringify(d); if (s !== sonDurum) { sonDurum = s; durum(d); } };

  // ---- girdi
  const hareket = new Set<string>(), parmak = new Map<number, { x: number; y: number }>(); let surukle = 0, acilma = 0, basX = 0, basY = 0;
  const cevir = (dx: number, dy: number) => { const o = 2.6 / Math.min(tuval.clientHeight, 700); if (gorunum !== 'ic') { yor.ha -= dx * o * 0.9; yor.he = kis(yor.he + dy * o * 0.6, gorunum === 'plan' ? 0.45 : 0.03, gorunum === 'plan' ? 1.5 : 1.1); } else { const f = kamera.fov / 58; yon -= dx * o * 0.75 * f; egim = kis(egim + dy * o * 0.75 * f, -1.1, 1.1); } uyan(); };
  const yaklas = (k: number) => { if (gorunum === 'ic') hfov = kis(hfov * k, 28, dikey() ? 86 : 74); else yor.hr = kis(yor.hr * k, 9, 60); uyan(); };
  const isin = new Raycaster(), yerDuz = new Plane(new Vector3(0, 1, 0), 0), nokta = new Vector3();
  const dokun = (cx: number, cy: number) => {
    const r = tuval.getBoundingClientRect(); isin.setFromCamera(new Vector2(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2), kamera); if (gorunum === 'dis') return;
    if (gorunum === 'plan') { yerDuz.constant = -0.6; if (!isin.ray.intersectPlane(yerDuz, nokta)) return; const o = plan.odalar.find((k) => k.secim && nokta.x > k.kutu[0] && nokta.x < k.kutu[1] && -nokta.z > k.kutu[2] && -nokta.z < k.kutu[3]); if (o) odaSecildi(o.id); return; }
    const v = isin.intersectObject(bina!.yapi, true).find((q) => (q.object as Mesh).name !== 'cam'); if (!v?.face || v.face.normal.y < 0.7) return; const h = izgara.enYakin(v.point.x, -v.point.z, 1.2); if (!h) return;
    const nk = [yer.clone(), ...yol(h).slice(1)], s = nk[nk.length - 1], o = nk[nk.length - 2]; gez(nk, { yon: bakis(s.clone().sub(o)).yon, egim: -0.05 }, 2.6, bildir);
  };
  const dinle = <K extends keyof HTMLElementEventMap>(ad: K, f: (e: HTMLElementEventMap[K]) => void) => tuval.addEventListener(ad, f);
  dinle('pointerdown', (e) => { tuval.setPointerCapture(e.pointerId); parmak.set(e.pointerId, { x: e.clientX, y: e.clientY }); surukle = acilma = 0; basX = e.clientX; basY = e.clientY; });
  dinle('pointermove', (e) => {
    const p = parmak.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (parmak.size === 2) { const [a, b] = [...parmak.values()], m = Math.hypot(a.x - b.x, a.y - b.y); if (acilma) yaklas(acilma / m); acilma = m; surukle = 99; return; }
    surukle = Math.max(surukle, Math.hypot(e.clientX - basX, e.clientY - basY)); if (surukle > 4) { if (gezi && gorunum === 'ic' && gezi.t > 0.1) gezi = null; cevir(dx, dy); }
  });
  const birak = (e: PointerEvent) => { const v = parmak.delete(e.pointerId); acilma = 0; if (v && e.type === 'pointerup' && surukle < 6) dokun(e.clientX, e.clientY); uyan(); }; dinle('pointerup', birak); dinle('pointercancel', birak);
  const tus: Record<string, string> = { ArrowUp: 'ileri', w: 'ileri', ArrowDown: 'geri', s: 'geri', ArrowLeft: 'sol', a: 'yansol', ArrowRight: 'sag', d: 'yansag' }, tusu = (e: KeyboardEvent) => tus[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  dinle('keydown', (e) => { if (e.key === '+' || e.key === '=') yaklas(0.9); else if (e.key === '-') yaklas(1.1); else if (tusu(e) && !e.ctrlKey && !e.metaKey && !e.altKey) { hareket.add(tusu(e)); if (gorunum === 'ic') gezi = null; } else return; e.preventDefault(); uyan(); });
  dinle('keyup', (e) => { hareket.delete(tusu(e)); }); dinle('blur', () => hareket.clear());

  // ---- döngü
  const adim = (dt: number) => {
    let sur = false; const yum = (h: number) => (azHareket() ? 1 : 1 - Math.exp(-dt * h));
    for (const c of canli) { c.t += dt * 2.6; const k = kis(c.t, 0, 1), e = 1 - (1 - k) ** 3; c.g.position.y = c.z + (1 - e) * 0.35; c.g.scale.copy(c.olcek).multiplyScalar(0.72 + 0.28 * e + Math.sin(k * Math.PI) * 0.03); if (k < 1) sur = golge = true; }
    if (canli.length && !sur) canli.length = 0;
    if (gezi) {
      const g = gezi; g.t = Math.min(1, g.t + dt / g.sure); const u = Math.min(1, g.t * g.t * g.t * (g.t * (6 * g.t - 15) + 10)), L = g.egri.getLength(); g.egri.getPointAt(u, yer);
      const ileri = g.egri.getPointAt(Math.min(1, u + 1.1 / L)).sub(yer); let h = (1 - u) * L < 1.9 || ileri.lengthSq() < 0.05 ? g.son : bakis(ileri); if (h !== g.son) h = { yon: h.yon, egim: h.egim * 0.5 }; if (yer.y > 2.4) h = bakis(V(plan.hol[0] + 1, -plan.boy / 2, 1.5).sub(yer));
      const fy = aciFark(yon, h.yon), fe = h.egim - egim, y = 1 - Math.exp(-dt * 6); donY += (kis(fy * 3, -2.2, 2.2) - donY) * y; donE += (kis(fe * 3, -1.6, 1.6) - donE) * y; yon += donY * dt; egim += donE * dt;
      if (g.t >= 1 && Math.abs(fy) + Math.abs(fe) < 0.015) { donY = donE = 0; gezi = null; g.bitince?.(); } sur = true;
    } else if (gorunum !== 'ic') {
      const d = dt * 1.1; if (hareket.has('sol') || hareket.has('yansol')) yor.ha -= d; if (hareket.has('sag') || hareket.has('yansag')) yor.ha += d; if (hareket.has('ileri')) yor.he = kis(yor.he + d * 0.7, 0.03, 1.5); if (hareket.has('geri')) yor.he = kis(yor.he - d * 0.7, gorunum === 'plan' ? 0.45 : 0.03, 1.5);
      const k = yum(6); yor.a += (yor.ha - yor.a) * k; yor.e += (yor.he - yor.e) * k; yor.r += (yor.hr - yor.r) * k; yer.copy(yorYer()); const b = bakis(merkez().sub(yer)); yon = b.yon; egim = b.egim; if (Math.abs(yor.ha - yor.a) + Math.abs(yor.hr - yor.r) + Math.abs(yor.he - yor.e) > 0.001) sur = true;
    } else {
      if (hareket.has('sol')) yon -= dt * 1.5; if (hareket.has('sag')) yon += dt * 1.5; const i = +hareket.has('ileri') - +hareket.has('geri'), s = +hareket.has('yansag') - +hareket.has('yansol');
      if (i || s) { const h = (1.9 * dt) / Math.hypot(i, s), dx = (Math.sin(yon) * i + Math.cos(yon) * s) * h, dy = (Math.cos(yon) * i - Math.sin(yon) * s) * h, x = yer.x, y = -yer.z; if (izgara.bos(x + dx, y + dy)) { yer.x += dx; yer.z -= dy; } else if (izgara.bos(x + dx, y)) yer.x += dx; else if (izgara.bos(x, y + dy)) yer.z -= dy; }
      const o = plan.odalar.find((k) => yer.x > k.kutu[0] && yer.x < k.kutu[1] && -yer.z > k.kutu[2] && -yer.z < k.kutu[3]); if (o) oda = o.id;
    }
    if (hareket.size) sur = true; if (Math.abs(hfov - fov) > 0.02) { fov += (hfov - fov) * yum(3); sur = true; }
    const hp = zamanlar[zaman][gorunum === 'ic' && yer.y < 2.4 && Math.abs(yer.z) < plan.boy / 2 ? 'pozIc' : 'poz']; if (Math.abs(hp - poz) > 0.003) { poz += (hp - poz) * yum(2.5); sur = true; }
    if (!azHareket()) ortak.uZaman.value += dt; return sur;
  };
  const ciz = () => { if (golge) { cizer.shadowMap.needsUpdate = true; golge = false; } kamera.position.copy(yer); kamera.rotation.set(egim, -yon, 0, 'YXZ'); kamera.fov = fov; kamera.updateProjectionMatrix(); cizer.toneMappingExposure = poz; cizer.render(sahne, kamera); bildir(); };
  let kare = 0, son = 0, gorunur = false, dur = false, yavas = 0, olcum = 0;
  const dongu = (z: number) => {
    kare = 0; if (!gorunur || dur) return; const dt = Math.min(0.05, (z - son) / 1000 || 0.016);
    if (son && z - son < 200 && !sabit) { yavas += z - son; if (++olcum === 45) { if (yavas / 45 > 30 && yogunluk > 0.8) { yogunluk = Math.max(0.75, yogunluk * 0.78); boyutla(); } yavas = olcum = 0; } }
    son = z; const s = adim(dt); ciz(); if (s || (tasarim.havuz && gorunum !== 'ic' && !azHareket())) kare = requestAnimationFrame(dongu); else son = 0;
  };
  function uyan() { if (!kare && gorunur && !dur) kare = requestAnimationFrame(dongu); }
  const boyutla = () => { const w = tuval.clientWidth, h = tuval.clientHeight; if (!w || !h) return; const once = kamera.aspect; cizer.setPixelRatio(yogunluk); cizer.setSize(w, h, false); kamera.aspect = w / h; if (Math.abs(once - kamera.aspect) > 0.02) { if (gorunum === 'ic') hfov = icFov(); else yor.hr = yor.r = sigdir(yor.he); } if (gorunur && !dur) { kamera.updateProjectionMatrix(); ciz(); } uyan(); };
  zamanSec('sabah'); boyutla(); uygula(ilk, false); yor.hr = yor.r = sigdir(yor.he); new ResizeObserver(boyutla).observe(tuval); adim(0.001);

  return {
    uygula: (t: Tasarim) => { const en = plan.en; uygula(t); if (gorunum !== 'ic' && Math.abs(plan.en - en) > 0.3) yor.hr = sigdir(yor.he); }, sec: (id: number | null) => { seciliId = id; secimCiz(); uyan(); },
    gorunumSec, odayaGit, zamanSec, yaklas, bas: (ad: string, v: boolean) => { if (v) { hareket.add(ad); gezi = null; } else hareket.delete(ad); uyan(); },
    gorunur: (g: boolean) => { gorunur = g; son = 0; uyan(); }, resim: () => { ciz(); return tuval.toDataURL('image/jpeg', 0.92); },
    // yalnızca testler ve ekran kaydı için
    elle: (dt: number, cizme = false) => { dur = true; adim(dt); if (!cizme) ciz(); else bildir(); }, birak: () => { dur = false; uyan(); }, bak: () => ({ gorunum, oda, geziyor: !!gezi, yer: [yer.x, -yer.z, yer.y], bos: izgara.bos(yer.x, -yer.z), ucgen: cizer.info.render.triangles, cizim: cizer.info.render.calls, en: plan.en }), yor, kur: (x: number, y: number, z: number, a: number, e: number) => { gezi = null; yer.copy(V(x, y, z)); yon = a; egim = e; },
  };
}
export type Ev3D = Awaited<ReturnType<typeof kur>>;
