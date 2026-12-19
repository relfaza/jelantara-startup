import type { LatLng, Mitra } from './types';

// Lokasi mitra adalah CONTOH di sekitar pusat kecamatan, bukan alamat usaha sungguhan.
export const mitras: Mitra[] = [
  { id: 1, name: 'Warung Bu Sari', kind: 'Warung', area: 'Ngaglik, Sleman', hours: '07.00-20.00', lat: -7.7155, lng: 110.406 },
  { id: 2, name: 'Warung Berkah', kind: 'Warung', area: 'Depok, Sleman', hours: '06.00-21.00', lat: -7.759, lng: 110.4 },
  { id: 3, name: 'Bank Sampah Melati', kind: 'Bank sampah', area: 'Mlati, Sleman', hours: '08.00-15.00', lat: -7.7365, lng: 110.358 },
  { id: 4, name: 'PKK Sejahtera', kind: 'PKK', area: 'Gamping, Sleman', hours: '08.00-16.00', lat: -7.795, lng: 110.327 },
  { id: 5, name: 'Warung Pak Darmo', kind: 'Warung', area: 'Godean, Sleman', hours: '07.00-21.00', lat: -7.769, lng: 110.295 },
  { id: 6, name: 'Warung Mbak Tini', kind: 'Warung', area: 'Ngemplak, Sleman', hours: '06.30-20.00', lat: -7.702, lng: 110.44 },
  { id: 7, name: 'Bank Sampah Guyub', kind: 'Bank sampah', area: 'Jetis, Kota Yogyakarta', hours: '08.00-15.00', lat: -7.7815, lng: 110.364 },
  { id: 8, name: 'Warung Lestari', kind: 'Warung', area: 'Kotagede, Kota Yogyakarta', hours: '07.00-21.00', lat: -7.827, lng: 110.399 },
  { id: 9, name: 'PKK Mawar', kind: 'PKK', area: 'Sewon, Bantul', hours: '08.00-16.00', lat: -7.848, lng: 110.358 },
  { id: 10, name: 'Bank Sampah Menoreh', kind: 'Bank sampah', area: 'Wates, Kulon Progo', hours: '08.00-15.00', lat: -7.859, lng: 110.158 },
  { id: 11, name: 'Warung Handayani', kind: 'Warung', area: 'Wonosari, Gunungkidul', hours: '07.00-20.00', lat: -7.965, lng: 110.6 }
];
export const mitraOf = (id: number) => mitras.find(m => m.id === id)!;

/** Gudang pengumpul (contoh), titik awal dan akhir rute. */
export const depot: LatLng = { lat: -7.748, lng: 110.374 };

/** Pusat daerah untuk mencari mitra terdekat tanpa GPS. */
export const areas: (LatLng & { name: string })[] = [
  ...mitras.map(m => ({ name: m.area, lat: m.lat - 0.006, lng: m.lng + 0.007 })),
  { name: 'Kasihan, Bantul', lat: -7.826, lng: 110.33 },
  { name: 'Banguntapan, Bantul', lat: -7.82, lng: 110.41 },
  { name: 'Umbulharjo, Kota Yogyakarta', lat: -7.815, lng: 110.387 },
  { name: 'Kalasan, Sleman', lat: -7.762, lng: 110.465 },
  { name: 'Pakem, Sleman', lat: -7.665, lng: 110.42 }
].sort((a, b) => a.name.localeCompare(b.name));

/** Jarak garis lurus dalam kilometer. */
export function distance(a: LatLng, b: LatLng) {
  const rad = Math.PI / 180;
  const x = Math.sin((b.lat - a.lat) * rad / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
}

/** Urutan kunjungan: selalu ke titik terdekat berikutnya, mulai dari gudang. */
export function orderStops(ids: number[]) {
  const left = ids.map(mitraOf);
  const ordered: Mitra[] = [];
  let from: LatLng = depot;
  while (left.length) {
    left.sort((a, b) => distance(from, a) - distance(from, b));
    from = left.shift()!;
    ordered.push(from as Mitra);
  }
  return ordered;
}

export function routeLength(stops: LatLng[]) {
  const path = [depot, ...stops, depot];
  return path.slice(1).reduce((sum, p, i) => sum + distance(path[i], p), 0);
}

const at = (p: LatLng) => `${p.lat},${p.lng}`;
export const directionsUrl = (to: LatLng) => `https://www.google.com/maps/dir/?api=1&destination=${at(to)}`;
export const routeUrl = (stops: LatLng[]) =>
  `https://www.google.com/maps/dir/?api=1&origin=${at(depot)}&destination=${at(depot)}&waypoints=${encodeURIComponent(stops.map(at).join('|'))}`;

/** Jam buka berformat "07.00-20.00". */
export function isOpen(hours: string, now = new Date()) {
  const [from, to] = hours.split('-').map(t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)));
  const minutes = now.getHours() * 60 + now.getMinutes();
  return minutes >= from && minutes < to;
}
