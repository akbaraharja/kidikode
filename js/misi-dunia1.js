/* KidiKode — Data misi Dunia 1 (Pulau Jawa: Urutan langkah), kategori Dasar.
 * Sumber: Kurikulum KidiKode Kategori Dasar (disetujui 9 Des 2026).
 *
 * Koordinat: x = kolom (0 = kiri), y = baris (0 = atas).
 * benda   : benda di peta. ambil:true berarti harus dipungut dengan blok Ambil.
 * rintangan: kubangan (Piko jadi kotor = gagal) atau pohon (Piko menabrak = gagal).
 * tujuan  : kotak tempat Piko harus berhenti di akhir program.
 * pola    : kotak yang harus diwarnai dengan Kuas (persis, tidak lebih tidak kurang).
 * blok    : blok yang tersedia di laci blok.
 * bintang3: jumlah blok maksimal untuk bintang ke-3.
 */
window.KK = window.KK || {};

KK.DUNIA1 = {
  id: 'd1',
  no: 1,
  nama: 'Pulau Jawa',
  pulau: 'Jawa',
  konsep: 'Urutan langkah',
  sahabat: 'cilo',
  sahabatNama: 'Cilo si Kancil',
  subjudul: 'Urutan langkah bersama Cilo si Kancil',
  tema: 'jawa',
  // posisi titik misi di peta (bingkai 1000 x 520)
  titik: [[90, 430], [190, 360], [300, 410], [400, 330], [500, 390], [600, 310], [700, 370], [790, 290], [880, 350], [930, 200]],
  misi: [
    {
      no: 1, judul: 'Langkah Pertama', jenis: 'Jalan',
      tujuanTeks: 'Bawa Piko ke rambutan. Pakai blok panah kanan.',
      cerita: 'Cilo lapar! Bawa Piko ke rambutan.',
      petunjuk: 'Pasang blok panah kanan di bawah Mulai, satu blok untuk satu langkah. Hitung kotaknya ya!',
      lebar: 5, tinggi: 3,
      piko: { x: 0, y: 1 },
      tujuan: { x: 3, y: 1 },
      benda: [{ jenis: 'rambutan', x: 3, y: 1 }],
      hiasan: [{ jenis: 'cilo', x: 4, y: 1 }, { jenis: 'pohon', x: 1, y: 0 }, { jenis: 'pohon', x: 3, y: 2 }],
      rintangan: [],
      blok: ['kk_kanan'],
      blokBaru: ['kk_kanan'],
      bintang3: 3,
      tujuanBelajar: 'Menyeret blok ke bawah Mulai dan menekan Jalankan'
    },
    {
      no: 2, judul: 'Naik ke Bukit', jenis: 'Jalan',
      tujuanTeks: 'Bawa Piko naik ke rambutan di atas bukit. Jalan ke kanan, lalu ke atas.',
      cerita: 'Rambutannya di atas bukit. Ayo naik!',
      petunjuk: 'Jalan ke kanan dulu, baru naik ke atas.',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 3 },
      tujuan: { x: 2, y: 1 },
      benda: [{ jenis: 'rambutan', x: 2, y: 1 }],
      hiasan: [{ jenis: 'bukit', x: 2, y: 1 }, { jenis: 'bukit', x: 3, y: 1 }, { jenis: 'bukit', x: 2, y: 0 }, { jenis: 'bukit', x: 3, y: 0 }, { jenis: 'cilo', x: 3, y: 2 }],
      rintangan: [{ jenis: 'pohon', x: 0, y: 1 }, { jenis: 'pohon', x: 1, y: 1 }],
      blok: ['kk_kanan', 'kk_atas'],
      blokBaru: ['kk_atas'],
      bintang3: 4,
      tujuanBelajar: 'Dua jenis perintah dalam satu urutan'
    },
    {
      no: 3, judul: 'Turun ke Sawah', jenis: 'Jalan',
      tujuanTeks: 'Antar Piko ke Pak Tani di sawah. Hindari pohon.',
      cerita: 'Pak Tani menunggu di sawah. Antar Piko ke sana!',
      petunjuk: 'Kanan satu kali, lalu turun ke bawah tiga kali, lalu kanan lagi.',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 0 },
      tujuan: { x: 2, y: 3 },
      benda: [{ jenis: 'pakTani', x: 2, y: 3 }],
      hiasan: [{ jenis: 'sawah', x: 3, y: 3 }, { jenis: 'sawah', x: 3, y: 2 }, { jenis: 'sawah', x: 1, y: 3 }],
      rintangan: [{ jenis: 'pohon', x: 0, y: 2 }, { jenis: 'pohon', x: 2, y: 1 }, { jenis: 'pohon', x: 2, y: 0 }],
      blok: ['kk_kanan', 'kk_atas', 'kk_bawah'],
      blokBaru: ['kk_bawah'],
      bintang3: 5,
      tujuanBelajar: 'Memilih blok yang tepat dari beberapa pilihan'
    },
    {
      no: 4, judul: 'Pulang ke Rumah Cilo', jenis: 'Jalan',
      tujuanTeks: 'Bawa Piko ke rumah joglo Cilo. Pakai panah kiri dan atas.',
      cerita: 'Antar Cilo pulang ke rumah joglo.',
      petunjuk: 'Rumah Cilo ada di sebelah kiri. Pakai panah kiri, lalu naik satu kali.',
      lebar: 4, tinggi: 3,
      piko: { x: 3, y: 2 },
      tujuan: { x: 0, y: 1 },
      benda: [{ jenis: 'joglo', x: 0, y: 1 }],
      hiasan: [{ jenis: 'cilo', x: 3, y: 1 }, { jenis: 'pohon', x: 0, y: 0 }],
      rintangan: [{ jenis: 'pohon', x: 1, y: 1 }],
      blok: ['kk_kanan', 'kk_atas', 'kk_bawah', 'kk_kiri'],
      blokBaru: ['kk_kiri'],
      bintang3: 4,
      tujuanBelajar: 'Menguasai keempat arah'
    },
    {
      no: 5, judul: 'Langkah Tertukar', jenis: 'Debug',
      tujuanTeks: 'Program Piko salah urutan. Pindahkan satu blok supaya Piko sampai ke Cilo tanpa menabrak pohon.',
      cerita: 'Aduh, langkah Piko tertukar! Pindahkan satu blok supaya Piko sampai ke Cilo.',
      petunjuk: 'Tekan Jalankan dan lihat di mana Piko menabrak. Blok mana yang harus dipindah?',
      lebar: 4, tinggi: 3,
      piko: { x: 0, y: 0 },
      tujuan: { x: 3, y: 2 },
      benda: [{ jenis: 'cilo', x: 3, y: 2 }],
      hiasan: [],
      rintangan: [{ jenis: 'pohon', x: 1, y: 1 }, { jenis: 'pohon', x: 3, y: 1 }, { jenis: 'pohon', x: 0, y: 2 }],
      blok: ['kk_kanan', 'kk_atas', 'kk_bawah', 'kk_kiri'],
      blokBaru: [],
      // Program awal yang salah: blok ke-2 dan ke-3 tertukar (seharusnya kanan, kanan, bawah, bawah, kanan)
      programAwal: ['kk_kanan', 'kk_bawah', 'kk_kanan', 'kk_bawah', 'kk_kanan'],
      bintang3: 5,
      tujuanBelajar: 'Urutan menentukan hasil; membaca program sebelum menjalankan'
    },
    {
      no: 6, judul: 'Panen Rambutan', jenis: 'Jalan',
      tujuanTeks: 'Petik 2 rambutan dengan blok tangan, lalu bawa Piko ke keranjang.',
      cerita: 'Petik dua rambutan, lalu bawa ke keranjang.',
      petunjuk: 'Saat Piko berdiri di atas rambutan, pasang blok tangan untuk memetiknya.',
      lebar: 5, tinggi: 3,
      piko: { x: 0, y: 1 },
      tujuan: { x: 4, y: 0 },
      benda: [
        { jenis: 'rambutan', x: 2, y: 1, ambil: true },
        { jenis: 'rambutan', x: 2, y: 0, ambil: true },
        { jenis: 'keranjang', x: 4, y: 0 }
      ],
      hiasan: [{ jenis: 'cilo', x: 4, y: 2 }, { jenis: 'pohon', x: 0, y: 2 }],
      rintangan: [],
      blok: ['kk_kanan', 'kk_atas', 'kk_bawah', 'kk_kiri', 'kk_ambil'],
      blokBaru: ['kk_ambil'],
      bintang3: 7,
      tujuanBelajar: 'Perintah aksi selain gerak; Ambil harus di tempat yang tepat'
    },
    {
      no: 7, judul: 'Melukis Batik', jenis: 'Kuas',
      tujuanTeks: 'Pasang blok kuas, lalu warnai semua 6 kotak bertitik. Jangan warnai kotak lain.',
      cerita: 'Bantu Cilo melukis kain batik. Warnai semua kotak bertitik!',
      petunjuk: 'Pasang blok kuas paling atas. Setelah itu, setiap kotak yang Piko lewati akan berwarna.',
      lebar: 4, tinggi: 3,
      piko: { x: 0, y: 0 },
      tujuan: null,
      benda: [],
      hiasan: [{ jenis: 'cilo', x: 3, y: 2 }],
      rintangan: [],
      pola: [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]],
      blok: ['kk_kuas', 'kk_kanan', 'kk_atas', 'kk_bawah', 'kk_kiri'],
      blokBaru: ['kk_kuas'],
      bintang3: 6,
      tujuanBelajar: 'Program bisa menghasilkan gambar; mencocokkan pola'
    },
    {
      no: 8, judul: 'Hindari Kubangan', jenis: 'Jalan',
      tujuanTeks: 'Bawa Piko ke Cilo tanpa masuk kubangan lumpur. Cari jalan terpendek.',
      cerita: 'Jangan sampai Piko kotor! Cari jalan ke Cilo tanpa masuk kubangan.',
      petunjuk: 'Ada jalan yang pendek di pinggir. Coba lewat atas dulu.',
      lebar: 4, tinggi: 4,
      piko: { x: 0, y: 0 },
      tujuan: { x: 3, y: 3 },
      benda: [{ jenis: 'cilo', x: 3, y: 3 }],
      hiasan: [],
      rintangan: [{ jenis: 'kubangan', x: 1, y: 1 }, { jenis: 'kubangan', x: 2, y: 2 }, { jenis: 'kubangan', x: 1, y: 3 }],
      blok: ['kk_kanan', 'kk_atas', 'kk_bawah', 'kk_kiri'],
      blokBaru: [],
      bintang3: 6,
      tujuanBelajar: 'Merencanakan jalan; memilih jalan terpendek'
    },
    {
      no: 9, judul: 'Membuat Teh untuk Cilo', jenis: 'Teka-teki urutan',
      tujuanTeks: 'Susun 4 kartu langkah membuat teh dengan urutan yang benar.',
      cerita: 'Cilo mau teh. Urutkan langkahnya!',
      petunjuk: 'Pertama ambil gelas dulu. Teh dan air masuk ke gelas, baru diaduk.',
      urutan: ['kk_kartu_gelas', 'kk_kartu_teh', 'kk_kartu_air', 'kk_kartu_aduk'],
      urutanLain: [['kk_kartu_gelas', 'kk_kartu_air', 'kk_kartu_teh', 'kk_kartu_aduk']],
      blok: ['kk_kartu_aduk', 'kk_kartu_air', 'kk_kartu_gelas', 'kk_kartu_teh'],
      blokBaru: ['kk_kartu_gelas', 'kk_kartu_teh', 'kk_kartu_air', 'kk_kartu_aduk'],
      bintang3: 4,
      tujuanBelajar: 'Urutan langkah ada di kehidupan sehari-hari'
    },
    {
      no: 10, judul: 'Bos: Nyalakan Mercusuar Jawa', jenis: 'Bos',
      tujuanTeks: 'Ambil 3 batu cahaya, hindari kubangan, lalu bawa Piko ke mercusuar.',
      cerita: 'Kumpulkan tiga batu cahaya, lalu nyalakan mercusuar!',
      petunjuk: 'Ambil batu cahaya satu per satu. Hindari kubangan, lalu pergi ke mercusuar di pojok.',
      lebar: 5, tinggi: 5,
      piko: { x: 0, y: 4 },
      tujuan: { x: 4, y: 0 },
      benda: [
        { jenis: 'batu', x: 0, y: 1, ambil: true },
        { jenis: 'batu', x: 2, y: 2, ambil: true },
        { jenis: 'batu', x: 4, y: 3, ambil: true },
        { jenis: 'mercusuar', x: 4, y: 0 }
      ],
      hiasan: [{ jenis: 'cilo', x: 1, y: 4 }],
      rintangan: [
        { jenis: 'kubangan', x: 1, y: 2 }, { jenis: 'kubangan', x: 3, y: 2 },
        { jenis: 'kubangan', x: 2, y: 0 }, { jenis: 'kubangan', x: 3, y: 4 }
      ],
      blok: ['kk_kanan', 'kk_atas', 'kk_bawah', 'kk_kiri', 'kk_ambil'],
      blokBaru: [],
      bintang3: 15, // kurikulum memperkirakan 14; jalan terpendek di peta ini 15 blok
      tujuanBelajar: 'Menggabungkan arah, Ambil, dan perencanaan jalan'
    }
  ]
};
