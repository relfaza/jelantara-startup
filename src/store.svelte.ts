import type { Batch, Grade, Item, Liters, Report, Route, Source, User, Visit } from './types';
import { mitras, orderStops } from './geo';
import { AUTO_PICKUP, litersOf, paymentFor, voucherFor } from './pricing';
import { seed } from './seed';

const KEY = 'jelantara-v3';
type Data = { visits: Visit[]; routes: Route[]; batches: Batch[]; reports: Report[]; requests: number[] };

function load(): Data {
  try {
    localStorage.removeItem('jelantara-v2');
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

// Petugas disimpan per tab, jadi tiap tab bisa dipakai sebagai peran berbeda saat demo.
function savedUser(): User | null {
  const user = JSON.parse(sessionStorage.getItem('jelantara-user') ?? 'null');
  return user?.role === 'mitra' || user?.role === 'pengepul' ? user : null;
}
export const session = $state<{ user: User | null }>({ user: savedUser() });

export function login(user: User) {
  session.user = user;
  sessionStorage.setItem('jelantara-user', JSON.stringify(user));
}

export function logout() {
  session.user = null;
  sessionStorage.removeItem('jelantara-user');
}

// Tanggal lokal (bukan UTC), agar titipan pagi hari tidak tercatat sebagai kemarin.
const today = () => new Date().toLocaleDateString('sv-SE');
const newId = () => Math.max(Date.now(), ...[db.visits, db.routes, db.batches, db.reports].flatMap(list => list.map(x => x.id + 1)));

function voucherCode() {
  const letters = 'ACDEFHJKLMNPRTUVWXY3479';
  let code: string;
  do {
    code = `JL-${Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')}`;
  } while (db.visits.some(v => v.voucher?.code === code));
  return code;
}

/* Stok */

export const heldBy = (mitraId: number) => db.visits.filter(v => v.mitraId === mitraId && !v.routeId);
const heldLiters = (mitraId: number, grade: Grade) => litersOf(heldBy(mitraId).flatMap(v => v.items), grade);

export const stockOf = (mitraId: number): Liters => ({ A: heldLiters(mitraId, 'A'), B: heldLiters(mitraId, 'B') });
export const rejectedAt = (mitraId: number) => heldLiters(mitraId, 'C');

export const activeRoute = () => db.routes.find(r => r.status === 'Berjalan');
export const onRoute = (mitraId: number) => !!activeRoute()?.stops.some(s => s.mitraId === mitraId && s.status === 'Menunggu');

/** Siap dijemput: salah satu jeriken hampir penuh, atau mitra memintanya. */
export function isReady(mitraId: number) {
  const { A, B } = stockOf(mitraId);
  return Math.max(A, B) >= AUTO_PICKUP || (db.requests.includes(mitraId) && A + B > 0);
}
export const readyMitras = () => mitras.filter(m => isReady(m.id) && !onRoute(m.id));

/* Mitra */

/** Mencatat kedatangan yang sudah dipilah. Null bila penyimpanan browser penuh. */
export function receive(mitraId: number, contributor: string, source: Source, items: Item[]): Visit | null {
  const amount = source === 'Dapur mitra' ? 0 : voucherFor(items);
  const numbers = db.visits.map(v => Number(v.code.slice(2)));
  db.visits.unshift({
    id: newId(), code: `T-${Math.max(1000, ...numbers) + 1}`, date: today(), mitraId, contributor, source, items,
    voucher: amount ? { code: voucherCode(), amount, used: false } : undefined
  });
  try {
    save();
    return db.visits[0];
  } catch {
    db.visits.shift();
    return null;
  }
}

export function redeemVoucher(mitraId: number, code: string): Visit | string {
  const wanted = code.trim().toUpperCase().replace(/^(JL)?[\s-]*/, 'JL-');
  const visit = db.visits.find(v => v.voucher?.code === wanted);
  if (!visit) return 'Kode voucher tidak ditemukan.';
  if (visit.mitraId !== mitraId) return 'Voucher ini berlaku di mitra lain.';
  if (visit.voucher!.used) return 'Voucher ini sudah pernah dipakai.';
  visit.voucher!.used = true;
  save();
  return visit;
}

/** Mengirim stok saat ini ke pengumpul, bisa sekalian minta dijemput. */
export function sendReport(mitraId: number, note: string, pickup: boolean) {
  db.reports.unshift({
    id: newId(), date: today(), time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    mitraId, liters: stockOf(mitraId), rejected: rejectedAt(mitraId), visits: heldBy(mitraId).length, note, pickup, read: false
  });
  if (pickup && !db.requests.includes(mitraId)) db.requests.push(mitraId);
  save();
}

/* Pengumpul */

export function readReport(id: number) {
  const report = db.reports.find(r => r.id === id);
  if (!report) return;
  report.read = true;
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
  for (const v of heldBy(mitraId)) v.routeId = route.id;
  db.requests = db.requests.filter(id => id !== mitraId);
  // Minyaknya sudah diambil, jadi laporannya tidak perlu ditindaklanjuti lagi.
  for (const r of db.reports) if (r.mitraId === mitraId) r.read = true;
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

export function resetDemo() {
  Object.assign(db, seed());
  save();
}
