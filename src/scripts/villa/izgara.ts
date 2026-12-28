/* Yürünebilir alan. Blender'daki sahneden 15 cm'lik karelere çıkarıldı: 1 = boş, 0 = duvar ya da eşya.
   Hem çarpışma hem de odalar arası yol bulma (A*) bu ızgarayı kullanır. Koordinatlar plan düzlemindedir (x sağ, y arka). */
export interface IzgaraVeri { x: number; y: number; adim: number; en: number; boy: number; bit: string }
export type Nokta = [x: number, y: number];

export class Izgara {
  private dolu: Uint8Array;
  constructor(private v: IzgaraVeri) {
    const ham = atob(v.bit);
    this.dolu = Uint8Array.from({ length: v.en * v.boy }, (_, i) => (ham.charCodeAt(i >> 3) >> (i & 7)) & 1);
  }
  private sira(x: number, y: number) {
    const i = Math.floor((x - this.v.x) / this.v.adim), j = Math.floor((y - this.v.y) / this.v.adim);
    return i < 0 || j < 0 || i >= this.v.en || j >= this.v.boy ? -1 : j * this.v.en + i;
  }
  private yer(n: number): Nokta { return [this.v.x + ((n % this.v.en) + 0.5) * this.v.adim, this.v.y + (Math.floor(n / this.v.en) + 0.5) * this.v.adim]; }
  bos(x: number, y: number) { const n = this.sira(x, y); return n >= 0 && this.dolu[n] === 1; }

  /** Verilen noktaya en yakın boş kare */
  enYakin(x: number, y: number, uzak = 3): Nokta | null {
    if (this.bos(x, y)) return [x, y];
    for (let r = this.v.adim; r < uzak; r += this.v.adim) {
      for (let a = 0; a < 24; a++) {
        const p: Nokta = [x + r * Math.cos((a * Math.PI) / 12), y + r * Math.sin((a * Math.PI) / 12)];
        if (this.bos(...p)) return p;
      }
    }
    return null;
  }
  private acik(a: Nokta, b: Nokta) {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (this.v.adim * 0.5));
    for (let i = 0; i <= n; i++) if (!this.bos(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false;
    return true;
  }

  /** A*, ardından görüş hattı açık olan ara noktaları atar */
  yol(a: Nokta, b: Nokta): Nokta[] | null {
    const bas = this.enYakin(...a), son = this.enYakin(...b);
    if (!bas || !son) return null;
    const { en, boy } = this.v, s = this.sira(...bas), h = this.sira(...son), hx = h % en, hy = Math.floor(h / en);
    const g = new Float32Array(en * boy).fill(Infinity), once = new Int32Array(en * boy).fill(-1), kapali = new Uint8Array(en * boy);
    const yigin: [f: number, n: number][] = [];
    const ekle = (f: number, n: number) => { let i = yigin.push([f, n]) - 1; while (i) { const u = (i - 1) >> 1; if (yigin[u][0] <= yigin[i][0]) break; [yigin[u], yigin[i]] = [yigin[i], yigin[u]]; i = u; } };
    const al = () => {
      const ilk = yigin[0], q = yigin.pop()!;
      if (yigin.length) { yigin[0] = q; for (let i = 0; ;) { const l = 2 * i + 1, r = l + 1; let k = i; if (l < yigin.length && yigin[l][0] < yigin[k][0]) k = l; if (r < yigin.length && yigin[r][0] < yigin[k][0]) k = r; if (k === i) break; [yigin[k], yigin[i]] = [yigin[i], yigin[k]]; i = k; } }
      return ilk[1];
    };
    g[s] = 0; ekle(0, s);
    while (yigin.length) {
      const n = al();
      if (n === h) {
        const iz: Nokta[] = [];
        for (let k = n; k !== -1; k = once[k]) iz.push(this.yer(k));
        iz.reverse(); iz[0] = bas; iz[iz.length - 1] = son;
        const sade: Nokta[] = [iz[0]];
        for (let i = 0; i < iz.length - 1;) { let j = iz.length - 1; while (j > i + 1 && !this.acik(iz[i], iz[j])) j--; sade.push(iz[j]); i = j; }
        return sade;
      }
      if (kapali[n]) continue;
      kapali[n] = 1;
      const x = n % en, y = Math.floor(n / en);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        if ((!dx && !dy) || x + dx < 0 || x + dx >= en || y + dy < 0 || y + dy >= boy) continue;
        const k = n + dx + dy * en;
        if (!this.dolu[k] || kapali[k] || (dx && dy && (!this.dolu[n + dx] || !this.dolu[n + dy * en]))) continue;
        const m = g[n] + (dx && dy ? 1.4142 : 1);
        if (m < g[k]) { g[k] = m; once[k] = n; ekle(m + Math.hypot(x + dx - hx, y + dy - hy), k); }
      }
    }
    return null;
  }
}
