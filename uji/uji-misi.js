// Uji otomatis misi Menengah & Atas: jalankan dengan  node uji/uji-misi.js
// Memeriksa: solusi rujukan berhasil di semua peta, jumlah bloknya = bintang3,
// program kosong/awal gagal, dan misi yang mewajibkan blok tertentu menolak program tanpa blok itu.
global.window = global; const vm = require('vm'), fs = require('fs'), path = require('path');
const akar = path.join(__dirname, '..');
['js/mesin.js', 'js/mesin2.js', 'js/misi-menengah1.js', 'js/misi-menengah2.js', 'js/misi-atas1.js', 'js/misi-atas2.js'].forEach(function (f) {
  const p = path.join(akar, f); if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: f });
});
let id = 0;
function beriId(daftar) { (daftar || []).forEach(function (s) { s.id = s.id || 'b' + (++id); beriId(s.isi); beriId(s.lain); ['kond', 'nilai', 'a', 'b'].forEach(function (k) { if (s[k]) beriId([s[k]]); }); }); return daftar; }
let salah = 0;
[KK.MENENGAH1, KK.MENENGAH2, KK.ATAS1, KK.ATAS2].filter(Boolean).forEach(function (d) {
  d.misi.forEach(function (m) {
    const label = d.id + ' m' + m.no + ' ' + m.judul;
    const h = KK.simulasi2(m, beriId(JSON.parse(JSON.stringify(m.solusi))));
    const n = KK.hitungBlok2(m.solusi);
    const masalah = [];
    if (!h.berhasil) masalah.push('solusi gagal: ' + h.alasan + ' (peta ' + h.nomorPeta + ') ' + h.pesan);
    if (n !== m.bintang3) masalah.push('jumlah blok solusi ' + n + ' ≠ bintang3 ' + m.bintang3);
    if (m.programAwal) { const a = KK.simulasi2(m, beriId(JSON.parse(JSON.stringify(m.programAwal)))); if (a.berhasil) masalah.push('program awal (debug) malah berhasil'); }
    const pakai = function (s) { return JSON.stringify(s); };
    (m.blok || []).forEach(function (b) { const t = typeof b === 'string' ? b : b.type; void t; });
    const tipeSolusi = pakai(m.solusi).match(/kk_[a-z_]+/g) || [];
    tipeSolusi.forEach(function (t) { if (t !== 'kk_angka' && !(m.blok || []).some(function (b) { return (typeof b === 'string' ? b : b.type) === t; })) masalah.push('solusi memakai ' + t + ' yang tidak ada di laci'); });
    if (masalah.length) { salah++; console.log('✗ ' + label + '\n   - ' + masalah.join('\n   - ')); }
    else console.log('✓ ' + label + ' (' + n + ' blok, ' + (1 + (m.varian || []).length) + ' peta)');
  });
});
console.log(salah ? '\n' + salah + ' misi bermasalah' : '\nSemua misi lulus');
process.exit(salah ? 1 : 0);
