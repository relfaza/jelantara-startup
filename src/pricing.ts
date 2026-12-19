import type { Grade, Item, Liters, Payment, Stored, Visit } from './types';

/** Isi satu jeriken, dan batas saat titik otomatis masuk daftar jemput (liter). */
export const JERRYCAN = 25;
export const AUTO_PICKUP = 20;

// Harga per liter. Harga jual minyak bersih (A) memakai batas atas Pertamina ke koperasi,
// Rp5.000-6.500 (RMOL, 29 Okt 2026). Harga beli dihitung mundur dari situ.
// Minyak kotor (B) masih ANGKA CONTOH, belum ada patokannya. Ubah di sini setelah divalidasi.
export const price: Record<Stored, { sell: number; kitchen: number; voucher: number }> = {
  A: { sell: 6500, kitchen: 5000, voucher: 4000 },
  B: { sell: 4500, kitchen: 3000, voucher: 2500 }
};
export const COMMISSION = 500;
export const TRANSPORT = 500;

const round = (liters: number) => Math.round(liters * 10) / 10;

export const litersOf = (items: Item[], grade: Grade) =>
  round(items.reduce((sum, i) => sum + (i.grade === grade ? i.liters : 0), 0));

export const voucherFor = (items: Item[]) =>
  Math.round(litersOf(items, 'A') * price.A.voucher + litersOf(items, 'B') * price.B.voucher);

/** Yang dibayar pengumpul ke mitra: ganti voucher, komisi titip, dan minyak dapur mitra. */
export function paymentFor(visits: Visit[], recorded: Liters, actual: Liters): Payment {
  const guests = visits.filter(v => v.source !== 'Dapur mitra');
  const own = visits.filter(v => v.source === 'Dapur mitra').flatMap(v => v.items);
  const vouchers = guests.reduce((sum, v) => sum + (v.voucher?.amount ?? 0), 0);
  const guestItems = guests.flatMap(v => v.items);
  const commission = Math.round((litersOf(guestItems, 'A') + litersOf(guestItems, 'B')) * COMMISSION);
  const kitchen = Math.round(litersOf(own, 'A') * price.A.kitchen + litersOf(own, 'B') * price.B.kitchen);
  const adjustment = Math.round((['A', 'B'] as const).reduce((sum, g) => sum + (actual[g] - recorded[g]) * price[g].kitchen, 0));
  return { vouchers, commission, kitchen, adjustment, total: Math.max(0, vouchers + commission + kitchen + adjustment) };
}
