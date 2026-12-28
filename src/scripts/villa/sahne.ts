/* 3D villa. Model metre ölçülüdür; plan koordinatları (x sağ, y arka, z yukarı) three.js'e (x, z, -y) olarak çevrilir. */
import { ACESFilmicToneMapping, Color, DataTexture, EquirectangularReflectionMapping, Group, ImageBitmapLoader, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoColorSpace, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, RepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer, CatmullRomCurve3, DoubleSide, RingGeometry } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Izgara, type IzgaraVeri, type Nokta } from './izgara';
import { camMalzeme, gokMalzeme, isikli, ortak, suMalzeme, type IsikHaritasi } from './malzeme';

export type Zaman = 'sabah' | 'aksam' | 'gece';
export type OdaAdi = 'hol' | 'salon' | 'mutfak' | 'calisma' | 'yatak' | 'cocuk' | 'banyo';
export type Kip = 'dondur' | 'yuru' | 'ic';
export interface Durum { kip: Kip; oda: OdaAdi | null; yakin: boolean; geziyor: boolean }
interface Secenek { sabit?: boolean; tuval: HTMLCanvasElement; kok: string; kucuk: boolean; azHareket: () => boolean; ilerleme: (oran: number) => void; durum: (d: Durum) => void }

const UST = 3.3, GOZ = 1.62, KAPI: Nokta = [-6.28, 0.15], KAPI_ONU: Nokta = [-6.0, -3.4];
const MERDIVEN = { alt: [-7.05, 3.3] as Nokta, ust: [-7.05, 8.95] as Nokta };
export const odalar: Record<OdaAdi, { kat: 0 | 1; yer: Nokta; bak: [number, number, number]; kutu: [number, number, number, number] }> = {
  hol: { kat: 0, yer: [-4.35, 1.1], bak: [-6.1, 6.6, 1.35], kutu: [-7.7, -3.53, 0.3, 9.7] },
  salon: { kat: 0, yer: [2.55, 1.05], bak: [-2.3, 4.5, 0.95], kutu: [-3.53, 7.7, 0.3, 5.67] },
  mutfak: { kat: 0, yer: [4.15, 6.05], bak: [1.2, 8.7, 1.0], kutu: [-0.27, 7.7, 5.67, 9.7] },
  calisma: { kat: 0, yer: [-3.05, 6.15], bak: [-1.3, 9.0, 0.95], kutu: [-3.53, -0.27, 5.67, 9.7] },
  yatak: { kat: 1, yer: [3.75, -0.9], bak: [7.1, 4.6, 0.75], kutu: [2.52, 9.5, -1.5, 5.27] },
  cocuk: { kat: 1, yer: [1.5, -1.05], bak: [-1.9, 3.7, 0.85], kutu: [-3.53, 2.52, -1.5, 5.27] },
  banyo: { kat: 1, yer: [0.95, 7.05], bak: [-3.0, 8.9, 0.8], kutu: [-3.53, 1.57, 6.65, 9.7] },
};
const isiklar: Record<Zaman, { gun: [number, number, number]; lamba: number; gok: [number, number, number]; aksam: number; gece: number; dis: number; ic: number; yansi: number }> = {
  sabah: { gun: [1, 0.98, 0.95], lamba: 0.12, gok: [0, 0, 0], aksam: 0, gece: 0, dis: 1.08, ic: 3.5, yansi: 1 },
  aksam: { gun: [0, 0, 0], lamba: 0.75, gok: [0.27, 0.215, 0.3], aksam: 1, gece: 0, dis: 1.35, ic: 1.15, yansi: 0.55 },
  gece: { gun: [0, 0, 0], lamba: 0.5, gok: [0.04, 0.048, 0.095], aksam: 1, gece: 1, dis: 1.3, ic: 1.2, yansi: 0.1 },
};
const V = (x: number, y: number, z: number) => new Vector3(x, z, -y);
const kis = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const aciFark = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const yumusat = (t: number) => Math.min(1, t * t * t * (t * (6 * t - 15) + 10)); // yuvarlama 1’i aşarsa eğri taşar
const icerde = (x: number, y: number, z: number) => (z < 3 ? x > -7.75 && x < 7.75 && y > 0.25 && y < 9.75 : x > -7.75 && x < 9.55 && y > (x > -3.6 ? -1.55 : 0.25) && y < 9.75);

export async function kur({ sabit, tuval, kok, kucuk, azHareket, ilerleme, durum }: Secenek, ilkZaman: Zaman = 'aksam') {
  const cizer = new WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  cizer.toneMapping = ACESFilmicToneMapping;
  let yogunluk = Math.min(devicePixelRatio, kucuk ? 1.6 : 2);
  const sahne = new Scene(), kamera = new PerspectiveCamera(40, 1, 0.08, 400);
  const temizlik: (() => void)[] = [];

  // ---- yükleme
  let gelen = 0; const TOPLAM = 13;
  const say = <T,>(s: Promise<T>) => s.then((v) => { gelen++; ilerleme(gelen / TOPLAM); return v; });
  const resimler = new ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  const harita = async (ad: string) => {
    const t = new Texture(await say(resimler.loadAsync(`${kok}isik-${ad}${kucuk ? '-k' : ''}.webp`)) as unknown as HTMLImageElement);
    t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  };
  const takim = async (ad: string): Promise<IsikHaritasi> => { const [gun, lamba, gok] = await Promise.all([harita(`gun-${ad}`), harita(`lamba-${ad}`), harita(`gok-${ad}`)]); return { gun, lamba, gok }; };
  const goklar = async (ad: string) => { const t = await say(new TextureLoader().loadAsync(`${kok}gok-${ad}.webp`)); t.colorSpace = NoColorSpace; t.wrapS = RepeatWrapping; t.generateMipmaps = false; t.minFilter = LinearFilter; return t; };
  const glb = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const yuzey = Math.min(8, cizer.capabilities.getMaxAnisotropy());
  const haritalar: Record<string, Promise<IsikHaritasi>> = {};
  const kosta: { t: Mesh[] } = { t: [] };
  const esle = async (kokGrup: Group) => {
    const isler: Promise<unknown>[] = [];
    kokGrup.traverse((o) => {
      const m = o as Mesh; if (!m.isMesh) return;
            const ham = m.material as MeshStandardMaterial, ata = (m.userData.atlas ?? m.parent?.userData.atlas) as string | undefined;
      if (ham.map) ham.map.anisotropy = yuzey;
      if (ham.name === 'ayna') { ham.metalness = 0; ham.color.set('#dfe3e4'); ham.roughness = 0.12; } // oda yansıması hesaplanmaz, ayna karşı duvarın rengini alır
      if (ham.name === 'cam') { m.material = camMalzeme(); m.renderOrder = 3; return; }
      if (ham.name === 'su') { m.material = suMalzeme(); m.renderOrder = 2; return; }
      if (ata) isler.push((haritalar[ata] ??= takim(ata)).then((h) => { const y = ham.clone(); y.name = ham.name; m.material = isikli(y, h); }));
      else m.material = isikli(ham, null);
      kosta.t.push(m);
    });
    await Promise.all(isler);
  };

  const [dis, veri, g1, g2] = await Promise.all([say(glb.loadAsync(`${kok}dis.glb`)), say(fetch(`${kok}izgara.json`).then((r) => r.json() as Promise<IzgaraVeri[]>)), goklar('sabah'), goklar('aksam')]);
  await esle(dis.scene);
  ortak.uGunduzGok.value = g1; ortak.uAksamGok.value = g2;
  sahne.add(dis.scene);
  const izgaralar = veri.map((v) => new Izgara(v));
  const kapi = dis.scene.getObjectByName('kapi')!;

  // gökyüzü, uzak zemin, uzak ağaçlar
  const gok = new Mesh(new SphereGeometry(1, 32, 24), gokMalzeme()); gok.frustumCulled = false; gok.renderOrder = -1; sahne.add(gok);
  const uzakRenk = new Color('#5d7038'), uzakZemin = new MeshBasicMaterial({ color: uzakRenk, transparent: true });
  const halka = new Mesh(new RingGeometry(20, 320, 48, 6), uzakZemin); halka.rotation.x = -Math.PI / 2; halka.position.set(1, -0.16, 1.5);
  uzakZemin.onBeforeCompile = (s) => {
    s.vertexShader = 'varying float vU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = length(position.xy);');
    s.fragmentShader = 'varying float vU;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a *= 1. - smoothstep(70., 300., vU);\n#include <opaque_fragment>');
  };
  sahne.add(halka);
  const agacDoku = await say(new TextureLoader().loadAsync(`${kok}uzak-agac.webp`)); agacDoku.colorSpace = SRGBColorSpace;
  const agacMalz = new MeshBasicMaterial({ map: agacDoku, alphaTest: 0.45, side: DoubleSide });
  const kartlar = [0, 1].map((n) => { const p = new PlaneGeometry(1, 1).translate(0, 0.5, 0), uv = p.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + n) / 2); return new InstancedMesh(p, agacMalz, 42); });
  const rs = (n: number) => { const x = Math.sin(n * 91.7) * 43758.5; return x - Math.floor(x); };
  kartlar.forEach((k, n) => {
    for (let i = 0; i < 42; i++) {
      const a = (i + n * 0.5 + rs(i + n * 50) * 0.5) / 42 * Math.PI * 2, r = 30 + rs(i * 3 + n) * 34, b = 6 + rs(i * 7 + n) * 6, m = new Matrix4().makeRotationY(-a - Math.PI / 2 + (rs(i) - 0.5) * 0.5);
      m.scale(new Vector3(b * (rs(i + 9) > 0.5 ? 1 : -1), b, b)); m.setPosition(1 + Math.cos(a) * r * 1.05, -0.3, 1.5 + Math.sin(a) * r); k.setMatrixAt(i, m);
    }
    k.frustumCulled = false; sahne.add(k);
  });

  // yansıma: gökyüzünden küçük bir ortam haritası
  const pmrem = new PMREMGenerator(cizer);
  const ortam = (t: Texture, kay: number, alt: [number, number, number]) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d', { willReadFrequently: true })!, g = t.image as CanvasImageSource & { width: number };
    const o = Math.round((((kay % 1) + 1) % 1) * 256); x.drawImage(g, -o, 0, 256, 64); x.drawImage(g, 256 - o, 0, 256, 64);
    x.fillStyle = `rgb(${alt.join(' ')})`; x.fillRect(0, 64, 256, 64);
    const d = x.getImageData(0, 0, 256, 128), e = new DataTexture(d.data, 256, 128); e.flipY = true; e.colorSpace = SRGBColorSpace; e.mapping = EquirectangularReflectionMapping; e.minFilter = e.magFilter = LinearFilter; e.needsUpdate = true;
    const r = pmrem.fromEquirectangular(e).texture; e.dispose(); return r;
  };
  const ortamlar = { gunduz: ortam(g1, -0.27, [96, 104, 70]), aksam: ortam(g2, 0.39, [52, 46, 46]) };
  pmrem.dispose(); sahne.environment = ortamlar.gunduz;

  // ---- ışık durumu
  let zaman = ilkZaman; const suan = structuredClone(isiklar[ilkZaman]); let pozlama = suan.dis;
  const isikAdimi = (k: number) => {
    const h = isiklar[zaman]; let fark = 0;
    const y = (a: number, b: number) => { fark = Math.max(fark, Math.abs(a - b)); return a + (b - a) * k; };
    for (const ad of ['lamba', 'aksam', 'gece', 'dis', 'ic', 'yansi'] as const) suan[ad] = y(suan[ad], h[ad]);
    for (const ad of ['gun', 'gok'] as const) suan[ad] = suan[ad].map((v, i) => y(v, h[ad][i])) as [number, number, number];
    ortak.uGun.value.setRGB(...suan.gun); ortak.uLamba.value.setRGB(suan.lamba, suan.lamba * 1.02, suan.lamba * 1.14); ortak.uGok.value.setRGB(...suan.gok);
    ortak.uAksam.value = suan.aksam; ortak.uGece.value = suan.gece; ortak.uYansi.value = suan.yansi;
    sahne.environment = suan.aksam > 0.5 ? ortamlar.aksam : ortamlar.gunduz;
    const p = 1 - suan.aksam * 0.72 - suan.gece * 0.22; agacMalz.color.setRGB(p, p * (1 - suan.aksam * 0.12), p); uzakZemin.color.copy(uzakRenk).multiplyScalar(p * (0.82 + 0.18 * (1 - suan.aksam)));
    return fark > 0.002;
  };

  // ---- kamera
  let kip: Kip = 'dondur', oda: OdaAdi | null = null, kat: 0 | 1 = 0;
  const yer = new Vector3(); let yon = 0, egim = 0;               // birinci şahıs: yon=0 → +y (arka), saat yönü artar
  const YAKIN = 11.5, UZAK = 34;
  const yor = { a: -0.52, e: 0.2, r: 27, ha: -0.52, he: 0.2, hr: 27 }; // çevrede dönme: a=0 → evin önü (-y)
  let fov = 40, hfov = 40;
  const basla = { ...yor };
  const yorHedef = (r: number) => { const k = kis((r - YAKIN) / (UZAK - YAKIN - 8), 0, 1); return new Vector3().lerpVectors(V(-1.2, 0.6, 1.9), V(0.9, 0.6, 2.4), k); };
  const yorYer = (a: number, e: number, r: number, c = new Vector3()) => { const h = yorHedef(r); return c.set(h.x + Math.sin(a) * Math.cos(e) * r, h.y + Math.sin(e) * r, h.z + Math.cos(a) * Math.cos(e) * r); };
  const bakis = (v: Vector3) => ({ yon: Math.atan2(v.x, -v.z), egim: Math.atan2(v.y, Math.hypot(v.x, v.z)) });
  let sonDurum = '';
  const bildir = () => {
    const kapiya = Math.hypot(yer.x - KAPI[0], -yer.z - KAPI[1]);
    const yakin = kip === 'dondur' ? yor.hr < 21.5 || kapiya < 13 : kip === 'yuru' && kapiya < 9.5;
    const d: Durum = { kip, oda, yakin, geziyor: !!gezi }; const s = JSON.stringify(d);
    if (s !== sonDurum) { sonDurum = s; durum(d); }
  };
  const odaBul = () => { const x = yer.x, y = -yer.z; return (Object.keys(odalar) as OdaAdi[]).find((a) => { const o = odalar[a]; return o.kat === kat && x > o.kutu[0] && x < o.kutu[1] && y > o.kutu[2] && y < o.kutu[3]; }) ?? null; };

  // ---- kamera gezisi
  interface Gezi { egri: CatmullRomCurve3; sure: number; t: number; son: { yon: number; egim: number }; bitince: () => void; ucus: boolean }
  let gezi: Gezi | null = null, donY = 0, donE = 0;
  const gez = (nk: Vector3[], son: Gezi['son'], bitince: () => void, hiz = 2.6, ucus = false) => {
    const p = nk.filter((n, i) => !i || n.distanceTo(nk[i - 1]) > 0.05);
    if (p.length < 2 || azHareket()) { yer.copy(nk[nk.length - 1]); yon = son.yon; egim = son.egim; gezi = null; bitince(); uyan(); return; }
    // köşelerde duvardan taşmasın diye uzun kenarlara ara nokta konur
    const sik: Vector3[] = [p[0]];
    for (let i = 1; i < p.length; i++) { const n = Math.max(1, Math.round(p[i].distanceTo(p[i - 1]) / 0.9)); for (let k = 1; k <= n; k++) sik.push(p[i - 1].clone().lerp(p[i], k / n)); }
    const egri = new CatmullRomCurve3(sik, false, 'centripetal'), boy = egri.getLength(); egri.arcLengthDivisions = Math.max(200, sik.length * 12); egri.updateArcLengths();
    gezi = { egri, sure: kis(boy / hiz, 1.1, 8.5), t: 0, son, bitince, ucus }; hareket.clear(); uyan();
  };
  const plan = (k: 0 | 1, a: Nokta, b: Nokta): Vector3[] => (izgaralar[k].yol(a, b) ?? [a, b]).map(([x, y]) => V(x, y, k * UST + GOZ));
  const merdivende = () => yer.x < -6.4 && -yer.z > 3.6 && -yer.z < 8.5 && yer.y > GOZ + 0.1 && yer.y < UST + GOZ - 0.1;
  const rota = (k: 0 | 1, b: Nokta): Vector3[] => {
    const a: Nokta = [yer.x, -yer.z], bas = [yer.clone()];
    if (k === kat && !merdivende()) return [...bas, ...plan(k, a, b).slice(1)];
    const m = [V(...MERDIVEN.alt, GOZ), V(-7.05, 3.7, GOZ + 0.1), V(-7.05, 8.4, UST + GOZ - 0.05), V(...MERDIVEN.ust, UST + GOZ)];
    if (kat === 1) m.reverse();
    const once = merdivende() ? [] : plan(kat, a, kat ? MERDIVEN.ust : MERDIVEN.alt).slice(1);
    return [...bas, ...once, ...(merdivende() ? m.slice(k === kat ? 0 : 2) : m), ...plan(k, k ? MERDIVEN.ust : MERDIVEN.alt, b).slice(1)];
  };
  const odaBakisi = (o: OdaAdi) => { const { kat: k, yer: [x, y], bak: [bx, by, bz] } = odalar[o]; return bakis(V(bx, by, k * UST + bz).sub(V(x, y, k * UST + GOZ))); };
  const odayaGit = (o: OdaAdi) => {
    if (kip !== 'ic') { gir(o); return; }
    const h = odalar[o], nk = rota(h.kat, h.yer); kat = h.kat; oda = o; hfov = icFov();
    gez(nk, odaBakisi(o), () => { oda = o; bildir(); }, 3); bildir();
  };
  const onaDon = (): Vector3[] => { // evin çevresinden dolanarak kapının önüne
    if (kip === 'yuru') return plan(0, [yer.x, -yer.z], KAPI_ONU);
    const hedefA = -0.42, f = aciFark(yor.a, hedefA), n = Math.max(3, Math.ceil(Math.abs(f) / 0.28)), nk = [yer.clone()];
    for (let i = 1; i <= n; i++) { const t = i / n; nk.push(yorYer(yor.a + f * t, yor.e + (0.03 - yor.e) * t, yor.r + (15 - yor.r) * t)); }
    return [...nk, V(-6.1, -6.4, 1.75), V(...KAPI_ONU, GOZ)];
  };
  function gir(o: OdaAdi = 'hol') {
    const nk = onaDon(); kip = 'ic'; kat = 0; hfov = icFov(); oda = 'hol';
    nk.push(V(-6.28, -1.2, GOZ), V(-6.28, 0.6, GOZ), V(-5.9, 1.5, GOZ), V(...odalar.hol.yer, GOZ));
    gez(nk, odaBakisi('hol'), () => { if (o !== 'hol') odayaGit(o); else bildir(); }, 4.4, true); bildir();
  }
  const cik = () => {
    const a: Vector3[] = rota(0, [-5.9, 1.5]); kat = 0; oda = null;
    a.push(V(-6.28, 0.6, GOZ), V(-6.28, -1.2, GOZ), V(...KAPI_ONU, GOZ), V(-7, -9, 2.4));
    Object.assign(yor, { a: -0.42, e: 0.12, r: 20, ha: -0.42, he: 0.12, hr: 20 }); const s = yorYer(yor.a, yor.e, yor.r); a.push(s);
    hfov = disFov(); kip = 'dondur'; gez(a, bakis(yorHedef(yor.r).sub(s)), () => bildir(), 4.6, true); bildir();
  };
  const kipSec = (k: 'dondur' | 'yuru') => {
    if (kip === 'ic' || kip === k) return;
    if (k === 'yuru') {
      kip = 'yuru'; kat = 0; hfov = icFov() - 4;
      const s = yer.clone(), d = Math.min(1, 17 / Math.hypot(s.x, s.z + 1)), h = izgaralar[0].enYakin(s.x * d, -s.z * d, 8) ?? [-2, -8] as Nokta, son = V(...h, GOZ);
      gez([yer.clone(), son.clone().lerp(yer, 0.4).setY(Math.max(2.4, yer.y * 0.45)), son], bakis(V(-0.5, 1, 2.2).sub(son)), bildir, 8, true);
    } else {
      const x = yer.x - 0.9, z = yer.z + 0.6; kip = 'dondur'; hfov = disFov(); const a = Math.atan2(x, z);
      Object.assign(yor, { a, e: 0.2, r: 24, ha: a, he: 0.2, hr: 24 }); const s = yorYer(a, 0.2, 24); gez([yer.clone(), s], bakis(yorHedef(24).sub(s)), bildir, 9, true);
    }
    bildir();
  };
  const dikey = () => kamera.aspect < 1;
  const icFov = () => (dikey() ? 76 : 58), disFov = () => (dikey() ? 58 : 40);

  // ---- girdi
  const hareket = new Set<string>(); let hizX = 0, hizY = 0;
  const parmak = new Map<number, { x: number; y: number }>(); let surukle = 0, acilma = 0, basX = 0, basY = 0, giris = false;
  const cevir = (dx: number, dy: number) => {
    const o = 2.6 / Math.min(tuval.clientHeight, 700);
    if (kip === 'dondur') { yor.ha -= dx * o * 0.9; yor.he = kis(yor.he + dy * o * 0.55, 0.02, 1.2); }
    else { const f = kamera.fov / 58; yon -= dx * o * 0.75 * f; egim = kis(egim + dy * o * 0.75 * f, -1.1, 1.1); hizX = -dx * o * 0.75 * f; hizY = dy * o * 0.75 * f; }
    uyan();
  };
  const yaklas = (k: number) => { giris = true; if (kip === 'dondur') yor.hr = kis(yor.hr * k, YAKIN, UZAK); else hfov = kis(hfov * k, 26, dikey() ? 86 : 72); uyan(); };
  const isin = new Raycaster();
  const dokun = (cx: number, cy: number) => {
    if (gezi && gezi.ucus) return;
    const r = tuval.getBoundingClientRect(); isin.setFromCamera(new Vector2(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2), kamera);
    if (kip === 'dondur') return;
    const v = isin.intersectObjects(kosta.t.filter((m) => ['mimari', 'bahce'].includes((m.userData.atlas ?? m.parent?.userData.atlas) as string)), false)[0];
    if (!v?.face || v.face.normal.y < 0.7) return;
    const k: 0 | 1 = v.point.y > 2.6 ? 1 : 0; if (v.point.y > 4 || (k === 1 && kip !== 'ic')) return;
    const h = izgaralar[k].enYakin(v.point.x, -v.point.z, 1.6); if (!h) return;
    const ic = icerde(h[0], h[1], k * UST); if (ic !== (kip === 'ic')) return;
    const nk = rota(k, h); kat = k; const s = nk[nk.length - 1], o = nk[nk.length - 2] ?? yer; gez(nk, { yon: bakis(s.clone().sub(o)).yon, egim: 0 }, bildir, 2.6); hedefIz(s);
  };
  const iz = new Mesh(new RingGeometry(0.16, 0.22, 40), new MeshBasicMaterial({ color: '#f3a65b', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); iz.rotation.x = -Math.PI / 2; sahne.add(iz);
  const hedefIz = (s: Vector3) => { iz.position.set(s.x, s.y - GOZ + 0.04, s.z); (iz.material as MeshBasicMaterial).opacity = 0.95; };

  const dinle = <K extends keyof HTMLElementEventMap>(ad: K, f: (e: HTMLElementEventMap[K]) => void, s?: AddEventListenerOptions) => { tuval.addEventListener(ad, f, s); temizlik.push(() => tuval.removeEventListener(ad, f, s)); };
  dinle('pointerdown', (e) => { tuval.setPointerCapture(e.pointerId); parmak.set(e.pointerId, { x: e.clientX, y: e.clientY }); surukle = 0; basX = e.clientX; basY = e.clientY; hizX = hizY = 0; giris = true; acilma = 0; if (gezi && !gezi.ucus) gezi = null; });
  dinle('pointermove', (e) => {
    const p = parmak.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (parmak.size === 2) { const [a, b] = [...parmak.values()], m = Math.hypot(a.x - b.x, a.y - b.y); if (acilma) yaklas(acilma / m); acilma = m; surukle = 99; return; }
    surukle = Math.max(surukle, Math.hypot(e.clientX - basX, e.clientY - basY)); if (surukle > 4 && !(gezi && gezi.ucus)) cevir(dx, dy);
  });
  const birak = (e: PointerEvent) => { const v = parmak.delete(e.pointerId); acilma = 0; if (v && e.type === 'pointerup' && surukle < 6) dokun(e.clientX, e.clientY); uyan(); };
  dinle('pointerup', birak); dinle('pointercancel', birak);
  dinle('keydown', (e) => {
    const a: Record<string, string> = { ArrowUp: 'ileri', w: 'ileri', ArrowDown: 'geri', s: 'geri', ArrowLeft: 'sol', a: 'yansol', ArrowRight: 'sag', d: 'yansag' }, k = a[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (e.key === '+' || e.key === '=') yaklas(0.9); else if (e.key === '-') yaklas(1.1); else if (k && !e.ctrlKey && !e.metaKey) { hareket.add(k); if (gezi && !gezi.ucus) gezi = null; giris = true; uyan(); } else return;
    e.preventDefault();
  });
  dinle('keyup', (e) => { const a: Record<string, string> = { ArrowUp: 'ileri', w: 'ileri', ArrowDown: 'geri', s: 'geri', ArrowLeft: 'sol', a: 'yansol', ArrowRight: 'sag', d: 'yansag' }; hareket.delete(a[e.key.length === 1 ? e.key.toLowerCase() : e.key]); });
  dinle('blur', () => hareket.clear());

  // ---- döngü
  const adim = (dt: number) => {
    let suruyor = isikAdimi(azHareket() ? 1 : 1 - Math.exp(-dt * 3.2));
    if (gezi) {
      const g = gezi; g.t = Math.min(1, g.t + dt / g.sure); const u = yumusat(g.t); g.egri.getPointAt(u, yer);
      const kalan = (1 - u) * g.egri.getLength(), ileri = g.egri.getPointAt(Math.min(1, u + 1.1 / g.egri.getLength())).sub(yer);
      let h = kalan < (g.ucus ? 2.2 : 1.8) || ileri.lengthSq() < 0.05 ? g.son : bakis(ileri); if (h !== g.son) h = { yon: h.yon, egim: h.egim * 0.55 };
      if (g.ucus && kip === 'ic' && yer.z > 3.2) h = bakis(V(-6.28, 1, 1.7).sub(yer)); // dışarıdayken göz kapıda
      if (g.ucus && kip === 'dondur' && yer.z > 4) h = bakis(yorHedef(yor.r).sub(yer));
      // baş hareketi yumuşak ve sınırlı hızdadır; yol bitse bile bakış yerine oturana kadar sürer
      const fy = aciFark(yon, h.yon), fe = h.egim - egim, sinir = g.ucus ? 1.5 : 2.1, y = 1 - Math.exp(-dt * 6);
      donY += (kis(fy * 2.8, -sinir, sinir) - donY) * y; donE += (kis(fe * 2.8, -1, 1) - donE) * y; yon += donY * dt; egim += donE * dt;
      if (g.t >= 1 && Math.abs(fy) + Math.abs(fe) < 0.012) { donY = donE = 0; gezi = null; g.bitince(); }
      suruyor = true;
    } else if (kip === 'dondur') {
      const d = dt * 1.1; if (hareket.has('sol') || hareket.has('yansol')) yor.ha -= d; if (hareket.has('sag') || hareket.has('yansag')) yor.ha += d; if (hareket.has('ileri')) yor.hr = kis(yor.hr - dt * 9, YAKIN, UZAK); if (hareket.has('geri')) yor.hr = kis(yor.hr + dt * 9, YAKIN, UZAK);
      const k = azHareket() ? 1 : 1 - Math.exp(-dt * 7); yor.a += (yor.ha - yor.a) * k; yor.e += (yor.he - yor.e) * k; yor.r += (yor.hr - yor.r) * k;
      yorYer(yor.a, yor.e, yor.r, yer); const b = bakis(yorHedef(yor.r).sub(yer)); yon = b.yon; egim = b.egim;
      if (Math.abs(yor.ha - yor.a) + Math.abs(yor.hr - yor.r) + Math.abs(yor.he - yor.e) > 0.0005) suruyor = true;
    } else {
      if (!parmak.size) { hizX *= Math.exp(-dt * 5); hizY *= Math.exp(-dt * 5); if (Math.abs(hizX) + Math.abs(hizY) > 0.0004 && !azHareket()) { yon += hizX * dt * 60 * 0.6; egim = kis(egim + hizY * dt * 60 * 0.6, -1.1, 1.1); suruyor = true; } }
      if (hareket.has('sol')) yon -= dt * 1.5; if (hareket.has('sag')) yon += dt * 1.5;
      const i = +hareket.has('ileri') - +hareket.has('geri'), s = +hareket.has('yansag') - +hareket.has('yansol');
      if (i || s) {
        const h = (kip === 'ic' ? 1.9 : 3.4) * dt / Math.hypot(i, s), dx = (Math.sin(yon) * i + Math.cos(yon) * s) * h, dy = (Math.cos(yon) * i - Math.sin(yon) * s) * h, x = yer.x, y = -yer.z, g = izgaralar[kat];
        const olur = (a: number, b: number) => g.bos(a, b) && icerde(a, b, kat * UST) === (kip === 'ic');
        if (olur(x + dx, y + dy)) { yer.x += dx; yer.z -= dy; } else if (olur(x + dx, y)) yer.x += dx; else if (olur(x, y + dy)) yer.z -= dy;
      }
    }
    if (hareket.size) suruyor = true;
    if (Math.abs(hfov - fov) > 0.02) { fov += (hfov - fov) * (azHareket() ? 1 : 1 - Math.exp(-dt * 3)); suruyor = true; }
    if (kip === 'ic' && !gezi) { const o = odaBul(); if (o && o !== oda) oda = o; }
    // göz karanlığa ve aydınlığa alışır
    const ph = icerde(yer.x, -yer.z, yer.y - 0.6) ? suan.ic : suan.dis; if (Math.abs(ph - pozlama) > 0.003) { pozlama += (ph - pozlama) * (azHareket() ? 1 : 1 - Math.exp(-dt * 2.2)); suruyor = true; }
    const acik = Math.hypot(yer.x - KAPI[0], -yer.z - KAPI[1]) < 5.2 && (kip === 'ic' ? gezi?.ucus : kip === 'dondur' && !!gezi) ? 1.65 : 0, kf = acik - kapi.rotation.y;
    if (Math.abs(kf) > 0.002) { kapi.rotation.y += kf * (azHareket() ? 1 : 1 - Math.exp(-dt * 3.4)); suruyor = true; }
    const im = iz.material as MeshBasicMaterial; if (im.opacity > 0) { im.opacity = Math.max(0, im.opacity - dt * 0.7); iz.scale.setScalar(1 + (1 - im.opacity) * 0.5); suruyor = true; }
    iz.visible = im.opacity > 0;
    if (!azHareket()) ortak.uZaman.value += dt;
    return suruyor;
  };
  const ciz = () => {
    kamera.position.copy(yer); kamera.rotation.set(egim, -yon, 0, 'YXZ'); kamera.fov = fov; kamera.updateProjectionMatrix(); cizer.toneMappingExposure = pozlama; cizer.render(sahne, kamera); bildir();
  };
  let kare = 0, son = 0, gorunur = false, yavas = 0, olcum = 0, acilis = 0, dis_ = false;
  const dongu = (z: number) => {
    kare = 0; if (!gorunur || dis_) return;
    const dt = Math.min(0.05, (z - son) / 1000 || 0.016); 
    if (son && z - son < 200 && !sabit) { yavas += z - son; if (++olcum === 45) { if (yavas / 45 > 30 && yogunluk > 0.8) { yogunluk = Math.max(0.75, yogunluk * 0.78); boyutla(); } yavas = olcum = 0; } }
    son = z;
    if (acilis > 0 && !giris) { acilis -= dt; yor.ha += dt * 0.11 * Math.min(1, acilis); }
    const s = adim(dt); ciz();
    if (s || acilis > 0 || !azHareket()) kare = requestAnimationFrame(dongu); else son = 0;
  };
  const uyan = () => { if (!kare && gorunur && !dis_) { kare = requestAnimationFrame(dongu); } };
  const boyutla = () => {
    const g = tuval.clientWidth || 1, b = tuval.clientHeight || 1, d = kamera.aspect < 1; cizer.setPixelRatio(yogunluk); cizer.setSize(g, b, false); kamera.aspect = g / b;
    if (d !== dikey() || !olcum) hfov = kip === 'dondur' ? disFov() : icFov(); uyan();
  };
  const go = new ResizeObserver(boyutla); go.observe(tuval); temizlik.push(() => go.disconnect());
  tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gorunur = false; });
  boyutla(); fov = hfov = disFov(); if (dikey()) { yor.r = yor.hr = basla.r = 32; }
  yorYer(yor.a, yor.e, yor.r, yer); adim(0.001); isikAdimi(1); await cizer.compileAsync(sahne, kamera); ciz();

  // iç eşyalar dış görünüm ekrandayken arkadan gelir
  const ic = say(glb.loadAsync(`${kok}ic.glb`)).then(async (g) => { await esle(g.scene); await cizer.compileAsync(g.scene, kamera, sahne); sahne.add(g.scene); uyan(); });

  return {
    ic, gir: () => gir(), cik, odayaGit, kipSec, yaklas, uyan,
    zaman: (z: Zaman) => { zaman = z; uyan(); },
    bas: (ad: string, a: boolean) => { if (a) { hareket.add(ad); giris = true; if (gezi && !gezi.ucus) gezi = null; } else hareket.delete(ad); uyan(); },
    gorunur: (g: boolean) => { gorunur = g; son = 0; if (g) uyan(); },
    acilis: () => { if (!azHareket()) acilis = 6; },
    ortak, sahne,
    /** Video kaydı ve testler için: döngüyü durdurur, zamanı elle ilerletir */
    elle: (dt: number | null, sessiz = false) => { dis_ = dt !== null; if (dt) { adim(dt); if (sessiz) bildir(); else ciz(); } else uyan(); },
    bak: () => ({ yer: [yer.x, -yer.z, yer.y], yon, egim, kip, oda, kat, r: yor.r, geziyor: !!gezi, bos: izgaralar[yer.y > 3 ? 1 : 0].bos(yer.x, -yer.z) }),
    aci: () => yor.ha,
    kur: (o: Partial<typeof yor>) => { Object.assign(yor, o); uyan(); },
    bilgi: () => ({ ...cizer.info.render, yogunluk }),
    kapat: () => { gorunur = false; temizlik.forEach((f) => f()); cizer.dispose(); },
  };
}
export type Villa = Awaited<ReturnType<typeof kur>>;
