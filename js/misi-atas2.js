/* KidiKode — Kategori Atas (12–14 th), Dunia 2: Pulau Papua, Pengulangan bersyarat ("selama").
 * Blok "selama" mengulang terus selama syaratnya benar, jadi panjang jalan atau isi baterai boleh berbeda di tiap peta.
 */
window.KK = window.KK || {};

(function () {
  const M = function (t) { return { type: t }; };
  const maju = M('kk_maju'), ambil = M('kk_ambil'), lompat = M('kk_lompat'), bki = M('kk_belok_kiri'), bka = M('kk_belok_kanan');
  const angka = function (n) { return { type: 'kk_angka', n: n }; };
  const v = function (nama) { return { type: 'kk_var', var: nama }; };
  const banding = function (a, op, b) { return { type: 'kk_banding', op: op, a: a, b: b }; };
  const sensor = function (s) { return { type: 'kk_sensor', sensor: s }; };
  const bukan = function (a) { return { type: 'kk_bukan', a: a }; };
  const atur = function (nama, nilai) { return { type: 'kk_atur', var: nama, nilai: nilai }; };
  const tambah = function (nama, nilai) { return { type: 'kk_ubah', var: nama, nilai: nilai }; };
  const katakan = function (nilai) { return { type: 'kk_katakan', nilai: nilai }; };
  const selama = function (kond, isi) { return { type: 'kk_selama', kond: kond, isi: isi }; };
  const jika = function (s, isi) { return { type: 'kk_jika', sensor: s, isi: isi }; };
  const jikaLain = function (s, isi, lain) { return { type: 'kk_jika_lain', sensor: s, isi: isi, lain: lain }; };
  function pohon(daftar) { return daftar.map(function (p) { return { jenis: 'pohon', x: p[0], y: p[1] }; }); }
  function batu(daftar) { return daftar.map(function (p) { return { jenis: 'batuBesar', x: p[0], y: p[1] }; }); }
  function benda(jenis, daftar) { return daftar.map(function (p) { return { jenis: jenis, x: p[0], y: p[1], ambil: true }; }); }
  function semuaKecuali(lebar, tinggi, jalan) {
    const j = {}; jalan.forEach(function (k) { j[k.join(',')] = 1; });
    const h = [];
    for (let y = 0; y < tinggi; y++) for (let x = 0; x < lebar; x++) if (!j[x + ',' + y]) h.push([x, y]);
    return h;
  }
  function jalur(titik) {
    const h = [titik[0]];
    for (let i = 1; i < titik.length; i++) {
      let x = titik[i - 1][0], y = titik[i - 1][1]; const tx = titik[i][0], ty = titik[i][1];
      while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); h.push([x, y]); }
    }
    return h;
  }
  // Lorong lurus sepanjang n kotak: sisa baris ditutup pohon
  function lorong(n, lebar) { return pohon(semuaKecuali(lebar, 3, jalur([[0, 1], [n - 1, 1]]))); }

  const markas = { lebar: 5, tinggi: 3, piko: { x: 1, y: 1, arah: 'kanan' }, benda: [], rintangan: [],
    hiasan: [{ jenis: 'baterai', x: 2, y: 1 }, { jenis: 'gabo', x: 4, y: 1 }] };
  function misiMarkas(isi) { return Object.assign({}, markas, isi); }

  const jalanA = jalur([[0, 0], [3, 0], [3, 2], [1, 2], [1, 4], [5, 4]]);
  const jalanB = jalur([[0, 0], [5, 0], [5, 3], [2, 3]]);
  const jalanC = jalur([[0, 0], [1, 0], [1, 4], [4, 4], [4, 1]]);

  KK.ATAS2 = {
    id: 'a2', no: 2,
    nama: 'Pulau Papua', pulau: 'Papua', konsep: 'Pengulangan bersyarat',
    sahabat: 'gabo', sahabatNama: 'Gabo si Orangutan',
    subjudul: 'Selama … ulangi: Piko bekerja sampai tugasnya selesai bersama Gabo di Papua',
    tema: 'papua',
    titik: [[150, 210], [260, 170], [380, 165], [500, 190], [620, 215], [730, 250], [650, 330], [530, 345], [410, 330], [740, 410]],
    misi: [
      {
        no: 1, judul: 'Selama Jalan Kosong', jenis: 'Selama',
        tujuanTeks: 'Jalan terus selama jalan di depan kosong. Panjang jalannya berbeda di tiap peta!',
        cerita: 'Lembah Baliem diselimuti kabut, Piko tidak tahu seberapa jauh jalannya. Blok selama membuat Piko berjalan sampai jalannya habis.',
        petunjuk: 'Pasang "selama … ulangi", isi syaratnya dengan "jalan di depan kosong", dan di dalamnya pasang maju.',
        lebar: 8, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 5, y: 1 },
        benda: [], hiasan: [{ jenis: 'gabo', x: 6, y: 0 }], rintangan: lorong(6, 8),
        varian: [{ rintangan: lorong(8, 8), tujuan: { x: 7, y: 1 } }, { rintangan: lorong(3, 8), tujuan: { x: 2, y: 1 } }],
        sensor: ['depanKosong'],
        blok: ['kk_maju', 'kk_selama', { type: 'kk_sensor', sensor: 'depanKosong' }], blokBaru: ['kk_selama', 'kk_sensor'], wajibBlok: ['kk_selama'],
        solusi: [selama(sensor('depanKosong'), [maju])], bintang3: 3
      },
      {
        no: 2, judul: 'Sampai di Honai', jenis: 'Selama',
        tujuanTeks: 'Berjalanlah selama Piko BELUM sampai di honai. Letak honainya berbeda di tiap peta.',
        cerita: 'Honai adalah rumah bulat suku Dani. Kali ini jalannya panjang, tapi Piko harus berhenti tepat di depan honai.',
        petunjuk: 'Pakai blok "bukan": selama bukan (sudah sampai tujuan), maju.',
        lebar: 8, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 4, y: 1 },
        benda: [], hiasan: [], rintangan: lorong(8, 8),
        varian: [{ tujuan: { x: 6, y: 1 } }, { tujuan: { x: 2, y: 1 } }],
        sensor: ['sampai', 'depanKosong'],
        blok: ['kk_maju', 'kk_selama', 'kk_bukan', { type: 'kk_sensor', sensor: 'sampai' }], blokBaru: ['kk_bukan'], wajibBlok: ['kk_selama'],
        solusi: [selama(bukan(sensor('sampai')), [maju])], bintang3: 4
      },
      misiMarkas({
        no: 3, judul: 'Isi Baterai', jenis: 'Selama',
        tujuanTeks: 'Isi baterai Piko sampai penuh (100). Selama baterai < 100, tambah baterai 10. Isi awalnya berbeda di tiap peta.',
        cerita: 'Piko kelelahan setelah mendaki Puncak Jaya. Baterainya harus diisi, tapi jangan sampai lebih dari 100!',
        petunjuk: 'Selama (baterai < 100) ulangi: tambah baterai sebesar 10.',
        variabel: ['baterai'], nilaiAwal: { baterai: 20 }, cek: { var: { baterai: 100 } },
        varian: [{ nilaiAwal: { baterai: 60 } }, { nilaiAwal: { baterai: 100 } }],
        blok: ['kk_selama', { type: 'kk_banding', fields: { OP: '<' }, b: 100 }, { type: 'kk_ubah', nilai: 10 }, 'kk_var'], blokBaru: [], wajibBlok: ['kk_selama'],
        solusi: [selama(banding(v('baterai'), '<', angka(100)), [tambah('baterai', angka(10))])], bintang3: 4
      }),
      {
        no: 4, judul: 'Petik Matoa', jenis: 'Selama',
        tujuanTeks: 'Berjalan sampai ujung jalan sambil memetik semua buah matoa. Panjang jalan dan letak buahnya berbeda di tiap peta.',
        cerita: 'Matoa adalah buah manis khas Papua. Pohonnya berjajar di tepi jalan, tapi buahnya jatuh di mana-mana.',
        petunjuk: 'Selama jalan di depan kosong: maju, lalu jika ada benda di sini, ambil.',
        lebar: 8, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: benda('rambutan', [[2, 1], [3, 1], [6, 1]]), hiasan: [], rintangan: lorong(7, 8),
        varian: [{ benda: benda('rambutan', [[1, 1], [4, 1]]), rintangan: lorong(5, 8) }, { benda: benda('rambutan', [[5, 1], [7, 1]]), rintangan: lorong(8, 8) }],
        sensor: ['depanKosong', 'adaBenda'],
        blok: ['kk_maju', 'kk_ambil', 'kk_selama', { type: 'kk_sensor', sensor: 'depanKosong' }, { type: 'kk_jika', sensor: 'adaBenda' }], blokBaru: [],
        solusi: [selama(sensor('depanKosong'), [maju, jika('adaBenda', [ambil])])], bintang3: 5
      },
      {
        no: 5, judul: 'Hitung Langkah', jenis: 'Selama',
        tujuanTeks: 'Berjalan sampai ujung jalan sambil menghitung langkah di variabel langkah. Lalu katakan berapa langkahnya.',
        cerita: 'Gabo penasaran, seberapa panjang jembatan gantung di hutan ini? Piko akan menghitungnya sambil berjalan.',
        petunjuk: 'Atur langkah menjadi 0. Selama jalan di depan kosong: maju, tambah langkah 1. Terakhir katakan langkah.',
        lebar: 8, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: [], hiasan: [], rintangan: lorong(6, 8),
        variabel: ['langkah'], cek: { katakan: [5] },
        varian: [{ rintangan: lorong(8, 8), cek: { katakan: [7] } }, { rintangan: lorong(4, 8), cek: { katakan: [3] } }],
        sensor: ['depanKosong'],
        blok: ['kk_maju', 'kk_selama', { type: 'kk_sensor', sensor: 'depanKosong' }, 'kk_atur', 'kk_ubah', 'kk_katakan', 'kk_var'], blokBaru: [],
        solusi: [atur('langkah', angka(0)), selama(sensor('depanKosong'), [maju, tambah('langkah', angka(1))]), katakan(v('langkah'))], bintang3: 7
      },
      misiMarkas({
        no: 6, judul: 'Tidak Pernah Berhenti', jenis: 'Debug',
        tujuanTeks: 'Program ini berputar terus tanpa henti! Perbaiki supaya baterai terisi sampai 100.',
        cerita: 'Piko terjebak: ia terus menunggu baterainya penuh, padahal baterainya tidak bertambah sedikit pun.',
        petunjuk: 'Isi pengulangan harus mengubah sesuatu supaya syaratnya suatu saat salah. Ganti angka 0 menjadi 10.',
        variabel: ['baterai'], nilaiAwal: { baterai: 30 }, cek: { var: { baterai: 100 } },
        blok: ['kk_selama', { type: 'kk_banding', fields: { OP: '<' }, b: 100 }, 'kk_ubah', 'kk_var'], blokBaru: [],
        programAwal: [selama(banding(v('baterai'), '<', angka(100)), [tambah('baterai', angka(0))])],
        solusi: [selama(banding(v('baterai'), '<', angka(100)), [tambah('baterai', angka(10))])], bintang3: 4
      }),
      {
        no: 7, judul: 'Hutan Berliku', jenis: 'Selama',
        tujuanTeks: 'Ikuti jalan berliku sampai ke tujuan. Bentuk jalannya berbeda di tiap peta!',
        cerita: 'Jalan setapak di hutan Papua berbelok-belok. Piko harus memeriksa jalannya di setiap langkah sampai tiba.',
        petunjuk: 'Selama bukan (sampai tujuan): jika depan kosong maju; jika tidak, (jika kiri kosong belok kiri, jika tidak belok kanan).',
        lebar: 6, tinggi: 5, piko: { x: 0, y: 0, arah: 'kanan' }, tujuan: { x: 5, y: 4 },
        benda: [], hiasan: [], rintangan: pohon(semuaKecuali(6, 5, jalanA)),
        varian: [{ rintangan: pohon(semuaKecuali(6, 5, jalanB)), tujuan: { x: 2, y: 3 } }, { rintangan: pohon(semuaKecuali(6, 5, jalanC)), tujuan: { x: 4, y: 1 } }],
        sensor: ['sampai', 'depanKosong', 'kiriKosong', 'kananKosong'],
        blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan', 'kk_selama', 'kk_bukan', { type: 'kk_sensor', sensor: 'sampai' }, { type: 'kk_jika_lain', sensor: 'depanKosong' }], blokBaru: [],
        solusi: [selama(bukan(sensor('sampai')), [jikaLain('depanKosong', [maju], [jikaLain('kiriKosong', [bki], [bka])])])], bintang3: 8
      },
      misiMarkas({
        no: 8, judul: 'Menabung untuk Noken', jenis: 'Selama',
        tujuanTeks: 'Piko menabung Rp5.000 setiap hari sampai tabungannya cukup untuk membeli noken. Katakan berapa hari yang dibutuhkan.',
        cerita: 'Noken adalah tas rajut khas Papua. Harganya berbeda di setiap toko, jadi berapa hari Piko harus menabung?',
        petunjuk: 'Selama (tabungan < harga): tambah tabungan 5000, tambah hari 1. Terakhir katakan hari.',
        variabel: ['tabungan', 'harga', 'hari'], nilaiAwal: { tabungan: 0, harga: 25000, hari: 0 }, cek: { katakan: [5] },
        varian: [{ nilaiAwal: { tabungan: 0, harga: 40000, hari: 0 }, cek: { katakan: [8] } }, { nilaiAwal: { tabungan: 0, harga: 12000, hari: 0 }, cek: { katakan: [3] } }],
        blok: ['kk_selama', { type: 'kk_banding', fields: { OP: '<' } }, 'kk_ubah', 'kk_katakan', 'kk_var'], blokBaru: [],
        solusi: [selama(banding(v('tabungan'), '<', v('harga')), [tambah('tabungan', angka(5000)), tambah('hari', angka(1))]), katakan(v('hari'))], bintang3: 8
      }),
      {
        no: 9, judul: 'Sungai Berbatu', jenis: 'Selama',
        tujuanTeks: 'Seberangi tepian sungai sampai ke tujuan. Lompati setiap batu besar. Batu dan tujuannya berbeda di tiap peta.',
        cerita: 'Tepian Sungai Mamberamo penuh batu besar. Piko harus terus berjalan dan melompat sampai tiba di perahu.',
        petunjuk: 'Selama bukan (sampai tujuan): jika ada batu di depan, lompati; jika tidak, maju.',
        lebar: 9, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 8, y: 1 },
        benda: [], hiasan: [{ jenis: 'gabo', x: 8, y: 0 }], rintangan: batu([[2, 1], [5, 1]]),
        varian: [{ rintangan: batu([[1, 1], [3, 1], [6, 1]]) }, { rintangan: batu([[4, 1]]), tujuan: { x: 6, y: 1 } }],
        sensor: ['sampai', 'adaBatu'],
        blok: ['kk_maju', 'kk_lompat', 'kk_selama', 'kk_bukan', { type: 'kk_sensor', sensor: 'sampai' }, { type: 'kk_jika_lain', sensor: 'adaBatu' }], blokBaru: [],
        solusi: [selama(bukan(sensor('sampai')), [jikaLain('adaBatu', [lompat], [maju])])], bintang3: 6
      },
      {
        no: 10, judul: 'Bos: Mutiara Raja Ampat', jenis: 'Bos',
        tujuanTeks: 'Ikuti jalan sampai tujuan sambil mengambil semua mutiara (koin). Lalu katakan isi variabel koin. Jalannya berbeda di tiap peta!',
        cerita: 'Di Raja Ampat, Piko menemukan mutiara di sepanjang pulau-pulau karang. Kumpulkan semuanya dan laporkan jumlahnya ke Gabo!',
        petunjuk: 'Selama bukan (sampai): jika ada benda ambil, lalu (jika depan kosong maju, jika tidak pilih belokan yang kosong). Sesudah selama: jika ada benda ambil, lalu katakan koin.',
        lebar: 6, tinggi: 5, piko: { x: 0, y: 0, arah: 'kanan' }, tujuan: { x: 5, y: 4 },
        benda: benda('koin', [[2, 0], [3, 1], [1, 3], [5, 4]]), hiasan: [], rintangan: pohon(semuaKecuali(6, 5, jalanA)),
        variabel: ['koin'], nilaiAwal: { koin: 0 }, hitungAmbil: 'koin', cek: { katakan: [4] },
        varian: [{ benda: benda('koin', [[1, 0], [4, 0], [5, 2]]), rintangan: pohon(semuaKecuali(6, 5, jalanB)), tujuan: { x: 2, y: 3 }, cek: { katakan: [3] } }],
        sensor: ['sampai', 'depanKosong', 'kiriKosong', 'kananKosong', 'adaBenda'],
        blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan', 'kk_ambil', 'kk_selama', 'kk_bukan', { type: 'kk_sensor', sensor: 'sampai' }, { type: 'kk_jika_lain', sensor: 'depanKosong' }, { type: 'kk_jika', sensor: 'adaBenda' }, 'kk_katakan', 'kk_var'], blokBaru: [],
        solusi: [selama(bukan(sensor('sampai')), [jika('adaBenda', [ambil]), jikaLain('depanKosong', [maju], [jikaLain('kiriKosong', [bki], [bka])])]), jika('adaBenda', [ambil]), katakan(v('koin'))], bintang3: 14
      }
    ]
  };
})();
