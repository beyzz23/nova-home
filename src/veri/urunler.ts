export type UrunId = 'ampul' | 'priz' | 'kilit' | 'termostat' | 'sarkit';
export type SetId = 'baslangic' | 'kiraci' | 'aile';

export const fiyat: Record<UrunId, number> = { ampul: 449, priz: 599, kilit: 4990, termostat: 3290, sarkit: 1890 };

export const setler: { id: SetId; fiyat: number; icerik: [UrunId, number][]; koyu?: boolean }[] = [
  { id: 'baslangic', fiyat: 1349, icerik: [['ampul', 2], ['priz', 1]] },
  { id: 'kiraci', fiyat: 5890, icerik: [['kilit', 1], ['ampul', 2], ['priz', 1]], koyu: true },
  { id: 'aile', fiyat: 9990, icerik: [['termostat', 1], ['kilit', 1], ['ampul', 4], ['priz', 2]] },
];
export const tekTekTutar = (icerik: [UrunId, number][]) => icerik.reduce((t, [id, n]) => t + fiyat[id] * n, 0);
