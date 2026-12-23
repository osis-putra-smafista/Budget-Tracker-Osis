<div align="center">

<img src="assets/logo_OSIS_SMAFISTA.png" alt="Logo OSIS SMAFISTA" width="160"/>

# 💰 Budget Tracker OSIS

### Sistem Pencatatan & Monitoring Keuangan OSIS

**Periode awal kepengurusan 2026/2027**

<br>

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5\&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3\&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript\&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?logo=google\&logoColor=white)](https://script.google.com/)
[![Google Sheets](https://img.shields.io/badge/Google%20Sheets-34A853?logo=googlesheets\&logoColor=white)](https://www.google.com/sheets/about/)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-F38020?logo=cloudflarepages\&logoColor=white)](https://pages.cloudflare.com/)

<br>

[![Status](https://img.shields.io/badge/Status-Active-success)]()
[![License](https://img.shields.io/badge/License-Private-red)]()
[![OSIS](https://img.shields.io/badge/Organization-OSIS%20SMAFISTA-blue)]()

<br>

<a href="#-fitur-utama">✨ Features</a> • <a href="#-cara-menggunakan">📖 Usage</a> • <a href="#-menjalankan-secara-lokal">💻 Local Setup</a> • <a href="#-konfigurasi-backend">🔌 API</a> • <a href="#-deployment">🚀 Deployment</a>

</div>

---

## 🌐 Live Demo

> 🚀 **Website:** `https://budget-tracker-osisputrasmafista.pages.dev`

<div align="center">

[![Open Website](https://img.shields.io/badge/🌐%20Open%20Website-Live%20Demo-success?style=for-the-badge)](https://budget-tracker-osisputrasmafista.pages.dev)

</div>

---

# 📖 About The Project

**Budget Tracker OSIS** adalah aplikasi berbasis web yang dirancang untuk membantu pengurus **OSIS SMA Al-Fityan School Tangerang** dalam mencatat dan memantau kondisi keuangan organisasi.

Aplikasi ini digunakan untuk mencatat transaksi **pemasukan dan pengeluaran**
per periode kepengurusan OSIS, sambil menyimpan arsip periode sebelumnya.

Berbeda dengan pencatatan manual menggunakan spreadsheet, sistem ini menyediakan antarmuka berbasis web sehingga pengurus dapat melakukan pencatatan transaksi dengan lebih mudah, terstruktur, dan terpusat.

Data yang dimasukkan melalui website akan diteruskan ke **Google Apps Script** dan disimpan secara otomatis di **Google Sheets**.

```text
Website
   ↓
Google Apps Script API
   ↓
Google Sheets Database
```

Dengan sistem ini, Google Sheets tetap digunakan sebagai pusat penyimpanan data tanpa mengharuskan pengurus untuk mengedit spreadsheet secara langsung.

---

# 🎯 Project Goals

Project ini dibuat untuk:

* 📌 Mencatat pemasukan dan pengeluaran secara terstruktur.
* 📚 Menyimpan riwayat keuangan selama masa kepengurusan.
* 🔎 Mempermudah pencarian dan penelusuran transaksi.
* 💰 Menghitung saldo secara otomatis.
* 📊 Memantau total pemasukan dan pengeluaran.
* 🛡️ Mengurangi risiko data hilang atau tercatat ganda.
* 🤝 Mendukung transparansi keuangan organisasi.
* ⚡ Mempercepat proses pencatatan transaksi.

---

# ✨ Fitur Utama

| Fitur                 | Deskripsi                                   |
| --------------------- | ------------------------------------------- |
| 📊 Laporan Keuangan   | Ringkasan saldo, grafik, dan rekap per bulan |
| ⬇️ Unduh Laporan      | Mengunduh workbook Excel berisi satu tab periode OSIS yang dipilih |
| 🕒 Catatan Terbaru    | Menampilkan dua perubahan terakhir pada catatan berdasarkan waktu input, edit, atau hapus |
| 🔐 Kelola Data        | Akses tambah/edit/hapus transaksi dengan password |
| 📅 Filter Bulan       | Menampilkan transaksi berdasarkan bulan     |
| 💰 Format Rupiah      | Nominal diformat secara otomatis            |
| 📋 Riwayat Transaksi  | Menampilkan transaksi pada area pengelolaan |
| ☁️ Cloud Database     | Data disimpan di Google Sheets              |
| ⚙️ Pengaturan         | Tema dan nama penginput disimpan di localStorage |
| 📅 Periode OSIS       | Tab terpisah, arsip dapat dibuka, dan bulan berjalan dibuat otomatis |
| 📱 Responsive Design  | Mendukung desktop dan mobile                |
| ⚡ Real-Time Update    | Riwayat diperbarui setelah transaksi        |

Waktu pada **Catatan Terbaru** dicatat oleh Apps Script saat transaksi
ditambahkan, diedit, atau dihapus, bukan diambil dari tanggal transaksi atau
posisi baris di spreadsheet. Karena catatan lama tidak menyimpan waktu
perubahan, log yang akurat hanya tersedia untuk perubahan yang dilakukan setelah
pembaruan Apps Script diterapkan.

Area **Kelola Data** meminta password sebelum dapat dibuka. Proxy API juga
memverifikasi password untuk setiap permintaan perubahan, sehingga kontrolnya
tidak hanya bergantung pada tampilan browser.

Riwayat transaksi dapat diedit langsung pada barisnya. Setiap periode OSIS
disimpan pada tab Google Sheets terpisah; pemilih periode di header membuka
arsip lama tanpa mencampur ringkasan atau transaksi. Tab awal periode
`2026/2027` bernama `Keuangan 2026-2027` (label periode memakai garis miring,
sedangkan nama tab memakai tanda hubung). Bila instalasi lama masih memakai
`Keuangan` dan nama tujuan belum ada, Apps Script mengganti nama tab tersebut
saat memuat daftar periode. Jika kedua tab sudah ada, Apps Script berhenti agar
tidak salah memilih data.
Tombol **Buat periode OSIS berikutnya** mempertahankan tab lama, membuat tab
baru (contoh: `Keuangan 2027-2028`) dengan template, lalu memilih periode baru.
Sebelum pembuatan, pengguna mengisi nama Bendahara OSIS yang ditampilkan pada
baris pembuat tab; nama ini bukan perubahan catatan transaksi dan tidak masuk
ke Catatan Terbaru. Tiga baris judul/panduan dibekukan di bagian atas; lebar
kolom menyesuaikan isi transaksi, bukan catatan panduan yang digabung di baris
ketiga. Saat daftar periode dimuat, format catatan baris ketiga diseragamkan
pada semua periode aktif; periode lama yang belum memiliki tiga baris metadata
akan dimigrasikan tanpa menghapus catatan transaksinya. Tab baru hanya berisi
bulan kalender saat tombol ditekan; bulan berikutnya dibuat otomatis ketika
waktunya tiba. Saldo kas akhir periode sebelumnya diteruskan sebagai saldo
awal periode baru dan tidak dihitung ulang sebagai pemasukan.
Tombol **Unduh laporan** meminta periode yang ingin diambil dan membuat
workbook `.xlsx` yang hanya berisi tab periode tersebut, termasuk isi dan
format spreadsheet-nya; tab periode lain tidak disertakan.
Jangan mengganti nama tab periode secara manual. Pengaturan tema dan nama penginput otomatis hanya tersimpan di
localStorage perangkat/browser pengguna. Halaman Pengaturan dibuka dari tab
utama aplikasi dan menampilkan semua preferensi serta kontrol periode dalam
kartu-kartu terpisah, bukan di sidebar laporan.

Tab utama menempel di bagian atas layar saat halaman digulir. Pada layar kecil,
navigasi bagian laporan dibuka melalui tombol kapsul melayang di pojok kanan
bawah; panel berisi tautan bagian tanpa judul berulang, bergulir halus ke tujuan,
dan menutup setelah tujuan dipilih atau area di luarnya ditekan.

Undo hanya tersedia untuk tab periode terbaru yang nilai, rumus, dan strukturnya
masih sama persis dengan snapshot saat tab dibuat. Perubahan apa pun membuat
Undo ditolak. Undo memindahkan tab ke cadangan tersembunyi, bukan menghapusnya;
cadangan dapat dipulihkan dari Pengaturan. Dari Pengaturan, periode mana pun
dapat dikeluarkan dari daftar aktif; tab dan catatannya juga dipindahkan ke
cadangan tersembunyi dan dapat dipulihkan. Periode aktif terakhir tidak dapat
dihapus. Cadangan dapat dipulihkan atau dihapus permanen satu per satu setelah
konfirmasi dan verifikasi password baru. Tindakan periode menampilkan
konfirmasi dan status proses melalui dialog aplikasi. Jika respons
jaringan tidak memastikan hasil aksi, website memuat ulang daftar periode dan
memperingatkan pengguna agar memeriksa hasilnya sebelum mencoba lagi. Respons baca dari
periode lama yang datang terlambat diabaikan setelah pengguna berpindah periode.

---

# 🧰 Tech Stack

<div align="center">

| Frontend   | Backend            | Database          | Deployment     |
| ---------- | ------------------ | ----------------- | -------------- |
| HTML       | Google Apps Script | Google Sheets     | Cloudflare Pages |
| CSS        | JavaScript API     | Cloud Spreadsheet | Pages Functions |
| JavaScript | Web App            | Google Cloud      | CI/CD          |

</div>

<br>

### Frontend

```text
HTML5
CSS3
JavaScript
```

### Backend

```text
Google Apps Script
REST-like API
JSON Response
```

### Database

```text
Google Sheets
```

### Deployment

```text
Cloudflare Pages
Cloudflare Pages Functions
```

---

# 🏗️ System Architecture

```mermaid
flowchart LR

A[👤 Pengurus OSIS] --> B[🌐 Budget Tracker Website]

B --> C{Validasi Data}

C -->|Valid| D[📡 Fetch API]

C -->|Invalid| E[⚠️ Error Message]

D --> F[⚙️ Google Apps Script]

F --> G[(📊 Google Sheets)]

G --> F

F --> H[📦 JSON Response]

H --> B

B --> I[📋 Update Riwayat]
B --> J[💰 Update Saldo]
```

---

# 🔄 Application Flow

```mermaid
sequenceDiagram

participant U as 👤 Pengurus
participant W as 🌐 Website
participant A as ⚙️ Apps Script
participant S as 📊 Google Sheets

U->>W: Mengisi Form Transaksi
W->>W: Validasi Data
W->>A: Kirim Request
A->>S: Simpan / Ambil Data
S-->>A: Response Data
A-->>W: JSON Response
W-->>U: Update Riwayat & Saldo
```

---

# 📂 Project Structure

```text
.
├── index.html
├── style.css
├── script.js
│
├── assets/
│   └── logo_OSIS_SMAFISTA.png
│
├── functions/
│   └── api.js
├── build.mjs
├── package.json
├── .gitignore
└── README.md
```

### File Description

| File                | Description                           |
| ------------------- | ------------------------------------- |
| `index.html`        | Struktur utama website                |
| `style.css`         | Styling dan responsive layout         |
| `script.js`         | Logika aplikasi dan API communication |
| `assets/`           | Logo dan aset visual                  |
| `functions/api.js`  | Proxy API Cloudflare Pages             |
| `build.mjs`         | Menyalin aplikasi ke folder `dist`      |
| `package.json`      | Perintah build                          |
| `.gitignore`        | File yang tidak di-track Git          |
| `README.md`         | Dokumentasi project                   |

---

# 🚀 Quick Start

## 1️⃣ Clone Repository

```bash
git clone https://github.com/USERNAME/NAMA-REPOSITORY.git
```

Masuk ke folder project:

```bash
cd NAMA-REPOSITORY
```

---

## 2️⃣ Setup Configuration

Website mengirim request ke `/api`; Cloudflare Pages Function pada
`functions/api.js` meneruskannya ke Google Apps Script. Atur URL Apps Script
dan password pengelolaan di Cloudflare Pages, bukan pada `config.js`.

---

## 3️⃣ Run Locally

Gunakan local server seperti:

* VS Code Live Server
* Python HTTP Server
* Local Web Server lainnya

Contoh menggunakan Python:

```bash
python -m http.server 8000
```

Kemudian buka:

```text
http://localhost:8000
```

---

# 📖 Cara Menggunakan

## ➕ Menambahkan Transaksi

1. Buka website.

2. Pilih bulan transaksi.

3. Masukkan nama transaksi.

4. Pilih tanggal.

5. Pilih jenis transaksi:

   * 🟢 Pemasukan
   * 🔴 Pengeluaran

6. Masukkan nominal.

7. Masukkan nama penginput.

8. Tambahkan keterangan jika diperlukan.

9. Klik **Simpan Transaksi**.

Data akan dikirim ke Google Apps Script dan disimpan ke Google Sheets.

---

## 📊 Melihat Riwayat

1. Pilih bulan.
2. Website mengambil data dari backend.
3. Riwayat transaksi ditampilkan.
4. Sistem menghitung:

```text
Total Pemasukan
        ↓
Total Pengeluaran
        ↓
Saldo Akhir
```

---

## 🗑️ Menghapus Transaksi

1. Cari transaksi pada tabel.
2. Klik tombol **Hapus**.
3. Konfirmasi penghapusan.
4. Backend menghapus data dari Google Sheets.
5. Riwayat diperbarui.

---

# 🔌 API Documentation

Backend menggunakan **Google Apps Script Web App**.

## 📅 Get Available Months

```http
GET ?action=months
```

---

## 📋 Get Transaction History

```http
GET ?action=riwayat&bulan=JANUARI
```

---

## ➕ Add Transaction

```http
POST
```

Contoh payload:

```json
{
    "action": "tambah",
    "bulan": "JANUARI",
    "nama": "Pembelian Perlengkapan",
    "tanggal": "2026-09-05",
    "jenis": "Pengeluaran",
    "nominal": 150000,
    "penginput": "Nama Pengurus",
    "keterangan": "Pembelian perlengkapan kegiatan"
}
```

---

## 🗑️ Delete Transaction

```http
POST
```

Contoh payload:

```json
{
    "action": "hapus",
    "id": "TRANSACTION_ID"
}
```

---

# 🔐 Configuration & Security

Frontend memanggil `/api`; Cloudflare Pages Function di `functions/api.js`
meneruskan request tersebut ke Google Apps Script. Karena itu, konfigurasi
backend harus diatur pada project Cloudflare Pages.

Di Cloudflare Dashboard buka **Workers & Pages** → project → **Settings** →
**Variables and Secrets**. Tambahkan kedua variable berikut untuk environment
**Production** dan, jika digunakan, **Preview**:

| Nama | Jenis | Nilai |
| --- | --- | --- |
| `APPS_SCRIPT_URL` | Text | URL Web App Apps Script terbaru, biasanya berakhiran `/exec` |
| `EDIT_PASSWORD` | Secret | Password untuk membuka dan mengubah Kelola Data |

`APPS_SCRIPT_URL` adalah URL backend Apps Script. `EDIT_PASSWORD` adalah
password terpisah yang diverifikasi oleh Cloudflare Function; memperbarui URL
Apps Script tidak otomatis mengatur password ini. Jangan membagikan atau
menyimpan nilai password di repository.

Ekspor Excel membuat salinan sementara satu tab dan menghapusnya setelah
ekspor. Tambahkan scope dari `Assets database/appsscript.json` ke `oauthScopes`
di manifest project Apps Script; jika manifest sudah ada, pertahankan setelan
lain dan gabungkan scope-nya. Simpan, jalankan `otorisasiEksporExcel` dari
editor Apps Script, lalu setujui izin yang diminta. Terakhir, redeploy Web App
Apps Script.

Setelah menyimpan atau mengubah variable, lakukan **redeploy** deployment
Cloudflare Pages. Jika hanya `API_URL` yang pernah dibuat, ganti dengan nama
`APPS_SCRIPT_URL` yang digunakan oleh `functions/api.js`.

## 🚀 Deployment ke Cloudflare Pages

Hubungkan repository melalui **Workers & Pages** → **Create application** →
**Pages** → **Connect to Git**, lalu atur:

```text
Framework preset: None
Build command: npm run build
Build output directory: dist
```

Cloudflare Pages akan membangun folder `dist` dan menangani folder `functions/`
sebagai Pages Functions. Push ke branch production akan memicu deployment
otomatis jika integrasi Git Cloudflare sudah aktif.

```text
GitHub Repository
        ↓
Cloudflare Pages Build
        ↓
npm run build
        ↓
dist/ + functions/api.js
        ↓
Cloudflare Pages
```

---

# 🧪 Testing Checklist

* [x] Menambahkan transaksi pemasukan.
* [x] Menambahkan transaksi pengeluaran.
* [x] Validasi input.
* [x] Format nominal Rupiah.
* [x] Perhitungan total pemasukan.
* [x] Perhitungan total pengeluaran.
* [x] Perhitungan saldo.
* [x] Filter transaksi berdasarkan bulan.
* [x] Penghapusan transaksi.
* [x] Tampilan desktop.
* [x] Tampilan mobile.

---

# 🗺️ Roadmap

Beberapa fitur yang direncanakan untuk pengembangan selanjutnya:

* [ ] 🔐 Sistem login.
* [ ] 👥 Role-based access.
* [ ] 📊 Dashboard statistik.
* [ ] 📈 Grafik keuangan.
* [ ] 📁 Export Excel.
* [ ] 📄 Export PDF.
* [ ] 🔍 Search transaksi.
* [ ] 🏷️ Kategori transaksi.
* [ ] 📅 Filter rentang tanggal.
* [ ] 📝 Audit log.
* [ ] 💾 Sistem backup.
* [ ] 🔔 Notifikasi transaksi.

---

# 🤝 Contribution

Project ini dikembangkan untuk kebutuhan internal **OSIS SMA Al-Fityan School Tangerang**.

Apabila project dikembangkan lebih lanjut, pastikan setiap perubahan:

1. Tidak merusak struktur sistem.
2. Tetap menjaga keamanan data.
3. Mengikuti struktur kode yang telah digunakan.
4. Diuji sebelum di-deploy.

---

# 👨‍💻 Developer

<div align="center">

### Developed by

**Arza Maulana Zafar**

[![GitHub](https://img.shields.io/badge/GitHub-Arza707-181717?style=for-the-badge\&logo=github)](https://github.com/Arza707)

<br>

**Designed with AI assistance 🤖**

</div>

---

# 🏫 Organization

<div align="center">

### OSIS SMA Al-Fityan School Tangerang

**Periode Kepengurusan 2026/2027**

</div>

---

# 📄 Copyright

<div align="center">

Copyright © 2026

**OSIS SMA Al-Fityan School Tangerang**

All Rights Reserved.

</div>

---

<div align="center">

⭐ Jika project ini bermanfaat sebagai referensi, jangan lupa untuk memberikan **Star** pada repository!