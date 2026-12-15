/* KidiKode — Kategori Menengah (9–11 th), Dunia 1: Pulau Kalimantan, Pengulangan bertingkat.
 * Piko punya arah hadap (seperti Dasar Dunia 2). Blok baru: ulangi N kali, yang bisa berisi ulangi lagi.
 * solusi = program rujukan (format mesin2) untuk uji otomatis; bintang3 = jumlah bloknya.
 */
window.KK = window.KK || {};

(function () {
  const M = function (t) { return { type: t }; };
  const maju = M('kk_maju'), bka = M('kk_belok_kanan'), bki = M('kk_belok_kiri'), ambil = M('kk_ambil'), kuas = M('kk_kuas');
  function ulangi(n, isi) { return { type: 'kk_ulangi', n: n, isi: isi }; }
  function pohon(daftar) { return daftar.map(function (p) { return { jenis: 'pohon', x: p[0], y: p[1] }; }); }
  function garis(x0, y0, x1, y1) {
    const h = [];
    for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) h.push([x, y]);
    return h;
  }
  function unik(daftar) {
    const s = {}; return daftar.filter(function (k) { const id = k.join(','); if (s[id]) return false; s[id] = 1; return true; });
  }
  function semuaKecuali(lebar, tinggi, jalan) {
    const j = {}; jalan.forEach(function (k) { j[k.join(',')] = 1; });
    const h = [];
    for (let y = 0; y < tinggi; y++) for (let x = 0; x < lebar; x++) if (!j[x + ',' + y]) h.push([x, y]);
    return h;
  }

  // Misi 9: jalan berkelok seperti sungai (baris 0, 2, 4, 6, 8 terbuka)
  const kelok = semuaKecuali(5, 9, unik([].concat(garis(0, 0, 4, 0), [[4, 1]], garis(0, 2, 4, 2), [[0, 3]], garis(0, 4, 4, 4), [[4, 5]], garis(0, 6, 4, 6), [[0, 7]], garis(0, 8, 4, 8))));

  KK.MENENGAH1 = {
    id: 'n1', no: 1,
    nama: 'Pulau Kalimantan', pulau: 'Kalimantan', konsep: 'Pengulangan bertingkat',
    sahabat: 'gabo', sahabatNama: 'Gabo si Orangutan',
    subjudul: 'Pengulangan bertingkat bersama Gabo di hutan Kalimantan',
    tema: 'kalimantan',
    titik: [[290, 200], [400, 140], [520, 110], [640, 120], [740, 200], [680, 300], [560, 300], [440, 350], [320, 330], [560, 420]],
    misi: [
      {
        no: 1, judul: 'Ulangi Langkah', jenis: 'Ulangi',
        tujuanTeks: 'Bawa Piko ke Gabo di ujung jalan. Pakai blok ulangi supaya programnya pendek.',
        cerita: 'Gabo menunggu di ujung jalan hutan. Daripada memasang maju enam kali, suruh Piko mengulanginya!',
        petunjuk: 'Masukkan blok maju ke DALAM blok ulangi, lalu ubah angkanya menjadi 6.',
        lebar: 7, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 6, y: 1 },
        benda: [], hiasan: [{ jenis: 'gabo', x: 6, y: 1 }, { jenis: 'anggrek', x: 2, y: 0 }, { jenis: 'anggrek', x: 4, y: 2 }],
        rintangan: pohon([[1, 0], [3, 0], [5, 0], [1, 2], [3, 2], [5, 2]]),
        blok: ['kk_maju', { type: 'kk_ulangi', n: 2 }], blokBaru: ['kk_ulangi'], wajibBlok: ['kk_ulangi'],
        solusi: [ulangi(6, [maju])], bintang3: 2
      },
      {
        no: 2, judul: 'Petik Durian', jenis: 'Ulangi',
        tujuanTeks: 'Ambil keenam durian di sepanjang jalan. Di dalam ulangi boleh ada lebih dari satu blok.',
        cerita: 'Durian matang berjajar rapi. Maju lalu ambil, maju lalu ambil... polanya berulang!',
        petunjuk: 'Di dalam ulangi pasang dua blok: maju, lalu ambil. Ulangi 6 kali.',
        lebar: 7, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: garis(1, 1, 6, 1).map(function (k) { return { jenis: 'durian', x: k[0], y: k[1], ambil: true }; }),
        hiasan: [], rintangan: pohon([[0, 0], [2, 0], [4, 0], [6, 0], [1, 2], [3, 2], [5, 2]]),
        blok: ['kk_maju', 'kk_ambil', { type: 'kk_ulangi', n: 2 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [ulangi(6, [maju, ambil])], bintang3: 3
      },
      {
        no: 3, judul: 'Ulangi di dalam Ulangi', jenis: 'Bertingkat',
        tujuanTeks: 'Warnai pagar kebun berbentuk persegi. Satu sisi = 3 langkah, dan ada 4 sisi.',
        cerita: 'Gabo ingin pagar kebunnya diwarnai motif Dayak. Satu sisi itu sebuah pola, dan sisinya ada empat!',
        petunjuk: 'Pegang kuas. Lalu ulangi 4 kali: (ulangi 3 kali maju), belok kanan. Ulangi boleh ada di dalam ulangi!',
        lebar: 4, tinggi: 4, piko: { x: 0, y: 0, arah: 'kanan' },
        pola: unik([].concat(garis(0, 0, 3, 0), garis(3, 0, 3, 3), garis(0, 3, 3, 3), garis(0, 0, 0, 3))),
        benda: [], hiasan: [{ jenis: 'gabo', x: 1, y: 1 }], rintangan: [],
        blok: ['kk_kuas', 'kk_maju', 'kk_belok_kanan', { type: 'kk_ulangi', n: 4 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [kuas, ulangi(4, [ulangi(3, [maju]), bka])], bintang3: 5
      },
      {
        no: 4, judul: 'Tangga Kayu Ulin', jenis: 'Ulangi',
        tujuanTeks: 'Naiki tangga kayu sampai ke rumah pohon Gabo. Satu anak tangga: maju, belok kanan, maju, belok kiri.',
        cerita: 'Rumah pohon Gabo tinggi sekali. Tangganya berundak-undak, setiap anak tangga sama bentuknya.',
        petunjuk: 'Cari satu anak tangga dulu: maju, belok kanan, maju, belok kiri. Lalu ulangi 5 kali.',
        lebar: 6, tinggi: 6, piko: { x: 0, y: 5, arah: 'atas' }, tujuan: { x: 5, y: 0 },
        benda: [], hiasan: [{ jenis: 'gabo', x: 5, y: 0 }],
        rintangan: pohon([[0, 3], [1, 5], [2, 5], [0, 2], [3, 4], [4, 3], [5, 2], [5, 1], [2, 0], [0, 0]]),
        blok: ['kk_maju', 'kk_belok_kanan', 'kk_belok_kiri', { type: 'kk_ulangi', n: 2 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [ulangi(5, [maju, bka, maju, bki])], bintang3: 5
      },
      {
        no: 5, judul: 'Dua Baris Durian', jenis: 'Bertingkat',
        tujuanTeks: 'Petik semua durian di baris atas dan baris bawah. Satu baris punya pola yang sama.',
        cerita: 'Kebun durian Gabo punya dua baris. Petik baris pertama, putar balik, lalu petik baris kedua!',
        petunjuk: 'Ulangi 2 kali: (ulangi 5 kali: maju, ambil), lalu belok kanan, maju 2 kali, belok kanan.',
        lebar: 6, tinggi: 3, piko: { x: 0, y: 0, arah: 'kanan' },
        benda: garis(1, 0, 5, 0).concat(garis(0, 2, 4, 2)).map(function (k) { return { jenis: 'durian', x: k[0], y: k[1], ambil: true }; }),
        hiasan: [], rintangan: pohon([[1, 1], [2, 1], [3, 1], [4, 1]]),
        blok: ['kk_maju', 'kk_ambil', 'kk_belok_kanan', { type: 'kk_ulangi', n: 2 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [ulangi(2, [ulangi(5, [maju, ambil]), bka, ulangi(2, [maju]), bka])], bintang3: 8
      },
      {
        no: 6, judul: 'Pagar yang Kebesaran', jenis: 'Debug',
        tujuanTeks: 'Program pagar ini salah satu angka. Perbaiki supaya Piko mewarnai pagar kecil 3 × 3.',
        cerita: 'Ups, Piko menabrak tepi kebun! Sepertinya ada angka yang terlalu besar di programnya.',
        petunjuk: 'Satu sisi pagar ini hanya 2 langkah, bukan 3. Ganti angka di ulangi yang berisi maju.',
        lebar: 3, tinggi: 3, piko: { x: 0, y: 0, arah: 'kanan' },
        pola: unik([].concat(garis(0, 0, 2, 0), garis(2, 0, 2, 2), garis(0, 2, 2, 2), garis(0, 0, 0, 2))),
        benda: [], hiasan: [{ jenis: 'anggrek', x: 1, y: 1 }], rintangan: [],
        blok: ['kk_kuas', 'kk_maju', 'kk_belok_kanan', { type: 'kk_ulangi', n: 4 }], blokBaru: [],
        programAwal: [kuas, ulangi(4, [ulangi(3, [maju]), bka])],
        solusi: [kuas, ulangi(4, [ulangi(2, [maju]), bka])], bintang3: 5
      },
      {
        no: 7, judul: 'Bintang Anggrek', jenis: 'Bertingkat',
        tujuanTeks: 'Warnai bintang anggrek: empat lengan dari tengah, setiap lengan 2 kotak. Piko harus kembali ke tengah sesudah tiap lengan.',
        cerita: 'Anggrek hitam Kalimantan berbentuk bintang. Gambar satu lengan, kembali ke tengah, lalu putar untuk lengan berikutnya.',
        petunjuk: 'Satu lengan: maju 2, putar balik (belok kanan 2 kali), maju 2, belok kiri. Ulangi untuk 4 lengan.',
        lebar: 5, tinggi: 5, piko: { x: 2, y: 2, arah: 'atas' },
        pola: unik([].concat(garis(2, 0, 2, 4), garis(0, 2, 4, 2))),
        benda: [], hiasan: [{ jenis: 'anggrek', x: 0, y: 0 }, { jenis: 'anggrek', x: 4, y: 4 }, { jenis: 'gabo', x: 4, y: 0 }], rintangan: [],
        blok: ['kk_kuas', 'kk_maju', 'kk_belok_kanan', 'kk_belok_kiri', { type: 'kk_ulangi', n: 2 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [kuas, ulangi(4, [ulangi(2, [maju]), bka, bka, ulangi(2, [maju]), bki])], bintang3: 9
      },
      {
        no: 8, judul: 'Koin Berselang', jenis: 'Ulangi',
        tujuanTeks: 'Ambil tiga koin yang letaknya berselang satu kotak.',
        cerita: 'Gabo menjatuhkan koin di jalan setapak, setiap dua langkah satu koin.',
        petunjuk: 'Di dalam ulangi: maju, maju, ambil. Ulangi 3 kali.',
        lebar: 7, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: [[2, 1], [4, 1], [6, 1]].map(function (k) { return { jenis: 'koin', x: k[0], y: k[1], ambil: true }; }),
        hiasan: [], rintangan: pohon([[1, 0], [3, 0], [5, 0], [0, 2], [2, 2], [4, 2], [6, 2]]),
        blok: ['kk_maju', 'kk_ambil', { type: 'kk_ulangi', n: 2 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [ulangi(3, [ulangi(2, [maju]), ambil])], bintang3: 4
      },
      {
        no: 9, judul: 'Sungai Berkelok', jenis: 'Bertingkat',
        tujuanTeks: 'Susuri jalan berkelok di tepi sungai sampai ke dermaga di pojok kiri bawah.',
        cerita: 'Jalan di tepi Sungai Mahakam berkelok-kelok. Satu kelokan kanan lalu satu kelokan kiri, terus begitu.',
        petunjuk: 'Temukan pola dua baris: ke kanan 4, turun 2, ke kiri 4, turun 2. Pola itu diulang 2 kali.',
        lebar: 5, tinggi: 9, piko: { x: 0, y: 0, arah: 'kanan' }, tujuan: { x: 0, y: 8 },
        benda: [], hiasan: [{ jenis: 'gabo', x: 0, y: 8 }], rintangan: pohon(kelok),
        blok: ['kk_maju', 'kk_belok_kanan', 'kk_belok_kiri', { type: 'kk_ulangi', n: 2 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [ulangi(2, [ulangi(4, [maju]), bka, ulangi(2, [maju]), bka, ulangi(4, [maju]), bki, ulangi(2, [maju]), bki])], bintang3: 13
      },
      {
        no: 10, judul: 'Bos: Jendela Rumah Betang', jenis: 'Bos',
        tujuanTeks: 'Warnai dua jendela rumah betang yang berdempetan. Satu jendela = persegi dengan sisi 2 langkah.',
        cerita: 'Rumah betang adalah rumah panjang suku Dayak. Bantu Gabo menghias dua jendelanya yang kembar!',
        petunjuk: 'Satu jendela: ulangi 4 kali (maju 2, belok kanan). Sesudah satu jendela, maju 2 ke jendela berikutnya. Semuanya diulang 2 kali.',
        lebar: 5, tinggi: 3, piko: { x: 0, y: 0, arah: 'kanan' },
        pola: unik([].concat(garis(0, 0, 4, 0), garis(0, 2, 4, 2), [[0, 1], [2, 1], [4, 1]])),
        benda: [], hiasan: [{ jenis: 'anggrek', x: 1, y: 1 }, { jenis: 'anggrek', x: 3, y: 1 }], rintangan: [],
        blok: ['kk_kuas', 'kk_maju', 'kk_belok_kanan', { type: 'kk_ulangi', n: 2 }], blokBaru: [], wajibBlok: ['kk_ulangi'],
        solusi: [kuas, ulangi(2, [ulangi(4, [ulangi(2, [maju]), bka]), ulangi(2, [maju])])], bintang3: 8
      }
    ]
  };
})();
