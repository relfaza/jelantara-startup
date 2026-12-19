/** A = minyak bersih, B = minyak kotor, C = ditolak. */
export type Grade = 'A' | 'B' | 'C';
/** Yang diterima dan disimpan di jeriken. */
export type Stored = 'A' | 'B';
export type Liters = Record<Stored, number>;
/** 'Dapur mitra' adalah minyak milik mitra sendiri, tanpa voucher. */
export type Source = 'Rumah tangga' | 'UMKM' | 'Dapur mitra';
export type LatLng = { lat: number; lng: number };

/** Titik titip: tempat pengumpulan awal sebelum dijemput pengumpul. */
export type Mitra = LatLng & {
  id: number;
  name: string;
  kind: 'Warung' | 'PKK' | 'Bank sampah';
  area: string;
  hours: string;
};

/** Hasil baca foto. "guess" kosong bila warnanya tidak mirip minyak. */
export type Scan = { guess?: Stored; light: number };

/** Satu wadah yang dipilah petugas. */
export type Item = {
  grade: Grade;
  liters: number;
  reason?: string;
  photo?: string;
  scan?: Scan;
};

/** Satu kedatangan warga atau UMKM; isinya bisa beberapa wadah. */
export type Visit = {
  id: number;
  code: string;
  date: string;
  mitraId: number;
  contributor: string;
  source: Source;
  items: Item[];
  voucher?: { code: string; amount: number; used: boolean };
  /** Terisi setelah dijemput pengumpul. */
  routeId?: number;
};

/** Laporan stok dari mitra ke pengumpul. */
export type Report = {
  id: number;
  date: string;
  time: string;
  mitraId: number;
  liters: Liters;
  rejected: number;
  visits: number;
  note: string;
  pickup: boolean;
  read: boolean;
};

export type Payment = {
  vouchers: number;
  commission: number;
  kitchen: number;
  adjustment: number;
  total: number;
};

export type Stop = {
  mitraId: number;
  status: 'Menunggu' | 'Selesai' | 'Dilewati';
  liters?: Liters;
  payment?: Payment;
};

export type Route = {
  id: number;
  code: string;
  date: string;
  stops: Stop[];
  status: 'Berjalan' | 'Selesai';
};

export type Batch = {
  id: number;
  code: string;
  date: string;
  routeId: number;
  grade: Stored;
  liters: number;
  origins: { mitraId: number; liters: number }[];
  status: 'Di gudang' | 'Terkirim';
};

/** Warga dan UMKM tidak perlu masuk. */
export type User = { role: 'mitra'; mitraId: number } | { role: 'pengepul' };
