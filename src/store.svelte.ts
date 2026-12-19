import type { Batch, Category, Deposit, Grade, Liters, Route, Stored, User } from './types';
import { mitras, orderStops } from './geo';
import { AUTO_PICKUP, paymentFor, voucherFor } from './pricing';
import { seed } from './seed';

const KEY = 'jelantara-v2';
type Data = { deposits: Deposit[]; routes: Route[]; batches: Batch[]; requests: number[] };

function load(): Data {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch { /* data rusak: mulai dari contoh */ }
  return seed();
}

export const db = $state<Data>(load());
const save = () => localStorage.setItem(KEY, JSON.stringify(db));

// Perubahan di tab lain langsung tampil di tab ini.
window.addEventListener('storage', (event) => {
  if (event.key === KEY && event.newValue) Object.assign(db, JSON.parse(event.newValue));
});

// Pengguna disimpan per tab, jadi tiap tab bisa dipakai sebagai peran berbeda saat demo.
const savedUser = sessionStorage.getItem('jelantara-user');
export const session = $state<{ user: User | null }>({ user: savedUser ? JSON.parse(savedUser) : null });

export function login(user: User) {
  session.user = user;
  sessionStorage.setItem('jelantara-user', JSON.stringify(user));
}

export function logout() {
  session.user = null;
  sessionStorage.removeItem('jelantara-user');
}

// Tanggal lokal (bukan UTC), agar setoran pagi hari tidak tercatat sebagai kemarin.
const today = () => new Date().toLocaleDateString('sv-SE');
const newId = () => Math.max(Date.now(), ...db.deposits.map(d => d.id + 1), ...db.routes.map(r => r.id + 1), ...db.batches.map(b => b.id + 1));

function voucherCode() {
  const letters = 'ACDEFHJKLMNPRTUVWXY3479';
  let code: string;
  do {
    code = `JL-${Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')}`;
  } while (db.deposits.some(d => d.voucher?.code === code));
  return code;
}

/* Stok */

export const heldBy = (mitraId: number) =>
  db.deposits.filter(d => d.mitraId === mitraId && d.status === 'Diterima' && !d.routeId);

export function stockOf(mitraId: number): Liters {
  const stock = { A: 0, B: 0 };
  for (const d of heldBy(mitraId)) stock[d.grade as Stored] += d.liters;
  return stock;
}

export const activeRoute = () => db.routes.find(r => r.status === 'Berjalan');
export const onRoute = (mitraId: number) => !!activeRoute()?.stops.some(s => s.mitraId === mitraId && s.status === 'Menunggu');

/** Siap dijemput: salah satu jeriken hampir penuh, atau mitra memintanya. */
export function isReady(mitraId: number) {
  const { A, B } = stockOf(mitraId);
  return Math.max(A, B) >= AUTO_PICKUP || (db.requests.includes(mitraId) && A + B > 0);
}
export const readyMitras = () => mitras.filter(m => isReady(m.id) && !onRoute(m.id));

/* Titipan */

type NewDeposit = { mitraId: number; contributor: string; category: Category | 'Dapur mitra'; liters: number; grade: Grade; note?: string; photo?: string };

/** Titipan dari HP warga, menunggu diperiksa mitra. Null bila penyimpanan browser penuh. */
export function addDeposit(input: NewDeposit): Deposit | null {
  const id = newId();
  const numbers = db.deposits.map(d => Number(d.code.slice(2)));
  db.deposits.unshift({ note: '', ...input, id, code: `T-${Math.max(1000, ...numbers) + 1}`, date: today(), status: 'Menunggu' });
  try {
    save();
    return db.deposits[0];
  } catch {
    db.deposits.shift();
    return null;
  }
}

export function cancelDeposit(id: number) {
  const index = db.deposits.findIndex(d => d.id === id && d.status === 'Menunggu');
  if (index < 0) return;
  db.deposits.splice(index, 1);
  save();
}

/** Mitra mengukur dan menentukan kelas. Kelas C ditolak; A dan B dari warga langsung dapat voucher. */
export function checkDeposit(id: number, liters: number, grade: Grade, note?: string) {
  const deposit = db.deposits.find(d => d.id === id);
  if (!deposit || deposit.status !== 'Menunggu') return;
  deposit.liters = liters;
  deposit.grade = grade;
  if (grade === 'C') {
    deposit.status = 'Ditolak';
    deposit.note = note || 'Ada air, oli, atau sampah.';
  } else {
    deposit.status = 'Diterima';
    if (deposit.category !== 'Dapur mitra') deposit.voucher = { code: voucherCode(), amount: voucherFor(liters, grade), used: false };
  }
  save();
  return deposit;
}

export function redeemVoucher(mitraId: number, code: string): Deposit | string {
  const wanted = code.trim().toUpperCase().replace(/^(JL)?[\s-]*/, 'JL-');
  const deposit = db.deposits.find(d => d.voucher?.code === wanted);
  if (!deposit) return 'Kode voucher tidak ditemukan.';
  if (deposit.mitraId !== mitraId) return 'Voucher ini berlaku di mitra lain.';
  if (deposit.voucher!.used) return 'Voucher ini sudah pernah dipakai.';
  deposit.voucher!.used = true;
  save();
  return deposit;
}

/* Penjemputan */

export function requestPickup(mitraId: number) {
  if (!db.requests.includes(mitraId)) db.requests.push(mitraId);
  save();
}

export function startRoute(mitraIds: number[]) {
  if (!mitraIds.length || activeRoute()) return;
  db.routes.unshift({
    id: newId(), code: `R-${String(db.routes.length + 1).padStart(2, '0')}`, date: today(), status: 'Berjalan',
    stops: orderStops(mitraIds).map(m => ({ mitraId: m.id, status: 'Menunggu' }))
  });
  save();
}

export const estimate = (mitraId: number, actual?: Liters) => {
  const recorded = stockOf(mitraId);
  return paymentFor(heldBy(mitraId), recorded, actual ?? recorded);
};

/** Kurir menimbang ulang dan membayar; titipan di titik itu ikut rute. */
export function completeStop(mitraId: number, liters: Liters) {
  const route = activeRoute();
  const stop = route?.stops.find(s => s.mitraId === mitraId && s.status === 'Menunggu');
  if (!route || !stop) return;
  stop.payment = estimate(mitraId, liters);
  stop.liters = liters;
  stop.status = 'Selesai';
  for (const d of heldBy(mitraId)) d.routeId = route.id;
  db.requests = db.requests.filter(id => id !== mitraId);
  save();
}

export function skipStop(mitraId: number) {
  const stop = activeRoute()?.stops.find(s => s.mitraId === mitraId && s.status === 'Menunggu');
  if (!stop) return;
  stop.status = 'Dilewati';
  save();
}

/** Menutup rute dan membentuk satu batch per kelas, lengkap dengan asalnya. */
export function finishRoute(): Batch[] {
  const route = activeRoute();
  if (!route || route.stops.some(s => s.status === 'Menunggu')) return [];
  const date = today();
  const made: Batch[] = [];
  for (const grade of ['A', 'B'] as const) {
    const origins = route.stops.map(s => ({ mitraId: s.mitraId, liters: s.liters?.[grade] ?? 0 })).filter(o => o.liters > 0);
    if (!origins.length) continue;
    const prefix = `JLT-${date.slice(2).replaceAll('-', '')}-${grade}`;
    made.push({
      id: newId() + made.length, code: prefix + (db.batches.filter(b => b.code.startsWith(prefix)).length + 1), date, routeId: route.id, grade, origins,
      liters: origins.reduce((sum, o) => sum + o.liters, 0), status: 'Di gudang'
    });
  }
  route.status = 'Selesai';
  db.batches.unshift(...made);
  save();
  return made;
}

export function shipBatch(id: number) {
  const batch = db.batches.find(b => b.id === id);
  if (!batch) return;
  batch.status = 'Terkirim';
  save();
}

export const batchOf = (d: Deposit) => db.batches.find(b => b.routeId === d.routeId && b.grade === d.grade);

export function resetDemo() {
  Object.assign(db, seed());
  save();
}
