/* KidiKode — Kategori Menengah (9–11 th), Dunia 2: Pulau Sulawesi, Kondisi (jika … maka, jika … jika tidak).
 * Banyak misi punya "varian": peta yang sama tapi letak batu/buah/jalannya berbeda.
 * Program harus berhasil di SEMUA peta, jadi anak perlu memeriksa keadaan dengan blok jika.
 */
window.KK = window.KK || {};

(function () {
  const M = function (t) { return { type: t }; };
  const maju = M('kk_maju'), bka = M('kk_belok_kanan'), bki = M('kk_belok_kiri'), ambil = M('kk_ambil'), lompat = M('kk_lompat');
  function ulangi(n, isi) { return { type: 'kk_ulangi', n: n, isi: isi }; }
  function jika(sensor, isi) { return { type: 'kk_jika', sensor: sensor, isi: isi }; }
  function jikaLain(sensor, isi, lain) { return { type: 'kk_jika_lain', sensor: sensor, isi: isi, lain: lain }; }
  function batu(daftar) { return daftar.map(function (p) { return { jenis: 'batuBesar', x: p[0], y: p[1] }; }); }
  function pohon(daftar) { return daftar.map(function (p) { return { jenis: 'pohon', x: p[0], y: p[1] }; }); }
  function buah(jenis, daftar) { return daftar.map(function (p) { return { jenis: jenis, x: p[0], y: p[1], ambil: true }; }); }
  function semuaKecuali(lebar, tinggi, jalan) {
    const j = {}; jalan.forEach(function (k) { j[k.join(',')] = 1; });
    const h = [];
    for (let y = 0; y < tinggi; y++) for (let x = 0; x < lebar; x++) if (!j[x + ',' + y]) h.push([x, y]);
    return h;
  }
  function jalur(titik) { // daftar titik sudut -> semua kotak di sepanjang jalur
    const h = [titik[0]];
    for (let i = 1; i < titik.length; i++) {
      let [x, y] = titik[i - 1]; const [tx, ty] = titik[i];
      while (x !== tx || y !== ty) { x += Math.sign(tx - x); y += Math.sign(ty - y); h.push([x, y]); }
    }
    return h;
  }
  const tepiLorong = pohon([[0, 0], [2, 0], [4, 0], [6, 0], [1, 2], [3, 2], [5, 2]]);

  // Misi 8 & 10: jalan berbelok, kotak lain penuh pohon
  const jalan8a = jalur([[0, 2], [2, 2], [2, 0]]), jalan8b = jalur([[0, 2], [2, 2], [2, 4]]);
  const jalan10a = jalur([[0, 0], [3, 0], [3, 3], [5, 3]]), jalan10b = jalur([[0, 0], [2, 0], [2, 4], [4, 4]]);

  const SENSOR_BATU = ['adaBatu'];

  KK.MENENGAH2 = {
    id: 'n2', no: 2,
    nama: 'Pulau Sulawesi', pulau: 'Sulawesi', konsep: 'Kondisi',
    sahabat: 'cilo', sahabatNama: 'Cilo si Kancil',
    subjudul: 'Jika … maka: Piko memeriksa keadaan bersama Cilo di Sulawesi',
    tema: 'sulawesi',
    titik: [[770, 85], [670, 90], [570, 95], [470, 105], [395, 160], [410, 240], [385, 320], [360, 395], [470, 330], [335, 465]],
    misi: [
      {
        no: 1, judul: 'Lompati Batu', jenis: 'Jalan',
        tujuanTeks: 'Ada batu besar di jalan. Pakai blok lompati batu untuk melewatinya, lalu sampai ke Cilo.',
        cerita: 'Jalan ke rumah tongkonan terhalang batu besar. Piko tidak bisa menembusnya, tapi bisa melompatinya!',
        petunjuk: 'Maju sampai tepat di depan batu, lompati, lalu maju lagi sampai ke Cilo.',
        lebar: 6, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 5, y: 1 },
        benda: [], hiasan: [{ jenis: 'cilo', x: 5, y: 1 }], rintangan: batu([[2, 1]]).concat(pohon([[1, 0], [3, 0], [4, 2]])),
        blok: ['kk_maju', 'kk_lompat'], blokBaru: ['kk_lompat'], sensor: SENSOR_BATU,
        solusi: [maju, lompat, maju, maju], bintang3: 4
      },
      {
        no: 2, judul: 'Jika Ada Buah', jenis: 'Jika',
        tujuanTeks: 'Ambil semua kelapa. Letaknya berbeda di setiap peta, jadi periksa dulu: jika ada buah di sini, ambil!',
        cerita: 'Kelapa jatuh di tempat yang berbeda-beda setiap hari. Programnya harus bisa dipakai kapan saja!',
        petunjuk: 'Ulangi 6 kali: maju, lalu jika ada buah di sini maka ambil.',
        lebar: 7, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' },
        benda: buah('kelapa', [[2, 1], [5, 1]]), hiasan: [], rintangan: tepiLorong,
        varian: [{ benda: buah('kelapa', [[1, 1], [3, 1], [6, 1]]) }, { benda: buah('kelapa', [[4, 1]]) }],
        blok: ['kk_maju', 'kk_ambil', { type: 'kk_ulangi', n: 6 }, { type: 'kk_jika', sensor: 'adaBenda' }], blokBaru: ['kk_jika'], sensor: ['adaBenda'],
        solusi: [ulangi(6, [maju, jika('adaBenda', [ambil])])], bintang3: 4
      },
      {
        no: 3, judul: 'Lompat atau Jalan?', jenis: 'Jika',
        tujuanTeks: 'Sampai ke Cilo di ujung jalan. Letak batunya berbeda di tiap peta: jika ada batu, lompati; jika tidak, maju.',
        cerita: 'Di jalan ini batu bisa muncul di mana saja. Piko perlu memutuskan sendiri di setiap langkah.',
        petunjuk: 'Pakai blok jika … jika tidak: bagian atas berisi lompati batu, bagian bawah berisi maju. Ulangi 5 kali.',
        lebar: 7, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 6, y: 1 },
        benda: [], hiasan: [{ jenis: 'cilo', x: 6, y: 1 }], rintangan: batu([[2, 1]]).concat(tepiLorong),
        varian: [{ rintangan: batu([[4, 1]]).concat(tepiLorong) }, { rintangan: batu([[1, 1]]).concat(tepiLorong) }],
        blok: ['kk_maju', 'kk_lompat', { type: 'kk_ulangi', n: 5 }, { type: 'kk_jika_lain', sensor: 'adaBatu' }], blokBaru: ['kk_jika_lain'], sensor: SENSOR_BATU,
        solusi: [ulangi(5, [jikaLain('adaBatu', [lompat], [maju])])], bintang3: 4
      },
      {
        no: 4, judul: 'Belok di Pohon', jenis: 'Jika',
        tujuanTeks: 'Berjalanlah 6 kali. Jika ada pohon di depan, belok kanan dulu. Letak pohonnya berbeda di tiap peta.',
        cerita: 'Cilo bilang, pohon eboni di hutan Sulawesi tumbuh di mana-mana. Jangan sampai Piko menabraknya!',
        petunjuk: 'Ulangi 6 kali: jika ada pohon di depan maka belok kanan, lalu maju.',
        lebar: 6, tinggi: 6, piko: { x: 0, y: 0, arah: 'kanan' }, tujuan: { x: 3, y: 3 },
        benda: [], hiasan: [], rintangan: pohon([[4, 0]]),
        varian: [{ rintangan: pohon([[2, 0]]), tujuan: { x: 1, y: 5 } }, { rintangan: pohon([[5, 0]]), tujuan: { x: 4, y: 2 } }],
        blok: ['kk_maju', 'kk_belok_kanan', { type: 'kk_ulangi', n: 6 }, { type: 'kk_jika', sensor: 'adaPohon' }], blokBaru: [], sensor: ['adaPohon', 'depanKosong'],
        solusi: [ulangi(6, [jika('adaPohon', [bka]), maju])], bintang3: 4
      },
      {
        no: 5, judul: 'Batu dan Kelapa', jenis: 'Jika',
        tujuanTeks: 'Lewati semua batu dan ambil semua kelapa. Ada dua blok jika di dalam satu ulangi!',
        cerita: 'Pantai Bira penuh batu karang dan kelapa jatuh. Piko harus melompat dan memungut sekaligus.',
        petunjuk: 'Ulangi 5 kali: (jika ada batu, lompati; jika tidak, maju), lalu (jika ada buah di sini, ambil).',
        lebar: 8, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 7, y: 1 },
        benda: buah('kelapa', [[1, 1], [5, 1]]), hiasan: [], rintangan: batu([[2, 1], [6, 1]]),
        varian: [
          { benda: buah('kelapa', [[3, 1], [4, 1]]), rintangan: batu([[1, 1], [5, 1]]) },
          { benda: buah('kelapa', [[2, 1], [7, 1]]), rintangan: batu([[3, 1], [5, 1]]) }
        ],
        blok: ['kk_maju', 'kk_lompat', 'kk_ambil', { type: 'kk_ulangi', n: 5 }, { type: 'kk_jika_lain', sensor: 'adaBatu' }, { type: 'kk_jika', sensor: 'adaBenda' }], blokBaru: [],
        sensor: ['adaBatu', 'adaBenda'],
        solusi: [ulangi(5, [jikaLain('adaBatu', [lompat], [maju]), jika('adaBenda', [ambil])])], bintang3: 6
      },
      {
        no: 6, judul: 'Terbalik!', jenis: 'Debug',
        tujuanTeks: 'Isi blok jika di program ini tertukar. Perbaiki supaya Piko melompat saat ada batu dan maju saat tidak ada.',
        cerita: 'Piko jadi aneh: ia mencoba melompat padahal tidak ada batu! Ada yang tertukar di programnya.',
        petunjuk: 'Tukar isinya: lompati batu harus ada di bagian atas (jika ada batu), maju di bagian jika tidak.',
        lebar: 7, tinggi: 3, piko: { x: 0, y: 1, arah: 'kanan' }, tujuan: { x: 6, y: 1 },
        benda: [], hiasan: [{ jenis: 'cilo', x: 6, y: 1 }], rintangan: batu([[3, 1]]).concat(tepiLorong),
        varian: [{ rintangan: batu([[1, 1]]).concat(tepiLorong) }],
        blok: ['kk_maju', 'kk_lompat', { type: 'kk_ulangi', n: 5 }, { type: 'kk_jika_lain', sensor: 'adaBatu' }], blokBaru: [], sensor: SENSOR_BATU,
        programAwal: [ulangi(5, [jikaLain('adaBatu', [maju], [lompat])])],
        solusi: [ulangi(5, [jikaLain('adaBatu', [lompat], [maju])])], bintang3: 4
      },
      {
        no: 7, judul: 'Panen Kopi Toraja', jenis: 'Bertingkat',
        tujuanTeks: 'Petik semua biji kopi di dua baris kebun. Letaknya berbeda di tiap peta, jadi periksa di setiap langkah.',
        cerita: 'Kopi Toraja terkenal sampai ke luar negeri. Biji yang matang tersebar acak di dua baris kebun.',
        petunjuk: 'Ulangi 2 kali: (ulangi 4 kali: maju, jika ada buah ambil), belok kanan, maju 2, belok kanan.',
        lebar: 5, tinggi: 3, piko: { x: 0, y: 0, arah: 'kanan' },
        benda: buah('kopi', [[2, 0], [3, 0], [1, 2]]), hiasan: [], rintangan: pohon([[1, 1], [2, 1], [3, 1]]),
        varian: [{ benda: buah('kopi', [[1, 0], [4, 0], [0, 2], [3, 2]]) }, { benda: buah('kopi', [[2, 2]]) }],
        blok: ['kk_maju', 'kk_ambil', 'kk_belok_kanan', { type: 'kk_ulangi', n: 2 }, { type: 'kk_jika', sensor: 'adaBenda' }], blokBaru: [], sensor: ['adaBenda'],
        solusi: [ulangi(2, [ulangi(4, [maju, jika('adaBenda', [ambil])]), bka, ulangi(2, [maju]), bka])], bintang3: 9
      },
      {
        no: 8, judul: 'Ikuti Jalan', jenis: 'Jika',
        tujuanTeks: 'Jalannya berbelok ke atas atau ke bawah, tergantung petanya. Jika depan kosong maju; jika tidak, pilih belokan yang kosong.',
        cerita: 'Jalan setapak di Tana Toraja berliku. Di persimpangan, Piko harus memeriksa ke mana jalannya.',
        petunjuk: 'Ulangi 5 kali: jika jalan di depan kosong maka maju; jika tidak: (jika kiri kosong belok kiri, jika tidak belok kanan).',
        lebar: 5, tinggi: 5, piko: { x: 0, y: 2, arah: 'kanan' }, tujuan: { x: 2, y: 0 },
        benda: [], hiasan: [], rintangan: pohon(semuaKecuali(5, 5, jalan8a)),
        varian: [{ rintangan: pohon(semuaKecuali(5, 5, jalan8b)), tujuan: { x: 2, y: 4 } }],
        blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan', { type: 'kk_ulangi', n: 5 }, { type: 'kk_jika_lain', sensor: 'depanKosong' }], blokBaru: [],
        sensor: ['depanKosong', 'kiriKosong', 'kananKosong'],
        solusi: [ulangi(5, [jikaLain('depanKosong', [maju], [jikaLain('kiriKosong', [bki], [bka])])])], bintang3: 6
      },
      {
        no: 9, judul: 'Pasar Terapung', jenis: 'Bertingkat',
        tujuanTeks: 'Susuri dua baris pasar. Lompati batu dan ambil semua pisang. Batu dan pisangnya berpindah di tiap peta.',
        cerita: 'Pasar di tepi danau ramai sekali. Ada batu tambatan perahu dan pisang di sepanjang jalan.',
        petunjuk: 'Ulangi 2 kali: (ulangi 4 kali: jika ada batu lompati jika tidak maju, lalu jika ada buah ambil), belok kanan, maju 2, belok kanan.',
        lebar: 6, tinggi: 3, piko: { x: 0, y: 0, arah: 'kanan' },
        benda: buah('pisang', [[1, 0], [3, 2]]), hiasan: [], rintangan: batu([[2, 0], [2, 2]]).concat(pohon([[1, 1], [2, 1], [3, 1], [4, 1]])),
        varian: [
          { benda: buah('pisang', [[3, 0], [5, 0], [0, 2]]), rintangan: batu([[4, 0], [1, 2]]).concat(pohon([[1, 1], [2, 1], [3, 1], [4, 1]])) },
          { benda: buah('pisang', [[2, 0], [4, 2]]), rintangan: batu([[1, 0], [3, 2]]).concat(pohon([[1, 1], [2, 1], [3, 1], [4, 1]])) }
        ],
        blok: ['kk_maju', 'kk_lompat', 'kk_ambil', 'kk_belok_kanan', { type: 'kk_ulangi', n: 2 }, { type: 'kk_jika_lain', sensor: 'adaBatu' }, { type: 'kk_jika', sensor: 'adaBenda' }], blokBaru: [],
        sensor: ['adaBatu', 'adaBenda'],
        solusi: [ulangi(2, [ulangi(4, [jikaLain('adaBatu', [lompat], [maju]), jika('adaBenda', [ambil])]), bka, ulangi(2, [maju]), bka])], bintang3: 11
      },
      {
        no: 10, judul: 'Bos: Pelabuhan Makassar', jenis: 'Bos',
        tujuanTeks: 'Ikuti jalan berliku ke pelabuhan sambil memungut semua koin. Jalan dan koinnya berbeda di tiap peta!',
        cerita: 'Kapal pinisi menunggu di Pelabuhan Makassar. Bantu Piko menemukan jalan ke sana dan kumpulkan koin untuk Cilo.',
        petunjuk: 'Satu langkah: (jika depan kosong maju, jika tidak pilih belokan yang kosong), lalu jika ada buah ambil. Ulangi 10 kali.',
        lebar: 6, tinggi: 5, piko: { x: 0, y: 0, arah: 'kanan' }, tujuan: { x: 5, y: 3 },
        benda: buah('koin', [[2, 0], [3, 2], [5, 3]]), hiasan: [], rintangan: pohon(semuaKecuali(6, 5, jalan10a)),
        varian: [{ benda: buah('koin', [[1, 0], [2, 3], [4, 4]]), rintangan: pohon(semuaKecuali(6, 5, jalan10b)), tujuan: { x: 4, y: 4 } }],
        blok: ['kk_maju', 'kk_belok_kiri', 'kk_belok_kanan', 'kk_ambil', { type: 'kk_ulangi', n: 2 }, { type: 'kk_jika_lain', sensor: 'depanKosong' }, { type: 'kk_jika', sensor: 'adaBenda' }], blokBaru: [],
        sensor: ['depanKosong', 'kiriKosong', 'kananKosong', 'adaBenda'],
        solusi: [ulangi(10, [jikaLain('depanKosong', [maju], [jikaLain('kiriKosong', [bki], [bka])]), jika('adaBenda', [ambil])])], bintang3: 8
      }
    ]
  };
})();
