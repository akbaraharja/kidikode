/* KidiKode — Aplikasi utama: layar beranda, peta Dunia 1, layar misi. */
window.KK = window.KK || {};

(function () {
  const $ = function (s) { return document.querySelector(s); };
  const SEMUA_DUNIA = [KK.DUNIA1, KK.DUNIA2];
  let DUNIA = KK.DUNIA1; // dunia yang sedang dibuka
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
  function totalBintang(d) {
    if (!d) return SEMUA_DUNIA.reduce(function (n, x) { return n + totalBintang(x); }, 0);
    return d.misi.reduce(function (n, m) { return n + bintangMisi(m.no, d); }, 0);
  }
  function duniaTerakhirTerbuka() {
    let hasil = SEMUA_DUNIA[0];
    SEMUA_DUNIA.forEach(function (d) { if (duniaTerbuka(d)) hasil = d; });
    return hasil;
  }

  // ---------- Navigasi layar ----------
  function tampil(id) {
    document.querySelectorAll('.layar').forEach(function (l) { l.hidden = l.id !== id; });
    window.scrollTo(0, 0);
  }

  function rute() {
    KK.Suara.diam();
    const h = location.hash.replace(/^#\/?/, '');
    // #/misi/3 (Dunia 1) atau #/misi/2/3 (dunia 2, misi 3); #/peta atau #/peta/2
    let m = h.match(/^misi\/(?:(\d+)\/)?(\d+)$/);
    if (m) {
      const d = SEMUA_DUNIA[(+m[1] || 1) - 1];
      if (d && d.misi[+m[2] - 1] && terbuka(+m[2], d)) { DUNIA = d; return bukaMisi(+m[2]); }
    }
    m = h.match(/^peta(?:\/(\d+))?$/);
    if (m) {
      const d = SEMUA_DUNIA[(+m[1] || 1) - 1];
      if (d && duniaTerbuka(d)) { DUNIA = d; return bukaPeta(); }
      DUNIA = SEMUA_DUNIA[0]; return bukaPeta();
    }
    tampil('layar-beranda');
    perbaruiKoin();
  }

  function perbaruiKoin() {
    document.querySelectorAll('[data-koin]').forEach(function (e) { e.textContent = progres.koin; });
    document.querySelectorAll('[data-bintang-total]').forEach(function (e) { e.textContent = totalBintang(); });
    document.querySelectorAll('[data-bintang-dunia]').forEach(function (e) { e.textContent = totalBintang(DUNIA); });
    document.querySelectorAll('[data-bintang-maks]').forEach(function (e) { e.textContent = DUNIA.misi.length * 3; });
  }

  function alamatMisi(no, d) { return '#/misi/' + (d || DUNIA).no + '/' + no; }
  function alamatPeta(d) { return '#/peta/' + (d || DUNIA).no; }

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

  function bukaPeta() {
    tampil('layar-peta');
    perbaruiKoin();
    const TITIK = DUNIA.titik;
    const bentuk = BENTUK_PULAU[DUNIA.tema];
    $('#peta-judul').textContent = 'Dunia ' + DUNIA.no + ' · ' + DUNIA.nama;
    $('#peta-subjudul').textContent = DUNIA.subjudul;
    $('#pulau-pasir').setAttribute('d', bentuk.pasir);
    $('#pulau-darat').setAttribute('d', bentuk.darat);
    $('#pulau-darat').setAttribute('fill', bentuk.warnaDarat);
    $('#peta-hiasan').innerHTML = bentuk.hiasan;
    $('#laut-atas').setAttribute('stop-color', bentuk.laut[0]);
    $('#laut-bawah').setAttribute('stop-color', bentuk.laut[1]);
    $('#peta-sahabat-gambar').src = 'aset/maskot/' + (DUNIA.sahabat === 'cilo' ? 'cilo-kancil' : 'gabo-orangutan') + '.svg';
    $('#peta-sahabat-nama').textContent = DUNIA.sahabatNama;
    $('#peta-sahabat').classList.toggle('kiri', DUNIA.tema === 'sumatra');
    // pilihan dunia
    const pilihan = $('#pilih-dunia');
    pilihan.innerHTML = '';
    SEMUA_DUNIA.forEach(function (d) {
      const buka = duniaTerbuka(d);
      const t = document.createElement('button');
      t.className = 'tab-dunia' + (d === DUNIA ? ' aktif' : '') + (buka ? '' : ' terkunci');
      t.innerHTML = (buka ? '' : '🔒 ') + 'Dunia ' + d.no + ' <small>' + d.pulau + '</small>';
      t.setAttribute('aria-label', 'Dunia ' + d.no + ' ' + d.nama + (buka ? '' : ' (terkunci, selesaikan Misi Bos dunia sebelumnya)'));
      t.addEventListener('click', function () {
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
      if (buka) tombol.addEventListener('click', function () { KK.Suara.efek('klik'); location.hash = alamatMisi(m.no); });
      wadah.appendChild(tombol);
    });
    document.querySelectorAll('.titik-misi').forEach(function (t, i) {
      t.classList.toggle('berikut', berikut === i + 1);
    });
  }

  // ---------- Layar misi ----------
  let ws = null, panggung = null, misi = null;
  let gagal = 0, pakaiPetunjuk = false, berjalan = false;

  const layarHp = window.matchMedia('(max-width: 599px)');
  let modeHp = null;

  function pasangWorkspace() {
    if (ws) return;
    KK.daftarBlok();
    buatWorkspace();
    panggung = new KK.Panggung($('#panggung'));
    window.addEventListener('resize', function () { if (ws) Blockly.svgResize(ws); });
    // Lebar layar melewati batas HP/komputer (mis. HP diputar): bangun ulang area blok, program tetap.
    layarHp.addEventListener('change', function () {
      if (!ws || modeHp === layarHp.matches) return;
      const simpan = Blockly.serialization.workspaces.save(ws);
      ws.dispose();
      buatWorkspace();
      if (misi) ws.updateToolbox(isiLaci());
      Blockly.serialization.workspaces.load(simpan, ws);
      setTimeout(function () { Blockly.svgResize(ws); ws.scroll(0, 0); }, 30);
    });
  }

  function isiLaci() {
    return { kind: 'flyoutToolbox', contents: misi.blok.map(function (t) { return { kind: 'block', type: t }; }) };
  }

  function buatWorkspace() {
    // Di HP: laci blok berjajar mendatar di atas, blok lebih kecil, tanpa tombol zoom/tong sampah.
    const hp = modeHp = layarHp.matches;
    document.body.classList.toggle('mode-hp', hp);
    ws = Blockly.inject('area-blok', {
      toolbox: { kind: 'flyoutToolbox', contents: [] },
      horizontalLayout: hp,
      toolboxPosition: 'start',
      renderer: 'zelos',
      media: 'https://cdn.jsdelivr.net/npm/blockly@12.1.0/media/',
      theme: KK.temaBlockly(),
      trashcan: !hp,
      sounds: false,
      zoom: { startScale: hp ? 0.75 : 1.4, controls: !hp, wheel: false, pinch: true, minScale: 0.6, maxScale: 1.8 },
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
    $('#tautan-peta').setAttribute('href', alamatPeta());
    $('#layar-misi').dataset.tema = DUNIA.tema;
    $('#jenis-misi').textContent = misi.jenis;
    $('#tujuan-teks').textContent = misi.tujuanTeks;
    $('#cerita-tujuan').textContent = misi.tujuanTeks;
    sembunyikanGelembung();

    ws.updateToolbox(isiLaci());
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

    panggung.muat(misi, DUNIA.tema);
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
        s.innerHTML = '<img alt="" src="' + KK.ikonBlok(t) + '"><b>' + KK.NAMA_BLOK[t] + '</b>';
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
    const duniaBerikut = SEMUA_DUNIA[DUNIA.no];
    if (misi.jenis === 'Bos') {
      pesan.push('Mercusuar ' + DUNIA.pulau + ' menyala! Kamu hebat!');
      if (duniaBerikut) pesan.push('Dunia ' + duniaBerikut.no + ' ' + duniaBerikut.nama + ' sekarang terbuka!');
    } else pesan.push(['Hore, berhasil!', 'Keren sekali!', 'Pintar!'][misi.no % 3]);
    if (bintang < 3 && hasil.jumlahBlok > misi.bintang3) pesan.push('Bisa pakai ' + misi.bintang3 + ' blok saja? Coba lagi untuk bintang ketiga!');
    else if (bintang < 3) pesan.push('Coba lagi tanpa petunjuk untuk dapat bintang penuh!');
    $('#menang-teks').textContent = pesan.join(' ');
    $('#menang-koin').textContent = koinBaru ? '+' + koinBaru + ' koin' : '';
    const terakhir = misi.no >= DUNIA.misi.length;
    $('#tombol-lanjut').hidden = terakhir && !duniaBerikut;
    $('#tombol-lanjut').textContent = terakhir ? 'Dunia ' + (DUNIA.no + 1) + ' ▶' : 'Lanjut ▶';
    $('#tombol-ke-peta').textContent = terakhir ? 'Kembali ke peta' : 'Peta';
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
    $('#tombol-main').addEventListener('click', function () { KK.Suara.efek('klik'); location.hash = alamatPeta(duniaTerakhirTerbuka()); });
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
    $('#tombol-lanjut').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = misi.no < DUNIA.misi.length ? alamatMisi(misi.no + 1) : alamatPeta(SEMUA_DUNIA[DUNIA.no]); });
    $('#tombol-ke-beranda').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = '#/'; });
    $('#tombol-ke-peta').addEventListener('click', function () { $('#dialog-menang').hidden = true; location.hash = alamatPeta(); });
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
