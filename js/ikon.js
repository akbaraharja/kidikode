/* KidiKode — ikon khas aplikasi (SVG), supaya tampil sama di semua perangkat (tidak memakai emoji).
 * Di HTML: <i data-ik="rumah"></i>. Di JavaScript: KK.ikon('rumah').
 */
window.KK = window.KK || {};

(function () {
  const G = 'fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"';
  const IK = {
    rumah: '<path d="M3.2 11.4 10.6 4a2 2 0 0 1 2.8 0l7.4 7.4c.8.8.2 2.1-.9 2.1H19V18a2.5 2.5 0 0 1-2.5 2.5H15V16a1.5 1.5 0 0 0-1.5-1.5h-3A1.5 1.5 0 0 0 9 16v4.5H7.5A2.5 2.5 0 0 1 5 18v-4.5h-.9c-1.1 0-1.7-1.300-.9-2.100z" fill="currentColor"/>',
    kembali: '<path d="M15 5l-7 7 7 7" ' + G.replace('2.8', '3.6') + '/>',
    main: '<path d="M7 5.300v13.400c0 1.400 1.500 2.200 2.700 1.500l10.600-6.700a1.800 1.800 0 0 0 0-3L9.700 3.800C8.500 3.100 7 3.900 7 5.300z" fill="currentColor"/>',
    suara: '<path d="M4 9.500h3l4.200-3.600c.7-.6 1.800-.1 1.800.8v10.600c0 .9-1.100 1.400-1.800.8L7 14.500H4a1.500 1.500 0 0 1-1.500-1.500v-2A1.500 1.500 0 0 1 4 9.500z" fill="currentColor"/><path d="M16.300 9a4.200 4.200 0 0 1 0 6M18.900 6.500a7.800 7.800 0 0 1 0 11" ' + G.replace('2.8', '2.3') + '/>',
    bisu: '<path d="M4 9.500h3l4.200-3.600c.7-.6 1.800-.1 1.800.8v10.600c0 .9-1.100 1.400-1.800.8L7 14.500H4a1.500 1.500 0 0 1-1.500-1.500v-2A1.500 1.500 0 0 1 4 9.500z" fill="currentColor"/><path d="M16.800 9.700l4.600 4.600M21.400 9.700l-4.600 4.600" ' + G.replace('2.8', '2.4') + '/>',
    gembok: '<path d="M8 11V8a4 4 0 0 1 8 0v3" ' + G + '/><rect x="4.500" y="10" width="15" height="11" rx="3.500" fill="currentColor"/><circle cx="12" cy="15.500" r="1.700" fill="#fff" opacity=".85"/>',
    bintang: '<path d="M10.700 2.900a1.450 1.450 0 0 1 2.600 0l2.200 4.600 5 .7c1.200.2 1.700 1.600.8 2.500l-3.700 3.500.9 5c.2 1.200-1 2.100-2.100 1.500L12 18.300l-4.400 2.400c-1.100.6-2.300-.3-2.100-1.500l.9-5-3.700-3.500c-.9-.9-.4-2.300.8-2.500l5-.7z" fill="currentColor"/>',
    ulang: '<path d="M5.500 7.500A8 8 0 1 1 4 12.300M5 3.500v4.500h4.500" ' + G + '/>',
    hapus: '<path d="M8.300 5h10.200A2.500 2.500 0 0 1 21 7.500v9a2.500 2.500 0 0 1-2.500 2.500H8.300a2.500 2.500 0 0 1-1.900-.9L2.300 13a1.600 1.600 0 0 1 0-2l4.100-5.100A2.500 2.500 0 0 1 8.300 5z" fill="currentColor"/><path d="M11 9.500l5 5M16 9.500l-5 5" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>',
    perbesar: '<path d="M14 4h6v6M10 20H4v-6M19.500 4.500 14 10M4.500 19.500 10 14" ' + G + '/>',
    perkecil: '<path d="M20 10h-6V4M4 14h6v6M14.500 9.500 20 4M9.500 14.500 4 20" ' + G + '/>',
    kode: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6" ' + G + '/>',
    tutup: '<path d="M6 6l12 12M18 6L6 18" ' + G.replace('2.8', '3.4') + '/>',
    keluarga: '<circle cx="7.500" cy="7" r="3.500" fill="currentColor"/><circle cx="16.800" cy="8" r="3" fill="currentColor"/><path d="M1.500 18.500c0-4 2.600-6.500 6-6.500s6 2.500 6 6.500c0 .8-.7 1.500-1.500 1.500H3c-.8 0-1.500-.7-1.500-1.500zM14.700 20h6.300c.8 0 1.500-.7 1.500-1.500 0-3.500-2.300-6-5.700-6-1 0-1.900.2-2.600.6 1 1.400 1.500 3.200 1.500 5.400 0 .5-.4 1.100-1 1.500z" fill="currentColor"/>',
    setelan: '<path d="M4 7h7M17 7h3M4 17h3M13 17h7" ' + G + '/><circle cx="14" cy="7" r="2.700" ' + G + '/><circle cx="10" cy="17" r="2.700" ' + G + '/>',
    peta: '<path d="M3 7.200c0-.8.500-1.500 1.300-1.800L9 3.700v14.600l-4.200 1.600C4 20.200 3 19.600 3 18.700zM10.500 3.700l4 1.700v14.700l-4-1.700zM16 5.400l3.700-1.300c.8-.3 1.300.3 1.300 1.200v11.500c0 .8-.5 1.500-1.300 1.800L16 20z" fill="currentColor"/>',
    cetak: '<rect x="6" y="2.500" width="12" height="6" rx="1.500" fill="currentColor"/><path d="M4.500 8h15A2.500 2.500 0 0 1 22 10.500V15a2 2 0 0 1-2 2h-1v-3H5v3H4a2 2 0 0 1-2-2v-4.500A2.500 2.500 0 0 1 4.500 8z" fill="currentColor"/><rect x="7" y="15.500" width="10" height="6" rx="1.500" fill="currentColor"/>',
    unduh: '<path d="M12 3.500v11M7 10l5 5 5-5M4 20h16" ' + G + '/>',
    bagi: '<path d="M12 14.500V3.500M7.500 7.500 12 3l4.500 4.500M5 12v6.500A2.500 2.500 0 0 0 7.500 21h9a2.500 2.500 0 0 0 2.500-2.500V12" ' + G + '/>'
  };
  KK.ikon = function (nama) { return '<svg class="ik ik-' + nama + '" viewBox="0 0 24 24" aria-hidden="true">' + (IK[nama] || '') + '</svg>'; };
  KK.pasangIkon = function (akar) {
    (akar || document).querySelectorAll('i[data-ik]').forEach(function (e) { e.outerHTML = KK.ikon(e.dataset.ik); });
  };
  document.addEventListener('DOMContentLoaded', function () { KK.pasangIkon(); });
})();
