
import type { CollectionPoint, Deposit, Offer, Pickup, User } from './types';

// Tanggal lokal (bukan UTC), agar setoran pagi hari tidak tercatat sebagai kemarin.
const today = () => new Date().toLocaleDateString('sv-SE');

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
    date: today(),
    pointId: 1,
    pointName: 'Titik Komunitas Melati',
    contributor: 'Warga sekitar',
    liters: 12,
    category: 'Rumah tangga'
  },
  {
    id: 102,
    date: today(),
    pointId: 2,
    pointName: 'Warung Berkah',
    contributor: 'Warung Berkah',
    liters: 8,
    category: 'UMKM'
  },
  {
    id: 103,
    date: today(),
    pointId: 3,
    pointName: 'Pos Komunitas Sejahtera',
    contributor: 'Ibu Rina',
    liters: 5,
    category: 'Rumah tangga'
  }
];

// Koordinat contoh: pusat wilayah, bukan alamat orang sungguhan.
const starterOffers: Offer[] = [
  {
    id: 301, date: today(), contributor: 'Ibu Rina', category: 'Rumah tangga', liters: 3, quality: 'Jernih',
    method: 'Dijemput', location: { lat: -7.7162, lng: 110.3556 }, address: 'Sleman, rumah pagar hijau',
    note: 'Sudah disaring, pakai botol 1,5 liter.', status: 'Menunggu'
  },
  {
    id: 302, date: today(), contributor: 'Warung Berkah', category: 'UMKM', liters: 10, quality: 'Keruh',
    method: 'Dijemput', location: { lat: -7.7606, lng: 110.3998 }, address: 'Depok, samping pasar',
    note: '', status: 'Dijadwalkan'
  },
  {
    id: 303, date: today(), contributor: 'Ibu Rina', category: 'Rumah tangga', liters: 5, quality: 'Jernih',
    method: 'Diantar', pointId: 3, address: '', note: '', status: 'Selesai'
  },
  {
    id: 304, date: today(), contributor: 'Warung Berkah', category: 'UMKM', liters: 8, quality: 'Keruh',
    method: 'Diantar', pointId: 2, address: '', note: '', status: 'Selesai'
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
      date: today(),
      status: 'Menunggu'
    }
  ])
);

export const offers = $state<Offer[]>(read('tj-offers', starterOffers));

// Pengguna disimpan per tab, jadi dua tab bisa dipakai sebagai dua pengguna saat demo.
const savedUser = sessionStorage.getItem('tj-user');
export const session = $state<{ user: User | null }>({ user: savedUser ? JSON.parse(savedUser) : null });

export function login(user: User) {
  session.user = user;
  sessionStorage.setItem('tj-user', JSON.stringify(user));
}

export function logout() {
  session.user = null;
  sessionStorage.removeItem('tj-user');
}

// Perubahan di tab lain langsung tampil di tab ini.
window.addEventListener('storage', (event) => {
  if (!event.newValue) return;
  const lists: Record<string, unknown[]> = {
    'tj-points': points, 'tj-deposits': deposits, 'tj-pickups': pickups, 'tj-offers': offers
  };
  const list = event.key ? lists[event.key] : undefined;
  if (list) list.splice(0, list.length, ...JSON.parse(event.newValue));
});

export function persist() {
  localStorage.setItem('tj-offers', JSON.stringify(offers));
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
    date: today(),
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
    date: today(),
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

/** Mengembalikan false bila penyimpanan browser penuh. */
export function addOffer(input: Omit<Offer, 'id' | 'date' | 'status'>): boolean {
  offers.unshift({ ...input, id: Date.now(), date: today(), status: 'Menunggu' });
  try {
    persist();
    return true;
  } catch {
    offers.shift();
    return false;
  }
}

export function cancelOffer(id: number) {
  const index = offers.findIndex((o) => o.id === id && o.status === 'Menunggu');
  if (index < 0) return;
  offers.splice(index, 1);
  persist();
}

export function scheduleOffer(id: number) {
  const offer = offers.find((o) => o.id === id);
  if (!offer || offer.status !== 'Menunggu') return;
  offer.status = 'Dijadwalkan';
  persist();
}

/** Minyak diterima: setoran tercatat dan stok titik bertambah. */
export function completeOffer(id: number, pointId: number) {
  const offer = offers.find((o) => o.id === id);
  if (!offer || offer.status === 'Selesai') return;
  offer.status = 'Selesai';
  offer.pointId = pointId;
  addDeposit({ pointId, contributor: offer.contributor, liters: offer.liters, category: offer.category });
}

export function resetDemo() {
  offers.splice(0, offers.length, ...structuredClone(starterOffers));
  points.splice(0, points.length, ...structuredClone(starterPoints));

  deposits.splice(0, deposits.length, ...structuredClone(starterDeposits));

  pickups.splice(0, pickups.length, {
    id: 201,
    pointId: 2,
    pointName: 'Warung Berkah',
    liters: 28,
    date: today(),
    status: 'Menunggu'
  });

  persist();
}
