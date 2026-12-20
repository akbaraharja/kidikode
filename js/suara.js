/* KidiKode — Suara: narasi bahasa Indonesia dan efek bunyi sederhana.
 * Narasi memakai suara perangkat. Suara "Natural/Online" (Microsoft Edge) dan Google
 * didahulukan karena jauh lebih alami daripada suara Windows lama.
 */
window.KK = window.KK || {};

KK.Suara = (function () {
  const KUNCI_SUARA = 'kidikode.suaraNarator';
  let ctx = null;
  let suaraDipakai = null;
  let aktif = localStorage.getItem('kidikode.suara') !== 'mati';
  const pendengar = [];

  function daftarIndonesia() {
    if (!('speechSynthesis' in window)) return [];
    return speechSynthesis.getVoices().filter(function (v) { return /^id([-_]|$)/i.test(v.lang); });
  }

  function nilai(v) {
    if (/natural|neural/i.test(v.name)) return 3;
    if (/online|google/i.test(v.name)) return 2;
    return 1;
  }

  function urutkan(daftar) {
    return daftar.slice().sort(function (a, b) { return nilai(b) - nilai(a); });
  }

  function pilihSuara() {
    const daftar = urutkan(daftarIndonesia());
    const simpanan = localStorage.getItem(KUNCI_SUARA);
    suaraDipakai = daftar.find(function (v) { return v.name === simpanan; }) || daftar[0] || null;
    pendengar.forEach(function (f) { f(); });
  }
  if ('speechSynthesis' in window) {
    pilihSuara();
    speechSynthesis.addEventListener('voiceschanged', pilihSuara);
  }

  function audio() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function nada(frek, mulai, lama, jenis, vol) {
    const a = audio();
    if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = jenis || 'sine';
    o.frequency.value = frek;
    const t = a.currentTime + mulai;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + lama + 0.05);
  }

  return {
    get aktif() { return aktif; },
    atur: function (nyala) {
      aktif = nyala;
      localStorage.setItem('kidikode.suara', nyala ? 'nyala' : 'mati');
      if (!nyala && 'speechSynthesis' in window) speechSynthesis.cancel();
    },
    /** Daftar suara Indonesia di perangkat ini, yang paling alami lebih dulu. */
    daftar: function () { return urutkan(daftarIndonesia()); },
    get dipakai() { return suaraDipakai; },
    adaSuaraAlami: function () { return daftarIndonesia().some(function (v) { return nilai(v) >= 2; }); },
    pilih: function (nama) {
      localStorage.setItem(KUNCI_SUARA, nama);
      pilihSuara();
    },
    saatBerubah: function (f) { pendengar.push(f); },
    ucap: function (teks) {
      if (!aktif || !('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(teks);
      u.lang = 'id-ID';
      if (suaraDipakai) u.voice = suaraDipakai;
      // Suara alami sudah ekspresif; suara lama dibuat sedikit lebih pelan dan tinggi agar ramah anak.
      const alami = suaraDipakai && nilai(suaraDipakai) >= 2;
      u.rate = alami ? 0.95 : 0.9;
      u.pitch = alami ? 1.05 : 1.15;
      speechSynthesis.speak(u);
    },
    diam: function () { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
    /** ke: urutan bunyi (bintang ke-1, 2, 3 bernada makin tinggi). */
    efek: function (nama, ke) {
      if (!aktif) return;
      switch (nama) {
        case 'langkah': nada(520, 0, 0.09, 'triangle', 0.12); break;
        case 'ambil': nada(660, 0, 0.1, 'sine'); nada(990, 0.08, 0.16, 'sine'); break;
        case 'bentur': nada(180, 0, 0.18, 'square', 0.08); nada(140, 0.1, 0.2, 'square', 0.06); break;
        case 'menang': 
          // fanfar pendek: ta-ta-ta-taa, ta-taaa, dengan nada pengiring
          [[523, 0, 0.14], [659, 0.12, 0.14], [784, 0.24, 0.14], [1047, 0.36, 0.34], [784, 0.66, 0.14], [1047, 0.8, 0.6]].forEach(function (n) { nada(n[0], n[1], n[2], 'triangle', 0.17); });
          [[262, 0, 0.3], [330, 0.36, 0.3], [392, 0.8, 0.6], [659, 0.8, 0.6]].forEach(function (n) { nada(n[0], n[1], n[2], 'sine', 0.09); });
          break;
        case 'belok': nada(440, 0, 0.08, 'triangle', 0.1); nada(587, 0.07, 0.1, 'triangle', 0.1); break;
        case 'klik': nada(800, 0, 0.05, 'sine', 0.08); break;
        case 'bintang': { const f = [880, 1109, 1319][(ke || 1) - 1] || 1175; nada(f, 0, 0.16, 'triangle', 0.16); nada(f * 1.5, 0.07, 0.3, 'sine', 0.1); break; }
        case 'stiker': nada(587, 0, 0.1, 'triangle', 0.14); nada(880, 0.1, 0.1, 'triangle', 0.14); nada(1175, 0.2, 0.35, 'triangle', 0.14); break;
      }
    }
  };
})();
