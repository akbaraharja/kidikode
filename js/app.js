/* KidiKode — Aplikasi utama: layar beranda, peta Dunia 1, layar misi. */
window.KK = window.KK || {};

(function () {
  const $ = function (s) { return document.querySelector(s); };
  // Tiga kelompok umur, masing-masing punya dunianya sendiri.
  const KATEGORI = {
    dasar: { id: 'dasar', nama: 'Dasar', umur: '5–8 tahun', dunia: [KK.DUNIA1, KK.DUNIA2] },
    menengah: { id: 'menengah', nama: 'Menengah', umur: '9–11 tahun', dunia: [KK.MENENGAH1, KK.MENENGAH2].filter(Boolean) },
    atas: { id: 'atas', nama: 'Atas', umur: '12–14 tahun', dunia: [KK.ATAS1, KK.ATAS2].filter(Boolean) }
  };
  Object.keys(KATEGORI).forEach(function (k) { KATEGORI[k].dunia.forEach(function (d) { d.kat = k; }); });
  KK.KATEGORI = KATEGORI;
  const KUNCI_KAT = 'kidikode.kategori';
  let KAT = KATEGORI[localStorage.getItem(KUNCI_KAT)] || KATEGORI.dasar;
  let SEMUA_DUNIA = KAT.dunia;
  function pilihKategori(id) {
    KAT = KATEGORI[id] || KATEGORI.dasar;
    SEMUA_DUNIA = KAT.dunia;
    localStorage.setItem(KUNCI_KAT, KAT.id);
    document.querySelectorAll('.kartu-kat').forEach(function (k) { k.classList.toggle('aktif', k.dataset.kat === KAT.id); });
  }
  let DUNIA = SEMUA_DUNIA[0]; // dunia yang sedang dibuka
  const params = new URLSearchParams(location.search);
  // ?semua=1 hanya untuk uji di komputer sendiri (localhost), tidak berlaku di situs.
  const BUKA_SEMUA = params.get('semua') === '1' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  // ---------- Progres (disimpan di perangkat) ----------
  const KUNCI = 'kidikode.progres.v1';
  function muatProgres() {
    try { return JSON.parse(localStorage.getItem(KUNCI)) || { misi: {}, koin: 0 }; }
    catch (e) { return { misi: {}, koin: 0 }; }
  }
  let progres = muatProgres();
  function simpan() { localStorage.setItem(KUNCI, JSON.stringify(progres)); }
  function idMisi(no, d) { return (d || DUNIA).id + 'm' + no; }
  function bintangMisi(no, d) { return (progres.misi[idMisi(no, d)] || {}).bintang || 0; }
  /** Dunia berikutnya terbuka setelah Misi Bos dunia sebelumnya selesai. */
  function duniaTerbuka(d) {
    if (BUKA_SEMUA || d.no === 1) return true;
    const sebelum = SEMUA_DUNIA[d.no - 2];
    return bintangMisi(sebelum.misi.length, sebelum) > 0;
  }
  function terbuka(no, d) {
    d = d || DUNIA;
    if (!duniaTerbuka(d)) return false;
    return BUKA_SEMUA || no === 1 || bintangMisi(no - 1, d) > 0;
  }
  // ---------- Versi gratis ----------
  // Gratis: 5 misi pertama Dunia 1 di setiap kelompok umur. Sisanya terbuka setelah orang tua membayar.
  const MISI_GRATIS = 5;
  const KUNCI_LUNAS = 'kidikode.lunas';
  function lunas() { return BUKA_SEMUA || localStorage.getItem(KUNCI_LUNAS) === '1'; }
  function gratis(no, d) { d = d || DUNIA; return d.no === 1 && no <= MISI_GRATIS; }
  function perluBayar(no, d) { return !lunas() && !gratis(no, d); }
  function tampilkanAjakanBeli(asal) {
    const d = $('#dialog-beli');
    const sisa = SEMUA_DUNIA[0].misi.filter(function (m) { return gratis(m.no, SEMUA_DUNIA[0]) && !bintangMisi(m.no, SEMUA_DUNIA[0]); }).length;
    $('#beli-teks').textContent = asal === 'dunia'
      ? 'Dunia ini terbuka di versi lengkap. Minta Ayah atau Ibu membuka semua dunia, ya!'
      : !sisa ? 'Hebat, kamu sudah menyelesaikan ' + MISI_GRATIS + ' misi gratis! Misi berikutnya terbuka di versi lengkap. Minta Ayah atau Ibu membuka semua dunia, ya!'
        : 'Misi ini terbuka di versi lengkap. Masih ada ' + sisa + ' misi gratis untukmu. Ayo mainkan dulu!';
    // gerbang orang tua: soal perkalian sederhana supaya anak tidak langsung ke halaman pembayaran
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    $('#soal-ortu').textContent = a + ' × ' + b;
    $('#gerbang-ortu').dataset.jawab = a * b;
    $('#jawab-ortu').value = '';
    $('#gerbang-ortu').hidden = false;
    $('#area-ortu').hidden = true;
    $('#pesan-aktivasi').textContent = '';
    d.hidden = false;
    KK.Suara.ucap($('#beli-teks').textContent);
  }
  function bukaAreaOrtu() {
    if (Number($('#jawab-ortu').value) !== Number($('#gerbang-ortu').dataset.jawab)) {
      $('#jawab-ortu').classList.add('salah');
      setTimeout(function () { $('#jawab-ortu').classList.remove('salah'); }, 600);
      return;
    }
    const P = KK.PENGATURAN || {};
    $('#gerbang-ortu').hidden = true;
    $('#area-ortu').hidden = false;
    $('#beli-belum').hidden = !!P.linkBeli;
    $('#tombol-beli').hidden = !P.linkBeli;
    if (P.linkBeli) $('#tombol-beli').href = P.linkBeli;
    $('#form-aktivasi').hidden = !P.apiAktivasi;
  }
  async function aktifkan(e) {
    e.preventDefault();
    const kode = $('#kode-aktivasi').value.trim();
    const pesan = $('#pesan-aktivasi');
    if (!kode) { pesan.textContent = 'Masukkan kode aktivasinya dulu.'; return; }
    pesan.textContent = 'Memeriksa kode…';
    try {
      const r = await fetch(KK.PENGATURAN.apiAktivasi, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kode: kode }) });
      const h = await r.json();
      if (h.aktif) {
        localStorage.setItem(KUNCI_LUNAS, '1');
        localStorage.setItem('kidikode.kode', kode);
        pesan.textContent = 'Berhasil! Semua dunia sudah terbuka.';
        KK.Suara.efek('menang');
        setTimeout(function () { $('#dialog-beli').hidden = true; rute(); }, 1200);
      } else pesan.textContent = h.pesan || 'Kode belum bisa dipakai.';
    } catch (err) {
      pesan.textContent = 'Tidak bisa terhubung. Periksa internet, lalu coba lagi.';
    }
  }
  function totalBintang(d) {
    if (!d) return SEMUA_DUNIA.reduce(function (n, x) { return n + totalBintang(x); }, 0);
    return d.misi.reduce(function (n, m) { return n + bintangMisi(m.no, d); }, 0);
  }
  function duniaTerakhirTerbuka() {
    let hasil = SEMUA_DUNIA[0];
    SEMUA_DUNIA.forEach(function (d) { if (duniaTerbuka(d) && (d.no === 1 || lunas())) hasil = d; });
    return hasil;
  }

  // ---------- Navigasi layar ----------
  function tampil(id) {
    document.querySelectorAll('.layar').forEach(function (l) {
      const masuk = l.id === id && l.hidden;
      l.hidden = l.id !== id;
      l.classList.toggle('layar-masuk', masuk);
    });
    window.scrollTo(0, 0);
  }

  function rute() {
    KK.Suara.diam();
    hentikanPerayaan();
    batalkanJalan();
    let h = location.hash.replace(/^#\/?/, '');
    // Kategori Dasar: #/misi/2/3, #/peta/2. Kategori lain diawali namanya: #/menengah/misi/1/3
    const k = h.match(/^(menengah|atas)\/(.*)$/);
    if (k && KATEGORI[k[1]].dunia.length) { if (KAT.id !== k[1]) pilihKategori(k[1]); h = k[2]; }
    else if (/^(misi|peta)/.test(h) && KAT.id !== 'dasar') pilihKategori('dasar');
    let m = h.match(/^misi\/(?:(\d+)\/)?(\d+)$/);
    if (m) {
      const d = SEMUA_DUNIA[(+m[1] || 1) - 1];
      if (d && d.misi[+m[2] - 1] && terbuka(+m[2], d)) {
        DUNIA = d;
        if (perluBayar(+m[2], d)) { bukaPeta(); return tampilkanAjakanBeli('misi'); }
        return bukaMisi(+m[2]);
      }
    }
    m = h.match(/^peta(?:\/(\d+))?$/);
    if (m) {
      const d = SEMUA_DUNIA[(+m[1] || 1) - 1];
      if (d && duniaTerbuka(d)) { DUNIA = d; bukaPeta(); if (d.no > 1 && !lunas()) tampilkanAjakanBeli('dunia'); return; }
      DUNIA = SEMUA_DUNIA[0]; return bukaPeta();
    }
    if (h === 'tantangan') { tampil('layar-tantangan'); return KK.Liburan.gambar(); }
    if (h === 'ortu') { tampil('layar-ortu'); return KK.Laporan.gambar(); }
    tampil('layar-beranda');
    perbaruiKoin();
    gambarBeranda();
  }
  function gambarBeranda() {
    const d = duniaTerakhirTerbuka();
    KK.pasangLatar($('#latar-beranda'), d.tema);
    $('#main-dunia').textContent = 'Dunia ' + d.no + ' · ' + d.nama;
    KK.Liburan.gambarBeranda();
  }

  function perbaruiKoin() {
    document.querySelectorAll('[data-koin]').forEach(function (e) { e.textContent = progres.koin; });
    document.querySelectorAll('[data-bintang-total]').forEach(function (e) { e.textContent = totalBintang(); });
    document.querySelectorAll('[data-bintang-dunia]').forEach(function (e) { e.textContent = totalBintang(DUNIA); });
    document.querySelectorAll('[data-bintang-maks]').forEach(function (e) { e.textContent = DUNIA.misi.length * 3; });
  }

  function awalan(d) { return d.kat && d.kat !== 'dasar' ? '#/' + d.kat + '/' : '#/'; }
  function alamatMisi(no, d) { d = d || DUNIA; return awalan(d) + 'misi/' + d.no + '/' + no; }
  function alamatPeta(d) { d = d || DUNIA; return awalan(d) + 'peta/' + d.no; }

  // ---------- Peta dunia ----------
  const BENTUK_PULAU = {
    jawa: {
      pasir: 'M20 400 C80 300 200 280 320 300 C420 230 560 230 660 250 C760 180 880 130 980 150 L990 300 C900 420 760 470 600 450 C460 490 300 490 160 480 C80 480 10 460 20 400z',
      darat: 'M50 405 C110 320 210 310 330 320 C430 260 560 260 660 275 C760 210 870 170 960 180 L965 290 C890 400 760 440 600 425 C460 460 300 460 170 455 C95 455 45 440 50 405z',
      warnaDarat: '#7CC65A', laut: ['#5FD3DB', '#3BB0C9'],
      hiasan: '<g fill="#3FAE5A"><circle cx="240" cy="330" r="22"/><circle cx="560" cy="290" r="18"/><circle cx="820" cy="240" r="20"/><circle cx="380" cy="440" r="16"/></g><path d="M600 330 l40 -60 l40 60z" fill="#5E9E45"/>'
    },
    sumatra: {
      pasir: 'M40 70 C140 20 280 60 400 120 C540 180 700 220 850 300 C960 360 990 470 920 505 C830 520 700 470 580 410 C440 350 300 300 180 240 C80 190 0 130 40 70z',
      darat: 'M70 80 C160 45 285 85 400 140 C540 200 690 240 840 315 C935 365 960 455 905 480 C820 492 700 450 585 392 C450 330 310 280 190 225 C100 180 40 125 70 80z',
      warnaDarat: '#4FA36B', laut: ['#4CC3D9', '#2C7DA0'],
      hiasan: '<g fill="#24704A"><circle cx="230" cy="200" r="24"/><circle cx="330" cy="250" r="18"/><circle cx="480" cy="260" r="22"/><circle cx="640" cy="330" r="20"/><circle cx="560" cy="300" r="14"/></g>' +
        '<ellipse cx="770" cy="430" rx="62" ry="30" fill="#2C7DA0" stroke="#BDE7FA" stroke-width="4"/><text x="770" y="436" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="16" fill="#fff">Danau Toba</text>'
    }
  };

  Object.assign(BENTUK_PULAU, {
    bali: {
      pasir: 'M120 215 C200 150 330 120 460 125 C580 128 690 150 760 200 C800 230 790 270 760 300 C730 340 700 380 640 420 C600 450 540 470 500 440 C460 410 420 390 360 375 C280 355 200 330 150 290 C105 260 95 235 120 215z',
      darat: 'M140 222 C215 166 335 140 460 145 C575 148 676 168 740 212 C772 236 768 268 742 292 C712 326 684 364 630 400 C594 426 545 444 510 420 C470 392 428 372 366 356 C290 338 214 314 166 280 C128 254 120 236 140 222z',
      warnaDarat: '#6DBE5A', laut: ['#5FD3E6', '#2E8BC0'],
      hiasan: '<path d="M420 200 l40 -60 l40 60z" fill="#7A6A58"/><path d="M445 162 l15 -22 l15 22z" fill="#fff"/>' +
        '<text x="400" y="235" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#fff">Gunung Agung</text>' +
        '<g fill="#3F8E4A"><circle cx="250" cy="250" r="14"/><circle cx="600" cy="260" r="14"/></g>'
    },
    papua: {
      pasir: 'M70 200 C140 150 200 175 240 210 C300 170 390 150 470 165 C560 180 640 210 720 240 C790 265 840 300 835 360 C830 420 800 470 760 490 C700 450 640 440 580 430 C500 415 430 400 360 370 C300 345 250 320 200 300 C160 330 110 330 80 300 C50 270 40 230 70 200z',
      darat: 'M88 210 C148 168 198 190 236 226 C296 188 388 170 468 184 C556 198 634 228 710 256 C774 280 818 312 814 360 C810 412 784 452 752 468 C694 432 636 422 578 412 C500 398 432 382 366 354 C308 330 258 306 204 286 C168 312 120 312 96 288 C70 262 64 232 88 210z',
      warnaDarat: '#3F9B62', laut: ['#45C8D8', '#1F6F9A'],
      hiasan: '<path d="M480 250 l35 -45 l35 45z" fill="#8C8C8C"/><path d="M503 220 l12 -15 l12 15z" fill="#fff"/>' +
        '<text x="450" y="280" font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#fff">Puncak Jaya</text>' +
        '<g fill="#1E5B3A"><circle cx="330" cy="290" r="16"/><circle cx="650" cy="330" r="16"/><circle cx="740" cy="400" r="14"/></g>' +
        '<g fill="#7CC65A"><circle cx="60" cy="140" r="10"/><circle cx="95" cy="120" r="7"/><circle cx="35" cy="165" r="6"/></g>'
    },
    kalimantan: {
      pasir: 'M300 110 C380 50 520 30 620 60 C700 30 790 50 815 115 C865 165 835 235 785 262 C815 325 772 405 700 437 C605 490 478 500 375 470 C280 448 205 405 186 332 C155 255 210 162 300 110z',
      darat: 'M310 128 C385 74 518 56 615 84 C690 58 770 74 792 128 C836 172 810 230 762 254 C790 318 752 390 688 418 C598 466 480 474 382 446 C294 426 228 388 212 326 C186 258 232 176 310 128z',
      warnaDarat: '#3E8E5A', laut: ['#4FC1C9', '#2A7F94'],
      hiasan: '<path d="M760 250 C700 280 640 300 580 360 C540 400 500 420 450 450" stroke="#4FC1E0" stroke-width="12" fill="none" stroke-linecap="round" opacity=".85"/>' +
        '<g fill="#1E5B3A"><circle cx="350" cy="240" r="22"/><circle cx="470" cy="210" r="18"/><circle cx="600" cy="220" r="22"/><circle cx="720" cy="140" r="16"/><circle cx="380" cy="420" r="18"/><circle cx="660" cy="380" r="16"/></g>' +
        '<text x="500" y="238" font-family="Nunito, sans-serif" font-weight="800" font-size="16" fill="#fff" opacity=".9">Hutan Borneo</text>'
    },
    sulawesi: {
      garis: [84, 58],
      pasir: 'M800 82 L520 92 L385 125 L410 250 L335 470 M410 250 L560 300 L520 470 M440 220 L640 240 L700 330',
      darat: 'M800 82 L520 92 L385 125 L410 250 L335 470 M410 250 L560 300 L520 470 M440 220 L640 240 L700 330',
      warnaDarat: '#5CB88A', laut: ['#58CFE0', '#2377A0'],
      hiasan: '<g fill="#2F8A5B"><circle cx="640" cy="88" r="12"/><circle cx="560" cy="300" r="12"/><circle cx="640" cy="240" r="12"/></g>' +
        '<text x="660" y="180" font-family="Nunito, sans-serif" font-weight="800" font-size="16" fill="#fff">Kapal pinisi</text>'
    }
  });

  // Peta tegak untuk layar HP. Ukuran 600 x 1000.
  function kompas(sudut) {
    return '<g transform="translate(530 80) rotate(' + sudut + ')" font-family="Baloo 2, sans-serif" font-weight="800">' +
      '<circle r="38" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="3"/>' +
      '<path d="M0 -30 L9 0 L0 6 L-9 0z" fill="#E8603C"/><path d="M0 30 L9 0 L0 6 L-9 0z" fill="#fff"/>' +
      '<text y="-46" text-anchor="middle" font-size="22" fill="#fff" transform="rotate(' + (-sudut) + ' 0 -54)">U</text></g>';
  }
  function gunung(x, y) { return '<path d="M' + (x - 34) + ' ' + y + ' l34 -46 l34 46z" fill="#3D7F4E"/><path d="M' + (x - 10) + ' ' + (y - 32) + ' l10 -14 l10 14 l-10 5z" fill="#fff" opacity=".85"/>'; }
  function pohon(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  const JAWA_PUTAR = 'matrix(0 0.96 -1 0 620 20)'; // pulau Jawa diputar tegak: barat di atas, utara ke kanan
  const PETA_TEGAK = {
    jawa: {
      putar: JAWA_PUTAR,
      titik: function (p) { return [620 - p[1], 0.96 * p[0] + 20]; },
      hiasan: '<g fill="#3FAE5A">' + pohon(290, 250, 22) + pohon(330, 558, 18) + pohon(380, 807, 20) + pohon(180, 385, 16) + '</g>' +
        gunung(250, 680) + kompas(90) +
        '<text x="40" y="560" transform="rotate(-90 40 560)" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="34" fill="rgba(255,255,255,.75)" letter-spacing="8">PULAU JAWA</text>',
      sahabat: { left: '3%', bottom: '2%', width: '20%' }
    },
    sumatra: {
      pasir: 'M60 60 C110 15 190 40 230 110 C290 210 360 300 430 390 C500 470 540 560 560 680 C580 780 590 880 545 950 C500 985 455 950 430 900 C380 800 320 700 250 590 C180 480 120 360 80 250 C50 170 30 100 60 60z',
      darat: 'M80 75 C120 45 180 65 215 125 C275 222 345 312 415 400 C480 478 518 565 537 682 C556 780 562 872 530 928 C500 955 470 935 452 892 C402 793 342 692 272 582 C202 472 145 355 105 248 C78 175 60 108 80 75z',
      titik: [[110, 105], [205, 175], [165, 280], [290, 335], [245, 445], [380, 495], [345, 605], [478, 655], [440, 770], [505, 880]],
      hiasan: '<g fill="#24704A">' + pohon(150, 150, 20) + pohon(250, 250, 16) + pohon(330, 420, 22) + pohon(300, 520, 18) + pohon(420, 560, 20) + pohon(500, 590, 16) + pohon(390, 690, 18) + pohon(500, 760, 22) + pohon(480, 930, 14) + '</g>' +
        gunung(150, 345) + gunung(235, 560) + gunung(330, 720) + gunung(435, 870) +
        '<g transform="rotate(50 262 236)"><ellipse cx="262" cy="236" rx="34" ry="18" fill="#2C7DA0" stroke="#BDE7FA" stroke-width="4"/><ellipse cx="262" cy="236" rx="12" ry="7" fill="#4FA36B"/></g>' +
        '<path d="M292 232 L350 222" stroke="#fff" stroke-width="3" stroke-dasharray="4 5"/>' +
        '<text x="355" y="214" font-family="Nunito, sans-serif" font-weight="800" font-size="22" fill="#fff">Danau</text><text x="355" y="238" font-family="Nunito, sans-serif" font-weight="800" font-size="22" fill="#fff">Toba</text>' +
        kompas(0) +
        '<text x="100" y="660" transform="rotate(62 100 660)" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="34" fill="rgba(255,255,255,.75)" letter-spacing="8">PULAU SUMATRA</text>',
      sahabat: { left: '3%', bottom: '2%', width: '20%' }
    }
  };
  Object.assign(PETA_TEGAK, {
    bali: {
      pasir: 'M220 90 C300 70 380 110 420 180 C470 260 500 360 510 460 C520 560 520 660 480 740 C450 800 400 860 330 880 C280 895 240 860 220 800 C200 740 180 660 170 560 C160 460 140 360 140 260 C140 180 160 110 220 90z',
      darat: 'M228 112 C298 94 368 128 404 192 C450 270 480 366 490 462 C500 560 500 656 462 732 C434 788 390 842 330 860 C288 872 256 842 240 790 C222 734 202 656 192 560 C182 462 162 362 162 262 C162 188 180 128 228 112z',
      titik: [[250, 160], [360, 215], [310, 300], [230, 370], [330, 430], [430, 480], [350, 560], [250, 620], [360, 700], [330, 820]],
      hiasan: '<path d="M380 330 l40 -60 l40 60z" fill="#7A6A58"/><path d="M405 292 l15 -22 l15 22z" fill="#fff"/>' + kompas(0) +
        '<text x="200" y="955" font-family="Baloo 2, sans-serif" font-weight="800" font-size="34" fill="rgba(255,255,255,.75)" letter-spacing="10">BALI</text>',
      sahabat: { right: '3%', bottom: '2%', width: '20%' }
    },
    papua: {
      pasir: 'M260 60 C330 40 390 80 400 150 C440 200 470 280 480 360 C500 460 520 560 520 660 C520 760 500 850 450 900 C400 940 330 930 300 880 C270 830 230 780 200 720 C160 640 130 540 120 440 C110 340 120 250 150 180 C110 140 120 90 170 70 C200 60 230 60 260 60z',
      darat: 'M262 82 C322 66 372 100 380 160 C420 210 450 286 460 362 C480 460 500 560 500 660 C500 756 482 838 436 884 C394 918 340 910 316 868 C288 820 250 772 220 712 C182 636 152 540 142 440 C132 344 142 256 172 186 C138 150 146 108 186 92 C210 84 236 82 262 82z',
      titik: [[220, 130], [320, 175], [250, 260], [350, 330], [250, 410], [380, 470], [270, 560], [400, 620], [300, 710], [420, 820]],
      hiasan: '<path d="M300 450 l35 -45 l35 45z" fill="#8C8C8C"/><path d="M323 420 l12 -15 l12 15z" fill="#fff"/>' + kompas(0) +
        '<text x="180" y="975" font-family="Baloo 2, sans-serif" font-weight="800" font-size="34" fill="rgba(255,255,255,.75)" letter-spacing="10">PAPUA</text>',
      sahabat: { right: '3%', bottom: '2%', width: '20%' }
    },
    kalimantan: {
      pasir: 'M150 230 C200 150 300 110 380 140 C440 100 515 130 525 210 C565 290 525 360 485 400 C535 480 525 600 475 690 C425 790 330 855 240 835 C150 815 88 735 78 620 C68 500 58 400 88 320 C100 280 120 250 150 230z',
      darat: 'M165 245 C212 170 302 132 378 160 C432 126 498 150 505 220 C540 292 502 356 462 396 C510 478 502 594 456 680 C410 772 328 832 244 814 C162 796 108 724 98 620 C90 506 82 404 108 330 C120 290 138 262 165 245z',
      titik: [[200, 260], [330, 225], [440, 300], [330, 370], [200, 430], [170, 545], [300, 565], [420, 625], [330, 715], [240, 785]],
      hiasan: '<path d="M480 400 C420 450 380 520 400 600 C410 660 380 720 330 760" stroke="#4FC1E0" stroke-width="12" fill="none" stroke-linecap="round" opacity=".85"/>' +
        '<g fill="#1E5B3A"><circle cx="250" cy="330" r="20"/><circle cx="400" cy="200" r="16"/><circle cx="260" cy="650" r="20"/><circle cx="430" cy="520" r="14"/></g>' + kompas(0) +
        '<text x="60" y="920" font-family="Baloo 2, sans-serif" font-weight="800" font-size="34" fill="rgba(255,255,255,.75)" letter-spacing="8">KALIMANTAN</text>',
      sahabat: { right: '3%', bottom: '2%', width: '20%' }
    },
    sulawesi: {
      garis: [84, 58],
      pasir: 'M520 120 L300 135 L200 190 L250 430 L190 860 M250 430 L430 500 L420 860 M260 380 L490 400 L560 560',
      titik: [[505, 122], [400, 128], [300, 136], [210, 195], [232, 305], [250, 420], [236, 530], [220, 640], [205, 750], [190, 858]],
      hiasan: '<g fill="#2F8A5B"><circle cx="430" cy="500" r="14"/><circle cx="490" cy="400" r="12"/><circle cx="420" cy="760" r="14"/></g><g transform="translate(-425 0)">' + kompas(0) + '</g>' +
        '<text x="350" y="300" font-family="Baloo 2, sans-serif" font-weight="800" font-size="34" fill="rgba(255,255,255,.75)" letter-spacing="6">SULAWESI</text>',
      sahabat: { right: '3%', bottom: '2%', width: '20%' }
    }
  });
  const layarTegak = window.matchMedia('(max-aspect-ratio: 3/4)');
  layarTegak.addEventListener('change', function () { if (!$('#layar-peta').hidden) bukaPeta(); });
  window.addEventListener('resize', ukurPeta);

  function ukurPeta() {
    const peta = $('.peta'), wadah = $('.peta-wadah');
    if (!peta || $('#layar-peta').hidden) return;
    const r = Number(peta.dataset.rasio || 1000 / 520);
    const w = wadah.clientWidth - 24, h = wadah.clientHeight - 24;
    peta.style.width = Math.max(200, Math.min(w, h * r, 1100)) + 'px';
  }

  function bukaPeta() {
    tampil('layar-peta');
    perbaruiKoin();
    const datar = BENTUK_PULAU[DUNIA.tema];
    const tegak = layarTegak.matches ? PETA_TEGAK[DUNIA.tema] : null;
    const L = tegak ? 600 : 1000, T = tegak ? 1000 : 520;
    const TITIK = !tegak ? DUNIA.titik : (typeof tegak.titik === 'function' ? DUNIA.titik.map(tegak.titik) : tegak.titik);
    $('#peta-judul').textContent = 'Dunia ' + DUNIA.no + ' · ' + DUNIA.nama;
    $('#peta-subjudul').textContent = DUNIA.subjudul;
    $('.peta-latar').setAttribute('viewBox', '0 0 ' + L + ' ' + T);
    $('.peta-latar rect').setAttribute('width', L);
    $('.peta-latar rect').setAttribute('height', T);
    $('.peta').dataset.rasio = L / T;
    $('.peta').style.aspectRatio = L + ' / ' + T;
    const putar = tegak && tegak.putar ? tegak.putar : '';
    // Pulau berlapis: busa ombak, tebing (memberi kesan tebal), pasir, tepi rumput, lalu daratan.
    const dPasir = tegak && tegak.pasir || datar.pasir, dDarat = tegak && (tegak.darat || tegak.pasir) || datar.darat;
    const garis = datar.garis; // pulau berbentuk lengan (Sulawesi) digambar sebagai garis tebal
    [['busa', dPasir, '#FFFFFF', 0, 30], ['tebing', dPasir, '#C08A52', 0, 0], ['pasir', dPasir, '#FBE7B5', 0, 0],
      ['tepi', dDarat, KK.campur(datar.warnaDarat, '#0B3B2E', 0.32), 1, 0], ['darat', dDarat, datar.warnaDarat, 1, 0]].forEach(function (p) {
      const e = $('[data-pulau="' + p[0] + '"]'), tebal = (garis ? garis[p[3]] : 0) + p[4];
      e.setAttribute('d', p[1]);
      e.setAttribute('fill', garis ? 'none' : p[2]);
      e.setAttribute('stroke', tebal ? p[2] : 'none');
      e.setAttribute('stroke-width', tebal);
      e.setAttribute('stroke-linecap', 'round');
      e.setAttribute('stroke-linejoin', 'round');
      if (putar) e.setAttribute('transform', putar); else e.removeAttribute('transform');
    });
    // Bulatan pohon dan gunung lama diganti benda peta yang baru; tulisan tempat dan danau tetap.
    $('#peta-hiasan').innerHTML = (tegak ? tegak.hiasan : datar.hiasan)
      .replace(/<g fill="#[0-9A-Fa-f]+">(?:<circle[^>]*>)+<\/g>/g, '')
      .replace(/<path d="M[\d.]+ [\d.]+ l[\d.]+ -[\d.]+ l[\d.]+ [\d.]+(?: l-10 5)?z"[^>]*>/g, '');
    $('.peta').classList.toggle('tegak', !!tegak);
    const layarPeta = $('#layar-peta');
    layarPeta.style.setProperty('--laut-atas', datar.laut[0]);
    layarPeta.style.setProperty('--laut-bawah', datar.laut[1]);
    $('#peta-sahabat-gambar').src = 'aset/maskot/' + (DUNIA.sahabat === 'cilo' ? 'cilo-kancil' : 'gabo-orangutan') + '.svg';
    $('#peta-sahabat-nama').textContent = DUNIA.sahabatNama;
    const sahabat = $('#peta-sahabat');
    sahabat.removeAttribute('style');
    sahabat.classList.toggle('kiri', DUNIA.tema === 'sumatra' || !!(tegak && tegak.sahabat.left));
    if (tegak) Object.assign(sahabat.style, tegak.sahabat);
    // pilihan dunia
    const pilihan = $('#pilih-dunia');
    pilihan.innerHTML = '';
    SEMUA_DUNIA.forEach(function (d) {
      const buka = duniaTerbuka(d);
      const t = document.createElement('button');
      t.className = 'tab-dunia' + (d === DUNIA ? ' aktif' : '') + (buka ? '' : ' terkunci');
      t.innerHTML = (buka && (d.no === 1 || lunas()) ? '' : KK.ikon('gembok')) + '<b>Dunia ' + d.no + '</b><small>' + d.pulau + '</small>';
      t.setAttribute('aria-label', 'Dunia ' + d.no + ' ' + d.nama + (buka ? '' : ' (terkunci, selesaikan Misi Bos dunia sebelumnya)'));
      t.addEventListener('click', function () {
        if (d.no > 1 && !lunas()) { KK.Suara.efek('klik'); tampilkanAjakanBeli('dunia'); return; }
        if (!buka) {
          KK.Suara.ucap('Selesaikan Misi Bos di Dunia ' + (d.no - 1) + ' dulu, ya!');
          return;
        }
        KK.Suara.efek('klik'); location.hash = alamatPeta(d);
      });
      pilihan.appendChild(t);
    });
    const wadah = $('#peta-titik');
    wadah.innerHTML = '';
    let jalur = 'M' + TITIK[0].join(' ');
    for (let i = 1; i < TITIK.length; i++) {
      const a = TITIK[i - 1], b = TITIK[i];
      // titik kendali digeser tegak lurus dari garis a-b supaya jalurnya melengkung
      const dx = b[0] - a[0], dy = b[1] - a[1], p = Math.hypot(dx, dy) || 1, g = tegak ? 28 : 50;
      jalur += ' Q' + Math.round((a[0] + b[0]) / 2 + dy / p * g * (dx >= 0 ? 1 : -1)) + ' ' + Math.round((a[1] + b[1]) / 2 - Math.abs(dx) / p * g) + ' ' + b.join(' ');
    }
    $('#peta-jalur').setAttribute('d', jalur);
    $('#peta-jalur-dasar').setAttribute('d', jalur);
    ukurPeta();
    const hias = KK.hiasPeta({
      tema: DUNIA.tema, L: L, T: T, svg: $('.peta-latar'), darat: $('#pulau-darat'), pasir: $('#pulau-pasir'), garis: !!garis, jalur: $('#peta-jalur'),
      titik: TITIK, jariTitik: tegak ? 46 : 38,
      hindari: Array.from(document.querySelectorAll('#peta-hiasan text, #peta-hiasan ellipse, #peta-hiasan > path, #peta-hiasan > g')).concat([$('#peta-sahabat')])
    });
    $('#peta-benda').innerHTML = hias.darat;
    $('#peta-laut').innerHTML = hias.laut;
    // Nama gunung dan kapal mengikuti letak gambarnya
    document.querySelectorAll('#peta-hiasan text').forEach(function (t) {
      const g = /^(Gunung|Puncak)/.test(t.textContent) ? hias.gunung : /pinisi/.test(t.textContent) ? hias.kapal : null;
      if (!g) return;
      t.setAttribute('x', g.x);
      t.setAttribute('y', g === hias.kapal ? g.y + 34 : g.y - 6);
      t.setAttribute('text-anchor', 'middle');
      $('#peta-benda').appendChild(t); // di atas pohon
    });

    let berikut = null;
    DUNIA.misi.forEach(function (m, i) {
      const bayar = perluBayar(m.no);
      const buka = terbuka(m.no) && !bayar;
      const b = bintangMisi(m.no);
      if (buka && !b && berikut === null) berikut = m.no;
      const tombol = document.createElement('button');
      tombol.className = 'titik-misi' + (buka ? '' : ' terkunci') + (bayar ? ' berbayar' : '') + (b ? ' selesai' : '') + (m.jenis === 'Bos' ? ' bos' : '');
      tombol.style.left = (TITIK[i][0] / L * 100) + '%';
      tombol.style.top = (TITIK[i][1] / T * 100) + '%';
      tombol.setAttribute('aria-label', 'Misi ' + m.no + ': ' + m.judul + (buka ? '' : ' (terkunci)'));
      tombol.innerHTML =
        '<span class="nomor">' + (buka ? (m.jenis === 'Bos' ? KK.ikon('bintang') : m.no) : KK.ikon('gembok')) + '</span>' +
        (b ? '<span class="bintang-kecil">' + deretBintang(b) + '</span>' : '') +
        '<span class="judul-kecil">' + m.judul + '</span>';
      if (buka) tombol.addEventListener('click', function () { KK.Suara.efek('klik'); location.hash = alamatMisi(m.no); });
      else if (bayar) tombol.addEventListener('click', function () { KK.Suara.efek('klik'); tampilkanAjakanBeli('misi'); });
      wadah.appendChild(tombol);
    });
    document.querySelectorAll('.titik-misi').forEach(function (t, i) {
      t.classList.toggle('berikut', berikut === i + 1);
      // Di peta tegak, Piko berdiri di samping titik supaya tidak menutupi misi sebelum dan sesudahnya
      const tetangga = TITIK[i + 1] || TITIK[i - 1];
      t.classList.toggle('piko-kiri', TITIK[i][0] < tetangga[0] && TITIK[i][0] > L * 0.25);
      if (berikut === i + 1) t.insertAdjacentHTML('beforeend', '<img class="piko-di-peta" src="aset/maskot/piko-senang.svg" alt=""><span class="ajak-main">Main!</span>');
    });
  }

  function deretBintang(isi) {
    return [1, 2, 3].map(function (n) { return '<i class="' + (n <= isi ? 'isi' : '') + '">' + KK.ikon('bintang') + '</i>'; }).join('');
  }

  // ---------- Layar misi ----------
  let ws = null, panggung = null, misi = null, petaTampil = null;
  function warnaBlok2(t) {
    const W = KK.WARNA2;
    if (/ulangi|selama/.test(t)) return W.ulangi;
    if (/jika/.test(t)) return W.jika;
    if (/atur|ubah|katakan|var/.test(t)) return W.variabel;
    if (/hitung|banding|angka/.test(t)) return W.hitung;
    if (/sensor|bukan/.test(t)) return W.sensor;
    return W.gerak;
  }
  let gagal = 0, pakaiPetunjuk = false, berjalan = false;

  // Di HP, area Blockly disembunyikan dan diganti tampilan ringkas (laci tombol + deretan langkah bernomor).
  // Blockly tetap menjadi tempat program disimpan, jadi Jalankan, sorot langkah, dan bintang tetap sama.
  const layarHp = window.matchMedia('(max-width: 599px)');
  let dipilih = null, salahId = null;

  function pasangWorkspace() {
    if (ws) return;
    KK.daftarBlok();
    KK.daftarBlok2();
    buatWorkspace();
    panggung = new KK.Panggung($('#panggung'));
    window.addEventListener('resize', function () { if (ws) Blockly.svgResize(ws); });
    aturModeHp();
    layarHp.addEventListener('change', aturModeHp);
  }

  function aturModeHp() {
    const hpDasar = layarHp.matches && !lanjutan();
    document.body.classList.toggle('mode-hp', hpDasar);
    document.body.classList.toggle('mode-hp-lanjut', layarHp.matches && lanjutan());
    if (ws && misi) {
      const skala = lanjutan() ? (layarHp.matches ? 0.62 : 1.05) : 1.4;
      if (Math.abs(ws.getScale() - skala) > 0.01) { ws.setScale(skala); ws.updateToolbox(isiLaci()); }
    }
    if (!hpDasar && ws) {
      dipilih = null;
      $('.saran-ketuk').textContent = 'Ketuk blok untuk menambah';
      $('#tombol-hapus').innerHTML = KK.ikon('hapus') + ' Hapus';
      setTimeout(function () { Blockly.svgResize(ws); }, 30);
    }
    gambarHp();
  }

  function isiLaci() {
    if (lanjutan()) return { kind: 'flyoutToolbox', contents: misi.blok.map(KK.isiLaci2) };
    return { kind: 'flyoutToolbox', contents: misi.blok.map(function (t) { return { kind: 'block', type: t }; }) };
  }

  function buatWorkspace() {
    ws = Blockly.inject('area-blok', {
      toolbox: { kind: 'flyoutToolbox', contents: [] },
      renderer: 'zelos',
      media: 'https://cdn.jsdelivr.net/npm/blockly@12.1.0/media/',
      theme: KK.temaBlockly(),
      trashcan: true,
      sounds: false,
      zoom: { startScale: 1.4, controls: true, wheel: false, pinch: true, minScale: 0.6, maxScale: 1.8 },
      move: { scrollbars: true, drag: true, wheel: true },
      grid: { spacing: 40, length: 3, colour: '#DCE7EB', snap: false }
    });
    ws.addChangeListener(Blockly.Events.disableOrphans);
    ws.addChangeListener(function (e) {
      if (e.isUiEvent) return;
      hitungBlok();
      gambarHp();
      if (!berjalan) sembunyikanGelembung();
    });
    // Menengah/Atas: blok yang dipilih anak menjadi tempat tujuan blok berikutnya
    ws.addChangeListener(function (e) {
      if (!lanjutan()) return;
      if (e.type === Blockly.Events.SELECTED && e.newElementId && ws.getBlockById(e.newElementId)) {
        if (e.newElementId === baruDitambah.id && Date.now() - baruDitambah.waktu < 600) return;
        let b = ws.getBlockById(e.newElementId);
        if (b.isShadow() && b.getParent()) b = b.getParent();
        if (b.id !== fokusId) aturFokus(b.type === 'kk_mulai' ? null : b.id);
      } else if (e.type === Blockly.Events.CLICK && e.targetType === 'workspace') aturFokus(null);
      else if (e.type === Blockly.Events.BLOCK_DELETE && e.blockId === fokusId) fokusId = null;
    });
    // Ketuk blok di laci: blok langsung masuk ke akhir urutan (seret tetap bisa untuk menyisipkan).
    ws.getFlyout().getWorkspace().addChangeListener(function (e) {
      if (e.type !== Blockly.Events.CLICK || !e.blockId || berjalan) return;
      const asal = ws.getFlyout().getWorkspace().getBlockById(e.blockId);
      if (asal) { if (lanjutan()) tambahPintar(asal); else tambahDiAkhir(asal.type); }
    });
  }

  function kelasWarna(type) { return type.indexOf('kk_kartu_') === 0 ? 'kartu' : (type === 'kk_kuas' || type === 'kk_ambil' ? 'aksi' : 'gerak'); }
  function namaPendek(type) { return KK.NAMA_BLOK[type].replace('panah ', ''); }

  function isiLaciHp() {
    if (lanjutan()) return;
    const laci = $('#hp-laci');
    laci.innerHTML = '';
    misi.blok.forEach(function (type) {
      const t = document.createElement('button');
      t.className = 'hp-pilihan ' + kelasWarna(type);
      t.innerHTML = '<img src="' + KK.ikonBlok(type) + '" alt=""><span>' + namaPendek(type) + '</span>';
      t.setAttribute('aria-label', 'Tambah blok ' + KK.NAMA_BLOK[type]);
      t.addEventListener('click', function () {
        if (berjalan) return;
        if (dipilih && ws.getBlockById(dipilih)) gantiBlok(dipilih, type); else tambahDiAkhir(type);
      });
      laci.appendChild(t);
    });
  }

  function gambarHp() {
    if (!ws || !misi || !layarHp.matches || lanjutan()) return;
    const wadah = $('#hp-program');
    const mulai = ws.getTopBlocks(false).find(function (b) { return b.type === 'kk_mulai'; });
    if (dipilih && !ws.getBlockById(dipilih)) dipilih = null;
    let html = '<li class="hp-langkah mulai" aria-label="Mulai"><img src="' + KK.IKON.bendera + '" alt=""></li>';
    let n = 0, b = mulai ? mulai.getNextBlock() : null;
    while (b) {
      n++;
      html += '<li class="hp-langkah ' + kelasWarna(b.type) + (b.id === dipilih ? ' dipilih' : '') + (b.id === salahId ? ' salah' : '') +
        '" data-id="' + b.id + '" role="button" tabindex="0" aria-label="Langkah ' + n + ': ' + KK.NAMA_BLOK[b.type] + '">' +
        '<b>' + n + '</b><img src="' + KK.ikonBlok(b.type) + '" alt=""></li>';
      b = b.getNextBlock();
    }
    if (!n) html += '<li class="hp-kosong">Ketuk blok di atas untuk menyusun langkah Piko</li>';
    wadah.innerHTML = html;
    const s = $('.saran-ketuk');
    const pilih = dipilih && wadah.querySelector('[data-id="' + dipilih + '"] b');
    s.textContent = pilih ? 'Ketuk blok di atas untuk mengganti langkah ' + pilih.textContent : 'Ketuk blok untuk menambah';
    s.classList.toggle('memilih', !!pilih);
    $('#tombol-hapus').innerHTML = KK.ikon('hapus') + (pilih ? ' Hapus no. ' + pilih.textContent : ' Hapus');
    const akhir = wadah.lastElementChild;
    if (akhir && !dipilih) akhir.scrollIntoView({ block: 'nearest' });
  }

  function gantiBlok(id, type) {
    const lama = ws.getBlockById(id);
    const sebelum = lama && lama.getPreviousBlock();
    if (!sebelum) return;
    Blockly.Events.setGroup(true);
    lama.dispose(true);
    const baru = ws.newBlock(type);
    baru.initSvg(); baru.render();
    sebelum.nextConnection.connect(baru.previousConnection);
    Blockly.Events.setGroup(false);
    dipilih = null;
    KK.Suara.efek('klik');
    gambarHp();
  }

  function sorotHp(id) {
    document.querySelectorAll('.hp-langkah.jalan').forEach(function (e) { e.classList.remove('jalan'); });
    if (!id) return;
    const e = document.querySelector('.hp-langkah[data-id="' + id + '"]');
    if (e) { e.classList.add('jalan'); e.scrollIntoView({ block: 'nearest' }); }
  }
  function blokTerakhir() {
    let b = ws.getTopBlocks(false).find(function (x) { return x.type === 'kk_mulai'; });
    while (b && b.getNextBlock()) b = b.getNextBlock();
    return b;
  }

  /** Menengah & Atas: blok yang diketuk masuk ke tempat yang paling masuk akal.
   * Blok terpilih berupa ulangi/jika/selama: masuk ke dalamnya. Blok biasa terpilih: disisipkan sesudahnya.
   * Blok nilai (angka, variabel, syarat): mengisi lubang kosong pertama di blok terpilih. */
  let fokusId = null, baruDitambah = { id: null, waktu: 0 };
  function aturFokus(id) {
    const lama = fokusId && ws.getBlockById(fokusId);
    if (lama && lama.getSvgRoot()) lama.getSvgRoot().classList.remove('kk-fokus');
    fokusId = id;
    const b = id && ws.getBlockById(id);
    if (b && b.getSvgRoot()) b.getSvgRoot().classList.add('kk-fokus');
    setTimeout(function () { const s = fokusId && ws.getBlockById(fokusId); if (s && s.select) s.select(); }, 0);
  }
  function tambahPintar(asal) {
    const data = Blockly.serialization.blocks.save(asal, { addCoordinates: false, addNextBlocks: false });
    const pilih = fokusId && ws.getBlockById(fokusId);
    const sasaran = pilih && !pilih.isShadow() ? pilih : null;
    const baru = Blockly.serialization.blocks.append(data, ws);
    let tersambung = false;
    if (baru.outputConnection) {
      const cari = function (b) {
        if (!b) return null;
        for (const inp of b.inputList) {
          const c = inp.connection;
          if (c && c.type === Blockly.INPUT_VALUE && (!c.targetBlock() || c.targetBlock().isShadow()) && c.checkType && c.checkType(baru.outputConnection)) return c;
        }
        return null;
      };
      const c = cari(sasaran);
      if (c) { c.connect(baru.outputConnection); tersambung = true; }
    } else if (sasaran && sasaran.getInput && sasaran.getInput('ISI') && sasaran.type !== 'kk_mulai') {
      let ekor = sasaran.getInputTargetBlock('ISI');
      if (!ekor) sasaran.getInput('ISI').connection.connect(baru.previousConnection);
      else { while (ekor.getNextBlock()) ekor = ekor.getNextBlock(); ekor.nextConnection.connect(baru.previousConnection); }
      tersambung = true;
    } else if (sasaran && sasaran.nextConnection && !sasaran.outputConnection && sasaran.type !== 'kk_mulai') {
      sasaran.nextConnection.connect(baru.previousConnection);
      tersambung = true;
    }
    if (!tersambung && baru.previousConnection) {
      const ekor = blokTerakhir();
      if (ekor) ekor.nextConnection.connect(baru.previousConnection);
    } else if (!tersambung) {
      baru.moveBy(260, 40 + Math.random() * 60);
    }
    KK.Suara.efek('klik');
    baruDitambah = { id: baru.id, waktu: Date.now() };
    const akar = baru.getSvgRoot();
    if (akar) { akar.classList.add('kk-blok-masuk'); setTimeout(function () { akar.classList.remove('kk-blok-masuk'); }, 400); }
    if (baru.getInput && baru.getInput('ISI')) aturFokus(baru.id); // blok wadah baru langsung terpilih, siap diisi
    else if (!sasaran || baru.outputConnection) { /* fokus tetap */ }
    else if (sasaran && !sasaran.getInput('ISI')) aturFokus(baru.id); // blok biasa: blok berikutnya menyusul sesudahnya
    if (ws.scrollBoundsIntoView) ws.scrollBoundsIntoView(baru.getBoundingRectangle());
  }

  function tambahDiAkhir(type) {
    const ekor = blokTerakhir();
    if (!ekor) return;
    const baru = ws.newBlock(type);
    baru.initSvg();
    baru.render();
    ekor.nextConnection.connect(baru.previousConnection);
    KK.Suara.efek('klik');
    const r = baru.getSvgRoot();
    if (r) { r.classList.add('kk-blok-masuk'); setTimeout(function () { r.classList.remove('kk-blok-masuk'); }, 400); }
    if (ws.scrollBoundsIntoView) ws.scrollBoundsIntoView(baru.getBoundingRectangle());
  }

  function hapusTerakhir() {
    if (berjalan) return;
    if (dipilih && ws.getBlockById(dipilih)) {
      ws.getBlockById(dipilih).dispose(true, true);
      dipilih = null; KK.Suara.efek('klik'); gambarHp();
      return;
    }
    const ekor = blokTerakhir();
    if (!ekor || ekor.type === 'kk_mulai') return;
    ekor.dispose(false, true);
    KK.Suara.efek('klik');
  }

  function lanjutan() { return DUNIA && DUNIA.kat && DUNIA.kat !== 'dasar'; }
  function ambilPohon() {
    if (!ws) return [];
    return KK.pohonDari(ws.getTopBlocks(false).find(function (b) { return b.type === 'kk_mulai'; }));
  }
  function perbaruiKode() {
    const k = $('#kode-teks');
    if (k && DUNIA.kat === 'atas') k.textContent = KK.kodePython(ambilPohon());
  }
  function hitungBlok() {
    const n = lanjutan() ? KK.hitungBlok2(ambilPohon()) : ambilProgram().length;
    perbaruiKode();
    gambarNilai(n);
  }

  /** Bintang yang masih bisa didapat dan jumlah blok yang dipakai, dalam gambar. */
  function gambarNilai(n) {
    if (!misi) return;
    const batas = misi.bintang3, lebih = n > batas;
    const bisa = 1 + (pakaiPetunjuk ? 0 : 1) + (lebih ? 0 : 1);
    document.body.classList.toggle('ada-blok', n > 0);
    $('#nilai-bintang').innerHTML = deretBintang(bisa);
    let pip = '';
    for (let i = 1; i <= batas; i++) pip += '<i class="' + (i <= n ? 'isi' : '') + '"></i>';
    $('#nilai-pip').innerHTML = pip;
    $('#nilai-angka').textContent = n + '/' + batas;
    const w = $('#nilai-misi');
    w.classList.toggle('lebih', lebih);
    w.setAttribute('aria-label', 'Bisa dapat ' + bisa + ' bintang. Blok terpakai ' + n + ', paling banyak ' + batas + ' untuk bintang penuh. Ketuk untuk penjelasan.');
  }
  function jelaskanNilai() {
    if (berjalan || !misi) return;
    const t = 'Selesaikan misi untuk dapat bintang. Pakai paling banyak ' + misi.bintang3 + ' blok dan tanpa petunjuk supaya bintangnya penuh!';
    gelembung(t);
    KK.Suara.ucap(t);
  }

  function ambilProgram() {
    if (!ws) return [];
    const mulai = ws.getTopBlocks(false).find(function (b) { return b.type === 'kk_mulai'; });
    const program = [];
    let b = mulai ? mulai.getNextBlock() : null;
    while (b) {
      if (b.isEnabled()) program.push({ id: b.id, type: b.type });
      b = b.getNextBlock();
    }
    return program;
  }

  // Nomor sesi berganti setiap anak pindah layar atau membuka misi, supaya program lama yang masih
  // berjalan berhenti dan kemenangannya tidak muncul di misi lain.
  let sesi = 0;
  function batalkanJalan() {
    sesi++;
    berjalan = false;
    document.body.classList.remove('sedang-jalan');
    $('#dialog-menang').hidden = true;
  }

  function bukaMisi(no) {
    batalkanJalan();
    misi = DUNIA.misi[no - 1];
    petaTampil = misi;
    KK.varMisi = misi.variabel && misi.variabel.length ? misi.variabel : ['skor'];
    KK.sensorMisi = misi.sensor || Object.keys(KK.NAMA_SENSOR);
    document.body.dataset.kat = DUNIA.kat || 'dasar';
    tampil('layar-misi');
    $('#dialog-menang').hidden = true;
    pasangWorkspace();
    gagal = 0; pakaiPetunjuk = false; berjalan = false;
    $('#judul-misi').textContent = misi.no + '. ' + misi.judul;
    $('#tautan-peta').setAttribute('href', alamatPeta());
    $('#layar-misi').dataset.tema = DUNIA.tema;
    KK.pasangLatar($('#latar-misi'), DUNIA.tema);
    $('#jenis-misi').textContent = 'Dunia ' + DUNIA.no + ' · ' + DUNIA.pulau;
    $('#tujuan-teks').textContent = misi.tujuanTeks;
    $('#cerita-tujuan').textContent = misi.tujuanTeks;
    sembunyikanGelembung();

    ws.updateToolbox(isiLaci());
    dipilih = null; salahId = null;
    isiLaciHp();
    fokusId = null;
    ws.clear();
    const susunan = { type: 'kk_mulai', x: 30, y: 30, deletable: false };
    if (misi.programAwal && lanjutan()) {
      const awal = KK.keBlockly(misi.programAwal);
      if (awal) susunan.next = { block: awal };
    } else if (misi.programAwal) {
      let ekor = susunan;
      misi.programAwal.forEach(function (t) {
        const blk = { type: t };
        ekor.next = { block: blk };
        ekor = blk;
      });
    }
    Blockly.serialization.blocks.append(susunan, ws);
    setTimeout(function () { Blockly.svgResize(ws); ws.scrollCenter(); ws.scroll(0, 0); }, 30);
    hitungBlok();

    panggung.muat(misi, DUNIA.tema);
    aturModeHp();
    $('#kode-panel').hidden = true;
    $('#tombol-kode').hidden = DUNIA.kat !== 'atas';
    $('#tombol-jalankan').disabled = false;
    tampilkanCerita();
  }

  function tampilkanCerita() {
    const d = $('#dialog-cerita');
    $('#cerita-teks').textContent = misi.cerita;
    $('#cerita-judul').textContent = 'Misi ' + misi.no + ': ' + misi.judul;
    $('#cerita-maskot').src = 'aset/maskot/' + (DUNIA.sahabat === 'cilo' ? 'cilo-kancil' : 'gabo-orangutan') + '.svg';
    $('#cerita-maskot-nama').textContent = DUNIA.sahabatNama;
    const baru = $('#cerita-blok-baru');
    baru.innerHTML = '';
    if (misi.blokBaru && misi.blokBaru.length) {
      const label = document.createElement('p');
      label.className = 'label-baru';
      label.textContent = misi.blokBaru.length > 1 ? 'Blok baru!' : 'Blok baru!';
      baru.appendChild(label);
      misi.blokBaru.forEach(function (t) {
        const s = document.createElement('span');
        s.className = 'contoh-blok ' + (t.indexOf('kartu') >= 0 ? 'kartu' : 'gerak');
        const ikon = KK.ikonBlok(t);
        if (!ikon && KK.WARNA2) s.style.background = warnaBlok2(t);
        s.innerHTML = (ikon ? '<img alt="" src="' + ikon + '">' : '') + '<b>' + KK.NAMA_BLOK[t] + '</b>';
        baru.appendChild(s);
      });
    }
    d.hidden = false;
    KK.Suara.ucap(misi.cerita + ' Tujuannya: ' + misi.tujuanTeks);
  }

  function gelembung(teks, jenis) {
    const g = $('#gelembung');
    g.textContent = teks;
    g.className = 'gelembung ' + (jenis || '');
    g.hidden = false;
  }
  function sembunyikanGelembung() { $('#gelembung').hidden = true; }

  function bersihkanSorot() {
    if (!ws) return;
    if (salahId) { salahId = null; gambarHp(); }
    ws.highlightBlock(null);
    ws.getAllBlocks(false).forEach(function (b) {
      const r = b.getSvgRoot();
      if (r) r.classList.remove('kk-blok-salah');
    });
  }

  async function jalankan() {
    if (berjalan) return;
    KK.Suara.diam();
    KK.Suara.efek('klik');
    sembunyikanGelembung();
    bersihkanSorot();
    panggung.reset();
    const program = lanjutan() ? ambilPohon() : ambilProgram();
    const hasil = lanjutan() ? KK.simulasi2(misi, program) : KK.simulasi(misi, program);
    // Program diuji di peta lain (varian) dan gagal di sana: tampilkan peta itu.
    const petaMain = hasil.peta || misi;
    if (petaMain !== petaTampil) { panggung.muat(petaMain, DUNIA.tema); petaTampil = petaMain; }

    if (document.body.classList.contains('blok-besar')) {
      document.body.classList.remove('blok-besar');
      $('#tombol-besarkan').innerHTML = KK.ikon('perbesar') + ' Perbesar';
      setTimeout(function () { Blockly.svgResize(ws); }, 30);
    }
    const sesiIni = sesi;
    berjalan = true;
    document.body.classList.add('sedang-jalan');
    $('#tombol-jalankan').disabled = true;
    for (const l of hasil.langkah) {
      ws.highlightBlock(l.blokId);
      sorotHp(l.blokId);
      await panggung.mainkan(l);
      if (sesi !== sesiIni) return;
    }
    ws.highlightBlock(null);
    sorotHp(null);
    if (hasil.berhasil) return menang(hasil);
    berjalan = false;
    document.body.classList.remove('sedang-jalan');
    $('#tombol-jalankan').disabled = false;

    // Gagal: Piko menyemangati, petunjuk bertingkat
    if (hasil.alasan !== 'kosong') gagal++;
    panggung.sedih();
    let teks = hasil.pesan;
    const pusing = hasil.langkah.length && hasil.langkah[hasil.langkah.length - 1].aksi === 'bentur';
    const noSalah = pusing && !lanjutan() ? program.findIndex(function (p) { return p.id === hasil.blokSalah; }) + 1 : 0;
    if (pusing) teks += ' Piko jadi pusing!';
    if (gagal >= 2) {
      pakaiPetunjuk = true;
      hitungBlok();
      teks += ' Petunjuk: ' + misi.petunjuk;
    } else if (noSalah) {
      // petunjuk ringan saat menabrak: tidak mengurangi bintang
      teks += ' Coba ganti blok nomor ' + noSalah + ', ya.';
    } else if (hasil.alasan !== 'kosong') {
      teks += ' Tidak apa-apa, ayo coba lagi!';
    }
    gelembung(teks, 'gagal');
    KK.Suara.ucap(teks);
    // Piko diam sebentar di tempat salah (petaknya berkedip merah), lalu kembali ke awal. Blok tetap utuh.
    if (hasil.alasan !== 'kosong') panggung.salahLaluKembali(1500);
    if (gagal >= 4 && hasil.blokSalah) {
      const b = ws.getBlockById(hasil.blokSalah);
      if (b && b.getSvgRoot()) b.getSvgRoot().classList.add('kk-blok-salah');
      salahId = hasil.blokSalah; gambarHp();
    }
  }

  async function menang(hasil) {
    const sesiIni = sesi;
    KK.Suara.efek('menang');
    let bintang = 1;
    if (!pakaiPetunjuk) bintang++;
    if (hasil.jumlahBlok <= misi.bintang3) bintang++;

    const id = idMisi(misi.no);
    const lama = (progres.misi[id] || {}).bintang || 0;
    const stiker = KK.Liburan.catatMenang(DUNIA, misi, lama === 0);
    let koinBaru = 0;
    if (bintang > lama) {
      koinBaru = (bintang - lama) * 5 + (lama === 0 ? 5 : 0);
      progres.koin += koinBaru;
      progres.misi[id] = { bintang: bintang, blok: hasil.jumlahBlok, selesai: new Date().toISOString() };
      simpan();
    }
    perbaruiKoin();
    // Progres dan stiker sudah tersimpan di atas; sesudah tarian, layar bisa saja sudah berganti.
    await panggung.rayakan();
    if (sesi !== sesiIni) return;
    berjalan = false;
    document.body.classList.remove('sedang-jalan');
    $('#tombol-jalankan').disabled = false;
    konfeti();

    const d = $('#dialog-menang');
    hentikanPerayaan();
    const JEDA = 450; // jarak antarbintang (ms)
    $('#menang-bintang').innerHTML = [1, 2, 3].map(function (n) {
      return '<span class="slot-bintang">' + KK.ikon('bintang') + (n <= bintang ? '<i style="animation-delay:' + (n * JEDA - 200) + 'ms">' + KK.ikon('bintang') + '</i>' : '') + '</span>';
    }).join('');
    const pesan = [];
    const duniaBerikut = SEMUA_DUNIA[DUNIA.no];
    if (misi.jenis === 'Bos') {
      pesan.push('Mercusuar ' + DUNIA.pulau + ' menyala! Kamu hebat!');
      if (duniaBerikut) pesan.push('Dunia ' + duniaBerikut.no + ' ' + duniaBerikut.nama + ' sekarang terbuka!');
    } else pesan.push(['Hore, berhasil!', 'Keren sekali!', 'Hebat, kamu bisa!'][misi.no % 3]);
    if (bintang < 3 && hasil.jumlahBlok > misi.bintang3) pesan.push('Bisa pakai ' + misi.bintang3 + ' blok saja? Coba lagi untuk bintang ketiga!');
    else if (bintang < 3) pesan.push('Coba lagi tanpa petunjuk untuk dapat bintang penuh!');
    $('#menang-judul').textContent = pesan[0];
    $('#menang-teks').textContent = pesan.slice(1).join(' ');
    $('#menang-teks').hidden = pesan.length < 2;
    const s = $('#menang-stiker');
    s.hidden = !stiker;
    if (stiker) s.innerHTML = stiker.gambar + '<span><b>Stiker hari ke-' + stiker.ke + '!</b>' + (stiker.tamat ? 'Tantangan lulus. Ambil sertifikatmu' : 'Lihat kalender stiker') + '</span>';
    $('#menang-koin').textContent = koinBaru ? '+' + koinBaru + ' koin' : '';
    const terakhir = misi.no >= DUNIA.misi.length;
    $('#tombol-lanjut').hidden = terakhir && !duniaBerikut;
    $('#tombol-lanjut').innerHTML = (terakhir ? 'Dunia ' + (DUNIA.no + 1) : 'Misi berikutnya') + ' ' + KK.ikon('main');
    $('#tombol-ke-peta').innerHTML = KK.ikon('peta') + (terakhir ? ' Kembali ke peta' : ' Peta');
    d.hidden = false;
    for (let i = 1; i <= bintang; i++) nanti(function () { KK.Suara.efek('bintang', i); }, JEDA * i + 250);
    if (stiker) nanti(function () { KK.Suara.efek('stiker'); }, JEDA * (bintang + 1) + 250);
    nanti(function () { KK.Suara.ucap(pesan[0] + (stiker ? ' Kamu dapat stiker hari ke ' + stiker.ke + '!' : '')); }, JEDA * (bintang + 1) + (stiker ? 800 : 200));
  }

  let timerPerayaan = [];
  function nanti(f, ms) { timerPerayaan.push(setTimeout(f, ms)); }
  function hentikanPerayaan() {
    timerPerayaan.forEach(clearTimeout);
    timerPerayaan = [];
  }

  // ---------- Konfeti ----------
  function konfeti() {
    const c = $('#konfeti');
    const ctx = c.getContext('2d');
    c.width = innerWidth; c.height = innerHeight;
    c.hidden = false;
    const warna = ['#FFC53D', '#E8603C', '#3FAE5A', '#0E9AA7', '#4C8BF5', '#EC5FA6'];
    const p = [];
    for (let i = 0; i < 140; i++) {
      p.push({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, w: 8 + Math.random() * 8, w2: 4 + Math.random() * 6, c: warna[i % warna.length] });
    }
    const mulai = performance.now();
    (function gambar(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      p.forEach(function (q) {
        q.x += q.vx; q.y += q.vy; q.vy += 0.05; q.r += q.vr;
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r); ctx.fillStyle = q.c;
        ctx.fillRect(-q.w / 2, -q.w2 / 2, q.w, q.w2); ctx.restore();
      });
      if (t - mulai < 3200) requestAnimationFrame(gambar);
      else { ctx.clearRect(0, 0, c.width, c.height); c.hidden = true; }
    })(mulai);
  }

  // ---------- Tombol ----------
  function pasangTombol() {
    $('#tombol-main').addEventListener('click', function () { KK.Suara.efek('klik'); location.hash = alamatPeta(duniaTerakhirTerbuka()); });
    pilihKategori(KAT.id);
    document.querySelectorAll('.kartu-kat').forEach(function (k) {
      const kosong = !KATEGORI[k.dataset.kat].dunia.length;
      if (kosong) { k.disabled = true; k.querySelector('small').textContent = 'Segera hadir'; }
      k.addEventListener('click', function () {
        KK.Suara.efek('klik');
        pilihKategori(k.dataset.kat);
        perbaruiKoin();
        gambarBeranda();
      });
    });
    $('#tombol-kode').addEventListener('click', function () {
      const p = $('#kode-panel');
      p.hidden = !p.hidden;
      $('#tombol-kode').innerHTML = p.hidden ? KK.ikon('kode') + ' Lihat kode' : KK.ikon('tutup') + ' Tutup kode';
      perbaruiKode();
    });
    $('#tombol-besarkan').addEventListener('click', function () {
      const besar = document.body.classList.toggle('blok-besar');
      $('#tombol-besarkan').innerHTML = besar ? KK.ikon('perkecil') + ' Lihat papan' : KK.ikon('perbesar') + ' Perbesar';
      setTimeout(function () { Blockly.svgResize(ws); }, 30);
    });
    $('#tombol-jalankan').addEventListener('click', jalankan);
    $('#tombol-hapus').addEventListener('click', hapusTerakhir);
    $('#hp-program').addEventListener('click', function (e) {
      const li = e.target.closest('.hp-langkah');
      if (!li || berjalan) return;
      dipilih = (li.dataset.id && li.dataset.id !== dipilih) ? li.dataset.id : null;
      KK.Suara.efek('klik');
      gambarHp();
    });
    $('#tombol-ulang').addEventListener('click', function () {
      if (berjalan) return;
      KK.Suara.efek('klik'); sembunyikanGelembung(); bersihkanSorot(); panggung.reset();
    });
    $('#tujuan').addEventListener('click', function () { KK.Suara.ucap(misi.cerita + ' Tujuannya: ' + misi.tujuanTeks); });
    $('#buka-setelan').addEventListener('click', function () { KK.Suara.efek('klik'); $('#dialog-setelan').hidden = false; });
    $('#tutup-setelan').addEventListener('click', function () { KK.Suara.efek('klik'); $('#dialog-setelan').hidden = true; });
    pasangPilihSuara();
    $('#tombol-ayo').addEventListener('click', function () {
      KK.Suara.efek('klik'); $('#dialog-cerita').hidden = true; Blockly.svgResize(ws);
    });
    $('#tombol-gerbang').addEventListener('click', bukaAreaOrtu);
    $('#jawab-ortu').addEventListener('keydown', function (e) { if (e.key === 'Enter') bukaAreaOrtu(); });
    $('#form-aktivasi').addEventListener('submit', aktifkan);
    $('#tombol-tutup-beli').addEventListener('click', function () { KK.Suara.efek('klik'); $('#dialog-beli').hidden = true; });
    $('#nilai-misi').addEventListener('click', jelaskanNilai);
    $('#menang-stiker').addEventListener('click', function () { $('#dialog-menang').hidden = true; });
    $('#tombol-ulangi-misi').addEventListener('click', function () { hentikanPerayaan(); $('#dialog-menang').hidden = true; bukaMisi(misi.no); });
    $('#tombol-lanjut').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = misi.no < DUNIA.misi.length ? alamatMisi(misi.no + 1) : alamatPeta(SEMUA_DUNIA[DUNIA.no]); });
    $('#tombol-ke-beranda').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = '#/'; });
    $('#tombol-ke-peta').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = alamatPeta(); });
    const tombolSuara = document.querySelectorAll('.tombol-suara');
    function gambarSuara() {
      tombolSuara.forEach(function (t) { t.innerHTML = KK.ikon(KK.Suara.aktif ? 'suara' : 'bisu'); t.setAttribute('aria-label', KK.Suara.aktif ? 'Matikan suara' : 'Nyalakan suara'); });
    }
    gambarSuara();
    tombolSuara.forEach(function (t) { t.addEventListener('click', function () { KK.Suara.atur(!KK.Suara.aktif); gambarSuara(); }); });
    $('#lambat').addEventListener('change', function (e) { if (panggung) panggung.kecepatan = e.target.checked ? 800 : 450; });
  }

  // ---------- Pilihan suara narator ----------
  function pasangPilihSuara() {
    const sel = $('#pilih-suara');
    function isi() {
      const daftar = KK.Suara.daftar();
      sel.innerHTML = '';
      if (!daftar.length) {
        sel.innerHTML = '<option>Tidak ada suara Indonesia</option>';
        sel.disabled = true;
      } else {
        sel.disabled = false;
        daftar.forEach(function (v) {
          const o = document.createElement('option');
          o.value = v.name;
          o.textContent = v.name.replace(/^Microsoft\s+/, '').replace(/\s*-\s*Indonesian.*$/i, '');
          if (KK.Suara.dipakai && KK.Suara.dipakai.name === v.name) o.selected = true;
          sel.appendChild(o);
        });
      }
      $('#saran-edge').hidden = KK.Suara.adaSuaraAlami();
    }
    isi();
    KK.Suara.saatBerubah(isi);
    sel.addEventListener('change', function () {
      KK.Suara.pilih(sel.value);
      KK.Suara.ucap('Halo! Aku Piko. Ayo belajar coding bersama!');
    });
    $('#coba-suara').addEventListener('click', function () {
      KK.Suara.ucap('Halo! Aku Piko. Ayo belajar coding bersama!');
    });
  }

  // ---------- Mulai ----------
  function mulai() {
    if (typeof Blockly === 'undefined') {
      document.body.innerHTML = '<div class="galat"><h1>KidiKode belum bisa dimuat</h1><p>Editor blok perlu internet saat pertama kali dibuka. Sambungkan internet lalu muat ulang halaman ini.</p></div>';
      return;
    }
    pasangTombol();
    window.addEventListener('hashchange', rute);
    rute();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  KK.app = {
    ambilProgram: ambilProgram, get ws() { return ws; },
    // dipakai liburan.js dan laporan.js
    get kategori() { return KAT; },
    bintangMisi: bintangMisi, perluBayar: perluBayar, lunas: lunas, MISI_GRATIS: MISI_GRATIS,
    alamatMisi: alamatMisi, ajakanBeli: tampilkanAjakanBeli, konfeti: konfeti,
    catatanMisi: function (no, d) { return progres.misi[idMisi(no, d)] || null; }
  };
  document.addEventListener('DOMContentLoaded', mulai);
})();
