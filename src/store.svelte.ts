
import type { CollectionPoint, Deposit, Pickup } from './types';

/** Stok (liter) saat sebuah titik dianggap perlu dijemput. */
export const PICKUP_THRESHOLD = 25;

const starterPoints: CollectionPoint[] = [
  {
    id: 1,
    name: 'Titik Komunitas Melati',
    area: 'Sleman',
    partner: 'Mitra komunitas',
    stock: 42,
    status: 'Perlu dijemput'
  },
  {
    id: 2,
    name: 'Warung Berkah',
    area: 'Depok',
    partner: 'UMKM kuliner',
    stock: 28,
    status: 'Perlu dijemput'
  },
  {
    id: 3,
    name: 'Pos Komunitas Sejahtera',
    area: 'Gamping',
    partner: 'Mitra komunitas',
    stock: 16,
    status: 'Aktif'
  }
];

const starterDeposits: Deposit[] = [
  {
    id: 101,
    date: new Date().toISOString().slice(0, 10),
    pointId: 1,
    pointName: 'Titik Komunitas Melati',
    contributor: 'Warga sekitar',
    liters: 12,
    category: 'Rumah tangga'
  },
  {
    id: 102,
    date: new Date().toISOString().slice(0, 10),
    pointId: 2,
    pointName: 'Warung Berkah',
    contributor: 'Warung Berkah',
    liters: 8,
    category: 'UMKM'
  },
  {
    id: 103,
    date: new Date().toISOString().slice(0, 10),
    pointId: 3,
    pointName: 'Pos Komunitas Sejahtera',
    contributor: 'Warga sekitar',
    liters: 5,
    category: 'Rumah tangga'
  }
];

function read<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;

  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const points = $state<CollectionPoint[]>(
  read('tj-points', starterPoints)
);

export const deposits = $state<Deposit[]>(
  read('tj-deposits', starterDeposits)
);

export const pickups = $state<Pickup[]>(
  read('tj-pickups', [
    {
      id: 201,
      pointId: 2,
      pointName: 'Warung Berkah',
      liters: 28,
      date: new Date().toISOString().slice(0, 10),
      status: 'Menunggu'
    }
  ])
);

export function persist() {
  localStorage.setItem('tj-points', JSON.stringify(points));
  localStorage.setItem('tj-deposits', JSON.stringify(deposits));
  localStorage.setItem('tj-pickups', JSON.stringify(pickups));
}

export function addDeposit(
  input: Omit<Deposit, 'id' | 'date' | 'pointName'>
) {
  const point = points.find((p) => p.id === input.pointId);

  if (!point) return;

  deposits.unshift({
    ...input,
    id: Date.now(),
    date: new Date().toISOString().slice(0, 10),
    pointName: point.name
  });

  point.stock += input.liters;
  point.status = point.stock >= PICKUP_THRESHOLD ? 'Perlu dijemput' : 'Aktif';

  persist();
}

export function addPickup(pointId: number) {
  const point = points.find((p) => p.id === pointId);

  if (!point || point.stock <= 0) return;

  pickups.unshift({
    id: Date.now(),
    pointId,
    pointName: point.name,
    liters: point.stock,
    date: new Date().toISOString().slice(0, 10),
    status: 'Menunggu'
  });

  point.status = 'Perlu dijemput';

  persist();
}

export function updatePickup(
  id: number,
  status: 'Dijadwalkan' | 'Selesai'
) {
  const pickup = pickups.find((p) => p.id === id);

  if (!pickup) return;

  pickup.status = status;

  if (status === 'Selesai') {
    const point = points.find((p) => p.id === pickup.pointId);

    if (point) {
      point.stock = Math.max(0, point.stock - pickup.liters);
      point.status = point.stock >= PICKUP_THRESHOLD ? 'Perlu dijemput' : 'Aktif';
    }
  }

  persist();
}

export function resetDemo() {
  points.splice(0, points.length, ...structuredClone(starterPoints));

  deposits.splice(0, deposits.length, ...structuredClone(starterDeposits));

  pickups.splice(0, pickups.length, {
    id: 201,
    pointId: 2,
    pointName: 'Warung Berkah',
    liters: 28,
    date: new Date().toISOString().slice(0, 10),
    status: 'Menunggu'
  });

  persist();
}
