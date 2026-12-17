export const fmt = (value: number) => value.toLocaleString('id-ID', { maximumFractionDigits: 1 });

export const fmtDate = (value: string) =>
  new Date(`${value}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export const mapsUrl = (location: { lat: number; lng: number }) =>
  `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`;
