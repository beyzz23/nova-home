/** Ev kesitindeki odalar. Ölçüler 640 × 560 birimlik çizimin koordinatlarıdır. */
export type OdaAdi = 'cati' | 'yatak' | 'cocuk' | 'salon' | 'mutfak';

/** Lambanın ışık halesi: merkez x, y ve yarıçap */
export const hale: Record<OdaAdi, [number, number, number]> = {
  cati: [320, 122, 70], salon: [148, 400, 110], mutfak: [455, 404, 110], yatak: [292, 290, 80], cocuk: [435, 250, 100],
};
