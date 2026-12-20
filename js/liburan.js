/* KidiKode — Tantangan Liburan: satu misi baru sehari, 14 stiker, lalu sertifikat bernama anak.
 * Semua data (termasuk nama anak) hanya disimpan di perangkat ini.
 */
window.KK = window.KK || {};

KK.Liburan = (function () {
  const $ = function (s) { return document.querySelector(s); };
  const KUNCI = 'kidikode.tantangan';
  const HARI = 14;
  // Satu stiker khas untuk tiap hari: [gambar, nama]
  const STIKER = [
    ['rambutan', 'Rambutan'], ['joglo', 'Rumah Joglo'], ['cilo', 'Cilo'], ['durian', 'Durian'], ['kopi', 'Kopi'],
    ['obor', 'Obor'], ['gabo', 'Gabo'], ['anggrek', 'Anggrek'], ['kelapa', 'Kelapa'], ['pakTani', 'Pak Tani'],
    ['pisang', 'Pisang'], ['keranjang', 'Keranjang'], ['batu', 'Batu Ajaib'], ['mercusuar', 'Mercusuar']
  ];
  const ASET = { cilo: 'aset/maskot/cilo-kancil.svg', gabo: 'aset/maskot/gabo-orangutan.svg' };

  function tanggal(t) {
    t = t || new Date();
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }
  function muat() {
    try {
      const d = JSON.parse(localStorage.getItem(KUNCI));
      return d && Array.isArray(d.stiker) && KK.KATEGORI[d.kat] ? d : null;
    } catch (e) { return null; }
  }
  function simpan(d) { localStorage.setItem(KUNCI, JSON.stringify(d)); }
  function aman(t) { const e = document.createElement('i'); e.textContent = t; return e.innerHTML; }
  function rapikanNama(t) { return t.replace(/\s+/g, ' ').trim().slice(0, 24); }

  function gambarStiker(i) {
    const j = STIKER[i][0];
    return ASET[j] ? '<img class="stiker" src="' + ASET[j] + '" alt="">' : '<svg class="stiker" viewBox="0 0 100 100" aria-hidden="true">' + KK.GAMBAR[j] + '</svg>';
  }

  function sudahHariIni(d) { return d.stiker.some(function (s) { return s.tgl === tanggal(); }); }
  function tamat(d) { return d.stiker.length >= HARI; }
  /** Versi gratis punya 5 misi per kelompok umur, jadi 5 stiker pertama gratis. */
  function tertahanBayar(d) { return !KK.app.lunas() && d.stiker.length >= KK.app.MISI_GRATIS; }

  /** Misi baru pertama yang belum selesai. Kalau semua sudah selesai: misi dengan bintang paling sedikit. */
  function misiHariIni(d) {
    let ulang = null;
    for (const dunia of KK.KATEGORI[d.kat].dunia) {
      for (const m of dunia.misi) {
        if (KK.app.perluBayar(m.no, dunia)) continue;
        const b = KK.app.bintangMisi(m.no, dunia);
        if (!b) return { dunia: dunia, misi: m, baru: true };
        if (!ulang || b < ulang.b) ulang = { dunia: dunia, misi: m, baru: false, b: b };
      }
    }
    return ulang;
  }

  /** Dipanggil saat misi berhasil, sebelum progres disimpan. Mengembalikan data stiker baru, atau null. */
  function catatMenang(dunia, misi, pertamaKali) {
    const d = muat();
    if (!d || tamat(d) || dunia.kat !== d.kat || sudahHariIni(d) || tertahanBayar(d)) return null;
    const h = misiHariIni(d);
    if (!pertamaKali && h && h.baru) return null; // masih ada misi baru: mengulang misi lama belum dihitung
    d.stiker.push({ tgl: tanggal(), misi: dunia.id + 'm' + misi.no });
    if (tamat(d)) d.lulus = tanggal();
    simpan(d);
    const ke = d.stiker.length;
    return { ke: ke, gambar: gambarStiker(ke - 1), tamat: tamat(d) };
  }

  function gambarBeranda() {
    const d = muat();
    const n = d ? d.stiker.length : 0;
    $('#liburan-stiker').innerHTML = gambarStiker(Math.min(n, HARI - 1));
    $('#liburan-status').textContent = !d ? '14 hari, satu misi sehari'
      : tamat(d) ? 'Lulus! Lihat sertifikatmu'
        : n + ' dari ' + HARI + ' stiker' + (sudahHariIni(d) ? ' · hari ini selesai' : ' · ayo main hari ini');
  }

  function kalender(d) {
    const n = d ? d.stiker.length : 0;
    const aktif = d && !tamat(d) && !sudahHariIni(d) ? n : -1;
    return '<ol class="kalender">' + STIKER.map(function (s, i) {
      const ada = i < n;
      return '<li class="' + (ada ? 'ada' : '') + (i === aktif ? ' kini' : '') + '" aria-label="Hari ' + (i + 1) + (ada ? ', stiker ' + s[1] : ', belum') + '">' +
        '<b>' + (i + 1) + '</b>' + gambarStiker(i) + '<span>' + (ada ? s[1] : '?') + '</span></li>';
    }).join('') + '</ol>';
  }

  function gambar() {
    const d = muat(), isi = $('#isi-tantangan');
    if (d && tamat(d)) return gambarSertifikat(d);
    let atas;
    if (!d) {
      const k = KK.app.kategori;
      atas = '<form id="form-mulai" class="kartu-halaman kartu-ajak"><img src="aset/maskot/piko-semangat.svg" alt="">' +
        '<div><h2>Siap bertualang selama liburan?</h2><p>Selesaikan satu misi baru setiap hari dan kumpulkan 14 stiker Nusantara. Kalau lengkap, kamu dapat sertifikat! Boleh libur sehari, stikermu tidak hilang.</p>' +
        '<label for="nama-anak">Namamu untuk sertifikat (boleh diisi nanti)</label>' +
        '<input id="nama-anak" class="isian" type="text" maxlength="24" autocomplete="off" placeholder="Nama panggilan">' +
        '<p class="info-kecil">Nama hanya disimpan di perangkat ini. Kelompok umur: <b>' + k.nama + ' (' + k.umur + ')</b>, bisa diganti di Beranda sebelum mulai.</p>' +
        '<button class="tombol tombol-besar" type="submit">Mulai tantangan ' + KK.ikon('main') + '</button></div></form>';
    } else if (sudahHariIni(d)) {
      atas = '<div class="kartu-halaman kartu-ajak"><img src="aset/maskot/piko-senang.svg" alt=""><div><h2>Stiker hari ini sudah kamu dapat!</h2><p>Tinggal ' + (HARI - d.stiker.length) + ' stiker lagi. Sampai jumpa besok, ya!</p></div></div>';
    } else if (tertahanBayar(d)) {
      atas = '<div class="kartu-halaman kartu-ajak"><img src="aset/maskot/piko-semangat.svg" alt=""><div><h2>Hebat, sudah ' + d.stiker.length + ' stiker!</h2><p>Hari berikutnya ada di versi lengkap. Stikermu tetap tersimpan.</p><button id="buka-lengkap" class="tombol" type="button">Minta Ayah atau Ibu</button></div></div>';
    } else {
      const h = misiHariIni(d);
      atas = '<div class="kartu-halaman kartu-ajak"><img src="aset/maskot/piko-semangat.svg" alt=""><div><p class="label-baru">Misi hari ke-' + (d.stiker.length + 1) + '</p><h2>' + aman(h.misi.judul) + '</h2><p>' + aman(h.misi.tujuanTeks) + '</p>' +
        '<a class="tombol tombol-besar" href="' + KK.app.alamatMisi(h.misi.no, h.dunia) + '">Main sekarang ' + KK.ikon('main') + '</a></div></div>';
    }
    isi.innerHTML = atas + kalender(d) +
      (KK.app.lunas() ? '' : '<p class="info-kecil tengah">Untuk orang tua: hari 1 sampai 5 gratis, hari 6 sampai 14 memakai misi versi lengkap.</p>');
    if (!d) {
      $('#form-mulai').addEventListener('submit', function (e) {
        e.preventDefault();
        KK.Suara.efek('klik');
        simpan({ mulai: tanggal(), kat: KK.app.kategori.id, nama: rapikanNama($('#nama-anak').value), stiker: [] });
        gambar();
      });
    }
    const beli = $('#buka-lengkap');
    if (beli) beli.addEventListener('click', function () { KK.app.ajakanBeli('misi'); });
  }

  // ---------- Sertifikat ----------
  function muatGambar(src) {
    return new Promise(function (ya, tidak) { const g = new Image(); g.onload = function () { ya(g); }; g.onerror = tidak; g.src = src; });
  }
  function sumberStiker(i) {
    const j = STIKER[i][0];
    if (ASET[j]) return ASET[j];
    const isi = KK.GAMBAR[j];
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100">' + isi + '</svg>');
  }
  function tanggalPanjang(tgl) {
    const p = tgl.split('-');
    return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  async function lukisSertifikat(d) {
    const L = 1754, T = 1240; // A4 mendatar, 150 dpi
    const c = document.createElement('canvas');
    c.width = L; c.height = T;
    const x = c.getContext('2d');
    const judul = '"Baloo 2", Nunito, sans-serif', teks = 'Nunito, sans-serif';
    try { await Promise.all([document.fonts.load('800 90px "Baloo 2"'), document.fonts.load('800 34px Nunito')]); } catch (e) { /* pakai huruf cadangan */ }
    const g = await Promise.all(['aset/logo/logo-a-piko.svg', 'aset/maskot/piko-senang.svg'].concat(STIKER.map(function (_, i) { return sumberStiker(i); })).map(muatGambar));

    function kotak(x0, y0, w, h, r, warna) {
      x.fillStyle = warna;
      x.beginPath();
      x.moveTo(x0 + r, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + h, r); x.arcTo(x0 + w, y0 + h, x0, y0 + h, r);
      x.arcTo(x0, y0 + h, x0, y0, r); x.arcTo(x0, y0, x0 + w, y0, r); x.closePath(); x.fill();
    }
    x.fillStyle = '#0E9AA7'; x.fillRect(0, 0, L, T);
    kotak(34, 34, L - 68, T - 68, 46, '#FFC53D');
    kotak(48, 48, L - 96, T - 96, 36, '#FFF7E8');

    function pas(gbr, cx, cy, w, h) {
      const r = Math.min(w / gbr.naturalWidth, h / gbr.naturalHeight), a = gbr.naturalWidth * r, b = gbr.naturalHeight * r;
      x.drawImage(gbr, cx - a / 2, cy - b / 2, a, b);
    }
    function tulis(t, y, ukuran, warna, huruf, maks) {
      x.font = '800 ' + ukuran + 'px ' + huruf;
      while (x.measureText(t).width > (maks || 1300) && ukuran > 24) { ukuran -= 4; x.font = '800 ' + ukuran + 'px ' + huruf; }
      x.fillStyle = warna; x.fillText(t, L / 2, y);
    }
    x.textAlign = 'center';
    pas(g[0], L / 2, 145, 420, 120);
    tulis('SERTIFIKAT', 320, 104, '#0A6E7A', judul);
    tulis('Lulus Tantangan Liburan 14 Hari', 388, 46, '#B4401F', judul);
    tulis('diberikan kepada', 462, 32, '#1D2A4D', teks);
    tulis(d.nama || 'Programmer Cilik', 590, 124, '#1D2A4D', judul, 1000);
    x.strokeStyle = '#FFC53D'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(L / 2 - 420, 632); x.lineTo(L / 2 + 420, 632); x.stroke();
    const k = KK.KATEGORI[d.kat];
    tulis('yang menyelesaikan 14 tantangan coding bersama Piko', 700, 36, '#1D2A4D', teks);
    tulis('Kelompok ' + k.nama + ', ' + k.umur + '  ·  ' + tanggalPanjang(d.lulus || d.stiker[HARI - 1].tgl), 752, 32, '#1D2A4D', teks);
    pas(g[1], 215, 520, 230, 260);
    pas(g[2 + 13], L - 215, 510, 250, 270);
    for (let i = 0; i < HARI; i++) {
      const cx = 215 + (i % 7) * 220.6, cy = 880 + Math.floor(i / 7) * 160;
      x.fillStyle = '#fff'; x.strokeStyle = '#5FD3DB'; x.lineWidth = 6;
      x.beginPath(); x.arc(cx, cy, 68, 0, Math.PI * 2); x.fill(); x.stroke();
      pas(g[2 + i], cx, cy, 98, 98);
    }
    tulis('kidikode.com', 1160, 30, '#0A6E7A', teks);
    return c;
  }

  function gambarSertifikat(d) {
    const isi = $('#isi-tantangan');
    isi.innerHTML = '<div class="sertifikat-kepala"><h2>Kamu lulus Tantangan Liburan!</h2></div>' +
      '<div id="sertifikat" class="sertifikat"><p>Menyiapkan sertifikat…</p></div>' +
      '<form id="form-nama" class="kartu-halaman form-nama"><label for="nama-anak">Nama di sertifikat</label><div><input id="nama-anak" class="isian" type="text" maxlength="24" autocomplete="off" placeholder="Nama panggilan"><button class="tombol tombol-kedua tombol-kecil" type="submit">Simpan nama</button></div></form>' +
      '<div class="baris-tombol"><button id="sert-bagi" class="tombol" type="button" disabled>' + KK.ikon('bagi') + ' Bagikan ke WhatsApp</button><button id="sert-cetak" class="tombol tombol-kedua" type="button" disabled>' + KK.ikon('cetak') + ' Cetak</button><button id="sert-unduh" class="tombol tombol-kedua" type="button" disabled>' + KK.ikon('unduh') + ' Simpan gambar</button></div>' +
      '<p id="sert-info" class="info-kecil tengah" role="status">Sertifikat memuat nama anak. Bagikan bersama Ayah atau Ibu, ya.</p>' + kalender(d);
    $('#nama-anak').value = d.nama || '';
    $('#form-nama').addEventListener('submit', function (e) {
      e.preventDefault();
      d.nama = rapikanNama($('#nama-anak').value);
      simpan(d); KK.Suara.efek('klik'); siapkan(d);
    });
    if (!d.dirayakan) { d.dirayakan = true; simpan(d); KK.app.konfeti(); KK.Suara.efek('menang'); }
    return siapkan(d);
  }

  let nomorLukis = 0;
  async function siapkan(d) {
    const ini = ++nomorLukis, wadah = $('#sertifikat');
    let berkas, url;
    try {
      const c = await lukisSertifikat(d);
      url = c.toDataURL('image/png');
      const blob = await new Promise(function (ya) { c.toBlob(ya, 'image/png'); });
      berkas = new File([blob], 'sertifikat-kidikode.png', { type: 'image/png' });
    } catch (e) {
      if (ini === nomorLukis && wadah) wadah.innerHTML = '<p>Sertifikat belum bisa dibuat. Sambungkan internet, lalu buka halaman ini lagi.</p>';
      return;
    }
    if (ini !== nomorLukis || !wadah.isConnected) return;
    const g = new Image();
    g.src = url;
    g.alt = 'Sertifikat Lulus Tantangan Liburan atas nama ' + (d.nama || 'Programmer Cilik');
    wadah.replaceChildren(g);

    function unduh() { const a = document.createElement('a'); a.href = url; a.download = berkas.name; a.click(); }
    const pesan = 'Anakku lulus Tantangan Liburan 14 Hari di KidiKode, belajar coding sambil bermain! https://kidikode.com';
    $('#sert-unduh').onclick = unduh;
    $('#sert-cetak').onclick = function () {
      const p = new Image();
      p.onload = function () { $('#cetak').replaceChildren(p); window.print(); };
      p.src = url;
    };
    // Membagikan nama anak ke luar aplikasi: lewat gerbang orang tua dulu.
    $('#sert-bagi').onclick = function () {
      const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), info = $('#sert-info');
      info.innerHTML = '<form id="gerbang-bagi" class="gerbang-bagi"><label for="jawab-bagi">Khusus orang tua: berapa ' + a + ' × ' + b + '?</label><input id="jawab-bagi" class="isian" type="number" inputmode="numeric" autocomplete="off"><button class="tombol tombol-kecil" type="submit">Bagikan</button></form>';
      $('#jawab-bagi').focus();
      $('#gerbang-bagi').addEventListener('submit', function (e) {
        e.preventDefault();
        const j = $('#jawab-bagi');
        if (Number(j.value) !== a * b) { j.classList.add('salah'); setTimeout(function () { j.classList.remove('salah'); }, 600); return; }
        info.textContent = 'Sertifikat memuat nama anak.';
        bagikan();
      });
    };
    async function bagikan() {
      if (navigator.canShare && navigator.canShare({ files: [berkas] })) {
        try { await navigator.share({ files: [berkas], text: pesan }); } catch (e) {
          if (e.name !== 'AbortError') $('#sert-info').textContent = 'Belum bisa dibagikan. Coba Simpan gambar, lalu kirim dari galeri.';
        }
        return;
      }
      // Perangkat tanpa menu bagikan (umumnya komputer): simpan gambar, lalu buka WhatsApp dengan pesannya.
      unduh();
      window.open('https://wa.me/?text=' + encodeURIComponent(pesan), '_blank', 'noopener');
      $('#sert-info').textContent = 'Gambar sertifikat sudah disimpan. Lampirkan gambarnya di WhatsApp yang baru terbuka.';
    }
    ['#sert-bagi', '#sert-cetak', '#sert-unduh'].forEach(function (s) { $(s).disabled = false; });
  }

  return { gambar: gambar, gambarBeranda: gambarBeranda, catatMenang: catatMenang, tanggal: tanggal, HARI: HARI, muat: muat };
})();
