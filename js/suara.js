/* KidiKode — Suara: narasi bahasa Indonesia (suara bawaan perangkat) dan efek bunyi sederhana. */
window.KK = window.KK || {};

KK.Suara = (function () {
  let ctx = null;
  let suaraId = null;
  let aktif = localStorage.getItem('kidikode.suara') !== 'mati';

  function pilihSuara() {
    if (!('speechSynthesis' in window)) return;
    const semua = speechSynthesis.getVoices();
    suaraId = semua.find(function (v) { return /^id/i.test(v.lang) && /google|natural|online/i.test(v.name); }) ||
      semua.find(function (v) { return /^id/i.test(v.lang); }) || null;
  }
  if ('speechSynthesis' in window) {
    pilihSuara();
    speechSynthesis.onvoiceschanged = pilihSuara;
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
    adaNarator: function () { return !!suaraId; },
    ucap: function (teks) {
      if (!aktif || !('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(teks);
      u.lang = 'id-ID';
      if (suaraId) u.voice = suaraId;
      u.rate = 0.92;
      u.pitch = 1.15;
      speechSynthesis.speak(u);
    },
    diam: function () { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
    efek: function (nama) {
      if (!aktif) return;
      switch (nama) {
        case 'langkah': nada(520, 0, 0.09, 'triangle', 0.12); break;
        case 'ambil': nada(660, 0, 0.1, 'sine'); nada(990, 0.08, 0.16, 'sine'); break;
        case 'bentur': nada(180, 0, 0.18, 'square', 0.08); nada(140, 0.1, 0.2, 'square', 0.06); break;
        case 'menang': [523, 659, 784, 1047].forEach(function (f, i) { nada(f, i * 0.12, 0.3, 'triangle', 0.16); }); break;
        case 'klik': nada(800, 0, 0.05, 'sine', 0.08); break;
        case 'bintang': nada(1175, 0, 0.18, 'sine', 0.14); break;
      }
    }
  };
})();
