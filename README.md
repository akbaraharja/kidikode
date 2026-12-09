# KidiKode

Aplikasi web (PWA) belajar coding dengan blok susun (Blockly) berbahasa Indonesia untuk anak 5–14 tahun.
Tema Petualangan Nusantara: Piko si robot menyalakan Mercusuar Logika di tiap pulau.

Tahap sekarang: kategori Dasar, **Dunia 1 Pulau Jawa** (urutan langkah) dan **Dunia 2 Pulau Sumatra** (arah dan belok), masing-masing 10 misi. Dunia 2 terbuka setelah Misi Bos Dunia 1 selesai.

## Menjalankan di komputer

1. Klik dua kali **`Jalankan KidiKode.bat`**. Browser terbuka di `http://localhost:8080/`.
2. Tutup jendela hitam (server) untuk berhenti.

Tidak perlu Node.js. Saat pertama dibuka perlu internet (editor Blockly dan huruf diambil dari CDN), setelah itu tersimpan di browser.

Uji coba cepat: buka `http://localhost:8080/?semua=1` untuk membuka semua misi tanpa harus menyelesaikan yang sebelumnya.
Untuk mengulang progres dari nol: di browser, hapus data situs localhost (atau di konsol: `localStorage.clear()`).

## Mencoba di HP atau tablet (Wi-Fi yang sama)

1. Tutup jendela server biasa kalau masih terbuka.
2. Klik dua kali **`Jalankan KidiKode untuk HP.bat`**. Jendela hitam menampilkan alamat seperti `http://192.168.x.x:8080/`.
3. Jika muncul peringatan Windows Firewall, pilih **Allow access**.
4. Di HP yang tersambung ke Wi-Fi yang sama, buka alamat tadi di Chrome (Android) atau Safari (iPhone).

Catatan: di HP, fitur pasang ke layar utama dan mode tanpa internet baru aktif setelah aplikasi di-hosting dengan HTTPS.

## Struktur

| File | Isi |
| --- | --- |
| `index.html` | Tiga layar: beranda, peta Dunia 1, layar misi, serta dialog cerita dan hasil |
| `js/misi-dunia1.js`, `js/misi-dunia2.js` | Data misi per dunia (peta, benda, blok tersedia, target bintang, tujuan tertulis) |
| `js/blok.js` | Blok Blockly berikon (panah, ambil, kuas, kartu teh) dan tema |
| `js/mesin.js` | Menjalankan program di atas peta, memeriksa misi, dan pencari jalan terpendek |
| `js/panggung.js` | Menggambar peta dan menganimasikan Piko |
| `js/suara.js` | Narasi bahasa Indonesia (suara bawaan perangkat) dan efek bunyi |
| `js/app.js` | Navigasi layar, progres (bintang, koin), petunjuk bertingkat, konfeti |
| `css/warna.css` | Token warna dan huruf dari identitas final |
| `aset/` | Logo, ikon, maskot dari paket identitas |
| `sw.js`, `manifest.webmanifest` | PWA: bisa dipasang di layar HP dan dibuka tanpa internet |
| `jalankan.ps1` | Server lokal sederhana (PowerShell) |

## Aturan main misi

- Bintang: 1 = berhasil, +1 jika tanpa petunjuk, +1 jika jumlah blok ≤ target (`bintang3`).
- Gagal 2 kali: Piko memberi petunjuk. Gagal 4 kali: blok yang salah berkedip merah.
- Koin: 5 per bintang baru, ditambah 5 saat misi pertama kali selesai.
- Progres disimpan di perangkat (localStorage). Penyimpanan di server menyusul bersama akun dan Mayar.
