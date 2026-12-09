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
      '<path d="M50 24 L56 44 L50 74 M30 44 H70" stroke="#FFF7E8" stroke-width="2" opacity=".8"/></g>',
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
    bukit: '',
    sawah: ''
  };

  KK.Panggung = function (wadah) {
    this.wadah = wadah;
    this.svg = null;
    this.misi = null;
    this.kecepatan = 450;
  };

  KK.Panggung.prototype.muat = function (misi) {
    this.misi = misi;
    this.wadah.innerHTML = '';
    if (misi.urutan) return this._muatUrutan(misi);

    const W = misi.lebar * S, H = misi.tinggi * S;
    const svg = el('svg', { viewBox: '-10 -10 ' + (W + 20) + ' ' + (H + 20), class: 'kk-peta', role: 'img', 'aria-label': 'Peta misi' });
    svg.appendChild(el('defs', {},
      '<pattern id="pBatik" width="20" height="20" patternUnits="userSpaceOnUse">' +
      '<rect width="20" height="20" fill="#E8603C"/><circle cx="10" cy="10" r="4" fill="#FFC53D"/>' +
      '<circle cx="0" cy="0" r="2.5" fill="#FFF7E8"/><circle cx="20" cy="0" r="2.5" fill="#FFF7E8"/><circle cx="0" cy="20" r="2.5" fill="#FFF7E8"/><circle cx="20" cy="20" r="2.5" fill="#FFF7E8"/></pattern>'));
    svg.appendChild(el('rect', { x: -10, y: -10, width: W + 20, height: H + 20, rx: 22, fill: '#5E9E45' }));

    const lantai = el('g', {});
    const hiasanJenis = {};
    (misi.hiasan || []).forEach(function (h) { hiasanJenis[h.x + ',' + h.y] = h.jenis; });
    for (let y = 0; y < misi.tinggi; y++) {
      for (let x = 0; x < misi.lebar; x++) {
        const j = hiasanJenis[x + ',' + y];
        let warna = (x + y) % 2 ? '#8FD16A' : '#7CC65A';
        if (j === 'bukit') warna = (x + y) % 2 ? '#C9A76B' : '#BE9B5E';
        if (j === 'sawah') warna = (x + y) % 2 ? '#9EDB7A' : '#A8E384';
        lantai.appendChild(el('rect', { x: x * S + 3, y: y * S + 3, width: S - 6, height: S - 6, rx: 14, fill: warna }));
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
      if (jenis === 'cilo') {
        g.appendChild(el('image', { href: 'aset/maskot/cilo-kancil.svg', x: 12, y: 0, width: 76, height: 82 }));
        g.insertAdjacentHTML('beforeend', label('Cilo', 80));
      } else {
        g.innerHTML = (GAMBAR[jenis] || '') + (jenis === 'pakTani' ? label('Pak Tani', 80) : '');
      }
      svg.appendChild(g);
      return g;
    }

    (misi.rintangan || []).forEach(function (r) { taruh(r.jenis, r.x, r.y); });
    (misi.hiasan || []).forEach(function (h) { if (GAMBAR[h.jenis] !== '') taruh(h.jenis, h.x, h.y, 'kk-hiasan'); });
    this.gBenda = (misi.benda || []).map(function (b) { return taruh(b.jenis, b.x, b.y, 'kk-benda'); });

    // Piko
    const piko = el('g', { class: 'kk-piko' });
    const badan = el('g', { class: 'kk-piko-badan' });
    this.gambarPiko = el('image', { href: 'aset/maskot/piko-netral.svg', x: 14, y: 0, width: 72, height: 80 });
    badan.appendChild(this.gambarPiko);
    piko.appendChild(badan);
    piko.insertAdjacentHTML('beforeend', label('Piko', 80));
    svg.appendChild(piko);
    this.piko = piko;
    this.pikoBadan = badan;

    this.svg = svg;
    this.wadah.appendChild(svg);
    this.reset();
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
    this.pikoBadan.classList.remove('kk-goyang', 'kk-lompat', 'kk-kotor');
    this.svg.classList.remove('kk-menang');
  };

  KK.Panggung.prototype._geser = function (x, y) {
    this.piko.style.transform = 'translate(' + (x * S) + 'px,' + (y * S) + 'px)';
  };

  KK.Panggung.prototype.ekspresi = function (nama) {
    if (this.gambarPiko) this.gambarPiko.setAttribute('href', 'aset/maskot/piko-' + nama + '.svg');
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
        await tunggu(v);
        if (l.cat) this._cat(l.x, l.y);
        break;
      case 'bentur':
        this.piko.style.transform = 'translate(' + (l.x * S + l.dx * 28) + 'px,' + (l.y * S + l.dy * 28) + 'px)';
        await tunggu(v * 0.45);
        KK.Suara.efek('bentur');
        this._geser(l.x, l.y);
        this.ekspresi('bingung');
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
        this.ekspresi('senang');
        await tunggu(v);
        this.ekspresi('netral');
        break;
      case 'ambilGagal':
        this.ekspresi('bingung');
        KK.Suara.efek('bentur');
        await this._kelasSesaat(this.pikoBadan, 'kk-goyang', 500);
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
    await this._kelasSesaat(this.pikoBadan, 'kk-lompat', 900);
  };

  KK.Panggung.prototype.sedih = function () {
    if (!this.misi.urutan) this.ekspresi('bingung');
  };
})();
