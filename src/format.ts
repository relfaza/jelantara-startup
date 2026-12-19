export const fmt = (value: number) => value.toLocaleString('id-ID', { maximumFractionDigits: 1 });
export const rupiah = (value: number) => `${value < 0 ? '-' : ''}Rp${Math.abs(Math.round(value)).toLocaleString('id-ID')}`;

/** Berat jenis minyak jelantah sekitar 0,91 kg per liter. */
export const kg = (liters: number) => fmt(liters * 0.91);

export const fmtDate = (value: string) =>
  new Date(`${value}T00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
