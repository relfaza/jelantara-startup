export type Grade = 'A' | 'B' | 'C';
/** Kelas yang diterima dan disimpan; kelas C selalu ditolak. */
export type Stored = 'A' | 'B';
export type Liters = Record<Stored, number>;
export type Category = 'Rumah tangga' | 'UMKM';
export type LatLng = { lat: number; lng: number };

/** Titik titip: tempat pengumpulan awal sebelum dijemput pengepul. */
export type Mitra = LatLng & {
  id: number;
  name: string;
  kind: 'Warung' | 'PKK' | 'Bank sampah';
  area: string;
  hours: string;
};

export type Voucher = { code: string; amount: number; used: boolean };

/** Satu titipan minyak, dari botol warga sampai masuk batch. */
export type Deposit = {
  id: number;
  code: string;
  date: string;
  mitraId: number;
  contributor: string;
  /** 'Dapur mitra' adalah minyak milik mitra sendiri, tanpa voucher. */
  category: Category | 'Dapur mitra';
  liters: number;
  grade: Grade;
  note: string;
  photo?: string;
  status: 'Menunggu' | 'Diterima' | 'Ditolak';
  voucher?: Voucher;
  /** Terisi setelah dijemput pengepul. */
  routeId?: number;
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

export type User =
  | { role: 'warga'; name: string; category: Category }
  | { role: 'mitra'; mitraId: number }
  | { role: 'pengepul' };
