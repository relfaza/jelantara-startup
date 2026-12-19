import type { Grade } from './types';

export type GradeInfo = { id: Grade; name: string; look: string; goes: string; tip: string; color: string };

// Penyaringan awal yang hanya bisa dilihat mata, bukan uji laboratorium.
export const grades: GradeInfo[] = [
  {
    id: 'A', name: 'Minyak bersih', color: '#e79a1c',
    look: 'Cokelat terang, jernih, tanpa air dan endapan.',
    goes: 'Industri biodiesel dan bioavtur',
    tip: 'Pertahankan: saring setelah dingin dan simpan di botol kering tertutup.'
  },
  {
    id: 'B', name: 'Minyak kotor', color: '#5b3413',
    look: 'Gelap, keruh, bau tengik, sudah dipakai berulang kali.',
    goes: 'Pengolah sabun cuci dan lilin',
    tip: 'Supaya nilainya naik, kurangi pemakaian berulang dan saring remahnya.'
  },
  {
    id: 'C', name: 'Ditolak', color: '#c08a3e',
    look: 'Ada air, tercampur oli, atau ada sampah di dalamnya.',
    goes: 'Tidak diterima',
    tip: 'Jangan dituang ke saluran. Lain kali tunggu dingin, saring, dan pakai wadah kering.'
  }
];
export const gradeOf = (id: Grade) => grades.find(g => g.id === id)!;
export const rejectReasons = ['Ada air', 'Tercampur oli', 'Ada sampah'];
