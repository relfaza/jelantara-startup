# Jelantara — PWA Prototype

Prototipe frontend untuk hackathon. Dibangun dengan Svelte, TypeScript, Vite, dan PWA.

## Fitur demo
- Masuk tanpa kata sandi sebagai rumah tangga, UMKM, atau pengepul.
- Warga/UMKM: setor minyak dengan foto, lokasi, dan kualitas; riwayat; laporan.
- Pengepul: terima setoran dari warga, lalu stok titik bertambah otomatis.
- Dashboard ringkasan volume dan titik.
- Pencatatan setoran rumah tangga/UMKM.
- Daftar titik pengumpulan dan stok.
- Permintaan penjemputan dan perubahan status.
- Laporan ringkas dan cetak.
- Data disimpan di `localStorage` browser.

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
│   ├── App.svelte
│   ├── app.css
│   ├── main.ts
│   ├── store.svelte.ts
│   └── types.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
