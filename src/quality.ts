import type { Grade } from './types';

export type GradeInfo = { id: Grade; name: string; look: string; goes: string; advice: string; color: string };

// Penyaringan awal yang hanya bisa dilihat mata, bukan uji laboratorium.
export const grades: GradeInfo[] = [
  {
    id: 'A', name: 'Bagus', color: '#e79a1c',
    look: 'Cokelat terang, jernih, tanpa air dan endapan.',
    goes: 'Industri biodiesel dan bioavtur',
    advice: 'Simpan di botol kering yang tertutup rapat, lalu titipkan.'
  },
  {
    id: 'B', name: 'Rendah', color: '#5b3413',
    look: 'Gelap, keruh, bau tengik, sudah dipakai berulang kali.',
    goes: 'Pengolah sabun cuci dan lilin',
    advice: 'Tetap bisa dititipkan. Saring dulu, nilai vouchernya lebih kecil.'
  },
  {
    id: 'C', name: 'Ditolak', color: '#c08a3e',
    look: 'Ada air, tercampur oli, atau ada sampah di dalamnya.',
    goes: 'Tidak diterima',
    advice: 'Jangan dituang ke saluran. Lain kali tunggu dingin, saring, dan pakai wadah kering.'
  }
];
export const gradeOf = (id: Grade) => grades.find(g => g.id === id)!;
