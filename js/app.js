/* KidiKode — Aplikasi utama: layar beranda, peta Dunia 1, layar misi. */
window.KK = window.KK || {};

(function () {
  const $ = function (s) { return document.querySelector(s); };
  const DUNIA = KK.DUNIA1;
  const params = new URLSearchParams(location.search);
  const BUKA_SEMUA = params.get('semua') === '1';

  // ---------- Progres (disimpan di perangkat) ----------
  const KUNCI = 'kidikode.progres.v1';
  function muatProgres() {
    try { return JSON.parse(localStorage.getItem(KUNCI)) || { misi: {}, koin: 0 }; }
    catch (e) { return { misi: {}, koin: 0 }; }
  }
  let progres = muatProgres();
  function simpan() { localStorage.setItem(KUNCI, JSON.stringify(progres)); }
  function idMisi(no) { return DUNIA.id + 'm' + no; }
  function bintangMisi(no) { return (progres.misi[idMisi(no)] || {}).bintang || 0; }
  function terbuka(no) { return BUKA_SEMUA || no === 1 || bintangMisi(no - 1) > 0; }
  function totalBintang() {
    return DUNIA.misi.reduce(function (n, m) { return n + bintangMisi(m.no); }, 0);
  }

  // ---------- Navigasi layar ----------
  function tampil(id) {
    document.querySelectorAll('.layar').forEach(function (l) { l.hidden = l.id !== id; });
    window.scrollTo(0, 0);
  }

  function rute() {
    KK.Suara.diam();
    const h = location.hash.replace(/^#\/?/, '');
    const m = h.match(/^misi\/(\d+)$/);
    if (m && terbuka(+m[1]) && DUNIA.misi[+m[1] - 1]) return bukaMisi(+m[1]);
    if (h === 'peta') return bukaPeta();
    tampil('layar-beranda');
    perbaruiKoin();
  }

  function perbaruiKoin() {
    document.querySelectorAll('[data-koin]').forEach(function (e) { e.textContent = progres.koin; });
    document.querySelectorAll('[data-bintang-total]').forEach(function (e) { e.textContent = totalBintang(); });
  }

  // ---------- Peta Dunia 1 ----------
  const TITIK = [
    [90, 430], [190, 360], [300, 410], [400, 330], [500, 390],
    [600, 310], [700, 370], [790, 290], [880, 350], [930, 200]
  ];

  function bukaPeta() {
    tampil('layar-peta');
    perbaruiKoin();
    const wadah = $('#peta-titik');
    wadah.innerHTML = '';
    let jalur = 'M' + TITIK[0].join(' ');
    for (let i = 1; i < TITIK.length; i++) {
      const a = TITIK[i - 1], b = TITIK[i];
      jalur += ' Q' + ((a[0] + b[0]) / 2) + ' ' + (Math.min(a[1], b[1]) - 50) + ' ' + b.join(' ');
    }
    $('#peta-jalur').setAttribute('d', jalur);

    let berikut = null;
    DUNIA.misi.forEach(function (m, i) {
      const buka = terbuka(m.no);
      const b = bintangMisi(m.no);
      if (buka && !b && berikut === null) berikut = m.no;
      const tombol = document.createElement('button');
      tombol.className = 'titik-misi' + (buka ? '' : ' terkunci') + (b ? ' selesai' : '') + (m.jenis === 'Bos' ? ' bos' : '');
      tombol.style.left = (TITIK[i][0] / 10) + '%';
      tombol.style.top = (TITIK[i][1] / 5.2) + '%';
      tombol.setAttribute('aria-label', 'Misi ' + m.no + ': ' + m.judul + (buka ? '' : ' (terkunci)'));
      tombol.innerHTML =
        '<span class="nomor">' + (buka ? (m.jenis === 'Bos' ? '★' : m.no) : '🔒') + '</span>' +
        '<span class="bintang-kecil">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= b ? 'isi' : '') + '">★</i>'; }).join('') + '</span>' +
        '<span class="judul-kecil">' + m.judul + '</span>';
      if (buka) tombol.addEventListener('click', function () { KK.Suara.efek('klik'); location.hash = '#/misi/' + m.no; });
      wadah.appendChild(tombol);
    });
    document.querySelectorAll('.titik-misi').forEach(function (t, i) {
      t.classList.toggle('berikut', berikut === i + 1);
    });
  }

  // ---------- Layar misi ----------
  let ws = null, panggung = null, misi = null;
  let gagal = 0, pakaiPetunjuk = false, berjalan = false;

  function pasangWorkspace() {
    if (ws) return;
    KK.daftarBlok();
    ws = Blockly.inject('area-blok', {
      toolbox: { kind: 'flyoutToolbox', contents: [] },
      renderer: 'zelos',
      media: 'https://cdn.jsdelivr.net/npm/blockly@12.1.0/media/',
      theme: KK.temaBlockly(),
      trashcan: true,
      sounds: false,
      zoom: { startScale: window.innerWidth < 600 ? 1.1 : 1.4, controls: true, wheel: false, pinch: true, minScale: 0.7, maxScale: 1.8 },
      move: { scrollbars: true, drag: true, wheel: true },
      grid: { spacing: 40, length: 3, colour: '#EADBB8', snap: false }
    });
    ws.addChangeListener(Blockly.Events.disableOrphans);
    ws.addChangeListener(function (e) {
      if (e.isUiEvent) return;
      hitungBlok();
      if (!berjalan) sembunyikanGelembung();
    });
    // Ketuk blok di laci: blok langsung masuk ke akhir urutan (seret tetap bisa untuk menyisipkan).
    ws.getFlyout().getWorkspace().addChangeListener(function (e) {
      if (e.type !== Blockly.Events.CLICK || !e.blockId || berjalan) return;
      const asal = ws.getFlyout().getWorkspace().getBlockById(e.blockId);
      if (asal) tambahDiAkhir(asal.type);
    });
    panggung = new KK.Panggung($('#panggung'));
    window.addEventListener('resize', function () { if (ws) Blockly.svgResize(ws); });
  }

  function blokTerakhir() {
    let b = ws.getTopBlocks(false).find(function (x) { return x.type === 'kk_mulai'; });
    while (b && b.getNextBlock()) b = b.getNextBlock();
    return b;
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
    const ekor = blokTerakhir();
    if (!ekor || ekor.type === 'kk_mulai') return;
    ekor.dispose(false, true);
    KK.Suara.efek('klik');
  }

  function hitungBlok() {
    const n = ambilProgram().length;
    $('#jumlah-blok').textContent = n;
    $('#target-blok').textContent = misi ? misi.bintang3 : '-';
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

  function bukaMisi(no) {
    misi = DUNIA.misi[no - 1];
    tampil('layar-misi');
    $('#dialog-menang').hidden = true;
    pasangWorkspace();
    gagal = 0; pakaiPetunjuk = false; berjalan = false;
    $('#judul-misi').textContent = misi.no + '. ' + misi.judul;
    $('#jenis-misi').textContent = misi.jenis;
    $('#tujuan-teks').textContent = misi.tujuanTeks;
    $('#cerita-tujuan').textContent = misi.tujuanTeks;
    sembunyikanGelembung();

    ws.updateToolbox({ kind: 'flyoutToolbox', contents: misi.blok.map(function (t) { return { kind: 'block', type: t }; }) });
    ws.clear();
    const susunan = { type: 'kk_mulai', x: 30, y: 30, deletable: false };
    if (misi.programAwal) {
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

    panggung.muat(misi);
    $('#tombol-jalankan').disabled = false;
    tampilkanCerita();
  }

  function tampilkanCerita() {
    const d = $('#dialog-cerita');
    $('#cerita-teks').textContent = misi.cerita;
    $('#cerita-judul').textContent = 'Misi ' + misi.no + ': ' + misi.judul;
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
        const ik = t.replace('kk_kartu_', '').replace('kk_', '');
        const peta = { kanan: 'kanan', kiri: 'kiri', atas: 'atas', bawah: 'bawah', ambil: 'tangan', kuas: 'kuas', gelas: 'gelas', teh: 'teh', air: 'air', aduk: 'aduk' };
        s.innerHTML = '<img alt="" src="' + KK.IKON[peta[ik]] + '"><b>' + KK.NAMA_BLOK[t] + '</b>';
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
    const program = ambilProgram();
    const hasil = KK.simulasi(misi, program);

    berjalan = true;
    document.body.classList.add('sedang-jalan');
    $('#tombol-jalankan').disabled = true;
    for (const l of hasil.langkah) {
      ws.highlightBlock(l.blokId);
      await panggung.mainkan(l);
    }
    ws.highlightBlock(null);
    berjalan = false;
    document.body.classList.remove('sedang-jalan');
    $('#tombol-jalankan').disabled = false;

    if (hasil.berhasil) return menang(hasil);

    // Gagal: Piko menyemangati, petunjuk bertingkat
    if (hasil.alasan !== 'kosong') gagal++;
    panggung.sedih();
    let teks = hasil.pesan;
    if (gagal >= 2) {
      pakaiPetunjuk = true;
      teks += ' Petunjuk: ' + misi.petunjuk;
    } else if (hasil.alasan !== 'kosong') {
      teks += ' Tidak apa-apa, ayo coba lagi!';
    }
    gelembung(teks, 'gagal');
    KK.Suara.ucap(teks);
    if (gagal >= 4 && hasil.blokSalah) {
      const b = ws.getBlockById(hasil.blokSalah);
      if (b && b.getSvgRoot()) b.getSvgRoot().classList.add('kk-blok-salah');
    }
  }

  async function menang(hasil) {
    KK.Suara.efek('menang');
    await panggung.rayakan();
    let bintang = 1;
    if (!pakaiPetunjuk) bintang++;
    if (hasil.jumlahBlok <= misi.bintang3) bintang++;

    const id = idMisi(misi.no);
    const lama = (progres.misi[id] || {}).bintang || 0;
    let koinBaru = 0;
    if (bintang > lama) {
      koinBaru = (bintang - lama) * 5 + (lama === 0 ? 5 : 0);
      progres.koin += koinBaru;
      progres.misi[id] = { bintang: bintang, blok: hasil.jumlahBlok, selesai: new Date().toISOString() };
      simpan();
    }
    perbaruiKoin();
    konfeti();

    const d = $('#dialog-menang');
    $('#menang-bintang').innerHTML = [1, 2, 3].map(function (n) {
      return '<i class="' + (n <= bintang ? 'isi' : '') + '" style="animation-delay:' + (n * 0.25) + 's">★</i>';
    }).join('');
    const pesan = [];
    if (misi.jenis === 'Bos') pesan.push('Mercusuar Jawa menyala! Kamu hebat!');
    else pesan.push(['Hore, berhasil!', 'Keren sekali!', 'Pintar!'][misi.no % 3]);
    if (bintang < 3 && hasil.jumlahBlok > misi.bintang3) pesan.push('Bisa pakai ' + misi.bintang3 + ' blok saja? Coba lagi untuk bintang ketiga!');
    else if (bintang < 3) pesan.push('Coba lagi tanpa petunjuk untuk dapat bintang penuh!');
    $('#menang-teks').textContent = pesan.join(' ');
    $('#menang-koin').textContent = koinBaru ? '+' + koinBaru + ' koin' : '';
    $('#tombol-lanjut').hidden = misi.no >= DUNIA.misi.length;
    $('#tombol-ke-peta').textContent = misi.no >= DUNIA.misi.length ? 'Kembali ke peta' : 'Peta';
    d.hidden = false;
    for (let i = 1; i <= bintang; i++) setTimeout(function () { KK.Suara.efek('bintang'); }, 250 * i + 200);
    KK.Suara.ucap(pesan[0]);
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
    $('#tombol-main').addEventListener('click', function () { KK.Suara.efek('klik'); location.hash = '#/peta'; });
    $('#tombol-jalankan').addEventListener('click', jalankan);
    $('#tombol-hapus').addEventListener('click', hapusTerakhir);
    $('#tombol-ulang').addEventListener('click', function () {
      if (berjalan) return;
      KK.Suara.efek('klik'); sembunyikanGelembung(); bersihkanSorot(); panggung.reset();
    });
    $('#tombol-dengar').addEventListener('click', function () { KK.Suara.ucap(misi.cerita + ' Tujuannya: ' + misi.tujuanTeks); });
    $('#tujuan').addEventListener('click', function () { KK.Suara.ucap(misi.tujuanTeks); });
    pasangPilihSuara();
    $('#tombol-ayo').addEventListener('click', function () {
      KK.Suara.efek('klik'); $('#dialog-cerita').hidden = true; Blockly.svgResize(ws);
    });
    $('#tombol-ulangi-misi').addEventListener('click', function () { $('#dialog-menang').hidden = true; bukaMisi(misi.no); });
    $('#tombol-lanjut').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = '#/misi/' + (misi.no + 1); });
    $('#tombol-ke-beranda').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = '#/'; });
    $('#tombol-ke-peta').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = '#/peta'; });
    document.querySelectorAll('.tombol-suara').forEach(function (t) {
      function tampilIkon() { t.textContent = KK.Suara.aktif ? '🔊' : '🔈'; t.setAttribute('aria-label', KK.Suara.aktif ? 'Matikan suara' : 'Nyalakan suara'); }
      tampilIkon();
      t.addEventListener('click', function () { KK.Suara.atur(!KK.Suara.aktif); document.querySelectorAll('.tombol-suara').forEach(function (x) { x.textContent = KK.Suara.aktif ? '🔊' : '🔈'; }); });
    });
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

  KK.app = { ambilProgram: ambilProgram, get ws() { return ws; } };
  document.addEventListener('DOMContentLoaded', mulai);
})();
