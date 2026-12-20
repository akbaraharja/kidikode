/* KidiKode — Laporan orang tua: misi selesai, waktu belajar, dan kemampuan yang dilatih.
 * Waktu dihitung hanya saat layar misi terbuka dan anak aktif (ada sentuhan dalam 1 menit terakhir).
 */
window.KK = window.KK || {};

KK.Laporan = (function () {
  const $ = function (s) { return document.querySelector(s); };
  const KUNCI = 'kidikode.waktu'; // { '2026-12-20': detik }
  const DETAK = 5, DIAM = 60000;

  function muatWaktu() { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; } }
  let sentuhan = 0;
  ['pointerdown', 'keydown'].forEach(function (n) { window.addEventListener(n, function () { sentuhan = Date.now(); }, true); });
  setInterval(function () {
    const layar = $('#layar-misi');
    if (document.visibilityState !== 'visible' || !layar || layar.hidden || Date.now() - sentuhan > DIAM) return;
    const w = muatWaktu(), t = KK.Liburan.tanggal();
    w[t] = (w[t] || 0) + DETAK;
    localStorage.setItem(KUNCI, JSON.stringify(w));
  }, DETAK * 1000);

  const KEMAMPUAN = [
    { nama: 'Urutan langkah', arti: 'Menyusun perintah satu per satu dengan urutan yang benar.', cocok: function (d) { return d.id === 'd1'; } },
    { nama: 'Arah dan ruang', arti: 'Membayangkan arah kiri dan kanan dari sudut pandang Piko.', cocok: function (d) { return d.id === 'd2'; } },
    { nama: 'Pola dan pengulangan', arti: 'Menemukan pola lalu meringkasnya dengan blok ulangi.', cocok: function (d) { return d.id === 'n1' || d.id === 'a2'; } },
    { nama: 'Logika jika dan maka', arti: 'Mengambil keputusan berdasarkan keadaan.', cocok: function (d) { return d.id === 'n2'; } },
    { nama: 'Variabel dan hitungan', arti: 'Menyimpan angka dan menghitung di dalam program.', cocok: function (d) { return d.id === 'a1'; } },
    { nama: 'Menemukan kesalahan', arti: 'Membaca program yang keliru, lalu memperbaikinya.', cocok: function (d, m) { return m.jenis === 'Debug'; } },
    { nama: 'Memecahkan masalah besar', arti: 'Menggabungkan semua kemampuan di Misi Bos.', cocok: function (d, m) { return m.jenis === 'Bos'; } }
  ];

  function menit(detik) { return detik ? Math.max(1, Math.round(detik / 60)) : 0; }
  function teksWaktu(m) { return m < 60 ? m + ' menit' : Math.floor(m / 60) + ' jam' + (m % 60 ? ' ' + m % 60 + ' mnt' : ''); }

  /** Gerbang orang tua ditanyakan setiap kali halaman dibuka. */
  function gambar() {
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    $('#isi-ortu').innerHTML = '<form id="gerbang-laporan" class="kartu-halaman gerbang-laporan"><h2>Khusus orang tua</h2><label for="jawab-laporan">Berapa ' + a + ' × ' + b + '?</label>' +
      '<div><input id="jawab-laporan" class="isian" type="number" inputmode="numeric" autocomplete="off"><button class="tombol" type="submit">Buka laporan</button></div></form>';
    $('#gerbang-laporan').addEventListener('submit', function (e) {
      e.preventDefault();
      const j = $('#jawab-laporan');
      if (Number(j.value) === a * b) return isi();
      j.classList.add('salah'); setTimeout(function () { j.classList.remove('salah'); }, 600);
    });
  }

  function hitung(daftar) { return daftar.filter(function (p) { return KK.app.bintangMisi(p.m.no, p.d) > 0; }).length; }

  function isi() {
    const pasangan = []; // semua misi di kelompok umur yang sudah dicoba, atau yang sedang dipilih
    const kat = Object.keys(KK.KATEGORI).map(function (k) { return KK.KATEGORI[k]; }).filter(function (k) {
      return k === KK.app.kategori || k.dunia.some(function (d) { return d.misi.some(function (m) { return KK.app.bintangMisi(m.no, d); }); });
    });
    kat.forEach(function (k) { k.dunia.forEach(function (d) { d.misi.forEach(function (m) { pasangan.push({ d: d, m: m }); }); }); });
    const selesai = hitung(pasangan);
    const bintang = pasangan.reduce(function (n, p) { return n + KK.app.bintangMisi(p.m.no, p.d); }, 0);

    const w = muatWaktu(), hari = [];
    let detikMinggu = 0;
    for (let i = 6; i >= 0; i--) {
      const t = new Date(); t.setDate(t.getDate() - i);
      const s = w[KK.Liburan.tanggal(t)] || 0;
      detikMinggu += s;
      hari.push({ nama: t.toLocaleDateString('id-ID', { weekday: 'short' }), panjang: t.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }), m: menit(s) });
    }
    const minggu = menit(detikMinggu);
    const puncak = Math.max.apply(null, hari.map(function (h) { return h.m; }));
    const total = menit(Object.keys(w).reduce(function (n, k) { return n + w[k]; }, 0));

    const grafik = puncak ? '<div class="grafik">' + hari.map(function (h, i) {
      const label = h.m && (h.m === puncak || i === 6);
      return '<div class="batang" role="img" tabindex="0" aria-label="' + h.panjang + ': ' + h.m + ' menit"><span class="tip">' + h.panjang + '<br><b>' + h.m + ' menit</b></span>' +
        '<span class="ruang">' + (label ? '<em>' + h.m + '</em>' : '') + '<i style="height:' + (h.m ? Math.max(3, h.m / puncak * 100) : 0) + '%"></i></span><span class="hari">' + (i === 6 ? 'Hari ini' : h.nama) + '</span></div>';
    }).join('') + '</div>' : '<p>Belum ada waktu belajar yang tercatat minggu ini. Pencatatan dimulai saat anak membuka misi.</p>';

    const kemampuan = KEMAMPUAN.map(function (k) {
      const p = pasangan.filter(function (x) { return k.cocok(x.d, x.m); });
      if (!p.length) return '';
      const n = hitung(p);
      return '<li><div class="kem-judul"><b>' + k.nama + '</b><span>' + n + ' dari ' + p.length + ' misi</span></div><div class="kem-jalur"><i style="width:' + (n / p.length * 100) + '%"></i></div><p>' + k.arti + '</p></li>';
    }).join('');

    const berikut = pasangan.find(function (p) { return p.d.kat === KK.app.kategori.id && !KK.app.bintangMisi(p.m.no, p.d); });
    const t = KK.Liburan.muat();
    $('#isi-ortu').innerHTML =
      '<div class="ubin"><div><span>Misi selesai</span><b>' + selesai + '</b><small>dari ' + pasangan.length + ' misi</small></div>' +
      '<div><span>Bintang</span><b>' + bintang + '</b><small>dari ' + pasangan.length * 3 + ' bintang</small></div>' +
      '<div><span>Waktu belajar</span><b>' + teksWaktu(minggu) + '</b><small>7 hari terakhir</small></div></div>' +
      '<section class="kartu-halaman"><h2>Menit belajar per hari</h2>' + grafik + (total > minggu ? '<p class="info-kecil">Sejak awal dicatat: ' + teksWaktu(total) + '.</p>' : '') + '</section>' +
      '<section class="kartu-halaman"><h2>Kemampuan yang dilatih</h2><ul class="kemampuan">' + kemampuan + '</ul></section>' +
      '<section class="kartu-halaman"><h2>Langkah berikutnya</h2><p>' + (berikut ? 'Misi ' + berikut.m.no + ' di ' + berikut.d.nama + ': <b>' + berikut.m.judul + '</b>.' : 'Semua misi di kelompok ini sudah selesai.') + '</p>' +
      '<p>Tantangan Liburan: ' + (t ? '<b>' + t.stiker.length + ' dari ' + KK.Liburan.HARI + ' stiker</b>.' : 'belum dimulai.') + ' <a href="#/tantangan">Buka kalender</a></p></section>' +
      '<p class="info-kecil tengah">Kelompok umur: ' + kat.map(function (k) { return k.nama; }).join(', ') + '. Data hanya tersimpan di perangkat ini dan tidak dikirim ke mana pun.</p>';
    window.scrollTo(0, 0);
  }

  return { gambar: gambar };
})();
