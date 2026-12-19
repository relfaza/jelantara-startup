import type { Scan } from './types';

/**
 * Batas terang untuk menyebut minyak "bersih", 0-100.
 * ANGKA CONTOH: ini aturan warna sederhana, bukan model yang sudah dilatih.
 * Saat data latih cukup, ganti isi analyze() dengan model hasil training.
 */
export const LIGHT_LIMIT = 42;
/** Sisi bingkai bidik dibanding lebar foto. */
export const FRAME = 0.44;
const SIZE = 480;

/** Memotong bagian tengah jadi persegi kecil, supaya sama dengan yang terlihat di bidikan. */
export function square(source: CanvasImageSource, width: number, height: number) {
  const side = Math.min(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  canvas.getContext('2d', { willReadFrequently: true })!
    .drawImage(source, (width - side) / 2, (height - side) / 2, side, side, 0, 0, SIZE, SIZE);
  return canvas;
}

/** Membaca warna rata-rata di dalam bingkai. */
export function analyze(canvas: HTMLCanvasElement): Scan {
  const side = Math.round(SIZE * FRAME);
  const start = Math.round((SIZE - side) / 2);
  const { data } = canvas.getContext('2d')!.getImageData(start, start, side, side);
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < data.length; i += 4) { r += data[i]; g += data[i + 1]; b += data[i + 2]; }
  const pixels = data.length / 4;
  r /= pixels; g /= pixels; b /= pixels;

  const light = Math.round((0.299 * r + 0.587 * g + 0.114 * b) / 2.55);
  // Warna minyak: kuning sampai cokelat (merah >= hijau >= biru) dan tidak pucat.
  const oily = r >= g && g >= b && r - b >= Math.max(12, r * 0.25);
  return { light, guess: oily ? (light >= LIGHT_LIMIT ? 'A' : 'B') : undefined };
}

export const toPhoto = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/jpeg', 0.72);
