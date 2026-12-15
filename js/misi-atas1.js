/* KidiKode — Kategori Atas (12–14 th), Dunia 1: Pulau Bali, Variabel dan operasi.
 * Piko menyimpan angka di variabel (kotak bernama), menghitung, lalu mengatakan hasilnya.
 * Tombol "Lihat kode" menampilkan program yang sama dalam bahasa Python.
 */
window.KK = window.KK || {};

(function () {
  const M = function (t) { return { type: t }; };
  const maju = M('kk_maju'), ambil = M('kk_ambil');
  const angka = function (n) { return { type: 'kk_angka', n: n }; };
  const v = function (nama) { return { type: 'kk_var', var: nama }; };
  const hitung = function (a, op, b) { return { type: 'kk_hitung', op: op, a: a, b: b }; };
  const banding = function (a, op, b) { return { type: 'kk_banding', op: op, a: a, b: b }; };
  const atur = function (nama, nilai) { return { type: 'kk_atur', var: nama, nilai: nilai }; };
  const tambah = function (nama, nilai) { return { type: 'kk_ubah', var: nama, nilai: nilai }; };
  const katakan = function (nilai) { return { type: 'kk_katakan', nilai: nilai }; };
  const ulangi = function (n, isi) { return { type: 'kk_ulangi', n: n, isi: isi }; };
  function benda(jenis, daftar) { return daftar.map(function (p) { return { jenis: jenis, x: p[0], y: p[1], ambil: true, nilai: p[2] }; }); }

  // Panggung kecil untuk misi hitungan: Piko berdiri di depan warung
  const warung = { lebar: 5, tinggi: 3, piko: { x: 2, y: 1, arah: 'kanan' }, benda: [], rintangan: [],
    hiasan: [{ jenis: 'cilo', x: 4, y: 1 }, { jenis: 'celengan', x: 0, y: 0 }, { jenis: 'anggrek', x: 0, y: 2 }] };
  function misiHitung(isi) { return Object.assign({}, warung, isi); }

  KK.ATAS1 = {
    id: 'a1', no: 1,
    nama: 'Pulau Bali', pulau: 'Bali', konsep: 'Variabel dan operasi',
    sahabat: 'cilo', sahabatNama: 'Cilo si Kancil',
    subjudul: 'Variabel dan hitungan: kalkulator uang jajan bersama Cilo di Bali',
    tema: 'bali',
    titik: [[180, 230], [280, 175], [390, 150], [500, 160], [610, 185], [700, 240], [610, 300], [500, 330], [390, 360], [520, 430]],
    misi: [
      misiHitung({
        no: 1, judul: 'Kotak Bernama', jenis: 'Variabel',
        tujuanTeks: 'Buat variabel koin dan isi dengan angka 5.',
        cerita: 'Variabel itu seperti kotak yang diberi nama. Cilo ingin Piko menyimpan angka 5 di kotak bernama koin.',
        petunjuk: 'Pasang blok "atur koin menjadi", lalu ketik angka 5 di lubangnya.',
        variabel: ['koin'], cek: { var: { koin: 5 } },
        blok: ['kk_atur'], blokBaru: ['kk_atur'],
        solusi: [atur('koin', angka(5))], bintang3: 1
      }),
      {
        no: 2, judul: 'Hitung Bunga', jenis: 'Variabel',
        tujuanTeks: 'Petik bunga kamboja di jalan. Variabel bunga bertambah sendiri. Lalu katakan isi variabel bunga.',
        cerita: 'Setiap bunga yang dipetik Piko otomatis dicatat di variabel bunga. Banyaknya bunga berbeda di tiap peta!',
        petunjuk: 'Ulangi 5 kali: maju, jika ada benda ambil. Lalu "katakan" dengan blok variabel bunga di dalamnya.',
        lebar: 6, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: benda('anggrek', [[1, 1], [3, 1], [4, 1]]), hiasan: [], rintangan: [],
        variabel: ['bunga'], nilaiAwal: { bunga: 0 }, hitungAmbil: 'bunga', cek: { katakan: [3] },
        varian: [{ benda: benda('anggrek', [[2, 1], [5, 1]]), cek: { katakan: [2] } }, { benda: benda('anggrek', [[1, 1], [2, 1], [3, 1], [5, 1]]), cek: { katakan: [4] } }],
        sensor: ['adaBenda'],
        blok: ['kk_maju', 'kk_ambil', { type: 'kk_ulangi', n: 5 }, { type: 'kk_jika', sensor: 'adaBenda' }, 'kk_katakan', { type: 'kk_var', var: 'bunga' }], blokBaru: ['kk_katakan', 'kk_var'],
        solusi: [ulangi(5, [maju, { type: 'kk_jika', sensor: 'adaBenda', isi: [ambil] }]), katakan(v('bunga'))], bintang3: 6
      },
      misiHitung({
        no: 3, judul: 'Uang Jajan Seminggu', jenis: 'Variabel',
        tujuanTeks: 'Uang jajan Piko Rp5.000 setiap hari sekolah. Hitung uang jajan untuk 5 hari, lalu katakan hasilnya.',
        cerita: 'Piko ingin tahu berapa uang jajannya dalam seminggu sekolah. Tiap hari bertambah 5.000.',
        petunjuk: 'Atur uang menjadi 0. Ulangi 5 kali: tambah uang sebesar 5000. Lalu katakan uang.',
        variabel: ['uang'], cek: { var: { uang: 25000 }, katakan: [25000] },
        blok: ['kk_atur', { type: 'kk_ubah', nilai: 1000 }, { type: 'kk_ulangi', n: 2 }, 'kk_katakan', 'kk_var'], blokBaru: ['kk_ubah'],
        solusi: [atur('uang', angka(0)), ulangi(5, [tambah('uang', angka(5000))]), katakan(v('uang'))], bintang3: 5
      }),
      misiHitung({
        no: 4, judul: 'Tiket Tari Kecak', jenis: 'Operasi',
        tujuanTeks: 'Satu tiket tari kecak Rp15.000. Piko membeli 3 tiket. Simpan totalnya di variabel total, lalu katakan.',
        cerita: 'Piko, Cilo, dan Gabo mau menonton tari kecak di Uluwatu. Berapa uang yang harus dibayar?',
        petunjuk: 'Atur total menjadi (3 × 15000). Pakai blok hitung dan pilih tanda ×. Lalu katakan total.',
        variabel: ['total'], cek: { var: { total: 45000 }, katakan: [45000] },
        blok: ['kk_atur', { type: 'kk_hitung', fields: { OP: '×' } }, 'kk_katakan', 'kk_var'], blokBaru: ['kk_hitung'],
        solusi: [atur('total', hitung(angka(3), '×', angka(15000))), katakan(v('total'))], bintang3: 4
      }),
      {
        no: 5, judul: 'Koin di Pantai Kuta', jenis: 'Variabel',
        tujuanTeks: 'Kumpulkan semua koin. Nilai koinnya berbeda-beda dan dicatat di variabel uang. Lalu katakan uang.',
        cerita: 'Di Pantai Kuta ada koin 500 dan 1.000 terselip di pasir. Nilainya berbeda di tiap peta, jadi jangan tebak, pakai variabel!',
        petunjuk: 'Ulangi 5 kali: maju, ambil. Lalu katakan variabel uang.',
        lebar: 6, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: benda('koin', [[1, 1, 500], [2, 1, 1000], [3, 1, 500], [4, 1, 1000], [5, 1, 1000]]), hiasan: [], rintangan: [],
        variabel: ['uang'], nilaiAwal: { uang: 0 }, hitungAmbil: 'uang', cek: { katakan: [4000] },
        varian: [{ benda: benda('koin', [[1, 1, 1000], [2, 1, 1000], [3, 1, 1000], [4, 1, 500], [5, 1, 1000]]), cek: { katakan: [4500] } }],
        blok: ['kk_maju', 'kk_ambil', { type: 'kk_ulangi', n: 2 }, 'kk_katakan', 'kk_var'], blokBaru: [],
        solusi: [ulangi(5, [maju, ambil]), katakan(v('uang'))], bintang3: 5
      },
      misiHitung({
        no: 6, judul: 'Sisa Uang yang Aneh', jenis: 'Debug',
        tujuanTeks: 'Piko punya Rp10.000 lalu membeli 3 kue @Rp2.000. Program ini malah membuat uangnya bertambah! Perbaiki supaya sisa uang benar.',
        cerita: 'Kok uang Piko jadi Rp16.000 setelah jajan? Pasti ada yang salah dengan programnya.',
        petunjuk: 'Membeli berarti uang berkurang. Ubah angka 2000 menjadi -2000 (pakai tanda minus).',
        variabel: ['uang'], cek: { var: { uang: 4000 }, katakan: [4000] },
        blok: ['kk_atur', 'kk_ubah', { type: 'kk_ulangi', n: 3 }, 'kk_katakan', 'kk_var'], blokBaru: [],
        programAwal: [atur('uang', angka(10000)), ulangi(3, [tambah('uang', angka(2000))]), katakan(v('uang'))],
        solusi: [atur('uang', angka(10000)), ulangi(3, [tambah('uang', angka(-2000))]), katakan(v('uang'))], bintang3: 5
      }),
      misiHitung({
        no: 7, judul: 'Bagi Rata Jaje', jenis: 'Operasi',
        tujuanTeks: 'Ada 12 jaje (kue Bali) untuk 4 anak. Simpan 12 di variabel kue dan 4 di variabel anak, lalu katakan kue : anak.',
        cerita: 'Ibu Cilo membawa jaje untuk dibagi rata. Berapa kue yang didapat setiap anak?',
        petunjuk: 'Atur kue menjadi 12, atur anak menjadi 4. Lalu katakan (kue : anak) memakai blok hitung dengan tanda :.',
        variabel: ['kue', 'anak'], cek: { katakan: [3] },
        blok: ['kk_atur', { type: 'kk_hitung', fields: { OP: ':' } }, 'kk_katakan', 'kk_var'], blokBaru: [],
        wajibBlok: ['kk_var'],
        solusi: [atur('kue', angka(12)), atur('anak', angka(4)), katakan(hitung(v('kue'), ':', v('anak')))], bintang3: 6
      }),
      misiHitung({
        no: 8, judul: 'Cukup untuk Tiket?', jenis: 'Operasi',
        tujuanTeks: 'Tiket masuk Rp10.000. Jika uang ≥ 10000, kurangi uang sebesar 10000. Lalu katakan uang. Isi dompet berbeda di tiap peta!',
        cerita: 'Piko mau masuk ke Pura Tanah Lot, tapi isi dompetnya kadang cukup, kadang tidak.',
        petunjuk: 'Pakai "jika … maka" dengan blok bandingkan (uang ≥ 10000). Di dalamnya: tambah uang sebesar -10000. Lalu katakan uang.',
        variabel: ['uang'], nilaiAwal: { uang: 15000 }, cek: { var: { uang: 5000 }, katakan: [5000] },
        varian: [{ nilaiAwal: { uang: 8000 }, cek: { var: { uang: 8000 }, katakan: [8000] } }, { nilaiAwal: { uang: 10000 }, cek: { var: { uang: 0 }, katakan: [0] } }],
        blok: ['kk_jikav', { type: 'kk_banding', fields: { OP: '≥' } }, 'kk_ubah', 'kk_katakan', 'kk_var'], blokBaru: ['kk_jikav', 'kk_banding'],
        solusi: [{ type: 'kk_jikav', kond: banding(v('uang'), '≥', angka(10000)), isi: [tambah('uang', angka(-10000))] }, katakan(v('uang'))], bintang3: 6
      }),
      misiHitung({
        no: 9, judul: 'Celengan Bertingkat', jenis: 'Operasi',
        tujuanTeks: 'Hari ke-1 Piko menabung Rp1.000, hari ke-2 Rp2.000, dan seterusnya sampai hari ke-5. Katakan total tabungannya.',
        cerita: 'Piko menabung makin rajin: setiap hari tabungannya naik seribu dari hari sebelumnya.',
        petunjuk: 'Atur hari 0 dan tabungan 0. Ulangi 5 kali: tambah hari 1, lalu tambah tabungan sebesar (hari × 1000). Terakhir katakan tabungan.',
        variabel: ['hari', 'tabungan'], cek: { katakan: [15000] },
        blok: ['kk_atur', 'kk_ubah', { type: 'kk_ulangi', n: 5 }, { type: 'kk_hitung', fields: { OP: '×' } }, 'kk_katakan', 'kk_var'], blokBaru: [],
        solusi: [atur('hari', angka(0)), atur('tabungan', angka(0)), ulangi(5, [tambah('hari', angka(1)), tambah('tabungan', hitung(v('hari'), '×', angka(1000)))]), katakan(v('tabungan'))], bintang3: 9
      }),
      {
        no: 10, judul: 'Bos: Belanja di Pasar Ubud', jenis: 'Bos',
        tujuanTeks: 'Piko membawa Rp20.000. Ambil semua barang. Harganya dicatat di variabel belanja. Katakan sisa uang: uang - belanja.',
        cerita: 'Pasar seni Ubud ramai! Piko membeli oleh-oleh untuk teman-temannya. Harga barang berbeda di tiap peta.',
        petunjuk: 'Ulangi 5 kali: maju, ambil. Lalu katakan (uang - belanja) memakai blok hitung dengan tanda -.',
        lebar: 6, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: benda('koin', [[1, 1, 2000], [2, 1, 3000], [3, 1, 1000], [4, 1, 5000], [5, 1, 2000]]), hiasan: [{ jenis: 'cilo', x: 5, y: 0 }], rintangan: [],
        variabel: ['uang', 'belanja'], nilaiAwal: { uang: 20000, belanja: 0 }, hitungAmbil: 'belanja', cek: { katakan: [7000] },
        varian: [{ benda: benda('koin', [[1, 1, 4000], [2, 1, 4000], [3, 1, 2000], [4, 1, 1000], [5, 1, 3000]]), cek: { katakan: [6000] } }],
        blok: ['kk_maju', 'kk_ambil', { type: 'kk_ulangi', n: 2 }, { type: 'kk_hitung', fields: { OP: '-' } }, 'kk_katakan', 'kk_var'], blokBaru: [],
        solusi: [ulangi(5, [maju, ambil]), katakan(hitung(v('uang'), '-', v('belanja')))], bintang3: 7
      }
    ]
  };
})();
