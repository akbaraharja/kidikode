/* KidiKode — Data misi Dunia 2 (Pulau Sumatra: Arah dan belok), kategori Dasar.
 * Sumber: Kurikulum KidiKode Kategori Dasar (disetujui 9 Des 2026).
 *
 * Mulai dunia ini Piko punya arah hadap (piko.arah: kanan, bawah, kiri, atas).
 * Maju = 1 kotak searah wajah Piko. Belok kiri/kanan = berputar di tempat, dihitung dari sudut pandang Piko.
 * Rintangan baru: sungai (Piko tidak bisa berenang = gagal).
 */
window.KK = window.KK || {};

KK.DUNIA2 = {
  id: 'd2',
  no: 2,
  nama: 'Pulau Sumatra',
  pulau: 'Sumatra',
  konsep: 'Arah dan belok',
  sahabat: 'gabo',
  sahabatNama: 'Gabo si Orangutan',
  subjudul: 'Arah dan belok bersama Gabo si Orangutan',
  tema: 'sumatra',
  titik: [[90, 110], [180, 170], [270, 140], [360, 220], [440, 190], [530, 270], [620, 250], [700, 330], [790, 310], [900, 420]],
  misi: [
    {
      no: 1, judul: 'Piko Punya Wajah', jenis: 'Jalan',
      tujuanTeks: 'Pakai blok maju untuk membawa Piko ke pohon pisang. Lihat panah kuning: itu arah wajah Piko.',
      cerita: 'Lihat, Piko menghadap ke pohon pisang. Majulah!',
      petunjuk: 'Blok maju membuat Piko jalan ke arah panah kuningnya. Hitung kotaknya ya!',
      lebar: 5, tinggi: 3,
      piko: { x: 0, y: 1, arah: 'kanan' },
      tujuan: { x: 3, y: 1 },
      benda: [{ jenis: 'pisang', x: 3, y: 1 }],
      hiasan: [{ jenis: 'gabo', x: 4, y: 1 }, { jenis: 'pohon', x: 1, y: 0 }, { jenis: 'pohon', x: 2, y: 2 }],
      rintangan: [],
      blok: ['kk_maju'],
      blokBaru: ['kk_maju'],
      bintang3: 3,
      tujuanBelajar: 'Maju selalu searah wajah Piko'
    },
    {
      no: 2, judul: 'Belok Pertama', jenis: 'Jalan',
      tujuanTeks: 'Temui Gabo di balik pohon besar. Maju, belok kiri, lalu maju lagi.',
      cerita: 'Gabo ada di balik pohon besar. Ayo temui dia!',
      petunjuk: 'Belok tidak memindahkan Piko, hanya memutar badannya. Setelah belok kiri, panah kuning menunjuk ke atas.',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 3, arah: 'kanan' },
      tujuan: { x: 2, y: 1 },
      benda: [{ jenis: 'gabo', x: 2, y: 1 }],
      hiasan: [],
      rintangan: [{ jenis: 'pohon', x: 1, y: 2 }, { jenis: 'pohon', x: 1, y: 1 }, { jenis: 'pohon', x: 3, y: 2 }],
      blok: ['kk_maju', 'kk_belok_kiri'],
      blokBaru: ['kk_belok_kiri'],
      bintang3: 5,
      tujuanBelajar: 'Belok memutar Piko di tempat, tidak memindahkannya'
    },
    {
      no: 3, judul: 'Belok ke Kanan', jenis: 'Jalan',
      tujuanTeks: 'Bawa Piko ke Gabo lewat jalan kanan. Maju 1, belok kanan, lalu maju sampai Gabo.',
      cerita: 'Sekarang lewat jalan kanan. Gabo menunggu di bawah!',
      petunjuk: 'Belok kanan kebalikan belok kiri. Setelah belok kanan, panah kuning menunjuk ke bawah.',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 0, arah: 'kanan' },
      tujuan: { x: 1, y: 3 },
      benda: [{ jenis: 'gabo', x: 1, y: 3 }],
      hiasan: [],
      rintangan: [{ jenis: 'pohon', x: 2, y: 0 }, { jenis: 'pohon', x: 0, y: 2 }, { jenis: 'pohon', x: 2, y: 2 }],
      blok: ['kk_maju', 'kk_belok_kanan'],
      blokBaru: ['kk_belok_kanan'],
      bintang3: 5,
      tujuanBelajar: 'Belok kanan kebalikan belok kiri'
    },
    {
      no: 4, judul: 'Kiri Siapa?', jenis: 'Jalan',
      tujuanTeks: 'Piko menghadap ke bawah. Bawa Piko ke Gabo. Ingat: kiri dan kanan dihitung dari wajah Piko!',
      cerita: 'Piko menghadap ke bawah. Kirinya Piko di mana, ya?',
      petunjuk: 'Bayangkan kamu jadi Piko yang menghadap ke bawah. Tangan kirimu ada di sebelah kanan layar!',
      lebar: 3, tinggi: 3,
      piko: { x: 0, y: 0, arah: 'bawah' },
      tujuan: { x: 1, y: 2 },
      benda: [{ jenis: 'gabo', x: 1, y: 2 }],
      hiasan: [],
      rintangan: [{ jenis: 'pohon', x: 0, y: 2 }, { jenis: 'pohon', x: 1, y: 0 }],
      blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan'],
      blokBaru: [],
      bintang3: 5,
      tujuanBelajar: 'Kiri-kanan dari sudut pandang Piko, berbeda dengan layar'
    },
    {
      no: 5, judul: 'Labirin Hutan', jenis: 'Jalan',
      tujuanTeks: 'Keluar dari hutan lebat dan temui Gabo di pintu keluar. Jangan menabrak pohon.',
      cerita: 'Keluar dari hutan lebat! Gabo menunggu di pintu keluar.',
      petunjuk: 'Ikuti jalan yang terbuka. Setiap kali jalannya berbelok, pakai blok belok.',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 0, arah: 'kanan' },
      tujuan: { x: 3, y: 3 },
      benda: [{ jenis: 'gabo', x: 3, y: 3 }],
      hiasan: [],
      rintangan: [
        { jenis: 'pohon', x: 3, y: 0 }, { jenis: 'pohon', x: 0, y: 1 }, { jenis: 'pohon', x: 1, y: 1 },
        { jenis: 'pohon', x: 3, y: 1 }, { jenis: 'pohon', x: 1, y: 2 }, { jenis: 'pohon', x: 3, y: 2 }
      ],
      blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan'],
      blokBaru: [],
      bintang3: 8,
      tujuanBelajar: 'Merencanakan rute dengan beberapa belokan'
    },
    {
      no: 6, judul: 'Belokan yang Salah', jenis: 'Debug',
      tujuanTeks: 'Program Piko punya satu belokan yang salah. Ganti satu blok belok supaya Piko sampai ke Gabo.',
      cerita: 'Piko menabrak pohon! Satu beloknya salah. Bisa kamu perbaiki?',
      petunjuk: 'Tekan Jalankan dan lihat di mana Piko menabrak. Belok yang mana yang seharusnya ke arah lain?',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 1, arah: 'kanan' },
      tujuan: { x: 3, y: 3 },
      benda: [{ jenis: 'gabo', x: 3, y: 3 }],
      hiasan: [],
      rintangan: [{ jenis: 'pohon', x: 2, y: 0 }, { jenis: 'pohon', x: 0, y: 3 }, { jenis: 'pohon', x: 3, y: 1 }],
      blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan'],
      blokBaru: [],
      // Seharusnya: maju, maju, belok kanan, maju, maju, belok kiri, maju
      programAwal: ['kk_maju', 'kk_maju', 'kk_belok_kiri', 'kk_maju', 'kk_maju', 'kk_belok_kiri', 'kk_maju'],
      bintang3: 7,
      tujuanBelajar: 'Menjalankan program, melihat di mana Piko salah, mengganti satu blok'
    },
    {
      no: 7, judul: 'Kebun Kopi Persegi', jenis: 'Kuas',
      tujuanTeks: 'Pasang blok kuas, lalu warnai semua 8 kotak bertitik sampai jadi pagar persegi.',
      cerita: 'Gambar pagar kebun kopi berbentuk persegi!',
      petunjuk: 'Maju 2 kali, lalu belok kanan. Ulangi sampai persegi tertutup. Ada blok yang diulang-ulang, kan?',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 0, arah: 'kanan' },
      tujuan: null,
      benda: [{ jenis: 'kopi', x: 1, y: 1 }],
      hiasan: [{ jenis: 'gabo', x: 3, y: 3 }],
      rintangan: [],
      pola: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]],
      blok: ['kk_kuas', 'kk_maju', 'kk_belok_kanan'],
      blokBaru: [],
      bintang3: 11,
      tujuanBelajar: 'Menggambar dengan arah hadap; ada blok yang berulang'
    },
    {
      no: 8, judul: 'Putar Balik', jenis: 'Jalan',
      tujuanTeks: 'Durian jatuh di belakang Piko. Putar balik, jalan ke durian, lalu ambil.',
      cerita: 'Durian jatuh di belakang Piko! Ambil, yuk.',
      petunjuk: 'Belok dua kali ke arah yang sama membuat Piko berbalik arah.',
      lebar: 5, tinggi: 3,
      piko: { x: 3, y: 1, arah: 'kanan' },
      tujuan: null,
      benda: [{ jenis: 'durian', x: 1, y: 1, ambil: true }],
      hiasan: [{ jenis: 'gabo', x: 0, y: 2 }],
      rintangan: [{ jenis: 'pohon', x: 4, y: 1 }, { jenis: 'pohon', x: 3, y: 0 }, { jenis: 'pohon', x: 3, y: 2 }],
      blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan', 'kk_ambil'],
      blokBaru: [],
      bintang3: 5,
      tujuanBelajar: 'Dua kali belok = berbalik arah'
    },
    {
      no: 9, judul: 'Panen Kopi Sumatra', jenis: 'Jalan',
      tujuanTeks: 'Ambil 3 biji kopi untuk Gabo. Gunakan maju, belok, dan tangan.',
      cerita: 'Kumpulkan tiga biji kopi untuk Gabo.',
      petunjuk: 'Ambil kopi yang paling dekat dulu, lalu belok menuju kopi berikutnya.',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 3, arah: 'atas' },
      tujuan: null,
      benda: [
        { jenis: 'kopi', x: 0, y: 1, ambil: true },
        { jenis: 'kopi', x: 2, y: 1, ambil: true },
        { jenis: 'kopi', x: 3, y: 3, ambil: true }
      ],
      hiasan: [{ jenis: 'gabo', x: 1, y: 3 }],
      rintangan: [{ jenis: 'pohon', x: 1, y: 2 }, { jenis: 'pohon', x: 2, y: 3 }],
      blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan', 'kk_ambil'],
      blokBaru: [],
      bintang3: 12,
      tujuanBelajar: 'Menggabungkan belok dan Ambil dalam program lebih panjang'
    },
    {
      no: 10, judul: 'Bos: Nyalakan Mercusuar Sumatra', jenis: 'Bos',
      tujuanTeks: 'Ambil 2 obor, jangan masuk sungai, lalu bawa Piko ke mercusuar di tepi Danau Toba.',
      cerita: 'Seberangi hutan, ambil dua obor, lalu nyalakan mercusuar di tepi Danau Toba!',
      petunjuk: 'Piko tidak bisa berenang. Lewati jembatan, ambil obor satu per satu, lalu menuju mercusuar.',
      lebar: 5, tinggi: 5,
      piko: { x: 0, y: 4, arah: 'atas' },
      tujuan: { x: 4, y: 0 },
      benda: [
        { jenis: 'obor', x: 0, y: 2, ambil: true },
        { jenis: 'obor', x: 3, y: 3, ambil: true },
        { jenis: 'mercusuar', x: 4, y: 0 }
      ],
      hiasan: [{ jenis: 'jembatan', x: 2, y: 2 }, { jenis: 'gabo', x: 1, y: 4 }],
      rintangan: [
        { jenis: 'sungai', x: 2, y: 0 }, { jenis: 'sungai', x: 2, y: 1 }, { jenis: 'sungai', x: 2, y: 3 }, { jenis: 'sungai', x: 2, y: 4 },
        { jenis: 'pohon', x: 1, y: 1 }, { jenis: 'pohon', x: 3, y: 1 }, { jenis: 'pohon', x: 1, y: 3 }
      ],
      blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan', 'kk_ambil'],
      blokBaru: [],
      bintang3: 16,
      tujuanBelajar: 'Menggabungkan semua konsep Dunia 1–2'
    }
  ]
};
