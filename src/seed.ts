import type { Batch, Item, Report, Route, Source, Stored, Visit } from './types';
import { litersOf, paymentFor, voucherFor } from './pricing';

const day = (ago: number) => new Date(Date.now() - ago * 864e5).toLocaleDateString('sv-SE');

type Row = [ago: number, mitraId: number, contributor: string, source: Source, bersih: number, kotor: number, ditolak?: number, routeId?: number];

// Data contoh. Warung Berkah sengaja tepat di bawah batas jemput,
// jadi satu titipan 1 liter saat demo membuatnya masuk daftar jemput.
const rows: Row[] = [
  [0, 2, 'Warga sekitar', 'Rumah tangga', 1.5, 0],
  [1, 2, 'Dapur Warung Berkah', 'Dapur mitra', 10, 0],
  [2, 2, 'Katering Ayu', 'UMKM', 6, 2],
  [2, 2, 'Angkringan Pojok', 'UMKM', 0, 2],
  [3, 2, 'Ibu Rina', 'Rumah tangga', 2, 0, 1],
  [1, 1, 'Dapur Warung Bu Sari', 'Dapur mitra', 15, 0],
  [2, 1, 'Katering Ayu', 'UMKM', 7, 0],
  [2, 1, 'Gorengan Mas Adi', 'UMKM', 0, 6],
  [3, 1, 'Warga sekitar', 'Rumah tangga', 1, 0],
  [1, 3, 'Kelompok RT 04', 'Rumah tangga', 13.5, 0],
  [4, 3, 'Gorengan Mas Adi', 'UMKM', 8, 0],
  [2, 4, 'Kelompok RT 02', 'Rumah tangga', 9, 3],
  [1, 5, 'Dapur Warung Pak Darmo', 'Dapur mitra', 14.5, 0],
  [2, 6, 'Dapur Warung Mbak Tini', 'Dapur mitra', 12, 0],
  [3, 7, 'Kelompok RW 05', 'Rumah tangga', 11, 0],
  [1, 8, 'Dapur Warung Lestari', 'Dapur mitra', 16, 0],
  [2, 9, 'Kelompok dasawisma', 'Rumah tangga', 7.5, 0],
  [4, 10, 'Kelompok RT 01', 'Rumah tangga', 5, 0],
  [3, 11, 'Dapur Warung Handayani', 'Dapur mitra', 4.5, 0],
  // Sudah dijemput pada rute minggu lalu
  [10, 2, 'Dapur Warung Berkah', 'Dapur mitra', 20, 0, 0, 901],
  [11, 2, 'Ibu Rina', 'Rumah tangga', 2, 0, 0, 901],
  [9, 1, 'Dapur Warung Bu Sari', 'Dapur mitra', 18, 0, 0, 901],
  [12, 1, 'Katering Ayu', 'UMKM', 0, 5, 0, 901],
  [10, 7, 'Kelompok RW 05', 'Rumah tangga', 21, 0, 0, 901]
];

export function seed() {
  const visits: Visit[] = rows.map(([ago, mitraId, contributor, source, bersih, kotor, ditolak = 0, routeId], i) => {
    const items: Item[] = [
      { grade: 'A' as const, liters: bersih }, { grade: 'B' as const, liters: kotor }, { grade: 'C' as const, liters: ditolak, reason: 'Ada air' }
    ].filter(item => item.liters > 0);
    return {
      id: 100 + i, code: `T-${1040 + i}`, date: day(ago), mitraId, contributor, source, items, routeId,
      voucher: source === 'Dapur mitra' ? undefined : { code: `JL-${4100 + i * 37}`, amount: voucherFor(items), used: i === 20 }
    };
  });
  visits.sort((a, b) => b.date.localeCompare(a.date));

  const picked = (mitraId: number) => visits.filter(v => v.routeId === 901 && v.mitraId === mitraId);
  const litersIn = (mitraId: number, grade: Stored) => litersOf(picked(mitraId).flatMap(v => v.items), grade);
  const stopIds = [7, 2, 1];
  const routes: Route[] = [{
    id: 901, code: 'R-01', date: day(8), status: 'Selesai',
    stops: stopIds.map(mitraId => {
      const liters = { A: litersIn(mitraId, 'A'), B: litersIn(mitraId, 'B') };
      return { mitraId, status: 'Selesai', liters, payment: paymentFor(picked(mitraId), liters, liters) };
    })
  }];
  const batches: Batch[] = (['A', 'B'] as const).map((grade, i) => {
    const origins = stopIds.map(mitraId => ({ mitraId, liters: litersIn(mitraId, grade) })).filter(o => o.liters > 0);
    return {
      id: 950 + i, code: `JLT-${day(8).slice(2).replaceAll('-', '')}-${grade}1`, date: day(8), routeId: 901, grade, origins,
      liters: origins.reduce((sum, o) => sum + o.liters, 0), status: grade === 'A' ? 'Terkirim' : 'Di gudang'
    };
  });
  const reports: Report[] = [{
    id: 970, date: day(1), time: '16.40', mitraId: 1, liters: { A: 23, B: 6 }, rejected: 0, visits: 4,
    note: 'Jeriken bersih hampir penuh.', pickup: true, read: false
  }];
  return { visits, routes, batches, reports, requests: [1] };
}
