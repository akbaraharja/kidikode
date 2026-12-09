/* KidiKode — Blok Blockly kategori Dasar (berikon, teks kecil sebagai pelengkap).
 * Warna blok terkunci: biru = gerak (lihat css/warna.css).
 */
window.KK = window.KK || {};

(function () {
  const WARNA = {
    gerak: '#4C8BF5', event: '#2FB36D', kartu: '#E8603C'
  };

  function uri(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function panah(sudut) {
    return uri(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
      '<g transform="rotate(' + sudut + ' 24 24)">' +
      '<path d="M9 24h26M25 13l11 11-11 11" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
      '</g></svg>');
  }

  const IKON = {
    kanan: panah(0), bawah: panah(90), kiri: panah(180), atas: panah(270),
    bendera: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
      '<path d="M12 42V7" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M14 8c8-4 12 4 22 0v18c-10 4-14-4-22 0z" fill="#FFC53D" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>'),
    tangan: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g fill="#fff" stroke="#1D2A4D" stroke-width="2.5" stroke-linejoin="round">' +
      '<path d="M15 27V12a3.2 3.2 0 0 1 6.4 0v11V9a3.2 3.2 0 0 1 6.4 0v14V11a3.2 3.2 0 0 1 6.4 0v14v-6a3.2 3.2 0 0 1 6.4 0v11c0 9-6 14-14 14c-6 0-9-3-12-7l-6-9a3.2 3.2 0 0 1 5.4-3.4z"/></g></svg>'),
    kuas: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
      '<path d="M40 6L22 26" stroke="#C98B4E" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M21 24l5 5" stroke="#B0BEC5" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M19 28c-6 0-10 4-10 9c0 3-2 5-4 6c8 1 18-1 19-9c0-3-2-6-5-6z" fill="#E8603C" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>'),
    gelas: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect x="2" y="2" width="52" height="52" rx="10" fill="#FFF7E8"/>' +
      '<path d="M16 12h24l-3 34a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z" fill="#DFF6F8" stroke="#0A6E7A" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M18 18h20" stroke="#0A6E7A" stroke-width="2" opacity=".4"/></svg>'),
    teh: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect x="2" y="2" width="52" height="52" rx="10" fill="#FFF7E8"/>' +
      '<path d="M28 6v12" stroke="#6B4226" stroke-width="2"/><rect x="34" y="4" width="12" height="9" rx="2" fill="#3FAE5A"/>' +
      '<path d="M28 5h12" stroke="#6B4226" stroke-width="2"/>' +
      '<path d="M18 18h20v22a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6z" fill="#B5532E" stroke="#6B4226" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M22 28h12M22 34h12" stroke="#E8A97A" stroke-width="2.5" stroke-linecap="round"/></svg>'),
    air: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect x="2" y="2" width="52" height="52" rx="10" fill="#FFF7E8"/>' +
      '<path d="M10 20h22v16a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" fill="#5FD3DB" stroke="#0A6E7A" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M32 24l10-6" stroke="#0A6E7A" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M8 26c-5 0-5 10 2 10" stroke="#0A6E7A" stroke-width="3" fill="none"/>' +
      '<rect x="14" y="14" width="14" height="6" rx="3" fill="#0A6E7A"/>' +
      '<path d="M44 22c-1 4-2 7 0 10c2-3 1-6 0-10z" fill="#3BB0C9"/><path d="M47 34c-1 3-1 5 0 7c1-2 1-4 0-7z" fill="#3BB0C9"/></svg>'),
    aduk: uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect x="2" y="2" width="52" height="52" rx="10" fill="#FFF7E8"/>' +
      '<path d="M16 18h24l-3 28a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z" fill="#C98B4E" stroke="#6B4226" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M34 6L27 34" stroke="#90A4AE" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M21 30c4 4 10 4 14 0" stroke="#FFF7E8" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>')
  };
  // Dunia 2: maju (jejak kaki) dan belok (panah melengkung)
  IKON.maju = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><g fill="#fff">' +
    '<ellipse cx="17" cy="30" rx="6" ry="9"/><circle cx="12" cy="18" r="2.6"/><circle cx="16.5" cy="16" r="2.6"/><circle cx="21.5" cy="17" r="2.6"/>' +
    '<ellipse cx="32" cy="20" rx="6" ry="9"/><circle cx="27" cy="8" r="2.6"/><circle cx="31.5" cy="6" r="2.6"/><circle cx="36.5" cy="7" r="2.6"/></g></svg>');
  IKON.belokKiri = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
    '<path d="M36 40V24a10 10 0 0 0-10-10H12" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<path d="M19 5l-9 9 9 9" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>');
  IKON.belokKanan = uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
    '<path d="M12 40V24a10 10 0 0 1 10-10h14" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>' +
    '<path d="M29 5l9 9-9 9" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>');
  KK.IKON = IKON;

  function blokIkon(type, ikon, label, warna, tooltip, ukuran) {
    const u = ukuran || 40;
    return {
      type: type,
      message0: '%1 %2',
      args0: [
        { type: 'field_image', src: ikon, width: u, height: u, alt: label },
        { type: 'field_label', text: label, class: 'kk-label-blok' }
      ],
      previousStatement: null,
      nextStatement: null,
      colour: warna,
      tooltip: tooltip
    };
  }

  KK.daftarBlok = function () {
    Blockly.defineBlocksWithJsonArray([
      {
        type: 'kk_mulai',
        message0: '%1 %2',
        args0: [
          { type: 'field_image', src: IKON.bendera, width: 40, height: 40, alt: 'Mulai' },
          { type: 'field_label', text: 'Mulai', class: 'kk-label-blok' }
        ],
        nextStatement: null,
        colour: WARNA.event,
        tooltip: 'Program Piko dimulai dari sini',
        hat: 'cap'
      },
      blokIkon('kk_kanan', IKON.kanan, 'kanan', WARNA.gerak, 'Piko jalan 1 kotak ke kanan'),
      blokIkon('kk_kiri', IKON.kiri, 'kiri', WARNA.gerak, 'Piko jalan 1 kotak ke kiri'),
      blokIkon('kk_atas', IKON.atas, 'atas', WARNA.gerak, 'Piko jalan 1 kotak ke atas'),
      blokIkon('kk_bawah', IKON.bawah, 'bawah', WARNA.gerak, 'Piko jalan 1 kotak ke bawah'),
      blokIkon('kk_maju', IKON.maju, 'maju', WARNA.gerak, 'Piko maju 1 kotak ke arah wajahnya'),
      blokIkon('kk_belok_kiri', IKON.belokKiri, 'belok kiri', WARNA.gerak, 'Piko berputar seperempat putaran ke kirinya'),
      blokIkon('kk_belok_kanan', IKON.belokKanan, 'belok kanan', WARNA.gerak, 'Piko berputar seperempat putaran ke kanannya'),
      blokIkon('kk_ambil', IKON.tangan, 'ambil', WARNA.gerak, 'Piko memungut benda di kotaknya'),
      blokIkon('kk_kuas', IKON.kuas, 'kuas', WARNA.gerak, 'Piko memegang kuas: kotak yang dilewati jadi berwarna'),
      blokIkon('kk_kartu_gelas', IKON.gelas, 'ambil gelas', WARNA.kartu, 'Ambil gelas', 52),
      blokIkon('kk_kartu_teh', IKON.teh, 'masukkan teh', WARNA.kartu, 'Masukkan teh', 52),
      blokIkon('kk_kartu_air', IKON.air, 'tuang air', WARNA.kartu, 'Tuang air panas', 52),
      blokIkon('kk_kartu_aduk', IKON.aduk, 'aduk', WARNA.kartu, 'Aduk tehnya', 52)
    ]);
  };

  KK.NAMA_BLOK = {
    kk_kanan: 'panah kanan', kk_kiri: 'panah kiri', kk_atas: 'panah atas', kk_bawah: 'panah bawah',
    kk_maju: 'maju', kk_belok_kiri: 'belok kiri', kk_belok_kanan: 'belok kanan',
    kk_ambil: 'tangan (ambil)', kk_kuas: 'kuas',
    kk_kartu_gelas: 'ambil gelas', kk_kartu_teh: 'masukkan teh', kk_kartu_air: 'tuang air', kk_kartu_aduk: 'aduk'
  };

  KK.ikonBlok = function (type) {
    const peta = {
      kk_kanan: 'kanan', kk_kiri: 'kiri', kk_atas: 'atas', kk_bawah: 'bawah', kk_ambil: 'tangan', kk_kuas: 'kuas',
      kk_maju: 'maju', kk_belok_kiri: 'belokKiri', kk_belok_kanan: 'belokKanan',
      kk_kartu_gelas: 'gelas', kk_kartu_teh: 'teh', kk_kartu_air: 'air', kk_kartu_aduk: 'aduk'
    };
    return IKON[peta[type]];
  };

  KK.temaBlockly = function () {
    return Blockly.Theme.defineTheme('kidikode', {
      base: Blockly.Themes.Classic,
      fontStyle: { family: 'Nunito, system-ui, sans-serif', weight: '800', size: 13 },
      componentStyles: {
        workspaceBackgroundColour: '#FFF7E8',
        flyoutBackgroundColour: '#FCE9C2',
        flyoutOpacity: 1,
        scrollbarColour: '#D9C49A',
        scrollbarOpacity: 0.6,
        insertionMarkerColour: '#1D2A4D',
        insertionMarkerOpacity: 0.3
      }
    });
  };
})();
