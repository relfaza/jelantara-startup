# Titik Jelantah — PWA Prototype

Prototipe frontend untuk hackathon. Dibangun dengan Svelte, TypeScript, Vite, dan PWA.

## Fitur demo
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

## 3. Deploy ke GitHub Pages
1. Buat repository baru di GitHub, misalnya `titik-jelantah`.
2. Pastikan nama repository sesuai nama URL yang ingin digunakan.
3. Di terminal dalam folder proyek:
```bash
git init
git add .
git commit -m "Initial Titik Jelantah prototype"
git branch -M main
git remote add origin https://github.com/USERNAME/titik-jelantah.git
git push -u origin main
```
Ganti `USERNAME` dengan username GitHub milikmu.

4. Buka repository di GitHub → **Settings** → **Pages**.
5. Pada **Build and deployment**, pilih **GitHub Actions** sebagai source.
6. Buka tab **Actions**. Workflow `Deploy Titik Jelantah to GitHub Pages` akan berjalan setelah push.
7. Tunggu sampai workflow berstatus hijau/success. Buka alamat:
   `https://USERNAME.github.io/titik-jelantah/`

Setiap kali ada perubahan:
```bash
git add .
git commit -m "Update prototype"
git push
```
GitHub Actions akan membangun dan menerbitkan versi terbaru secara otomatis.

## 4. Pasang di HP
Setelah situs ter-deploy melalui HTTPS:
- **Android/Chrome:** buka URL situs → menu titik tiga → `Install app` atau `Add to Home screen`.
- **iPhone/Safari:** buka URL → tombol Share → `Add to Home Screen`.

PWA perlu dibuka melalui HTTPS atau localhost. Ikon PWA disiapkan oleh plugin saat build.

## 5. Catatan penting arsitektur
GitHub Pages hanya menyajikan file statis hasil build frontend. GitHub Pages tidak menjalankan server Elysia.js dan tidak menyediakan PostgreSQL.

Untuk versi demo ini:
- Svelte berjalan di browser.
- Data disimpan di localStorage perangkat/browser yang sedang digunakan.
- Data tidak otomatis muncul di HP anggota tim lain.
- Menghapus data browser dapat menghapus data demo.

Jika ingin data bersama dan multi-pengguna, tahap berikutnya:
1. Deploy backend Elysia.js ke layanan hosting backend yang mendukung Node.js.
2. Sediakan PostgreSQL di layanan database terpisah/terintegrasi.
3. Ubah frontend agar mengirim dan mengambil data melalui API backend.
4. Atur CORS dan environment variable API URL.

Jangan menaruh password, secret key, atau kredensial database di kode frontend atau repository publik.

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
