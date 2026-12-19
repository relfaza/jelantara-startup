# Jelantara — PWA Prototype

Prototipe frontend untuk hackathon. Dibangun dengan Svelte, TypeScript, Vite, dan PWA.

## Alur
1. **Warga dan UMKM** membuka situs tanpa masuk, melihat mitra terdekat di peta, lalu mengantar minyaknya. Tidak ada formulir.
2. **Mitra** menjadi petugas lapangan: memindai minyak, memisahkan bersih dan kotor, lalu membuat laporan untuk pembawanya (bisa dikirim lewat WhatsApp) beserta voucher.
3. **Mitra melapor ke pengumpul** dengan jumlah minyak bersih dan kotor yang terkumpul. Titik masuk daftar jemput bila mitra memintanya atau satu jeriken mencapai 20 liter.
4. **Pengumpul** membaca laporan, menyusun rute, menimbang dan membayar di tempat, lalu menutup rute menjadi batch berkode yang tercatat asalnya.

Mitra dan pengumpul masuk lewat ikon orang di pojok kanan atas. Untuk demo, buka situs di tiga tab; perubahan di satu tab langsung muncul di tab lain.

Pilahan minyak: **bersih (A)** ke industri biodiesel dan bioavtur, **kotor (B)** ke pengolah sabun dan lilin, **ditolak (C)** bila bercampur air, oli, atau sampah. Ini penyaringan awal dari tampilan luar, bukan uji laboratorium.

## Fitur scan
Scan **belum memakai model AI**. `src/scan.ts` hanya membaca warna rata-rata di dalam bingkai foto, jadi hasilnya dipengaruhi cahaya dan kamera. Petugas tetap yang memutuskan.

Setiap foto disimpan bersama keputusan petugas dan bisa diunduh dari halaman **Data scan** sebagai JSON (tanpa nama warga) untuk data latih. Setelah model jadi, ganti isi fungsi `analyze()`.

## Yang masih contoh
- Nama, lokasi, dan stok mitra: `src/geo.ts` dan `src/seed.ts`.
- Harga, voucher, dan komisi: `src/pricing.ts`. Harga minyak kotor belum punya patokan.
- Batas terang scan (`LIGHT_LIMIT` di `src/scan.ts`).
- Jarak dihitung garis lurus, bukan jarak jalan.

Peta memakai Leaflet dan OpenStreetMap, jadi perlu internet. Posisi pengguna hanya dipakai untuk menghitung jarak di perangkatnya, tidak disimpan atau dikirim.

> Data awal hanyalah data demonstrasi. Aplikasi belum memiliki autentikasi, sinkronisasi antarperangkat, backend, database bersama, atau transaksi nyata.

## 1. Persiapan
Install:
- Node.js versi LTS (20 atau lebih baru)
- Git
- Visual Studio Code (disarankan)

Periksa instalasi:
```bash
node -v
npm -v
git --version
```

## 2. Jalankan di komputer
Ekstrak ZIP, buka folder `titik-jelantah` di VS Code, lalu buka terminal pada folder tersebut.

```bash
npm install
npm run dev
```

Buka alamat yang muncul, biasanya `http://localhost:5173`.

Untuk memeriksa tipe dan komponen:
```bash
npm run check
```

Untuk membuat build produksi:
```bash
npm run build
npm run preview
```

## 3. Pasang di HP
Setelah situs ter-deploy melalui HTTPS:
- **Android/Chrome:** buka URL situs → menu titik tiga → `Install app` atau `Add to Home screen`.
- **iPhone/Safari:** buka URL → tombol Share → `Add to Home Screen`.

PWA perlu dibuka melalui HTTPS atau localhost. Ikon PWA disiapkan oleh plugin saat build.

## Struktur folder
```text
titik-jelantah/
├── .github/workflows/deploy.yml
├── public/
│   └── favicon.svg
├── src/
│   ├── Warga.svelte                       # peta mitra terdekat
│   ├── Mitra, Pengepul (.svelte)          # dashboard petugas
│   ├── Terima, ScanDialog (.svelte)       # scan dan pemilahan minyak
│   ├── WargaReport, DataScan (.svelte)    # laporan warga dan data latih
│   ├── scan.ts                            # pembacaan warna minyak
│   ├── store.svelte.ts                    # data dan aturan alur
│   ├── geo.ts, pricing.ts, quality.ts     # lokasi, harga, kelas
│   └── seed.ts                            # data contoh
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
