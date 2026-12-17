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