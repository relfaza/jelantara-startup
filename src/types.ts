export type CollectionPoint = {
  id: number;
  name: string;
  area: string;
  partner: string;
  stock: number;
  status: 'Aktif' | 'Perlu dijemput';
};

export type Deposit = {
  id: number;
  date: string;
  pointId: number;
  pointName: string;
  contributor: string;
  liters: number;
  category: 'Rumah tangga' | 'UMKM';
};

export type Pickup = {
  id: number;
  pointId: number;
  pointName: string;
  liters: number;
  date: string;
  status: 'Menunggu' | 'Dijadwalkan' | 'Selesai';
};

export type Category = Deposit['category'];
export type Status = Pickup['status'];
export type Quality = 'Jernih' | 'Keruh' | 'Pekat';

/** Minyak yang diunggah warga atau UMKM dan menunggu diproses pengepul. */
export type Offer = {
  id: number;
  date: string;
  contributor: string;
  category: Category;
  liters: number;
  quality: Quality;
  method: 'Dijemput' | 'Diantar';
  /** Titik tujuan; untuk penjemputan dipilih pengepul saat selesai. */
  pointId?: number;
  location?: { lat: number; lng: number; accuracy?: number };
  address: string;
  note: string;
  photo?: string;
  status: Status;
};

export type User = { role: 'pengepul' } | { role: 'warga'; name: string; category: Category };
