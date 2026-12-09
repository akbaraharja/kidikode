/* KidiKode — Mesin misi: menjalankan program blok di atas peta (tanpa animasi).
 * Hasil simulasi berupa daftar langkah yang lalu dianimasikan oleh panggung.
 */
window.KK = window.KK || {};

(function () {
  const ARAH = {
    kk_kanan: [1, 0], kk_kiri: [-1, 0], kk_atas: [0, -1], kk_bawah: [0, 1]
  };
  KK.ARAH = ARAH;

  const PESAN = {
    kosong: 'Pasang blok di bawah Mulai dulu, ya!',
    tepi: 'Ups, itu ujung peta. Piko tidak bisa lewat.',
    pohon: 'Aduh, Piko menabrak pohon!',
    kubangan: 'Yaah, Piko masuk kubangan dan jadi kotor!',
    ambilKosong: 'Hmm, di sini tidak ada yang bisa diambil.',
    belumSemua: 'Masih ada yang belum diambil. Coba lagi!',
    belumSampai: 'Hampir! Piko belum sampai di tempat tujuan.',
    polaKurang: 'Masih ada kotak bertitik yang belum diwarnai.',
    polaLebih: 'Ada kotak yang tidak bertitik ikut diwarnai.',
    urutanSalah: 'Hmm, tehnya jadi aneh. Urutannya belum pas.',
    kartuKurang: 'Langkah membuat tehnya belum lengkap.'
  };
  KK.PESAN = PESAN;

  function kunci(x, y) { return x + ',' + y; }

  function cariDi(daftar, x, y) {
    return (daftar || []).find(function (b) { return b.x === x && b.y === y; });
  }

  /** program: [{id, type}] dari atas ke bawah. */
  KK.simulasi = function (misi, program) {
    const langkah = [];
    if (!program.length) {
      return { berhasil: false, alasan: 'kosong', pesan: PESAN.kosong, langkah: langkah, blokSalah: null };
    }

    // Teka-teki urutan (kartu gambar)
    if (misi.urutan) {
      const kartu = [];
      for (const p of program) {
        kartu.push(p.type);
        langkah.push({ blokId: p.id, aksi: 'kartu', kartu: p.type, indeks: kartu.length - 1 });
      }
      // Beberapa urutan bisa sama-sama benar (misalnya teh dulu atau air dulu)
      const pilihan = [misi.urutan].concat(misi.urutanLain || []);
      let blokSalah = null, cocokTerjauh = -1;
      pilihan.forEach(function (u) {
        let i = 0;
        while (i < program.length && program[i].type === u[i]) i++;
        if (i > cocokTerjauh) { cocokTerjauh = i; blokSalah = i < program.length ? program[i].id : null; }
      });
      const benar = !blokSalah && kartu.length === misi.urutan.length;
      if (!benar && !blokSalah && kartu.length < misi.urutan.length) {
        return { berhasil: false, alasan: 'kartuKurang', pesan: PESAN.kartuKurang, langkah, blokSalah: program[program.length - 1].id };
      }
      return benar
        ? { berhasil: true, langkah, jumlahBlok: program.length }
        : { berhasil: false, alasan: 'urutanSalah', pesan: PESAN.urutanSalah, langkah, blokSalah };
    }

    const s = {
      x: misi.piko.x, y: misi.piko.y,
      diambil: new Set(), dicat: new Set(), kuas: false
    };

    for (const p of program) {
      if (ARAH[p.type]) {
        const nx = s.x + ARAH[p.type][0], ny = s.y + ARAH[p.type][1];
        if (nx < 0 || ny < 0 || nx >= misi.lebar || ny >= misi.tinggi) {
          langkah.push({ blokId: p.id, aksi: 'bentur', x: s.x, y: s.y, dx: ARAH[p.type][0], dy: ARAH[p.type][1] });
          return { berhasil: false, alasan: 'tepi', pesan: PESAN.tepi, langkah, blokSalah: p.id };
        }
        const r = cariDi(misi.rintangan, nx, ny);
        if (r && r.jenis === 'pohon') {
          langkah.push({ blokId: p.id, aksi: 'bentur', x: s.x, y: s.y, dx: ARAH[p.type][0], dy: ARAH[p.type][1] });
          return { berhasil: false, alasan: 'pohon', pesan: PESAN.pohon, langkah, blokSalah: p.id };
        }
        s.x = nx; s.y = ny;
        let cat = false;
        if (s.kuas && !s.dicat.has(kunci(nx, ny))) { s.dicat.add(kunci(nx, ny)); cat = true; }
        langkah.push({ blokId: p.id, aksi: 'jalan', x: nx, y: ny, cat: cat });
        if (r && r.jenis === 'kubangan') {
          langkah.push({ blokId: p.id, aksi: 'kotor', x: nx, y: ny });
          return { berhasil: false, alasan: 'kubangan', pesan: PESAN.kubangan, langkah, blokSalah: p.id };
        }
      } else if (p.type === 'kk_ambil') {
        const i = (misi.benda || []).findIndex(function (b) {
          return b.ambil && b.x === s.x && b.y === s.y;
        });
        if (i < 0 || s.diambil.has(i)) {
          langkah.push({ blokId: p.id, aksi: 'ambilGagal', x: s.x, y: s.y });
          return { berhasil: false, alasan: 'ambilKosong', pesan: PESAN.ambilKosong, langkah, blokSalah: p.id };
        }
        s.diambil.add(i);
        langkah.push({ blokId: p.id, aksi: 'ambil', benda: i, x: s.x, y: s.y });
      } else if (p.type === 'kk_kuas') {
        s.kuas = true;
        let cat = false;
        if (!s.dicat.has(kunci(s.x, s.y))) { s.dicat.add(kunci(s.x, s.y)); cat = true; }
        langkah.push({ blokId: p.id, aksi: 'kuas', x: s.x, y: s.y, cat: cat });
      }
    }

    const terakhir = program[program.length - 1].id;
    const harusDiambil = (misi.benda || []).filter(function (b) { return b.ambil; }).length;
    if (s.diambil.size < harusDiambil) {
      return { berhasil: false, alasan: 'belumSemua', pesan: PESAN.belumSemua, langkah, blokSalah: terakhir };
    }
    if (misi.pola) {
      const pola = new Set(misi.pola.map(function (k) { return kunci(k[0], k[1]); }));
      for (const k of s.dicat) {
        if (!pola.has(k)) return { berhasil: false, alasan: 'polaLebih', pesan: PESAN.polaLebih, langkah, blokSalah: terakhir };
      }
      for (const k of pola) {
        if (!s.dicat.has(k)) return { berhasil: false, alasan: 'polaKurang', pesan: PESAN.polaKurang, langkah, blokSalah: terakhir };
      }
    }
    if (misi.tujuan && (s.x !== misi.tujuan.x || s.y !== misi.tujuan.y)) {
      return { berhasil: false, alasan: 'belumSampai', pesan: PESAN.belumSampai, langkah, blokSalah: terakhir };
    }
    return { berhasil: true, langkah, jumlahBlok: program.length };
  };

  /** Hitung jumlah blok paling sedikit untuk menyelesaikan misi peta (untuk memeriksa angka bintang3). */
  KK.solusiTerpendek = function (misi) {
    if (misi.urutan) return misi.urutan.length;
    const aksi = misi.blok;
    const mulai = { x: misi.piko.x, y: misi.piko.y, m: 0, c: '', k: false, n: 0 };
    const antre = [mulai];
    const dilihat = new Set();
    const id = function (s) { return [s.x, s.y, s.m, s.k, s.c].join('|'); };
    dilihat.add(id(mulai));
    while (antre.length) {
      const s = antre.shift();
      if (s.n > 30) return null;
      const prog = s.prog || [];
      const hasil = KK.simulasi(misi, prog.map(function (t, i) { return { id: 'b' + i, type: t }; }));
      if (prog.length && hasil.berhasil) return { jumlah: prog.length, program: prog };
      for (const a of aksi) {
        const p2 = prog.concat([a]);
        const h = KK.simulasi(misi, p2.map(function (t, i) { return { id: 'b' + i, type: t }; }));
        const gagalKeras = !h.berhasil && ['tepi', 'pohon', 'kubangan', 'ambilKosong'].indexOf(h.alasan) >= 0;
        if (gagalKeras) continue;
        // keadaan akhir untuk memangkas pencarian
        let x = misi.piko.x, y = misi.piko.y, m = 0, k = false; const c = new Set();
        for (const l of h.langkah) {
          if (l.aksi === 'jalan') { x = l.x; y = l.y; if (l.cat) c.add(x + ',' + y); }
          if (l.aksi === 'ambil') m |= (1 << l.benda);
          if (l.aksi === 'kuas') { k = true; if (l.cat) c.add(x + ',' + y); }
        }
        const s2 = { x, y, m, k, c: Array.from(c).sort().join(';'), n: p2.length, prog: p2 };
        const key = id(s2);
        if (dilihat.has(key)) continue;
        dilihat.add(key);
        antre.push(s2);
      }
    }
    return null;
  };
})();
