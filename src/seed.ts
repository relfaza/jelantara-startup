import type { Batch, Category, Deposit, Route, Stored } from './types';
import { paymentFor, voucherFor } from './pricing';

const day = (ago: number) => new Date(Date.now() - ago * 864e5).toLocaleDateString('sv-SE');

type Row = [ago: number, mitraId: number, contributor: string, category: Category | 'Dapur mitra', liters: number, grade: Stored, routeId?: number];

// Data contoh. Warung Berkah sengaja tepat di bawah batas jemput,
// jadi satu titipan 1 liter saat demo membuatnya masuk daftar jemput.
const rows: Row[] = [
  [0, 2, 'Warga sekitar', 'Rumah tangga', 1.5, 'A'],
  [1, 2, 'Dapur Warung Berkah', 'Dapur mitra', 10, 'A'],
  [2, 2, 'Katering Ayu', 'UMKM', 6, 'A'],
  [3, 2, 'Ibu Rina', 'Rumah tangga', 2, 'A'],
  [2, 2, 'Angkringan Pojok', 'UMKM', 4, 'B'],
  [1, 1, 'Dapur Warung Bu Sari', 'Dapur mitra', 15, 'A'],
  [2, 1, 'Katering Ayu', 'UMKM', 7, 'A'],
  [3, 1, 'Warga sekitar', 'Rumah tangga', 1, 'A'],
  [2, 1, 'Gorengan Mas Adi', 'UMKM', 6, 'B'],
  [1, 3, 'Kelompok RT 04', 'Rumah tangga', 13.5, 'A'],
  [4, 3, 'Gorengan Mas Adi', 'UMKM', 8, 'A'],
  [2, 4, 'Kelompok RT 02', 'Rumah tangga', 9, 'A'],
  [3, 4, 'Warga sekitar', 'Rumah tangga', 3, 'B'],
  [1, 5, 'Dapur Warung Pak Darmo', 'Dapur mitra', 14.5, 'A'],
  [2, 6, 'Dapur Warung Mbak Tini', 'Dapur mitra', 12, 'A'],
  [3, 7, 'Kelompok RW 05', 'Rumah tangga', 11, 'A'],
  [1, 8, 'Dapur Warung Lestari', 'Dapur mitra', 16, 'A'],
  [2, 9, 'Kelompok dasawisma', 'Rumah tangga', 7.5, 'A'],
  [4, 10, 'Kelompok RT 01', 'Rumah tangga', 5, 'A'],
  [3, 11, 'Dapur Warung Handayani', 'Dapur mitra', 4.5, 'A'],
  // Sudah dijemput pada rute minggu lalu
  [10, 2, 'Dapur Warung Berkah', 'Dapur mitra', 20, 'A', 901],
  [11, 2, 'Ibu Rina', 'Rumah tangga', 2, 'A', 901],
  [9, 1, 'Dapur Warung Bu Sari', 'Dapur mitra', 18, 'A', 901],
  [12, 1, 'Katering Ayu', 'UMKM', 5, 'B', 901],
  [10, 7, 'Kelompok RW 05', 'Rumah tangga', 21, 'A', 901]
];

const usedVouchers = new Set([21]);

export function seed() {
  const deposits: Deposit[] = rows.map(([ago, mitraId, contributor, category, liters, grade, routeId], i) => ({
    id: 100 + i, code: `T-${1040 + i}`, date: day(ago), mitraId, contributor, category, liters, grade, note: '', status: 'Diterima',
    voucher: category === 'Dapur mitra' ? undefined : { code: `JL-${4100 + i * 37}`, amount: voucherFor(liters, grade), used: usedVouchers.has(i) },
    routeId
  }));
  deposits.push({
    id: 90, code: 'T-1039', date: day(6), mitraId: 2, contributor: 'Ibu Rina', category: 'Rumah tangga', liters: 1, grade: 'C',
    note: 'Tercampur air cucian.', status: 'Ditolak'
  });
  deposits.sort((a, b) => b.date.localeCompare(a.date));

  const litersIn = (mitraId: number, grade: Stored) =>
    deposits.filter(d => d.routeId === 901 && d.mitraId === mitraId && d.grade === grade).reduce((sum, d) => sum + d.liters, 0);
  const visited = [7, 2, 1];
  const routes: Route[] = [{
    id: 901, code: 'R-01', date: day(8), status: 'Selesai',
    stops: visited.map(mitraId => {
      const liters = { A: litersIn(mitraId, 'A'), B: litersIn(mitraId, 'B') };
      return { mitraId, status: 'Selesai', liters, payment: paymentFor(deposits.filter(d => d.routeId === 901 && d.mitraId === mitraId), liters, liters) };
    })
  }];
  const batches: Batch[] = (['A', 'B'] as const).map((grade, i) => {
    const origins = visited.map(mitraId => ({ mitraId, liters: litersIn(mitraId, grade) })).filter(o => o.liters > 0);
    return {
      id: 950 + i, code: `JLT-${day(8).slice(2).replaceAll('-', '')}-${grade}1`, date: day(8), routeId: 901, grade, origins,
      liters: origins.reduce((sum, o) => sum + o.liters, 0), status: grade === 'A' ? 'Terkirim' : 'Di gudang'
    };
  });
  return { deposits, routes, batches, requests: [] as number[] };
}
