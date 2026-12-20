/* KidiKode — Panggung: menggambar peta misi dan menganimasikan Piko. */
window.KK = window.KK || {};

(function () {
  const S = 100; // ukuran satu kotak (satuan SVG)
  const NS = 'http://www.w3.org/2000/svg';

  function el(tag, attr, isi) {
    const e = document.createElementNS(NS, tag);
    for (const k in attr || {}) e.setAttribute(k, attr[k]);
    if (isi) e.innerHTML = isi;
    return e;
  }

  function label(teks, y) {
    const w = teks.length * 9 + 16;
    return '<g class="kk-label-nama"><rect x="' + (50 - w / 2) + '" y="' + y + '" width="' + w + '" height="18" rx="9" fill="#1D2A4D" opacity=".85"/>' +
      '<text x="50" y="' + (y + 13.5) + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#fff">' + teks + '</text></g>';
  }

  // ---- Gambar benda (pusat kotak di 50,50) ----
  const GAMBAR = {
    rambutan:
      '<g>' +
      '<path d="M50 22c6-8 16-8 20-4c-8 0-14 4-18 10z" fill="#3FAE5A"/>' +
      [[38, 52], [60, 50], [49, 66]].map(function (p) {
        let duri = '';
        for (let a = 0; a < 360; a += 30) {
          const r = a * Math.PI / 180;
          duri += '<path d="M' + (p[0] + Math.cos(r) * 12) + ' ' + (p[1] + Math.sin(r) * 12) + 'L' + (p[0] + Math.cos(r) * 18) + ' ' + (p[1] + Math.sin(r) * 18) + '" stroke="#C62828" stroke-width="3" stroke-linecap="round"/>';
        }
        return duri + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#E53935"/><circle cx="' + (p[0] - 4) + '" cy="' + (p[1] - 4) + '" r="3.5" fill="#FF8A80"/>';
      }).join('') + '</g>',
    pakTani:
      '<g><circle cx="50" cy="44" r="12" fill="#E0A877"/>' +
      '<path d="M22 38 L50 20 L78 38z" fill="#E9C46A" stroke="#B08534" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M36 58h28l4 26H32z" fill="#3B6EA5"/><circle cx="45" cy="45" r="2" fill="#1D2A4D"/><circle cx="55" cy="45" r="2" fill="#1D2A4D"/>' +
      '<path d="M45 51q5 4 10 0" stroke="#1D2A4D" stroke-width="2" fill="none" stroke-linecap="round"/></g>',
    joglo:
      '<g><path d="M14 50 L30 34 H70 L86 50z" fill="#B5532E"/><path d="M30 34 L40 20 H60 L70 34z" fill="#8E3B1F"/>' +
      '<rect x="22" y="50" width="56" height="34" fill="#F6E3B4" stroke="#C98B4E" stroke-width="3"/>' +
      '<rect x="43" y="60" width="14" height="24" fill="#6B4226"/><rect x="27" y="58" width="11" height="10" fill="#6B4226"/><rect x="62" y="58" width="11" height="10" fill="#6B4226"/></g>',
    keranjang:
      '<g><path d="M28 48a22 22 0 0 1 44 0" stroke="#8D5A2B" stroke-width="5" fill="none"/>' +
      '<path d="M20 48h60l-7 32H27z" fill="#C98B4E" stroke="#8D5A2B" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M24 58h52M26 68h48M40 48l-3 32M60 48l3 32" stroke="#8D5A2B" stroke-width="2.5"/></g>',
    batu:
      '<g><circle cx="50" cy="50" r="30" fill="#FFF3B0" opacity=".7" class="kk-kilau"/>' +
      '<path d="M50 24 L70 44 L60 74 H40 L30 44z" fill="#FFC53D" stroke="#E09B00" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M50 24 L56 44 L50 74 M30 44 H70" fill="none" stroke="#FFF7E8" stroke-width="2" opacity=".8"/></g>',
    mercusuar:
      '<g><path d="M38 86 L42 30 H58 L62 86z" fill="#FFF7E8" stroke="#1D2A4D" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40.5 50 H59.5 L60.5 64 H39.5z" fill="#E8603C"/><path d="M39 72 H61 L62 86 H38z" fill="#E8603C"/>' +
      '<rect x="40" y="18" width="20" height="12" rx="3" fill="#1D2A4D"/><rect x="44" y="20" width="12" height="8" fill="#FFC53D" class="kk-lampu"/>' +
      '<path d="M38 18 L50 8 L62 18z" fill="#E8603C"/></g>',
    pohon:
      '<g><rect x="45" y="56" width="10" height="28" rx="3" fill="#8D5A2B"/>' +
      '<circle cx="50" cy="44" r="24" fill="#2E8B57"/><circle cx="38" cy="50" r="14" fill="#3FAE5A"/><circle cx="62" cy="50" r="14" fill="#3FAE5A"/><circle cx="50" cy="34" r="14" fill="#3FAE5A"/></g>',
    kubangan:
      '<g><path d="M14 56c0-14 18-18 30-16c10-6 30-4 38 6c8 8 2 22-12 22c-10 6-34 6-44 0c-10-2-12-6-12-12z" fill="#7A5230"/>' +
      '<ellipse cx="40" cy="54" rx="10" ry="4" fill="#9C6B41"/><ellipse cx="64" cy="58" rx="7" ry="3" fill="#9C6B41"/>' +
      '<circle cx="54" cy="48" r="3" fill="#9C6B41"/></g>',
    pisang:
      '<g><path d="M48 88 L52 40" stroke="#8D6E3F" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M50 42 C30 26 14 30 8 40 C22 36 34 38 50 46z" fill="#3FAE5A"/><path d="M50 42 C70 24 86 28 92 38 C78 34 66 38 50 46z" fill="#2E8B57"/>' +
      '<path d="M50 40 C44 20 50 8 58 4 C56 18 56 28 52 42z" fill="#5CC46E"/>' +
      '<g fill="#FFD54F" stroke="#E0A21F" stroke-width="1.5"><path d="M54 50c6 2 10 8 10 16c-4-4-8-8-12-10z"/><path d="M50 52c4 4 6 10 4 18c-3-5-6-10-7-15z"/><path d="M57 48c7 0 12 4 14 10c-5-2-10-4-15-5z"/></g></g>',
    durian:
      '<g><circle cx="50" cy="56" r="22" fill="#9CCC65" stroke="#689F38" stroke-width="3"/>' +
      '<g fill="#689F38">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) {
        const r = a * Math.PI / 180; return '<path d="M' + (50 + Math.cos(r) * 18) + ' ' + (56 + Math.sin(r) * 18) + 'l' + (Math.cos(r) * 9) + ' ' + (Math.sin(r) * 9) + 'l' + (Math.cos(r + 0.6) * -6) + ' ' + (Math.sin(r + 0.6) * -6) + 'z"/>';
      }).join('') + '</g><path d="M50 34v-10" stroke="#6B4226" stroke-width="5" stroke-linecap="round"/></g>',
    kopi:
      '<g><circle cx="50" cy="50" r="28" fill="#FFF7E8" opacity=".55"/>' +
      '<g transform="rotate(-20 50 50)"><ellipse cx="40" cy="52" rx="11" ry="15" fill="#6B4226"/><path d="M40 39c-4 8 4 18 0 26" stroke="#3E2414" stroke-width="3" fill="none"/></g>' +
      '<g transform="rotate(20 50 50)"><ellipse cx="62" cy="50" rx="11" ry="15" fill="#8D5A2B"/><path d="M62 37c-4 8 4 18 0 26" stroke="#4E2E18" stroke-width="3" fill="none"/></g></g>',
    obor:
      '<g><circle cx="50" cy="34" r="22" fill="#FFC53D" opacity=".3" class="kk-kilau"/>' +
      '<path d="M44 48h12l-3 38h-6z" fill="#8D5A2B"/><rect x="41" y="44" width="18" height="8" rx="3" fill="#6B4226"/>' +
      '<path d="M50 14c8 8 12 16 8 26c-2 5-14 5-16 0c-4-10 2-14 8-26z" fill="#E8603C"/><path d="M50 26c4 4 6 8 4 12c-1 3-7 3-8 0c-2-5 1-7 4-12z" fill="#FFC53D"/></g>',
    batuBesar:
      '<g><ellipse cx="50" cy="78" rx="34" ry="8" fill="#000" opacity=".15"/>' +
      '<path d="M18 74c-4-18 6-36 22-40c10-10 30-8 38 4c10 6 12 22 6 36z" fill="#8C8C8C" stroke="#5E5E5E" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M34 46c6-4 14-4 18 0M58 52c6 0 10 4 12 8" stroke="#B5B5B5" stroke-width="4" fill="none" stroke-linecap="round"/></g>',
    koin:
      '<g><circle cx="50" cy="52" r="22" fill="#FFC53D" stroke="#D99A12" stroke-width="4"/><circle cx="50" cy="52" r="14" fill="none" stroke="#FFE08A" stroke-width="3"/>' +
      '<text x="50" y="60" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="22" fill="#B07A00">K</text></g>',
    anggrek:
      '<g><path d="M50 86V50" stroke="#3FAE5A" stroke-width="5"/>' + [0, 72, 144, 216, 288].map(function (a) {
        return '<ellipse cx="50" cy="30" rx="9" ry="16" fill="#C77DFF" transform="rotate(' + a + ' 50 44)"/>';
      }).join('') + '<circle cx="50" cy="44" r="7" fill="#FFC53D"/></g>',
    kelapa:
      '<g><circle cx="42" cy="56" r="17" fill="#8D5A2B" stroke="#5E3A1A" stroke-width="3"/><circle cx="62" cy="60" r="15" fill="#A0693A" stroke="#5E3A1A" stroke-width="3"/>' +
      '<circle cx="38" cy="50" r="2.5" fill="#3E2414"/><circle cx="45" cy="50" r="2.5" fill="#3E2414"/><circle cx="41" cy="57" r="2.5" fill="#3E2414"/>' +
      '<path d="M50 40c-6-12-18-16-28-14c8 2 16 8 22 16zM52 40c6-12 18-16 28-14c-8 2-16 8-22 16z" fill="#3FAE5A"/></g>',
    celengan:
      '<g><ellipse cx="50" cy="56" rx="30" ry="22" fill="#F48FB1" stroke="#C2185B" stroke-width="3"/><circle cx="70" cy="50" r="3" fill="#1D2A4D"/>' +
      '<rect x="42" y="32" width="16" height="4" rx="2" fill="#C2185B"/><path d="M28 74v8M42 76v8M58 76v8M72 74v8" stroke="#C2185B" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="82" cy="58" rx="6" ry="5" fill="#F06292" stroke="#C2185B" stroke-width="2"/></g>',
    baterai:
      '<g><rect x="24" y="30" width="48" height="40" rx="6" fill="#FFF7E8" stroke="#1D2A4D" stroke-width="4"/><rect x="72" y="42" width="8" height="16" rx="2" fill="#1D2A4D"/>' +
      '<path d="M50 36l-8 16h8l-4 14 12-18h-8l4-12z" fill="#2FB36D"/></g>',
    sungai: '',
    jembatan: '',
    bukit: '',
    sawah: ''
  };

  KK.GAMBAR = GAMBAR; // dipakai juga untuk stiker Tantangan Liburan

  // Kelopak mata Piko (menutup mata di piko-netral.svg) dan bintang pusing di atas kepala.
  const KEDIP = [42.5, 57.5].map(function (x) {
    return '<circle cx="' + x + '" cy="32.8" r="4.6" fill="#1D2A4D"/><path d="M' + (x - 3.4) + ' 33.4q3.4 2.4 6.8 0" stroke="#7CF0FF" stroke-width="1.8" stroke-linecap="round" fill="none"/>';
  }).join('');
  const PUSING = [0, 1, 2].map(function (i) {
    return '<g class="kk-bintang-pusing" style="animation-delay:' + (-i * 0.4) + 's"><path d="M0 -8l2.4 5 5.4.6-4 3.7 1.1 5.4L0 4l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z" fill="#FFC53D" stroke="#1D2A4D" stroke-width="1.5" stroke-linejoin="round"/></g>';
  }).join('');

  const TEMA = {
    jawa: { latar: '#5E9E45', petak: ['#7CC65A', '#8FD16A'] },
    sumatra: { latar: '#24704A', petak: ['#4FA36B', '#5DB078'] },
    kalimantan: { latar: '#1E5B3A', petak: ['#3E8E5A', '#4A9B66'] },
    sulawesi: { latar: '#1F6F8B', petak: ['#5CB88A', '#69C496'] },
    bali: { latar: '#A0522D', petak: ['#E9C77B', '#F0D28C'] },
    papua: { latar: '#14503A', petak: ['#2F8A5B', '#3B9767'] }
  };

  KK.Panggung = function (wadah) {
    this.wadah = wadah;
    this.svg = null;
    this.misi = null;
    this.kecepatan = 450;
  };

  KK.Panggung.prototype.muat = function (misi, tema) {
    this.misi = misi;
    const T = TEMA[tema] || TEMA.jawa;
    this.wadah.innerHTML = '';
    if (misi.urutan) return this._muatUrutan(misi);

    const W = misi.lebar * S, H = misi.tinggi * S;
    const svg = el('svg', { viewBox: '-10 -10 ' + (W + 20) + ' ' + (H + 20), class: 'kk-peta', role: 'img', 'aria-label': 'Peta misi' });
    svg.appendChild(el('defs', {},
      '<pattern id="pBatik" width="20" height="20" patternUnits="userSpaceOnUse">' +
      '<rect width="20" height="20" fill="#E8603C"/><circle cx="10" cy="10" r="4" fill="#FFC53D"/>' +
      '<circle cx="0" cy="0" r="2.5" fill="#FFF7E8"/><circle cx="20" cy="0" r="2.5" fill="#FFF7E8"/><circle cx="0" cy="20" r="2.5" fill="#FFF7E8"/><circle cx="20" cy="20" r="2.5" fill="#FFF7E8"/></pattern>'));
    svg.appendChild(el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, rx: 22, fill: T.latar }));

    const lantai = el('g', {});
    const hiasanJenis = {};
    (misi.hiasan || []).forEach(function (h) { hiasanJenis[h.x + ',' + h.y] = h.jenis; });
    (misi.rintangan || []).forEach(function (r) { if (r.jenis === 'sungai') hiasanJenis[r.x + ',' + r.y] = 'sungai'; });
    for (let y = 0; y < misi.tinggi; y++) {
      for (let x = 0; x < misi.lebar; x++) {
        const j = hiasanJenis[x + ',' + y];
        let warna = T.petak[(x + y) % 2];
        if (j === 'bukit') warna = (x + y) % 2 ? '#C9A76B' : '#BE9B5E';
        if (j === 'sawah') warna = (x + y) % 2 ? '#9EDB7A' : '#A8E384';
        lantai.appendChild(el('rect', { x: x * S + 3, y: y * S + 3, width: S - 6, height: S - 6, rx: 14, fill: warna }));
        if (j === 'sungai' || j === 'jembatan') {
          lantai.lastChild.setAttribute('fill', '#3BA3D9');
          lantai.lastChild.setAttribute('rx', 4);
          lantai.appendChild(el('path', { d: 'M' + (x * S + 14) + ' ' + (y * S + 34) + 'q9 -7 18 0t18 0t18 0t18 0M' + (x * S + 14) + ' ' + (y * S + 66) + 'q9 -7 18 0t18 0t18 0t18 0', stroke: '#BDE7FA', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }));
        }
        if (j === 'jembatan') {
          for (let p = 0; p < 5; p++) lantai.appendChild(el('rect', { x: x * S + 10 + p * 17, y: y * S + 18, width: 13, height: 64, rx: 3, fill: '#B07A45', stroke: '#7A4E26', 'stroke-width': 2 }));
        }
        if (j === 'sawah') {
          lantai.appendChild(el('path', { d: 'M' + (x * S + 18) + ' ' + (y * S + 30) + 'h64M' + (x * S + 18) + ' ' + (y * S + 52) + 'h64M' + (x * S + 18) + ' ' + (y * S + 74) + 'h64', stroke: '#5E9E45', 'stroke-width': 4, 'stroke-dasharray': '6 8', 'stroke-linecap': 'round' }));
        }
      }
    }
    svg.appendChild(lantai);

    // pola batik (titik-titik) dan lapisan cat
    this.lapisCat = el('g', {});
    if (misi.pola) {
      misi.pola.forEach(function (k) {
        const g = el('g', { transform: 'translate(' + k[0] * S + ',' + k[1] * S + ')' });
        g.appendChild(el('rect', { x: 10, y: 10, width: 80, height: 80, rx: 10, fill: 'none', stroke: '#1D2A4D', 'stroke-width': 4, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round', opacity: 0.55 }));
        svg.appendChild(g);
      });
    }
    svg.appendChild(this.lapisCat);

    // sorot tujuan
    if (misi.tujuan) {
      svg.appendChild(el('rect', { x: misi.tujuan.x * S + 6, y: misi.tujuan.y * S + 6, width: S - 12, height: S - 12, rx: 14, fill: '#FFC53D', opacity: 0.45, class: 'kk-tujuan' }));
    }

    const self = this;
    function taruh(jenis, x, y, kelas) {
      const g = el('g', { transform: 'translate(' + x * S + ',' + y * S + ')', class: kelas || '' });
      if (jenis === 'cilo' || jenis === 'gabo') {
        g.appendChild(el('image', { href: jenis === 'cilo' ? 'aset/maskot/cilo-kancil.svg' : 'aset/maskot/gabo-orangutan.svg', x: 12, y: 0, width: 76, height: 82 }));
        g.insertAdjacentHTML('beforeend', label(jenis === 'cilo' ? 'Cilo' : 'Gabo', 80));
      } else {
        g.innerHTML = (GAMBAR[jenis] || '') + (jenis === 'pakTani' ? label('Pak Tani', 80) : '');
      }
      svg.appendChild(g);
      return g;
    }

    (misi.rintangan || []).forEach(function (r) { if (GAMBAR[r.jenis]) taruh(r.jenis, r.x, r.y); });
    (misi.hiasan || []).forEach(function (h) { if (GAMBAR[h.jenis] !== '') taruh(h.jenis, h.x, h.y, 'kk-hiasan'); });
    this.gBenda = (misi.benda || []).map(function (b) { return taruh(b.jenis, b.x, b.y, 'kk-benda'); });

    // Piko
    const piko = el('g', { class: 'kk-piko' });
    // Penunjuk arah hadap (Dunia 2+): panah kuning di tepi kotak
    this.penunjuk = null;
    if (misi.piko.arah) {
      const p = el('g', { class: 'kk-arah' },
        '<rect x="0" y="0" width="100" height="100" fill="none"/>' +
        '<path d="M88 33 L107 50 L88 67z" fill="#FFC53D" stroke="#1D2A4D" stroke-width="3.5" stroke-linejoin="round"/>');
      piko.appendChild(p);
      this.penunjuk = p;
    }
    const badan = el('g', { class: 'kk-piko-badan' });
    this.gambarPiko = el('image', { href: 'aset/maskot/piko-netral.svg', x: 14, y: 0, width: 72, height: 80 });
    badan.appendChild(this.gambarPiko);
    this.kedip = el('g', { class: 'kk-kedip' }, KEDIP);
    badan.appendChild(this.kedip);
    this.pusing = el('g', { class: 'kk-pusing', transform: 'translate(50,6)' }, PUSING);
    badan.appendChild(this.pusing);
    piko.appendChild(badan);
    piko.insertAdjacentHTML('beforeend', label('Piko', 80));
    if (this.penunjuk) piko.appendChild(this.penunjuk); // panah arah paling atas supaya selalu terlihat
    svg.appendChild(piko);
    this.piko = piko;
    this.pikoBadan = badan;

    this.svg = svg;
    this.wadah.appendChild(svg);
    this.papanVar = null;
    if (misi.variabel && misi.variabel.length) {
      this.papanVar = document.createElement('div');
      this.papanVar.className = 'kk-papan-var';
      this.wadah.appendChild(this.papanVar);
    }
    this.ucapan = document.createElement('div');
    this.ucapan.className = 'kk-ucapan';
    this.ucapan.hidden = true;
    this.wadah.appendChild(this.ucapan);
    this.reset();
  };

  KK.Panggung.prototype.tampilVar = function (v, berubah) {
    if (!this.papanVar) return;
    const self = this;
    this.papanVar.innerHTML = (this.misi.variabel || []).map(function (n) {
      const ada = v && n in v;
      return '<span class="kk-var' + (n === berubah ? ' baru' : '') + '"><small>' + n + '</small><b>' + (ada ? v[n].toLocaleString('id-ID') : '?') + '</b></span>';
    }).join('');
    void self;
  };

  KK.Panggung.prototype._muatUrutan = function (misi) {
    const svg = el('svg', { viewBox: '0 0 440 300', class: 'kk-peta', role: 'img', 'aria-label': 'Meja dapur Cilo' });
    svg.appendChild(el('rect', { x: 0, y: 0, width: 440, height: 300, rx: 22, fill: '#F6E3B4' }));
    svg.appendChild(el('rect', { x: 0, y: 200, width: 440, height: 100, rx: 0, fill: '#C98B4E' }));
    svg.appendChild(el('rect', { x: 0, y: 196, width: 440, height: 10, fill: '#8D5A2B' }));
    svg.appendChild(el('image', { href: 'aset/maskot/cilo-kancil.svg', x: 330, y: 50, width: 110, height: 130 }));
    const lc = el('g', { transform: 'translate(335,176)' }); lc.innerHTML = label('Cilo', 0); svg.appendChild(lc);
    this.slot = [];
    for (let i = 0; i < 4; i++) {
      const g = el('g', { transform: 'translate(' + (16 + i * 78) + ',40)' });
      g.appendChild(el('rect', { x: 0, y: 0, width: 68, height: 68, rx: 12, fill: '#FFF7E8', stroke: '#C98B4E', 'stroke-width': 3, 'stroke-dasharray': '6 6' }));
      g.appendChild(el('text', { x: 34, y: 92, 'text-anchor': 'middle', 'font-family': 'Baloo 2, Nunito, sans-serif', 'font-size': 22, 'font-weight': 800, fill: '#8D5A2B' }, String(i + 1)));
      const img = el('image', { x: 4, y: 4, width: 60, height: 60, opacity: 0 });
      g.appendChild(img);
      svg.appendChild(g);
      this.slot.push(img);
    }
    // gelas teh hasil
    this.tehJadi = el('g', { transform: 'translate(150,120)', opacity: 0, class: 'kk-teh-jadi' },
      '<ellipse cx="45" cy="78" rx="44" ry="8" fill="#8D5A2B" opacity=".35"/>' +
      '<path d="M14 6h62l-7 66a6 6 0 0 1-6 6H27a6 6 0 0 1-6-6z" fill="#DFF6F8" stroke="#0A6E7A" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M18 22h54l-5 50a6 6 0 0 1-6 6H29a6 6 0 0 1-6-6z" fill="#B5532E"/>' +
      '<path d="M32 0c-4-8 4-10 0-18M48 0c-4-8 4-10 0-18M64 0c-4-8 4-10 0-18" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>');
    svg.appendChild(this.tehJadi);
    this.svg = svg;
    this.wadah.appendChild(svg);
    this.reset();
  };

  KK.Panggung.prototype.reset = function () {
    const m = this.misi;
    if (!m) return;
    clearTimeout(this._timerKembali);
    if (m.urutan) {
      this.slot.forEach(function (s) { s.setAttribute('opacity', 0); s.removeAttribute('href'); });
      this.tehJadi.setAttribute('opacity', 0);
      return;
    }
    this.lapisCat.innerHTML = '';
    this.gBenda.forEach(function (g) { g.classList.remove('kk-diambil'); });
    this.pos = { x: m.piko.x, y: m.piko.y };
    this.piko.style.transition = 'none';
    this._geser(m.piko.x, m.piko.y);
    void this.piko.getBoundingClientRect();
    this.piko.style.transition = '';
    this.ekspresi('netral');
    this.pikoBadan.classList.remove('kk-goyang', 'kk-joget', 'kk-melangkah', 'kk-kotor', 'kk-basah', 'kk-sedang-pusing');
    if (this.penunjuk) {
      this.sudut = { kanan: 0, bawah: 90, kiri: 180, atas: 270 }[m.piko.arah];
      this.penunjuk.style.transition = 'none';
      this.penunjuk.style.transform = 'rotate(' + this.sudut + 'deg)';
      void this.penunjuk.getBoundingClientRect();
      this.penunjuk.style.transition = '';
    }
    this.svg.classList.remove('kk-menang');
    if (this.ucapan) this.ucapan.hidden = true;
    this.tampilVar(Object.assign({}, m.nilaiAwal || {}));
  };

  KK.Panggung.prototype._geser = function (x, y) {
    this.piko.style.transform = 'translate(' + (x * S) + 'px,' + (y * S) + 'px)';
  };

  KK.Panggung.prototype.ekspresi = function (nama) {
    if (!this.gambarPiko) return;
    this.gambarPiko.setAttribute('href', 'aset/maskot/piko-' + nama + '.svg');
    this.kedip.style.display = nama === 'netral' ? '' : 'none'; // mata ekspresi lain bentuknya berbeda
  };

  function tunggu(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  KK.Panggung.prototype._kelasSesaat = async function (elemen, kelas, ms) {
    elemen.classList.remove(kelas);
    void elemen.getBoundingClientRect();
    elemen.classList.add(kelas);
    await tunggu(ms);
    elemen.classList.remove(kelas);
  };

  /** Menganimasikan satu langkah hasil simulasi. */
  KK.Panggung.prototype.mainkan = async function (l) {
    const v = this.kecepatan;
    const self = this;
    switch (l.aksi) {
      case 'jalan':
        this._geser(l.x, l.y);
        KK.Suara.efek('langkah');
        this.pikoBadan.style.animationDuration = Math.min(v, 480) + 'ms';
        await this._kelasSesaat(this.pikoBadan, 'kk-melangkah', v);
        this.pikoBadan.style.animationDuration = '';
        if (l.cat) this._cat(l.x, l.y);
        break;
      case 'bentur':
        this.piko.style.transform = 'translate(' + (l.x * S + l.dx * 28) + 'px,' + (l.y * S + l.dy * 28) + 'px)';
        await tunggu(v * 0.45);
        KK.Suara.efek('bentur');
        this._geser(l.x, l.y);
        this.ekspresi('bingung');
        this.pikoBadan.classList.add('kk-sedang-pusing');
        await this._kelasSesaat(this.pikoBadan, 'kk-goyang', 700);
        break;
      case 'belok':
        this.sudut += l.ke === 'kanan' ? 90 : -90;
        this.penunjuk.style.transform = 'rotate(' + this.sudut + 'deg)';
        KK.Suara.efek('belok');
        await tunggu(v);
        break;
      case 'basah':
        this.ekspresi('bingung');
        this.pikoBadan.classList.add('kk-basah');
        KK.Suara.efek('bentur');
        await this._kelasSesaat(this.pikoBadan, 'kk-goyang', 500);
        break;
      case 'kotor':
        this.ekspresi('bingung');
        this.pikoBadan.classList.add('kk-kotor');
        KK.Suara.efek('bentur');
        await this._kelasSesaat(this.pikoBadan, 'kk-goyang', 500);
        break;
      case 'ambil':
        KK.Suara.efek('ambil');
        this.gBenda[l.benda].classList.add('kk-diambil');
        if (l.v) this.tampilVar(l.v, this.misi.hitungAmbil);
        this.ekspresi('senang');
        await tunggu(v);
        this.ekspresi('netral');
        break;
      case 'ambilGagal':
        this.ekspresi('bingung');
        KK.Suara.efek('bentur');
        await this._kelasSesaat(this.pikoBadan, 'kk-goyang', 500);
        break;
      case 'lompat':
        this.piko.style.transform = 'translate(' + ((this.pos.x * S + l.x * S) / 2) + 'px,' + ((this.pos.y * S + l.y * S) / 2 - 60) + 'px)';
        KK.Suara.efek('belok');
        await tunggu(v * 0.6);
        this._geser(l.x, l.y);
        KK.Suara.efek('langkah');
        await tunggu(v * 0.6);
        break;
      case 'pikir':
        await tunggu(Math.min(220, v * 0.4));
        break;
      case 'var':
        this.tampilVar(l.v, l.nama);
        KK.Suara.efek('klik');
        await tunggu(v * 0.9);
        break;
      case 'katakan':
        this.ucapan.textContent = l.teks;
        this.ucapan.hidden = false;
        this.ekspresi('senang');
        KK.Suara.ucap(l.teks);
        await tunggu(v * 2);
        this.ekspresi('netral');
        break;
      case 'kuas':
        KK.Suara.efek('ambil');
        if (l.cat) this._cat(l.x, l.y);
        await tunggu(v * 0.7);
        break;
      case 'kartu': {
        const img = this.slot[l.indeks];
        if (img) {
          img.setAttribute('href', KK.IKON[l.kartu.replace('kk_kartu_', '')]);
          img.setAttribute('opacity', 1);
          await this._kelasSesaat(img, 'kk-muncul', 10);
        }
        KK.Suara.efek('langkah');
        await tunggu(v * 1.2);
        break;
      }
    }
    if (typeof l.x === 'number' && typeof l.y === 'number') this.pos = { x: l.x, y: l.y };
    return self;
  };

  KK.Panggung.prototype._cat = function (x, y) {
    this.lapisCat.appendChild(el('rect', { x: x * S + 8, y: y * S + 8, width: S - 16, height: S - 16, rx: 10, fill: 'url(#pBatik)', class: 'kk-cat' }));
  };

  KK.Panggung.prototype.rayakan = async function () {
    if (this.misi.urutan) {
      this.tehJadi.setAttribute('opacity', 1);
      return;
    }
    this.ekspresi('senang');
    this.svg.classList.add('kk-menang');
    this.pikoBadan.classList.add('kk-joget'); // terus menari di belakang dialog sampai papan diatur ulang
    await tunggu(1300);
  };

  /** Program salah: petak tempat Piko berhenti berkedip merah, lalu Piko kembali ke awal. */
  KK.Panggung.prototype.salahLaluKembali = function (ms) {
    const self = this;
    clearTimeout(this._timerKembali);
    if (!this.misi.urutan && this.pos) {
      this.lapisCat.appendChild(el('rect', { x: this.pos.x * S + 4, y: this.pos.y * S + 4, width: S - 8, height: S - 8, rx: 14, class: 'kk-petak-salah' }));
    }
    this._timerKembali = setTimeout(function () {
      if (self.misi.urutan) { self.reset(); return; }
      self._geser(self.misi.piko.x, self.misi.piko.y);
      self._timerKembali = setTimeout(function () { self.reset(); }, 450);
    }, ms || 1500);
  };

  KK.Panggung.prototype.sedih = function () {
    if (!this.misi.urutan) this.ekspresi('bingung');
  };
})();
