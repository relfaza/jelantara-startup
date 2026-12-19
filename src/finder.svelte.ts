import { areas, distance, mitras } from './geo';
import type { LatLng } from './types';

// Titik acuan hanya dipakai untuk menghitung jarak di perangkat ini.
// Tidak disimpan dan tidak dikirim ke mitra atau pengepul.
const start = areas.find(a => a.name === 'Depok, Sleman')!;
export const finder = $state<{ name: string; point: LatLng }>({ name: start.name, point: { lat: start.lat, lng: start.lng } });

export function setArea(name: string) {
  const area = areas.find(a => a.name === name);
  if (!area) return;
  finder.name = name;
  finder.point = { lat: area.lat, lng: area.lng };
}

export const nearest = () =>
  mitras.map(m => ({ ...m, km: distance(finder.point, m) })).sort((a, b) => a.km - b.km);
