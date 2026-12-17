import type { Quality } from './types';

export type QualityInfo = { id: Quality; look: string; advice: string; color: string; sediment: number };

// Perkiraan awal yang bisa dilihat mata. Penilaian akhir tetap oleh pengepul.
export const qualities: QualityInfo[] = [
  {
    id: 'Jernih',
    look: 'Kuning sampai cokelat muda, tembus cahaya, hampir tanpa remah.',
    advice: 'Langsung simpan di wadah kering yang tertutup rapat.',
    color: '#f2ab1d',
    sediment: 0
  },
  {
    id: 'Keruh',
    look: 'Cokelat, kurang tembus cahaya, ada remah atau endapan di dasar.',
    advice: 'Diamkan dulu, lalu saring remahnya sebelum disetor.',
    color: '#b0660f',
    sediment: 5
  },
  {
    id: 'Pekat',
    look: 'Cokelat tua sampai hitam, kental, berbau tengik, endapan tebal.',
    advice: 'Saring dan sertakan foto, supaya pengepul bisa menilai dulu.',
    color: '#472a12',
    sediment: 11
  }
];

export const qualityOf = (id: Quality) => qualities.find(q => q.id === id)!;
