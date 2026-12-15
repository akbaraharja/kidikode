/* KidiKode — Mesin kategori Menengah & Atas.
 * Program berupa pohon (blok bisa berisi blok lain: ulangi, jika, selama) dan bisa memakai variabel.
 * Hasilnya sama dengan mesin Dasar: daftar langkah untuk dianimasikan panggung.
 *
 * Simpul pernyataan: { id, type, ... }
 *   kk_maju, kk_belok_kiri, kk_belok_kanan, kk_ambil, kk_kuas, kk_lompat
 *   kk_ulangi { n, isi }              kk_jika { sensor, isi }      kk_jika_lain { sensor, isi, lain }
 *   kk_jikav { kond, isi }            kk_jikav_lain { kond, isi, lain }
 *   kk_selama { kond, isi }           kk_ulangi_v { nilai, isi }
 *   kk_atur { var, nilai }            kk_ubah { var, nilai }       kk_katakan { nilai }
 * Simpul nilai:
 *   kk_angka { n }  kk_var { var }  kk_hitung { op, a, b }  kk_banding { op, a, b }  kk_sensor { sensor }  kk_bukan { a }
 */
window.KK = window.KK || {};

(function () {
  const ARAH = { kanan: [1, 0], bawah: [0, 1], kiri: [-1, 0], atas: [0, -1] };
  const URUT = ['kanan', 'bawah', 'kiri', 'atas'];
  const BATAS_LANGKAH = 400;

  const PESAN = Object.assign({}, KK.PESAN, {
    kosong: 'Pasang blok di bawah Mulai dulu, ya!',
    batu: 'Duk! Ada batu besar. Piko harus melompatinya.',
    lompatGagal: 'Hmm, tidak ada batu untuk dilompati di depan Piko.',
    mendarat: 'Piko tidak bisa mendarat di sana.',
    kebanyakan: 'Programnya berputar terus tanpa henti. Periksa syarat berhentinya!',
    wajib: 'Programnya berhasil, tapi coba pakai blok {blok} supaya lebih pintar!',
    katakanSalah: 'Jawaban Piko belum tepat. Coba hitung lagi!',
    katakanKurang: 'Piko belum mengatakan jawabannya. Pakai blok katakan!',
    varSalah: 'Nilai {var} belum sesuai. Coba periksa hitungannya!',
    varBelum: 'Variabel {var} belum diatur nilainya.',
    varian: 'Di peta lain programmu belum berhasil. Programnya harus bisa dipakai di semua peta!',
    bagiNol: 'Tidak bisa membagi dengan nol!'
  });
  KK.PESAN2 = PESAN;

  KK.NAMA_SENSOR = {
    depanKosong: 'jalan di depan kosong',
    adaBatu: 'ada batu di depan',
    adaPohon: 'ada pohon di depan',
    adaBenda: 'ada buah di sini',
    sampai: 'sudah sampai tujuan',
    kiriKosong: 'kiri kosong',
    kananKosong: 'kanan kosong'
  };

  function Gagal(alasan, blokId, ganti) {
    this.alasan = alasan; this.blokId = blokId;
    let p = PESAN[alasan] || PESAN.belumSampai;
    for (const k in ganti || {}) p = p.replace('{' + k + '}', ganti[k]);
    this.pesan = p;
  }

  function cari(daftar, x, y) {
    return (daftar || []).find(function (b) { return b.x === x && b.y === y; });
  }

  /** Hitung semua blok dalam pohon (pernyataan dan nilai). */
  function hitung(simpul) {
    if (!simpul) return 0;
    if (Array.isArray(simpul)) return simpul.reduce(function (a, s) { return a + hitung(s); }, 0);
    return (simpul.type === 'kk_angka' ? 0 : 1) + hitung(simpul.isi) + hitung(simpul.lain) + hitung(simpul.kond) + hitung(simpul.nilai) + hitung(simpul.a) + hitung(simpul.b);
  }
  KK.hitungBlok2 = hitung;

  function pakaiTipe(simpul, tipe) {
    if (!simpul) return false;
    if (Array.isArray(simpul)) return simpul.some(function (s) { return pakaiTipe(s, tipe); });
    return simpul.type === tipe || pakaiTipe(simpul.isi, tipe) || pakaiTipe(simpul.lain, tipe) ||
      pakaiTipe(simpul.kond, tipe) || pakaiTipe(simpul.nilai, tipe) || pakaiTipe(simpul.a, tipe) || pakaiTipe(simpul.b, tipe);
  }

  function jalankanSatu(misi, program) {
    const langkah = [];
    const s = {
      x: misi.piko.x, y: misi.piko.y, arah: misi.piko.arah || 'kanan',
      diambil: new Set(), dicat: new Set(), kuas: false,
      v: Object.assign({}, misi.nilaiAwal || {}), ucap: [], n: 0
    };

    function petak(x, y) {
      if (x < 0 || y < 0 || x >= misi.lebar || y >= misi.tinggi) return 'tepi';
      const r = cari(misi.rintangan, x, y);
      return r ? r.jenis : 'kosong';
    }
    function depan(arah) {
      const d = ARAH[arah || s.arah];
      return { x: s.x + d[0], y: s.y + d[1], d: d };
    }
    function putar(arah, ke) { return URUT[(URUT.indexOf(arah) + (ke === 'kanan' ? 1 : 3)) % 4]; }
    function hemat(id) { if (++s.n > BATAS_LANGKAH) throw new Gagal('kebanyakan', id); }

    function sensor(nama) {
      const f = depan();
      const j = petak(f.x, f.y);
      switch (nama) {
        case 'depanKosong': return j === 'kosong' || j === 'kubangan_aman';
        case 'adaBatu': return j === 'batuBesar';
        case 'adaPohon': return j === 'pohon' || j === 'tepi';
        case 'adaBenda': return (misi.benda || []).some(function (b, i) { return b.ambil && b.x === s.x && b.y === s.y && !s.diambil.has(i); });
        case 'sampai': return !!misi.tujuan && s.x === misi.tujuan.x && s.y === misi.tujuan.y;
        case 'kiriKosong': { const k = depan(putar(s.arah, 'kiri')); return petak(k.x, k.y) === 'kosong'; }
        case 'kananKosong': { const k = depan(putar(s.arah, 'kanan')); return petak(k.x, k.y) === 'kosong'; }
      }
      return false;
    }

    function nilai(e) {
      if (!e) return 0;
      switch (e.type) {
        case 'kk_angka': return Number(e.n) || 0;
        case 'kk_var':
          if (!(e.var in s.v)) throw new Gagal('varBelum', e.id, { var: e.var });
          return s.v[e.var];
        case 'kk_hitung': {
          const a = nilai(e.a), b = nilai(e.b);
          if (e.op === '+') return a + b;
          if (e.op === '-') return a - b;
          if (e.op === '×') return a * b;
          if (e.op === ':') { if (b === 0) throw new Gagal('bagiNol', e.id); return Math.floor(a / b); }
          return 0;
        }
        case 'kk_banding': {
          const a = nilai(e.a), b = nilai(e.b);
          if (e.op === '<') return a < b;
          if (e.op === '>') return a > b;
          if (e.op === '≤') return a <= b;
          if (e.op === '≥') return a >= b;
          if (e.op === '=') return a === b;
          if (e.op === '≠') return a !== b;
          return false;
        }
        case 'kk_sensor': return sensor(e.sensor);
        case 'kk_bukan': return !nilai(e.a);
      }
      return 0;
    }

    function jalan(daftar) {
      for (const p of daftar || []) satu(p);
    }

    function satu(p) {
      hemat(p.id);
      switch (p.type) {
        case 'kk_maju': {
          const f = depan();
          const j = petak(f.x, f.y);
          if (j === 'tepi' || j === 'pohon' || j === 'batuBesar') {
            langkah.push({ blokId: p.id, aksi: 'bentur', x: s.x, y: s.y, dx: f.d[0], dy: f.d[1] });
            throw new Gagal(j === 'batuBesar' ? 'batu' : j, p.id);
          }
          s.x = f.x; s.y = f.y;
          let cat = false;
          if (s.kuas && !s.dicat.has(s.x + ',' + s.y)) { s.dicat.add(s.x + ',' + s.y); cat = true; }
          langkah.push({ blokId: p.id, aksi: 'jalan', x: s.x, y: s.y, cat: cat });
          if (j === 'kubangan') { langkah.push({ blokId: p.id, aksi: 'kotor', x: s.x, y: s.y }); throw new Gagal('kubangan', p.id); }
          if (j === 'sungai') { langkah.push({ blokId: p.id, aksi: 'basah', x: s.x, y: s.y }); throw new Gagal('sungai', p.id); }
          return;
        }
        case 'kk_lompat': {
          const f = depan();
          if (petak(f.x, f.y) !== 'batuBesar') {
            langkah.push({ blokId: p.id, aksi: 'ambilGagal', x: s.x, y: s.y });
            throw new Gagal('lompatGagal', p.id);
          }
          const tx = f.x + f.d[0], ty = f.y + f.d[1];
          const j = petak(tx, ty);
          if (j !== 'kosong') {
            langkah.push({ blokId: p.id, aksi: 'bentur', x: s.x, y: s.y, dx: f.d[0], dy: f.d[1] });
            throw new Gagal('mendarat', p.id);
          }
          s.x = tx; s.y = ty;
          langkah.push({ blokId: p.id, aksi: 'lompat', x: s.x, y: s.y });
          return;
        }
        case 'kk_belok_kiri':
        case 'kk_belok_kanan': {
          const ke = p.type === 'kk_belok_kanan' ? 'kanan' : 'kiri';
          s.arah = putar(s.arah, ke);
          langkah.push({ blokId: p.id, aksi: 'belok', arah: s.arah, ke: ke });
          return;
        }
        case 'kk_ambil': {
          const i = (misi.benda || []).findIndex(function (b, k) { return b.ambil && b.x === s.x && b.y === s.y && !s.diambil.has(k); });
          if (i < 0) {
            langkah.push({ blokId: p.id, aksi: 'ambilGagal', x: s.x, y: s.y });
            throw new Gagal('ambilKosong', p.id);
          }
          s.diambil.add(i);
          if (misi.hitungAmbil) s.v[misi.hitungAmbil] = (s.v[misi.hitungAmbil] || 0) + (misi.benda[i].nilai || 1);
          langkah.push({ blokId: p.id, aksi: 'ambil', benda: i, x: s.x, y: s.y, v: Object.assign({}, s.v) });
          return;
        }
        case 'kk_kuas': {
          s.kuas = true;
          let cat = false;
          if (!s.dicat.has(s.x + ',' + s.y)) { s.dicat.add(s.x + ',' + s.y); cat = true; }
          langkah.push({ blokId: p.id, aksi: 'kuas', x: s.x, y: s.y, cat: cat });
          return;
        }
        case 'kk_ulangi': {
          langkah.push({ blokId: p.id, aksi: 'pikir' });
          for (let i = 0; i < (Number(p.n) || 0); i++) { hemat(p.id); jalan(p.isi); }
          return;
        }
        case 'kk_ulangi_v': {
          langkah.push({ blokId: p.id, aksi: 'pikir' });
          const n = nilai(p.nilai);
          for (let i = 0; i < n; i++) { hemat(p.id); jalan(p.isi); }
          return;
        }
        case 'kk_jika':
        case 'kk_jika_lain': {
          const ya = sensor(p.sensor);
          langkah.push({ blokId: p.id, aksi: 'pikir', ya: ya });
          if (ya) jalan(p.isi); else if (p.type === 'kk_jika_lain') jalan(p.lain);
          return;
        }
        case 'kk_jikav':
        case 'kk_jikav_lain': {
          const ya = !!nilai(p.kond);
          langkah.push({ blokId: p.id, aksi: 'pikir', ya: ya });
          if (ya) jalan(p.isi); else if (p.type === 'kk_jikav_lain') jalan(p.lain);
          return;
        }
        case 'kk_selama': {
          while (true) {
            hemat(p.id);
            const ya = !!nilai(p.kond);
            langkah.push({ blokId: p.id, aksi: 'pikir', ya: ya });
            if (!ya) break;
            jalan(p.isi);
          }
          return;
        }
        case 'kk_atur':
          s.v[p.var] = nilai(p.nilai);
          langkah.push({ blokId: p.id, aksi: 'var', v: Object.assign({}, s.v), nama: p.var });
          return;
        case 'kk_ubah':
          if (!(p.var in s.v)) throw new Gagal('varBelum', p.id, { var: p.var });
          s.v[p.var] += nilai(p.nilai);
          langkah.push({ blokId: p.id, aksi: 'var', v: Object.assign({}, s.v), nama: p.var });
          return;
        case 'kk_katakan': {
          const n = nilai(p.nilai);
          s.ucap.push(n);
          langkah.push({ blokId: p.id, aksi: 'katakan', teks: String(n), x: s.x, y: s.y });
          return;
        }
      }
    }

    try {
      jalan(program);
    } catch (g) {
      if (!(g instanceof Gagal)) throw g;
      return { berhasil: false, alasan: g.alasan, pesan: g.pesan, langkah: langkah, blokSalah: g.blokId };
    }

    const terakhir = program[program.length - 1].id;
    function gagal(alasan, ganti) { const g = new Gagal(alasan, terakhir, ganti); return { berhasil: false, alasan: g.alasan, pesan: g.pesan, langkah: langkah, blokSalah: terakhir }; }

    const harus = (misi.benda || []).filter(function (b) { return b.ambil; }).length;
    if (s.diambil.size < harus) return gagal('belumSemua');
    if (misi.pola) {
      const pola = new Set(misi.pola.map(function (k) { return k[0] + ',' + k[1]; }));
      for (const k of s.dicat) if (!pola.has(k)) return gagal('polaLebih');
      for (const k of pola) if (!s.dicat.has(k)) return gagal('polaKurang');
    }
    if (misi.tujuan && (s.x !== misi.tujuan.x || s.y !== misi.tujuan.y)) return gagal('belumSampai');
    const cek = misi.cek || {};
    if (cek.var) {
      for (const k in cek.var) {
        if (!(k in s.v)) return gagal('varBelum', { var: k });
        if (s.v[k] !== cek.var[k]) return gagal('varSalah', { var: k });
      }
    }
    if (cek.katakan) {
      if (!s.ucap.length) return gagal('katakanKurang');
      if (s.ucap.length !== cek.katakan.length || s.ucap.some(function (n, i) { return n !== cek.katakan[i]; })) return gagal('katakanSalah');
    }
    return { berhasil: true, langkah: langkah };
  }

  /** Jalankan program di peta utama dan semua variasi peta. */
  KK.simulasi2 = function (misi, program) {
    if (!program.length) return { berhasil: false, alasan: 'kosong', pesan: PESAN.kosong, langkah: [], blokSalah: null };
    const peta = [misi].concat((misi.varian || []).map(function (v) { return Object.assign({}, misi, v, { varian: null }); }));
    let hasilUtama = null;
    for (let i = 0; i < peta.length; i++) {
      const h = jalankanSatu(peta[i], program);
      h.peta = peta[i];
      h.nomorPeta = i;
      if (i === 0) hasilUtama = h;
      if (!h.berhasil) {
        if (i > 0) h.pesan = PESAN.varian + ' ' + h.pesan;
        return h;
      }
    }
    for (const t of misi.wajibBlok || []) {
      if (!pakaiTipe(program, t)) {
        return { berhasil: false, alasan: 'wajib', pesan: PESAN.wajib.replace('{blok}', KK.NAMA_BLOK[t] || t), langkah: hasilUtama.langkah, blokSalah: null, peta: misi, nomorPeta: 0 };
      }
    }
    hasilUtama.jumlahBlok = hitung(program);
    return hasilUtama;
  };

  // ---------- Kode teks (Python) untuk kategori Atas ----------
  const PY_SENSOR = {
    depanKosong: 'depan_kosong()', adaBatu: 'ada_batu()', adaPohon: 'ada_pohon()', adaBenda: 'ada_buah()',
    sampai: 'sudah_sampai()', kiriKosong: 'kiri_kosong()', kananKosong: 'kanan_kosong()'
  };
  function pyNilai(e) {
    if (!e) return '0';
    switch (e.type) {
      case 'kk_angka': return String(e.n);
      case 'kk_var': return e.var;
      case 'kk_hitung': return pyNilai(e.a) + ' ' + ({ '×': '*', ':': '//' }[e.op] || e.op) + ' ' + pyNilai(e.b);
      case 'kk_banding': return pyNilai(e.a) + ' ' + ({ '=': '==', '≠': '!=', '≤': '<=', '≥': '>=' }[e.op] || e.op) + ' ' + pyNilai(e.b);
      case 'kk_sensor': return PY_SENSOR[e.sensor];
      case 'kk_bukan': return 'not ' + pyNilai(e.a);
    }
    return '0';
  }
  function pyBaris(daftar, ind, out) {
    const t = '    '.repeat(ind);
    if (!daftar || !daftar.length) { out.push(t + 'pass'); return; }
    daftar.forEach(function (p) {
      switch (p.type) {
        case 'kk_maju': out.push(t + 'maju()'); break;
        case 'kk_lompat': out.push(t + 'lompat()'); break;
        case 'kk_belok_kiri': out.push(t + 'belok_kiri()'); break;
        case 'kk_belok_kanan': out.push(t + 'belok_kanan()'); break;
        case 'kk_ambil': out.push(t + 'ambil()'); break;
        case 'kk_kuas': out.push(t + 'kuas()'); break;
        case 'kk_ulangi': out.push(t + 'for i in range(' + p.n + '):'); pyBaris(p.isi, ind + 1, out); break;
        case 'kk_ulangi_v': out.push(t + 'for i in range(' + pyNilai(p.nilai) + '):'); pyBaris(p.isi, ind + 1, out); break;
        case 'kk_jika': case 'kk_jika_lain':
          out.push(t + 'if ' + PY_SENSOR[p.sensor] + ':'); pyBaris(p.isi, ind + 1, out);
          if (p.type === 'kk_jika_lain') { out.push(t + 'else:'); pyBaris(p.lain, ind + 1, out); }
          break;
        case 'kk_jikav': case 'kk_jikav_lain':
          out.push(t + 'if ' + pyNilai(p.kond) + ':'); pyBaris(p.isi, ind + 1, out);
          if (p.type === 'kk_jikav_lain') { out.push(t + 'else:'); pyBaris(p.lain, ind + 1, out); }
          break;
        case 'kk_selama': out.push(t + 'while ' + pyNilai(p.kond) + ':'); pyBaris(p.isi, ind + 1, out); break;
        case 'kk_atur': out.push(t + p.var + ' = ' + pyNilai(p.nilai)); break;
        case 'kk_ubah': out.push(t + p.var + ' += ' + pyNilai(p.nilai)); break;
        case 'kk_katakan': out.push(t + 'print(' + pyNilai(p.nilai) + ')'); break;
      }
    });
  }
  KK.kodePython = function (program) {
    const out = [];
    if (!program.length) return '# Pasang blok di bawah Mulai';
    pyBaris(program, 0, out);
    return out.join('\n');
  };
})();
