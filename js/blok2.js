/* KidiKode — Blok kategori Menengah & Atas: pengulangan, kondisi, variabel, operasi.
 * Teks blok berbahasa Indonesia. Pilihan variabel dan sensor mengikuti misi yang sedang dibuka
 * (KK.varMisi dan KK.sensorMisi diisi app.js saat misi dibuka).
 */
window.KK = window.KK || {};

(function () {
  const W = {
    gerak: '#4C8BF5', ulangi: '#F2A93B', jika: '#9B59D0', variabel: '#E8603C', hitung: '#2FB3A6', sensor: '#6C7BD9'
  };
  KK.WARNA2 = W;
  KK.varMisi = ['skor'];
  KK.sensorMisi = Object.keys(KK.NAMA_SENSOR || {});

  function pilihanVar() { return KK.varMisi.map(function (v) { return [v, v]; }); }
  function pilihanSensor() { return KK.sensorMisi.map(function (s) { return [KK.NAMA_SENSOR[s], s]; }); }

  const IKON_LOMPAT = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M6 38c6-26 30-26 36 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<path d="M34 30l8 8 4-11" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  KK.IKON.lompat = IKON_LOMPAT;

  KK.daftarBlok2 = function () {
    Blockly.defineBlocksWithJsonArray([
      {
        type: 'kk_lompat',
        message0: '%1 %2',
        args0: [{ type: 'field_image', src: IKON_LOMPAT, width: 36, height: 36, alt: 'lompat' }, { type: 'field_label', text: 'lompati batu', class: 'kk-label-blok' }],
        previousStatement: null, nextStatement: null, colour: W.gerak,
        tooltip: 'Piko melompati batu besar di depannya'
      },
      {
        type: 'kk_ulangi',
        message0: 'ulangi %1 kali',
        args0: [{ type: 'field_number', name: 'N', value: 4, min: 1, max: 20, precision: 1 }],
        message1: '%1',
        args1: [{ type: 'input_statement', name: 'ISI' }],
        previousStatement: null, nextStatement: null, colour: W.ulangi,
        tooltip: 'Jalankan blok di dalamnya beberapa kali'
      },
      {
        type: 'kk_selama',
        message0: 'selama %1',
        args0: [{ type: 'input_value', name: 'KOND', check: 'Boolean' }],
        message1: '%1',
        args1: [{ type: 'input_statement', name: 'ISI' }],
        previousStatement: null, nextStatement: null, colour: W.ulangi,
        tooltip: 'Ulangi blok di dalamnya selama syaratnya benar'
      },
      {
        type: 'kk_jikav',
        message0: 'jika %1 maka',
        args0: [{ type: 'input_value', name: 'KOND', check: 'Boolean' }],
        message1: '%1',
        args1: [{ type: 'input_statement', name: 'ISI' }],
        previousStatement: null, nextStatement: null, colour: W.jika,
        tooltip: 'Jalankan blok di dalamnya hanya jika syaratnya benar'
      },
      {
        type: 'kk_jikav_lain',
        message0: 'jika %1 maka',
        args0: [{ type: 'input_value', name: 'KOND', check: 'Boolean' }],
        message1: '%1',
        args1: [{ type: 'input_statement', name: 'ISI' }],
        message2: 'jika tidak',
        message3: '%1',
        args3: [{ type: 'input_statement', name: 'LAIN' }],
        previousStatement: null, nextStatement: null, colour: W.jika,
        tooltip: 'Pilih salah satu: bagian atas jika syaratnya benar, bagian bawah jika salah'
      },
      {
        type: 'kk_katakan',
        message0: 'katakan %1',
        args0: [{ type: 'input_value', name: 'NILAI' }],
        previousStatement: null, nextStatement: null, colour: W.variabel,
        tooltip: 'Piko mengucapkan sebuah nilai'
      },
      {
        type: 'kk_angka',
        message0: '%1',
        args0: [{ type: 'field_number', name: 'N', value: 0 }],
        output: 'Number', colour: W.hitung, tooltip: 'Sebuah angka'
      },
      {
        type: 'kk_hitung',
        message0: '%1 %2 %3',
        args0: [
          { type: 'input_value', name: 'A', check: 'Number' },
          { type: 'field_dropdown', name: 'OP', options: [['+', '+'], ['-', '-'], ['×', '×'], [':', ':']] },
          { type: 'input_value', name: 'B', check: 'Number' }
        ],
        inputsInline: true, output: 'Number', colour: W.hitung, tooltip: 'Tambah, kurang, kali, atau bagi'
      },
      {
        type: 'kk_banding',
        message0: '%1 %2 %3',
        args0: [
          { type: 'input_value', name: 'A', check: 'Number' },
          { type: 'field_dropdown', name: 'OP', options: [['<', '<'], ['>', '>'], ['=', '='], ['≠', '≠'], ['≤', '≤'], ['≥', '≥']] },
          { type: 'input_value', name: 'B', check: 'Number' }
        ],
        inputsInline: true, output: 'Boolean', colour: W.hitung, tooltip: 'Membandingkan dua angka: hasilnya benar atau salah'
      },
      {
        type: 'kk_bukan',
        message0: 'bukan %1',
        args0: [{ type: 'input_value', name: 'A', check: 'Boolean' }],
        output: 'Boolean', colour: W.sensor, tooltip: 'Membalik benar menjadi salah, salah menjadi benar'
      }
    ]);

    // Blok dengan pilihan yang berubah sesuai misi
    Blockly.Blocks.kk_jika = {
      init: function () {
        this.appendDummyInput().appendField('jika').appendField(new Blockly.FieldDropdown(pilihanSensor), 'SENSOR').appendField('maka');
        this.appendStatementInput('ISI');
        this.setPreviousStatement(true); this.setNextStatement(true);
        this.setColour(W.jika); this.setTooltip('Jalankan blok di dalamnya hanya jika keadaannya benar');
      }
    };
    Blockly.Blocks.kk_jika_lain = {
      init: function () {
        this.appendDummyInput().appendField('jika').appendField(new Blockly.FieldDropdown(pilihanSensor), 'SENSOR').appendField('maka');
        this.appendStatementInput('ISI');
        this.appendDummyInput().appendField('jika tidak');
        this.appendStatementInput('LAIN');
        this.setPreviousStatement(true); this.setNextStatement(true);
        this.setColour(W.jika); this.setTooltip('Bagian atas dijalankan jika benar, bagian bawah jika tidak');
      }
    };
    Blockly.Blocks.kk_sensor = {
      init: function () {
        this.appendDummyInput().appendField(new Blockly.FieldDropdown(pilihanSensor), 'SENSOR');
        this.setOutput(true, 'Boolean');
        this.setColour(W.sensor); this.setTooltip('Piko memeriksa keadaan di sekitarnya: benar atau salah');
      }
    };
    Blockly.Blocks.kk_var = {
      init: function () {
        this.appendDummyInput().appendField(new Blockly.FieldDropdown(pilihanVar), 'VAR');
        this.setOutput(true, 'Number');
        this.setColour(W.variabel); this.setTooltip('Nilai yang tersimpan di variabel');
      }
    };
    Blockly.Blocks.kk_atur = {
      init: function () {
        this.appendValueInput('NILAI').setCheck('Number').appendField('atur').appendField(new Blockly.FieldDropdown(pilihanVar), 'VAR').appendField('menjadi');
        this.setInputsInline(true);
        this.setPreviousStatement(true); this.setNextStatement(true);
        this.setColour(W.variabel); this.setTooltip('Simpan sebuah nilai ke variabel');
      }
    };
    Blockly.Blocks.kk_ubah = {
      init: function () {
        this.appendValueInput('NILAI').setCheck('Number').appendField('tambah').appendField(new Blockly.FieldDropdown(pilihanVar), 'VAR').appendField('sebesar');
        this.setInputsInline(true);
        this.setPreviousStatement(true); this.setNextStatement(true);
        this.setColour(W.variabel); this.setTooltip('Tambahkan sebuah angka ke variabel (pakai angka minus untuk mengurangi)');
      }
    };
  };

  Object.assign(KK.NAMA_BLOK, {
    kk_lompat: 'lompati batu', kk_ulangi: 'ulangi', kk_selama: 'selama', kk_jika: 'jika … maka', kk_jika_lain: 'jika … jika tidak',
    kk_jikav: 'jika … maka', kk_jikav_lain: 'jika … jika tidak', kk_katakan: 'katakan', kk_atur: 'atur variabel', kk_ubah: 'tambah variabel',
    kk_angka: 'angka', kk_var: 'variabel', kk_hitung: 'hitung', kk_banding: 'bandingkan', kk_sensor: 'periksa', kk_bukan: 'bukan'
  });

  function angka(n) { return { shadow: { type: 'kk_angka', fields: { N: n } } }; }

  /** Isi laci Blockly untuk satu jenis blok, lengkap dengan angka bawaan. */
  KK.isiLaci2 = function (t) {
    const item = typeof t === 'string' ? { type: t } : t;
    const b = { kind: 'block', type: item.type };
    if (item.fields) b.fields = item.fields;
    if (item.type === 'kk_atur' || item.type === 'kk_ubah' || item.type === 'kk_katakan') b.inputs = { NILAI: angka(item.nilai != null ? item.nilai : (item.type === 'kk_ubah' ? 1 : 0)) };
    if (item.type === 'kk_hitung' || item.type === 'kk_banding') b.inputs = { A: angka(0), B: angka(item.b != null ? item.b : 0) };
    if (item.type === 'kk_ulangi' && item.n) b.fields = { N: item.n };
    if (item.type === 'kk_jika' || item.type === 'kk_jika_lain' || item.type === 'kk_sensor') {
      if (item.sensor) b.fields = { SENSOR: item.sensor };
    }
    if (item.var) b.fields = Object.assign({}, b.fields, { VAR: item.var });
    return b;
  };

  /** Ubah blok Blockly (mulai dari blok pertama sebuah urutan) menjadi pohon untuk mesin2. */
  function urutan(b) {
    const daftar = [];
    while (b) {
      if (b.isEnabled()) daftar.push(simpul(b));
      b = b.getNextBlock();
    }
    return daftar;
  }
  function anak(b, nama) {
    const input = b.getInput(nama);
    const t = input && input.connection && input.connection.targetBlock();
    return t ? simpul(t) : null;
  }
  function simpul(b) {
    const s = { id: b.id, type: b.type };
    ['N', 'SENSOR', 'VAR', 'OP'].forEach(function (f) {
      if (b.getField(f)) s[f === 'N' ? 'n' : f.toLowerCase()] = b.getFieldValue(f);
    });
    if (s.n != null) s.n = Number(s.n);
    if (b.getInput('ISI')) s.isi = urutan(b.getInputTargetBlock('ISI'));
    if (b.getInput('LAIN')) s.lain = urutan(b.getInputTargetBlock('LAIN'));
    ['KOND', 'NILAI', 'A', 'B'].forEach(function (n) {
      if (b.getInput(n)) s[{ KOND: 'kond', NILAI: 'nilai', A: 'a', B: 'b' }[n]] = anak(b, n);
    });
    return s;
  }
  /** Kebalikan pohonDari: pohon (format mesin2) menjadi JSON Blockly berantai. */
  function keJson(s) {
    if (!s) return null;
    const b = { type: s.type, fields: {}, inputs: {} };
    if (s.n != null) b.fields.N = s.n;
    if (s.sensor) b.fields.SENSOR = s.sensor;
    if (s.var) b.fields.VAR = s.var;
    if (s.op) b.fields.OP = s.op;
    if (s.isi && s.isi.length) b.inputs.ISI = { block: KK.keBlockly(s.isi) };
    if (s.lain && s.lain.length) b.inputs.LAIN = { block: KK.keBlockly(s.lain) };
    [['kond', 'KOND'], ['nilai', 'NILAI'], ['a', 'A'], ['b', 'B']].forEach(function (p) {
      if (s[p[0]]) b.inputs[p[1]] = s[p[0]].type === 'kk_angka' ? { shadow: keJson(s[p[0]]) } : { block: keJson(s[p[0]]) };
    });
    return b;
  }
  KK.keBlockly = function (daftar) {
    let kepala = null, ekor = null;
    (daftar || []).forEach(function (s) {
      const b = keJson(s);
      if (!kepala) kepala = b; else ekor.next = { block: b };
      ekor = b;
    });
    return kepala;
  };

  KK.pohonDari = function (mulai) { return mulai ? urutan(mulai.getNextBlock()) : []; };
})();
