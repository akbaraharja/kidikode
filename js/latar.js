/* KidiKode — pemandangan latar tiap pulau dan hiasan peta (pohon, rumah adat, gunung, perahu, ombak).
 * Semua gerak memakai transform/opacity lewat CSS supaya ringan di HP.
 */
window.KK = window.KK || {};

(function () {
  // langit: atas, bawah. bukit: jauh, tengah, dekat. laut: warna garis air di cakrawala.
  const WARNA = {
    jawa: { langit: ['#2FB4EA', '#D4F6F3'], bukit: ['#8CC6E0', '#62C48A', '#3FA867'], laut: '#4CC3DC', gunung: true },
    sumatra: { langit: ['#1FA0C4', '#CFF5E4'], bukit: ['#79B7BE', '#3F9F78', '#237457'], laut: '#3AAFC4', gunung: true },
    kalimantan: { langit: ['#27AFC0', '#DDF8DC'], bukit: ['#84C2B4', '#3C9C6C', '#1C6C4B'], laut: '#45BDC0' },
    sulawesi: { langit: ['#2B93E8', '#CDF1FF'], bukit: ['#8FC3EA', '#43B3A4', '#23858C'], laut: '#3FA9DC' },
    bali: { langit: ['#FF8A65', '#FFE6AE'], bukit: ['#D592A2', '#DE9A5E', '#B96B43'], laut: '#F6B98A', gunung: true },
    papua: { langit: ['#2595CC', '#D3F6EC'], bukit: ['#7FB4C9', '#35966D', '#176049'], laut: '#3DB3C8', gunung: true }
  };

  function awan(x, y, s, kelas) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="awan ' + kelas + '" fill="#fff">' +
      '<ellipse cx="0" cy="0" rx="62" ry="20"/><circle cx="-26" cy="-12" r="22"/><circle cx="6" cy="-22" r="29"/><circle cx="34" cy="-10" r="19"/></g></g>';
  }

  function palem(x, y, s, daun, batang) {
    let d = '';
    [[-58, -8], [-44, -34], [-8, -46], [34, -40], [56, -12]].forEach(function (p) {
      d += '<path d="M0 0Q' + (p[0] * 0.5) + ' ' + (p[1] - 18) + ' ' + p[0] + ' ' + (p[1] + 16) + 'Q' + (p[0] * 0.35) + ' ' + (p[1] + 8) + ' 0 0z"/>';
    });
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-6 0Q2-50 12-96l8 2Q12-48 8 0z" fill="' + batang + '"/><g transform="translate(16 -94)"><g class="daun" fill="' + daun + '">' + d + '</g></g></g>';
  }

  /** Pemandangan selayar penuh, dipotong rapi di ukuran layar apa pun. */
  let nomorLatar = 0; // id gradasi harus beda di tiap layar, karena gradasi di layar tersembunyi tidak terpakai
  KK.latar = function (tema) {
    const W = WARNA[tema] || WARNA.jawa, id = 'lt-' + (++nomorLatar);
    return '<svg class="latar-svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + W.langit[0] + '"/><stop offset=".72" stop-color="' + W.langit[1] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'm"><stop offset="0" stop-color="#FFF6C8"/><stop offset=".3" stop-color="#FFE58A" stop-opacity=".75"/><stop offset="1" stop-color="#FFE58A" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="1200" height="900" fill="url(#' + id + ')"/><circle cx="820" cy="190" r="230" fill="url(#' + id + 'm)"/><circle cx="820" cy="190" r="52" fill="#FFF3B8"/>' +
      awan(230, 190, 1.2, 'a1') + awan(600, 110, 0.8, 'a2') + awan(960, 330, 1, 'a3') + awan(420, 360, 0.7, 'a2') +
      (W.gunung
        ? '<path d="M120 700 330 455q22-22 46 0L600 700zM470 700 690 500q18-16 36 0L960 700z" fill="' + W.bukit[0] + '"/><path d="M330 455q22-22 46 0l34 37q-28 14-48-4-24 22-64 2z" fill="#fff" opacity=".65"/>'
        : '<path d="M0 700V610q120-70 260-20 130-80 280-10 150-70 300 5 160-60 360 30v85z" fill="' + W.bukit[0] + '"/>') +
      '<rect y="640" width="1200" height="260" fill="' + W.laut + '"/><path d="M0 655h240M330 672h180M620 652h260M930 674h270" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45" stroke-dasharray="70 46"/>' +
      '<path d="M0 900V742q190-76 420-24 250 54 470-12 190-50 310 8v186z" fill="' + W.bukit[1] + '"/>' +
      palem(130, 752, 1.15, W.bukit[2], '#8A6238') + palem(1060, 742, 1.35, W.bukit[2], '#8A6238') + palem(975, 748, 0.85, W.bukit[2], '#8A6238') +
      '<path d="M0 900V830q270-72 610-18 330 42 590-24v112z" fill="' + W.bukit[2] + '"/></svg>';
  };
  KK.pasangLatar = function (wadah, tema) {
    if (wadah.dataset.tema === tema) return;
    wadah.dataset.tema = tema;
    wadah.innerHTML = KK.latar(tema);
  };

  // ---------- Hiasan peta. Titik (0,0) = tengah bawah benda. ----------
  const RUMAH = {
    jawa: '<path d="M-30-22h60V2h-60z" fill="#F8E7BE"/><path d="M-40-20-22-36h44l18 16z" fill="#C65F35"/><path d="M-22-36-13-54h26l9 18z" fill="#A84724"/><path d="M-6-14H6V2H-6z" fill="#7A4A28"/>',
    sumatra: '<path d="M-30-22h60V2h-60z" fill="#D9663B"/><path d="M-46-50Q-22-28 0-34q22 6 46-16-4 24-14 30h-64q-10-6-14-30z" fill="#6B3A22"/><path d="M-24-14h10v10h-10zM-5-14H5V2H-5zM14-14h10v10H14z" fill="#FFE08A"/>',
    kalimantan: '<path d="M-38-24h76v16h-76z" fill="#C98B4E"/><path d="M-46-22-34-42h68l12 20z" fill="#7A4B2A"/><path d="M-32-8V4M-12-8V4M12-8V4M32-8V4" stroke="#7A4B2A" stroke-width="5"/><path d="M-22-19h10v9h-10zM12-19h10v9H12z" fill="#FFE08A"/>',
    sulawesi: '<path d="M-20-22h40V2h-40z" fill="#E0A04E"/><path d="M-48-58Q-20-34 0-36q20-2 48-22-6 30-24 36h-48q-18-6-24-36z" fill="#8E3B24"/><path d="M-8-14H8V2H-8z" fill="#5B2C1A"/>',
    bali: '<path d="M-20-6h40v8h-40z" fill="#B9A48E"/><path d="M-12-24h24v18h-24z" fill="#D8734A"/><path d="M-26-22 0-38l26 16zM-20-36 0-50l20 14zM-14-48 0-62l14 14z" fill="#5C4433"/>',
    papua: '<path d="M-24-20h48V2h-48z" fill="#C58A4C"/><path d="M-36-18Q-30-54 0-56q30 2 36 38z" fill="#D9B063"/><path d="M-20-32q20 10 40 0M-28-24q28 12 56 0" stroke="#A87B38" stroke-width="3" fill="none"/><path d="M-8 2v-10a8 8 0 0 1 16 0V2z" fill="#5B3A20"/>'
  };
  const bayang = function (r) { return '<ellipse cx="0" cy="3" rx="' + r + '" ry="' + r * 0.26 + '" fill="#0B3B2E" opacity=".2"/>'; };
  const BENDA = {
    gunung: function () { return bayang(52) + '<path d="M-54 4-12-58q12-14 24 0L54 4q-54 12-108 0z" fill="#5E8F7B"/><path d="M0-64q7 0 12 6L54 4q-22 5-42 6Q18-30 0-64z" fill="#477565"/><path d="M-12-58q12-14 24 0l11 17q-11 8-20-2-12 13-28 2z" fill="#fff"/>'; },
    rumah: function (tema) { return bayang(40) + (RUMAH[tema] || RUMAH.jawa); },
    kelapa: function (tema, i) { return bayang(18) + '<g class="goyang-angin" style="animation-delay:' + (-i * 0.7) + 's">' + palem(0, 2, 0.46, i % 2 ? '#2F9E58' : '#258A52', '#9A6B3C') + '</g>'; },
    pohon: function (tema, i) { return bayang(19) + '<g class="goyang-angin" style="animation-delay:' + (-i * 0.9) + 's"><path d="M-4-16h8V3h-8z" fill="#8D5A2B"/><circle cx="0" cy="-30" r="19" fill="#23824C"/><circle cx="-9" cy="-24" r="12" fill="#2F9E58"/><circle cx="10" cy="-26" r="12" fill="#2F9E58"/><circle cx="-2" cy="-37" r="12" fill="#52BE71"/></g>'; },
    perahu: function (tema, i) {
      return '<g class="perahu" style="animation-delay:' + (-i * 1.7) + 's"><path d="M-46 12q46 12 92 0" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>' +
        '<path d="M-36-6h72q-6 18-18 18h-36q-12 0-18-18z" fill="#8E4B2A"/><path d="M-36-6h72l-2 6h-68z" fill="#E8603C"/><path d="M-1-62h4V-6h-4z" fill="#6B3A22"/>' +
        '<path d="M6-58q26 18 24 46H6z" fill="#fff"/><path d="M-4-52q-22 16-22 40h22z" fill="#FFC53D"/></g>';
    }
  };

  function acak(teks) { // bilangan acak tetap, supaya letak hiasan sama setiap kali dibuka
    let h = 2166136261;
    for (let i = 0; i < teks.length; i++) h = Math.imul(h ^ teks.charCodeAt(i), 16777619);
    return function () { h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }

  /** Menaruh hiasan di darat dan laut tanpa menutupi titik misi, jalur, atau tulisan.
   * o: { tema, L, T, svg, darat, pasir, garis, jalur, titik, jariTitik, hindari: [elemen] } */
  KK.hiasPeta = function (o) {
    const r = acak(o.tema + o.L), bingkai = o.svg.getBoundingClientRect(), skala = o.L / bingkai.width;
    const kotak = o.hindari.map(function (e) {
      const b = e.getBoundingClientRect();
      return [(b.left - bingkai.left) * skala, (b.top - bingkai.top) * skala, (b.right - bingkai.left) * skala, (b.bottom - bingkai.top) * skala];
    });
    const inv = o.darat.transform.baseVal.numberOfItems ? o.darat.transform.baseVal.consolidate().matrix.inverse() : null;
    const tes = function (path, x, y) {
      let p = o.svg.createSVGPoint(); p.x = x; p.y = y;
      if (inv) p = p.matrixTransform(inv);
      return o.garis ? path.isPointInStroke(p) : path.isPointInFill(p);
    };
    const jalan = [], panjang = o.jalur.getTotalLength();
    for (let s = 0; s <= panjang; s += 18) { const p = o.jalur.getPointAtLength(s); jalan.push([p.x, p.y]); }
    const ada = [];
    function boleh(x, y, jari, laut) {
      const ty = y - jari * 0.5; // tengah benda
      if (kotak.some(function (k) { return x > k[0] - jari && x < k[2] + jari && ty > k[1] - jari && ty < k[3] + jari; })) return false;
      if (ada.some(function (a) { return Math.hypot(a[0] - x, a[1] - y) < (a[2] + jari) * (laut ? 1.5 : 0.95); })) return false;
      if (laut) {
        if (x < jari || x > o.L - jari || y < jari * 1.4 || y > o.T - jari * 0.6) return false;
        return [[0, 0], [jari, 0], [-jari, 0], [0, -jari * 1.3], [jari * 0.7, jari * 0.7], [-jari * 0.7, jari * 0.7], [jari, -jari], [-jari, -jari]].every(function (p) { return !tes(o.pasir, x + p[0], y + p[1]); });
      }
      if (![[0, 4], [jari * 0.8, 0], [-jari * 0.8, 0]].every(function (p) { return tes(o.darat, x + p[0], y + p[1]); })) return false;
      if (o.titik.some(function (t) { return Math.hypot(t[0] - x, t[1] + 8 - ty) < o.jariTitik + jari * 0.85 + 6; })) return false;
      return jalan.every(function (p) { return Math.hypot(p[0] - x, p[1] - ty) > jari * 0.6 + 8; });
    }
    function sebar(jenis, jari, banyak, laut, ukuran) {
      const hasil = [];
      for (let c = 0; c < 900 && hasil.length < banyak; c++) {
        const x = r() * o.L, y = r() * o.T;
        if (!boleh(x, y, jari * ukuran, laut)) continue;
        ada.push([x, y, jari * ukuran]);
        hasil.push({ jenis: typeof jenis === 'function' ? jenis(hasil.length) : jenis, x: x, y: y, s: ukuran });
      }
      return hasil;
    }
    const b = o.L < 800 ? 1.1 : 1;
    let darat = sebar('gunung', 52, 1, false, b);
    if (!darat.length) darat = sebar('gunung', 52, 1, false, 0.6);
    const gunung = darat[0];
    let rumah = sebar('rumah', 42, 2, false, b);
    if (!rumah.length) rumah = sebar('rumah', 42, 2, false, 0.66);
    darat = darat.concat(rumah, sebar(function (i) { return i % 3 ? 'pohon' : 'kelapa'; }, 20, 22, false, b));
    const laut = sebar('perahu', 46, 3, true, b), kapal = laut[0];
    const gambar = function (d) {
      return d.sort(function (p, q) { return p.y - q.y; }).map(function (h, i) {
        return '<g transform="translate(' + h.x.toFixed(1) + ' ' + h.y.toFixed(1) + ') scale(' + h.s + ')">' + BENDA[h.jenis](o.tema, i) + '</g>';
      }).join('');
    };
    let ombak = '';
    for (let i = 0; i < 26; i++) {
      const x = r() * o.L, y = r() * o.T;
      if (boleh(x, y, 22, true)) ombak += '<path class="riak" style="animation-delay:' + (-r() * 4).toFixed(2) + 's" d="M' + (x - 20).toFixed(0) + ' ' + y.toFixed(0) + 'q10-9 20 0t20 0"/>';
    }
    return { darat: gambar(darat), laut: ombak + gambar(laut), gunung: gunung, kapal: kapal };
  };
})();
