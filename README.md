# Jelantara — PWA Prototype

Prototipe frontend untuk hackathon. Dibangun dengan Svelte, TypeScript, Vite, dan PWA.

## Alur tiga peran
1. **Warga dan UMKM** mencari mitra terdekat di peta Yogyakarta, membuat titipan (takaran, kelas, foto), lalu mengantarnya.
2. **Mitra** (warung, PKK, bank sampah) mengukur ulang dan menentukan kelas. Voucher warga langsung terbit. Saat satu jeriken mencapai 20 liter, titik otomatis masuk daftar jemput.
3. **Pengepul** menyusun rute dari titik yang siap, menimbang dan membayar di tempat, lalu menutup rute menjadi batch berkode per kelas lengkap dengan asalnya.

Kelas minyak: **A** ke industri biodiesel dan bioavtur, **B** ke pengolah sabun dan lilin, **C** ditolak dan warga diberi edukasi. Ini penyaringan awal dari tampilan luar, bukan uji laboratorium.

Untuk demo, buka situs di tiga tab dan masuk sebagai peran berbeda. Perubahan di satu tab langsung muncul di tab lain.

## Yang masih contoh
- Nama, lokasi, dan stok mitra: `src/geo.ts` dan `src/seed.ts`.
- Harga, voucher, dan komisi: `src/pricing.ts`. Harga kelas B belum punya patokan.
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
│   ├── Warga, Mitra, Pengepul (.svelte)   # dashboard tiap peran
│   ├── MapView, MitraFinder (.svelte)     # peta dan pencarian mitra
│   ├── store.svelte.ts                    # data dan aturan alur
│   ├── geo.ts, pricing.ts, quality.ts     # lokasi, harga, kelas
│   └── seed.ts                            # data contoh
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
