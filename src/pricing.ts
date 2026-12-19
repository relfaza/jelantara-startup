import type { Deposit, Liters, Payment, Stored } from './types';

/** Isi satu jeriken, dan batas saat titik otomatis masuk daftar jemput (liter). */
export const JERRYCAN = 25;
export const AUTO_PICKUP = 20;

// Harga per liter. Kelas A mengikuti pitch deck.
// Kelas B masih ANGKA CONTOH, belum ada patokannya. Ubah di sini setelah divalidasi.
export const price: Record<Stored, { sell: number; kitchen: number; voucher: number }> = {
  A: { sell: 7000, kitchen: 5500, voucher: 4500 },
  B: { sell: 4500, kitchen: 3000, voucher: 2500 }
};
export const COMMISSION = 500;
export const TRANSPORT = 500;

export const voucherFor = (liters: number, grade: Stored) => Math.round(liters * price[grade].voucher);

/** Yang dibayar pengepul ke mitra: ganti voucher, komisi titip, dan minyak dapur mitra. */
export function paymentFor(deposits: Deposit[], recorded: Liters, actual: Liters): Payment {
  const guests = deposits.filter(d => d.category !== 'Dapur mitra');
  const own = deposits.filter(d => d.category === 'Dapur mitra');
  const vouchers = guests.reduce((sum, d) => sum + (d.voucher?.amount ?? 0), 0);
  const commission = Math.round(guests.reduce((sum, d) => sum + d.liters, 0) * COMMISSION);
  const kitchen = Math.round(own.reduce((sum, d) => sum + d.liters * price[d.grade as Stored].kitchen, 0));
  const adjustment = Math.round((['A', 'B'] as const).reduce((sum, g) => sum + (actual[g] - recorded[g]) * price[g].kitchen, 0));
  return { vouchers, commission, kitchen, adjustment, total: Math.max(0, vouchers + commission + kitchen + adjustment) };
}
