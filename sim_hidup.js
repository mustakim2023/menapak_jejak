/* Simulasi Hidup v1 (pratinjau): peta tampak atas yang bergerak, ribuan titik pasukan,
   papan angka, dan keterangan per kejadian. Semua posisi, panah, dan teks diambil dari data
   simulasi (window.SIRAH["sim_<id>"]). Tidak ada gambar sosok: orang ditandai titik, panji, dan label.
   Atas layar selalu utara. */
'use strict';
window.SimHidup = (() => {
  const WARNA = {
    muslim: { isi: '#1fb489', tepi: '#073f30', terang: '#8af0cf', redup: '#6f8f84' },
    kafir: { isi: '#d24a33', tepi: '#4e130b', terang: '#ffa48f', redup: '#8f6e66' },
    netral: { isi: '#8186d6', tepi: '#252867', terang: '#cdd0ff', redup: '#7d7f99' }
  };
  /* Angka per simulasi. Setiap angka ada di teks kejadian simulasi itu sendiri.
     jumlah: orang per unit (angka, atau [[mulai kejadian, angka], ...]); skala: orang per titik;
     sedang: unit yang jumlahnya tidak disebut kitab, digambar berukuran sedang. */
  const KONFIG = {
    badar: { skala: 1, jumlah: { M: 313, Q: 950, ZH: 100, KT: 70 }, asal: { ZH: 'Q', KT: 'Q' },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '±313', nilai: 313, akhir: [28, '14 syahid'] },
        { pihak: 'kafir', nama: 'Quraisy', angka: '900–1.000', nilai: 950, akhir: [28, '70 terbunuh, 70 ditawan'] }],
      korban: [{ mulai: 28, peta: 'md', unit: { Q: { hilang: 140, tewas: 70 }, M: { hilang: 14, tewas: 14 } }, sekitar: [104, 50, 46, 22] }] },
    'qainuqa-sawiq': { skala: 1, jumlah: { Q: 700, RQ: 700, AS: 200, ZD: 100 }, asal: { RQ: 'Q' },
      hud: [{ pihak: 'kafir', nama: "Bani Qainuqa'", angka: '700 bersenjata', nilai: 700, peta: ['md'] },
        { pihak: 'kafir', nama: 'Abu Sufyan', angka: '200 penunggang', nilai: 200, peta: ['sw'], sampai: 7 },
        { pihak: 'muslim', nama: 'Zaid bin Haritsah', angka: '100 penunggang', nilai: 100, peta: ['sw'], dari: 8 }] },
    uhud: { skala: 3, jumlah: { M: [[1, 1000], [4, 700]], Q: 3000, MF: 300, PM: 50, PQ: 100 }, asal: { MF: 'M' },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: [[1, '1.000'], [4, '700']], nilai: [[1, 1000], [4, 700]], dari: 2, akhir: [42, '65–70 syahid'] },
        { pihak: 'kafir', nama: 'Quraisy', angka: '3.000', nilai: 3000, akhir: [42, '22 tewas'] }] },
    'raji-maunah': { skala: 1, jumlah: { E: 6, PM: 100, QU: 70, GG: 70 }, asal: { GG: 'QU' },
      hud: [{ pihak: 'muslim', nama: "Pengajar al-Qur'an", angka: '6, 7, atau 10', nilai: 6, peta: ['rj'] },
        { pihak: 'kafir', nama: 'Pemanah', angka: '100', nilai: 100, peta: ['rj'], dari: 2 },
        { pihak: 'muslim', nama: "Para penghafal al-Qur'an", angka: '40 atau 70', nilai: 70, peta: ['bm'], akhir: [10, '69 gugur, 1 selamat'] }] },
    'bani-nadhir': { skala: 2, jumlah: { M2: 1500, AS: 2000 },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '1.500', nilai: 1500, peta: ['bd'] },
        { pihak: 'kafir', nama: 'Abu Sufyan', angka: '2.000', nilai: 2000, peta: ['bd'], dari: 8 }] },
    khandaq: { skala: 10, jumlah: { M: 3000, G1: 3000, Q: 4000, G: 6000, RD: 500, US: 200 },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '3.000', nilai: 3000, peta: ['md'] },
        { pihak: 'kafir', nama: 'Sekutu', angka: '10.000', nilai: 10000, dari: 2 }] },
    quraizhah: { skala: 3, jumlah: { M: 3000 }, sedang: ['YQ'],
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '3.000', nilai: 3000 }] },
    muraisi: { skala: 6, jumlah: { P: 700, HR: 5500, UY: 40 },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '±700', nilai: 700, peta: ['mr'], akhir: [4, '1 gugur'] },
        { pihak: 'kafir', nama: "Bani al-Mushthaliq", angka: '5.000–6.000', nilai: 5500, peta: ['mr'], akhir: [4, '10 terbunuh, sisanya ditawan'] },
        { pihak: 'kafir', nama: "'Uyainah", angka: '40 penunggang', nilai: 40, peta: ['dq'] }] },
    hudaibiyah: { skala: 1, jumlah: { KW: 200, QT: 40 }, sedang: ['J'],
      hud: [{ pihak: 'kafir', nama: 'Berkuda Quraisy', angka: '200', nilai: 200, dari: 2, sampai: 3 }] },
    khaibar: { skala: 10, jumlah: { M: 1400, KV: 200, Y: 10000 },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '1.400', nilai: 1400, akhir: [21, '15 syahid'] },
        { pihak: 'kafir', nama: 'Penduduk Khaibar', angka: '10.000', nilai: 10000, akhir: [21, '93 terbunuh'] }] },
    mutah: { skala: 100, jumlah: { M: 3000, RM: 100000, AR: 100000, RB: 50, RC: 50 },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '3.000', nilai: 3000, akhir: [12, 'syuhada belasan orang'] },
        { pihak: 'kafir', nama: 'Romawi dan sekutu', angka: '200.000', nilai: 200000, dari: 4 }] },
    'fathu-makkah': { skala: 10, jumlah: { M: 10000, UZ: 30 }, sedang: ['Z', 'S', 'K', 'A', 'KB', 'KD'],
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '10.000', nilai: 10000, dari: 5, akhir: [12, '2 gugur'] },
        { pihak: 'kafir', nama: 'Penentang di al-Khandamah', angka: 'tidak disebut', dari: 12, sampai: 12, akhir: [12, '12 atau 13 terbunuh'] }] },
    hunain: { skala: 12, jumlah: { M: 12000, AN: 100, TW: 6000 },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '12.000', nilai: 12000, dari: 2 },
        { pihak: 'kafir', nama: 'Hawazin dan Tsaqif', angka: 'tidak disebut', akhir: [18, '6.000 tawanan'] }] },
    thaif: { skala: 12, jumlah: { TW: 6000 }, sedang: ['M', 'T'], hud: [] },
    tabuk: { skala: 30, jumlah: { M: 30000, KH: 420 },
      hud: [{ pihak: 'muslim', nama: 'Muslimin', angka: '30.000', nilai: 30000 }] },
    hijrah: { skala: 1, jumlah: { RM: [[1, 16], [4, 101]], PG: 11, RB: 4, JM: 100, PD: 1, AU: 1 }, sedang: ['MS', 'AN', 'BN', 'DN', 'PC', 'PK', 'QK'],
      hud: [{ pihak: 'muslim', nama: 'Muhajirin Habasyah', angka: [[1, '10–16 orang'], [4, '83 laki-laki, 18–19 perempuan']], nilai: [[1, 16], [4, 101]], peta: ['hb'] },
        { pihak: 'kafir', nama: 'Pengepung', angka: '11 pemuka', nilai: 11, peta: ['mk'], dari: 13, sampai: 14 },
        { pihak: 'muslim', nama: 'Rombongan hijrah', angka: '4 orang', nilai: 4, peta: ['jl'] },
        { pihak: 'muslim', nama: 'Jemaah Jumat', angka: '100 orang', nilai: 100, peta: ['qb'], dari: 27, sampai: 27 }] },
    'salasil-usamah': { skala: 3, jumlah: { A: 300, AB: 200, P: 3000 },
      hud: [{ pihak: 'muslim', nama: "Pasukan 'Amr", angka: [[1, '300'], [3, '500']], nilai: [[1, 300], [3, 500]], peta: ['sl'] },
        { pihak: 'muslim', nama: 'Pasukan Usamah', angka: '3.000', nilai: 3000, peta: ['us'] }] }
  };
  const EFEK = new Set(['hujan', 'cahaya', 'kerikil', 'api', 'api-unggun', 'angin', 'debu']);
  const BENDA = /^(harta|surat|perjanjian|kurma|kambing|ternak|kawanan-unta|unta|berhala|batu-besar|manjaniq|dabbabah|rumah|pintu|kemah|sumur|periuk|gundukan|lebah|racun|panji)/;
  const tahap = (v, no) => Array.isArray(v) ? v.reduce((r, [m, x]) => no >= m ? x : r, v[0][1]) : v;
  const terbesar = v => Array.isArray(v) ? Math.max(...v.map(x => x[1])) : v;
  const KELOMPOK = { pasukan: 1, pemanah: 1, 'pasukan-berkuda': 1, rombongan: 1, 'rombongan-tawanan': 1, 'rombongan-perempuan': 1, majelis: 1, tiga: 1, berdua: 1, kafilah: 1 };
  const JUMLAH_RUPA = { tiga: 3, bertiga: 3, berdua: 2, majelis: 9, rombongan: 12, 'rombongan-tawanan': 12, 'rombongan-perempuan': 7, tawanan: 2, pemanah: 24, 'pasukan-berkuda': 40, pasukan: 120 };

  /* ---------- alat kecil ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function acak(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822519) + 0x9e3779b9 | 0; return ((h >>> 0) % 1e6) / 1e6; }; }
  function garis(pts) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + jarak(pts[i - 1], pts[i]));
    const tot = L[L.length - 1] || 1;
    const titik = f => {
      const d = Math.max(0, Math.min(1, f)) * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
      const a = pts[i - 1], b = pts[i] || a, s = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
      return [lerp(a[0], b[0], s), lerp(a[1], b[1], s), Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    return { pts, tot, titik };
  }
  function noise2(seed) {
    const r = acak(seed), G = 64, g = []; for (let i = 0; i < G * G; i++) g.push(r());
    const v = (x, y) => g[((y % G + G) % G) * G + ((x % G + G) % G)];
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      return lerp(lerp(v(xi, yi), v(xi + 1, yi), sx), lerp(v(xi, yi + 1), v(xi + 1, yi + 1), sx), sy); };
  }

  /* ---------- medan (dibuat sekali per peta) ---------- */
  const PANEL = 300; // lebar panel kiri pada bingkai lebar (px CSS)
  const BATAS = [-60, -80, 240, 200]; // x0,y0,x1,y1 dunia, lebih luas dari kanvas 180x120 agar kamera tegak tetap terisi
  const PPU = 3; // piksel per satuan dunia pada lapisan medan
  function buatMedan(peta, kunci) {
    const [x0, y0, x1, y1] = BATAS, W = (x1 - x0) * PPU, H = (y1 - y0) * PPU;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), img = c.createImageData(W, H), d = img.data;
    const n1 = noise2(kunci + 'a'), n2 = noise2(kunci + 'b'), n3 = noise2(kunci + 'c');
    const laut = (peta.area || []).filter(a => a.jenis === 'laut');
    const zona = (peta.area || []).filter(a => /^dataran|^lembah$|^lereng-lembah$/.test(a.jenis));
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const wx = x0 + px / PPU, wy = y0 + py / PPU;
      const n = n1(wx / 22, wy / 22) * .55 + n2(wx / 7, wy / 7) * .3 + n3(wx / 2.2, wy / 2.2) * .15;
      let r = 214 + (n - .5) * 46, g = 181 + (n - .5) * 40, b = 128 + (n - .5) * 30;
      for (const z of zona) {
        const inn = Math.abs(wx - z.x) < z.w / 2 && Math.abs(wy - z.y) < z.h / 2;
        if (inn && z.jenis === 'dataran') { r -= 10; g -= 9; b -= 6; }
        if (inn && z.jenis === 'lembah') { r += 10; g += 9; b += 6; }
        if (inn && z.jenis === 'lereng-lembah') { const t = 1 - Math.abs(wx - z.x) / (z.w / 2); r -= 34 * t; g -= 32 * t; b -= 26 * t; }
        if (inn && z.jenis === 'dataran2') { r += 8; g += 8; b += 8; const rip = Math.sin((wx * .9 + Math.sin(wy * .35) * 3)) * .5 + .5; r += rip * 6; g += rip * 5; }
      }
      // tepi kanvas asli: sedikit gelap agar mata tetap di denah
      const lu = Math.max(0, -wx, wx - 180, -wy, wy - 120) / 40; r -= lu * 30; g -= lu * 28; b -= lu * 22;
      for (const a of laut) {
        const X = a.x + a.w / 2 + Math.sin(wy / 6) * 1.4 + (n2(wy / 4, 3) - .5) * 2.4;
        if (wx < X) { const dl = Math.min(1, (X - wx) / 10); r = lerp(120, 34, dl) + n * 14; g = lerp(183, 102, dl) + n * 16; b = lerp(190, 140, dl) + n * 14; }
        else if (wx < X + 1.6) { r = 236; g = 220; b = 176; }
      }
      const i = (py * W + px) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    return cv;
  }
  function polaButir() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'), r = acak('butir');
    for (let i = 0; i < 900; i++) { c.fillStyle = r() < .5 ? 'rgba(60,40,10,.10)' : 'rgba(255,245,220,.12)'; c.fillRect(r() * 96, r() * 96, 1 + r(), 1 + r()); }
    return cv;
  }

  /* ---------- formasi titik ---------- */
  function formasi(n, gaya, seed) {
    const r = acak(seed), out = [];
    if (n === 1) return [[0, 0]];
    if (n <= 12) { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .4, rr = n <= 3 ? 1 : 1.4 + (i % 2) * .7; out.push([Math.cos(a) * rr, Math.sin(a) * rr * .8]); } return out; }
    const sp = gaya === 'saf' ? .6 : .55;
    const lebar = Math.max(4, Math.min(30, Math.sqrt(n) * (gaya === 'saf' ? 1.1 : .85)));
    const C = Math.max(4, Math.ceil(lebar / sp)), R = Math.ceil(n / C), blok = n > 250 ? (gaya === 'saf' ? 3 : 4) : n > 60 ? 2 : 1, perBlok = Math.ceil(C / blok);
    for (let i = 0; i < n; i++) {
      const col = i % C, row = Math.floor(i / C), b = Math.floor(col / perBlok);
      const j = gaya === 'saf' ? .05 : .2;
      out.push([(col - C / 2) * sp + (b - (blok - 1) / 2) * 1.4 + (r() - .5) * j * 2, (row - R / 2) * sp * (gaya === 'saf' ? 1.25 : 1) + (r() - .5) * j * 2 + (gaya === 'saf' ? 0 : Math.sin(col * .5) * .5)]);
    }
    return out;
  }

  /* ---------- pemutar ---------- */
  function mulai(akar, perang, opsi = {}) {
    const p = perang, K = KONFIG[p.id] || {}, JML = K.jumlah || {};
    const UNIT = Object.fromEntries(p.unit.map(u => [u.id, u]));
    akar.innerHTML = `
      <div class="sh-bingkai" data-bingkai="tegak">
        <canvas class="sh-kanvas" aria-label="Simulasi bergerak ${esc(p.nama)}"></canvas>
        <div class="sh-atas">
          <div class="sh-baris1"><span class="sh-rek"><i></i><b class="sh-jam">00:00</b></span><span class="sh-jenis">${p.id === 'hijrah' ? 'Denah perjalanan' : 'Denah pertempuran'}</span></div>
          <div class="sh-baris2"><h2 class="sh-judul">${esc(p.nama)}</h2><span class="sh-waktu">${esc(p.waktu || '')}</span></div>
          <div class="sh-pihak"></div>
          <div class="sh-cat"></div>
        </div>
        <div class="sh-kompas" aria-hidden="true"><b>U</b><i></i></div>
        <div class="sh-bawah">
          <div class="sh-meta"><span class="sh-no"></span><span class="sh-peta"></span></div>
          <h3 class="sh-adegan"></h3>
          <p class="sh-teks"></p>
          <div class="sh-prog"></div>
        </div>
        <div class="sh-sampul"><div><small>Simulasi bergerak</small><h2>${esc(p.nama)}</h2><p>${esc(p.waktu || '')} · ${p.adegan.length} kejadian</p><button class="sh-mulai" type="button">Putar simulasi</button></div></div>
        <div class="sh-ganti"><div><small class="sh-gk"></small><h3 class="sh-gj"></h3></div></div>
      </div>
      <div class="sh-kendali">
        <div class="sh-tombol">
          <button type="button" data-a="awal" aria-label="Kejadian pertama">⏮</button>
          <button type="button" data-a="mundur" aria-label="Kejadian sebelumnya">◀</button>
          <button type="button" data-a="putar" class="utama">Putar</button>
          <button type="button" data-a="maju" aria-label="Kejadian berikutnya">▶</button>
          <button type="button" data-a="akhir" aria-label="Kejadian terakhir">⏭</button>
        </div>
        <div class="sh-pilihan">
          <span>Cerita <button type="button" data-m="ringkas" aria-pressed="true">Ringkas</button><button type="button" data-m="lengkap" aria-pressed="false">Lengkap</button></span>
          <span>Bingkai <button type="button" data-b="tegak" aria-pressed="true">Tegak</button><button type="button" data-b="lebar" aria-pressed="false">Lebar</button></span>
          <span>Laju <button type="button" data-l=".75" aria-pressed="false">0,75×</button><button type="button" data-l="1" aria-pressed="true">1×</button><button type="button" data-l="1.5" aria-pressed="false">1,5×</button></span>
          <button type="button" data-a="penuh">Layar penuh</button>
        </div>
      </div>
      <div class="sh-daftar"></div>`;
    const $ = s => akar.querySelector(s), bingkai = $('.sh-bingkai'), kv = $('.sh-kanvas'), c = kv.getContext('2d');
    const butir = polaButir(), medan = {};
    const ST = { i: 0, tA: 0, main: false, mode: 'ringkas', laju: 1, jam: 0, mulai: false, item: -1 };
    const unit = new Map(); // id -> keadaan
    const partikel = [];
    let tewas = []; // titik korban (statis)
    let gantiPeta = 0, petaKini = null, lalu = performance.now(), waktu = 0;
    const kam = { x: 90, y: 60, z: 6 }, kamT = { x: 90, y: 60, z: 6 };

    // daftar kejadian
    let o = '', k0 = '';
    p.adegan.forEach((a, i) => { if (a.peta !== k0) { o += `${k0 ? '</div>' : ''}<h4>${esc(p.peta[a.peta].judul)}</h4><div class="sh-chip">`; k0 = a.peta; } o += `<button type="button" data-t="${i}"><b>${a.no}</b> ${esc(a.judul)}</button>`; });
    $('.sh-daftar').innerHTML = `<h3>Daftar kejadian</h3>${o}</div>`;
    $('.sh-prog').innerHTML = p.adegan.map(() => '<i><b></b></i>').join('');

    /* ----- teks keterangan ----- */
    const kalimat = a => { const k = (a.kisah && a.kisah.length ? a.kisah : a.penjelasan) || []; return ST.mode === 'ringkas' ? k.slice(0, 2) : k; };
    const lamaItem = x => Math.max(4, Math.min(12, x.teks.split(/\s+/).length / 2.9));
    const lamaAdegan = a => kalimat(a).reduce((s, x) => s + lamaItem(x), 0) + 1.2;
    function tulisTeks(el, x) {
      el.textContent = '';
      if (x.sumber === 'kajian') { const t = document.createElement('span'); t.className = 'sh-tk'; t.textContent = 'Tambahan Keterangan'; el.append(t, ' '); }
      const re = / ?\((?=[^()]*(?:\d\/\d|QS |\d–\d))[^()]*\)/g; let m, j = 0;
      while ((m = re.exec(x.teks))) { el.append(x.teks.slice(j, m.index)); const s = document.createElement('small'); s.textContent = m[0]; el.append(s); j = m.index + m[0].length; }
      el.append(x.teks.slice(j));
    }

    /* ----- unit dan titik ----- */
    const SKALA = K.skala || 1, SEDANG = new Set(K.sedang || []);
    const keTitik = (n, rp) => Math.max(rp === 'pasukan' || rp === 'pasukan-berkuda' || rp === 'pemanah' ? 3 : 1, Math.round(n / SKALA));
    // barisan tanpa angka: separuh barisan terbesar yang angkanya disebut, paling sedikit 120 titik
    const SEDANG_TITIK = Math.max(120, Math.round(Math.max(0, ...Object.entries(JML).filter(([i]) => (UNIT[i] || {}).rupa === 'pasukan').map(([, v]) => terbesar(v))) / SKALA / 2));
    const titikDasar = (id, rp) => SEDANG.has(id) || rp === 'pasukan' ? SEDANG_TITIK : JUMLAH_RUPA[rp] || 1;
    function jumlahTitik(id) { // titik terbanyak yang pernah dipakai unit ini
      const rp = (UNIT[id] || {}).rupa || '';
      if (JML[id] != null) return keTitik(terbesar(JML[id]), rp);
      return titikDasar(id, rp);
    }
    function titikAktif(id, no) {
      const rp = (UNIT[id] || {}).rupa || '';
      return JML[id] != null ? keTitik(tahap(JML[id], no), rp) : titikDasar(id, rp);
    }
    const tanpaAngka = id => JML[id] == null && (SEDANG.has(id) || (UNIT[id] || {}).rupa === 'pasukan');
    const korbanKini = a => (K.korban || []).filter(k => a.no >= k.mulai && a.peta === k.peta);
    function aturUnit(a, langsung) {
      const ada = new Set(Object.keys(a.unit));
      const kor = korbanKini(a);
      for (const [id, s] of unit) if (!ada.has(id) || s.peta !== a.peta) s.pergi = true;
      for (const [id, u] of Object.entries(a.unit)) {
        const info = UNIT[id] || { pihak: 'netral', rupa: 'orang', nama: id, baris_label: [id] };
        let s = unit.get(id);
        const n = jumlahTitik(id);
        const gaya = info.rupa === 'pasukan' && info.pihak === 'muslim' ? 'saf' : 'gumpal';
        if (!s || s.peta !== a.peta) {
          const asal = K.asal && K.asal[id] && unit.get(K.asal[id]);
          const mula = asal && asal.peta === a.peta ? [asal.x, asal.y] : [u.x, u.y];
          s = { id, info, peta: a.peta, x: mula[0], y: mula[1], dari: mula, ke: [u.x, u.y], jalan: null, tMulai: waktu, alpha: asal ? 1 : 0, n,
            offset: formasi(n, gaya, id), titik: [] };
          for (let i = 0; i < n; i++) s.titik.push({ x: mula[0] + s.offset[i][0] * (asal ? .2 : 1), y: mula[1] + s.offset[i][1] * (asal ? .2 : 1), v: .6 + acak(id + i)() * .9, f: acak(id + 'f' + i)() * 6.28 });
          unit.set(id, s);
        } else {
          s.dari = [s.x, s.y]; s.ke = [u.x, u.y]; s.tMulai = waktu; s.jalan = null;
          if (jarak(s.dari, s.ke) > 3) {
            const pan = [...(a.panah || [])].find(q => q.pihak === info.pihak && jarak(q.titik[0], s.dari) < 30 && jarak(q.titik[q.titik.length - 1], s.ke) < 30);
            if (pan) s.jalan = garis([s.dari, ...pan.titik, s.ke]);
          }
        }
        s.pergi = false; s.u = u; s.kondisi = u.kondisi; s.ikon = u.ikon; s.label = (u.baris_label || info.baris_label || [info.nama]).join(' ');
        s.aktif = Math.max(1, titikAktif(id, a.no) - kor.reduce((t, k) => t + (k.unit[id] ? Math.round(k.unit[id].hilang / SKALA) : 0), 0));
        s.samar = tanpaAngka(id);
        if (langsung) { s.x = u.x; s.y = u.y; s.dari = s.ke; s.alpha = 1; s.titik.forEach((t, i) => { t.x = u.x + s.offset[i][0]; t.y = u.y + s.offset[i][1]; }); }
      }
      // korban: titik redup di sekitar tempat bentrokan
      tewas = [];
      for (const k of kor) {
        const r = acak('korban' + k.mulai), [cx, cy, w, h] = k.sekitar || [90, 60, 40, 20];
        for (const [id, kk] of Object.entries(k.unit)) {
          const pih = (UNIT[id] || {}).pihak || 'netral';
          for (let i = 0; i < Math.round(kk.tewas / SKALA); i++) tewas.push({ x: cx + (r() - .5) * w, y: cy + (r() - .5) * h, p: pih });
        }
      }
    }

    /* ----- kamera ----- */
    function fokus(a) {
      const sor = new Set(a.sorot || []), kotak = [];
      for (const [id, u] of Object.entries(a.unit)) if (!sor.size || sor.has(id)) { const kk = u.kotak || [10, 10]; kotak.push([u.x - kk[0] / 2, u.y - kk[1] / 2], [u.x + kk[0] / 2, u.y + kk[1] / 2]); }
      for (const f of p.peta[a.peta].fitur || []) if (sor.has(f.id)) kotak.push([f.x - 12, f.y - 8], [f.x + 12, f.y + 8]);
      for (const q of a.panah || []) for (const t of q.titik) kotak.push(t);
      if (!kotak.length) kotak.push([0, 0], [180, 120]);
      let [ax, ay, bx, by] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const [x, y] of kotak) { ax = Math.min(ax, x); ay = Math.min(ay, y); bx = Math.max(bx, x); by = Math.max(by, y); }
      return [ax - 8, ay - 10, bx + 8, by + 8];
    }
    function arahKamera(langsung) {
      const a = p.adegan[ST.i], [ax, ay, bx, by] = fokus(a), W = kv.width, H = kv.height;
      const aman = amanRect();
      const vw = aman[2] - aman[0], vh = aman[3] - aman[1];
      const tegak = bingkai.dataset.bingkai === 'tegak';
      const zSemua = Math.min(vw / 180, vh / 120), zTegak = vh / 120;
      let z = Math.min(vw / (bx - ax), vh / (by - ay));
      z = tegak ? Math.max(Math.min(zTegak, vw / 150) * .9, Math.min(z, zTegak * 2.1)) : zSemua;
      let cx = (ax + bx) / 2, cy = (ay + by) / 2;
      if (!tegak) { cx = 90; cy = 60; }
      const hw = vw / 2 / z, hh = vh / 2 / z; // jaga agar tidak keluar jauh dari denah
      cx = Math.max(Math.min(hw - 10, 90), Math.min(Math.max(190 - hw, 90), cx));
      cy = Math.max(Math.min(hh - 10, 60), Math.min(Math.max(130 - hh, 60), cy));
      // geser titik tengah ke tengah area aman
      kamT.x = cx - ((aman[0] + aman[2]) / 2 - W / 2) / z; kamT.y = cy - ((aman[1] + aman[3]) / 2 - H / 2) / z; kamT.z = z;
      if (langsung) Object.assign(kam, kamT);
    }
    function amanRect() {
      const W = kv.width, H = kv.height, d = kv.width / kv.clientWidth || 1;
      if (bingkai.dataset.bingkai === 'lebar') return [(PANEL + 14) * d, 14 * d, W - 14 * d, H - 14 * d];
      const atas = $('.sh-atas').offsetHeight * d, bawah = $('.sh-bawah').offsetHeight * d;
      return [12 * d, atas + 6 * d, W - 12 * d, H - bawah - 6 * d];
    }
    const S = (x, y) => [(x - kam.x) * kam.z + kv.width / 2, (y - kam.y) * kam.z + kv.height / 2];

    /* ----- pindah kejadian ----- */
    function ke(i, langsung) {
      i = Math.max(0, Math.min(p.adegan.length - 1, i));
      const lama = p.adegan[ST.i], baru = p.adegan[i];
      const ganti = !petaKini || lama.peta !== baru.peta || i === ST.i && langsung;
      ST.i = i; ST.tA = 0; ST.item = -1;
      if (ganti && petaKini !== baru.peta) {
        petaKini = baru.peta; gantiPeta = waktu;
        const daftarPeta = [...new Set(p.adegan.map(x => x.peta))];
        $('.sh-gk').textContent = `Peta ${daftarPeta.indexOf(baru.peta) + 1} dari ${daftarPeta.length}`; $('.sh-gj').textContent = p.peta[baru.peta].judul;
        bingkai.classList.remove('ganti'); void bingkai.offsetWidth; bingkai.classList.add('ganti');
        unit.clear(); partikel.length = 0;
        if (!medan[baru.peta]) medan[baru.peta] = buatMedan(p.peta[baru.peta], p.id + baru.peta);
        aturUnit(baru, true); arahKamera(true);
      } else { aturUnit(baru, langsung); arahKamera(langsung); }
      $('.sh-no').textContent = `Kejadian ${baru.no} dari ${p.adegan.length}`;
      $('.sh-peta').textContent = p.peta[baru.peta].judul;
      $('.sh-adegan').textContent = baru.judul;
      papan(baru);
      akar.querySelectorAll('.sh-daftar button').forEach(b => b.setAttribute('aria-current', +b.dataset.t === i));
      akar.querySelectorAll('.sh-prog i').forEach((el, j) => { el.className = j < i ? 'sudah' : j === i ? 'kini' : ''; el.firstChild.style.width = j < i ? '100%' : '0'; });
      tampilItem(0);
    }
    function papan(a) {
      const H = (K.hud || []).filter(h => (!h.peta || h.peta.includes(a.peta)) && a.no >= (h.dari || 0) && a.no <= (h.sampai || 1e9));
      const maks = Math.max(1, ...H.map(h => tahap(h.nilai || 0, a.no)));
      const kotak = $('.sh-pihak'); kotak.textContent = ''; kotak.hidden = !H.length;
      for (const h of H) {
        const el = document.createElement('div'); el.className = 'sh-kubu ' + h.pihak;
        const nm = document.createElement('span'); nm.className = 'sh-nm'; nm.textContent = h.nama;
        const an = document.createElement('b'); an.className = 'sh-ang'; an.textContent = tahap(h.angka, a.no);
        const ak = document.createElement('small'); ak.className = 'sh-akhir'; const akhir = h.akhir && a.no >= h.akhir[0]; ak.textContent = akhir ? h.akhir[1] : '';
        if (akhir) el.classList.add('akhir');
        const bar = document.createElement('i'); bar.className = 'sh-bar'; bar.style.width = h.nilai ? Math.max(3, tahap(h.nilai, a.no) / maks * 100) + '%' : '0';
        el.append(nm, an, ak, bar); kotak.append(el);
      }
      const samar = Object.keys(a.unit).some(tanpaAngka);
      $('.sh-cat').textContent = [H.some(h => h.nilai) ? `Perkiraan jumlah menurut kitab · 1 titik ≈ ${SKALA.toLocaleString('id-ID')} orang` : '', samar ? 'barisan tanpa angka di kitab digambar sedang' : '', 'denah skematis, atas = utara'].filter(Boolean).join(' · ');
    }
    function tampilItem(j) {
      const k = kalimat(p.adegan[ST.i]); if (j === ST.item || !k[j]) return; ST.item = j;
      const el = $('.sh-teks'); el.classList.remove('masuk'); tulisTeks(el, k[j]); void el.offsetWidth; el.classList.add('masuk');
    }
    function tick(dt) {
      if (!ST.main) return;
      ST.jam += dt; ST.tA += dt * ST.laju;
      const a = p.adegan[ST.i], k = kalimat(a), L = lamaAdegan(a);
      let s = .6, j = 0; for (; j < k.length; j++) { s += lamaItem(k[j]); if (ST.tA < s) break; }
      tampilItem(Math.min(j, k.length - 1));
      const bar = akar.querySelectorAll('.sh-prog i')[ST.i]; if (bar) bar.firstChild.style.width = Math.min(100, ST.tA / L * 100) + '%';
      $('.sh-jam').textContent = String(Math.floor(ST.jam / 60)).padStart(2, '0') + ':' + String(Math.floor(ST.jam % 60)).padStart(2, '0');
      if (ST.tA >= L) { if (ST.i < p.adegan.length - 1) ke(ST.i + 1); else main(false); }
    }
    function main(v) { ST.main = v; $('[data-a="putar"]').textContent = v ? 'Jeda' : 'Putar'; bingkai.classList.toggle('jalan', v); if (v) bingkai.classList.add('mulai'); }

    /* ----- gambar ----- */
    function gambarMedan(pt) {
      const m = medan[pt]; if (!m) return;
      const [x0, y0] = S(BATAS[0], BATAS[1]), sk = kam.z / PPU;
      c.imageSmoothingEnabled = true; c.drawImage(m, x0, y0, m.width * sk, m.height * sk);
      const pat = c.createPattern(butir, 'repeat'); c.save(); c.translate(x0, y0); c.fillStyle = pat; c.globalAlpha = .9; c.fillRect(0, 0, m.width * sk, m.height * sk); c.restore();
      // ombak bergerak
      for (const a of p.peta[pt].area || []) if (a.jenis === 'laut') {
        c.strokeStyle = 'rgba(220,245,248,.55)'; c.lineWidth = Math.max(1, kam.z * .18);
        for (let i = -10; i < 26; i++) {
          const y = i * 6 + (waktu * 1.2 % 6), x = a.x + a.w / 2 - 3 - (i % 3) * 3;
          const [sx, sy] = S(x, y), [ex] = S(x + 2.2, y);
          c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + ex) / 2, sy - kam.z * .6, ex, sy); c.stroke();
        }
        const [lx, ly] = S(a.label[0] - 1, a.label[1]);
        c.save(); c.translate(lx, ly); c.rotate(-Math.PI / 2); teksPeta(a.nama, 0, 0, 'rgba(225,246,250,.9)', 12); c.restore();
      }
      for (const a of p.peta[pt].area || []) if (a.jenis === 'parit') {
        const x0 = a.x - a.w / 2, x1 = a.x + a.w / 2, gap = a.celah;
        const ruas = gap != null ? [[x0, gap - 7], [gap + 7, x1]] : [[x0, x1]];
        for (const [u, v] of ruas) { const [ax, ay] = S(u, a.y - a.h / 2), [bx, by] = S(v, a.y + a.h / 2); c.fillStyle = '#c39a5c'; c.fillRect(ax, ay, bx - ax, by - ay); const [cx2, cy2] = S(u + .6, a.y - a.h * .27), [dx, dy] = S(v - .6, a.y + a.h * .27); c.fillStyle = '#3f2c18'; c.fillRect(cx2, cy2, dx - cx2, dy - cy2); }
        if (gap != null) { const [ax, ay] = S(gap - 7, a.y - a.h * .25), [bx, by] = S(gap + 7, a.y + a.h * .25); c.fillStyle = '#7a5a34'; c.fillRect(ax, ay, bx - ax, by - ay); }
      }
      for (const a of p.peta[pt].area || []) if ((/^(dataran|lembah|teks|parit)/.test(a.jenis)) && a.label && a.nama) { const [lx, ly] = S(a.label[0] + 6, a.label[1]); teksPeta(a.nama, lx, ly, 'rgba(70,45,15,.62)', 11, 'left'); }
    }
    function teksPeta(t, x, y, w, px, al = 'center') { const d = kv.width / kv.clientWidth; c.font = `italic 600 ${px * d}px "Source Sans 3",system-ui,sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = w; c.fillText(t, x, y); }
    let LBL = [];
    function pil(t, x, y, opsi2 = {}) {
      const d = kv.width / kv.clientWidth, fs = (opsi2.fs || 11) * d;
      c.font = `700 ${fs}px "Source Sans 3",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const w = c.measureText(t).width + 12 * d, h = fs + 8 * d; let by = y - (opsi2.naik ?? 16) * d;
      for (let k = 0; k < 4 && LBL.some(r => Math.abs(r[0] - x) < (r[2] + w) / 2 && Math.abs(r[1] - by) < (r[3] + h) / 2); k++) by -= h + 2 * d;
      LBL.push([x, by, w, h]);
      c.globalAlpha = opsi2.alpha ?? 1;
      if (opsi2.pin !== false) { c.strokeStyle = opsi2.garis || 'rgba(255,255,255,.75)'; c.lineWidth = 1.2 * d; c.beginPath(); c.moveTo(x, by + h / 2); c.lineTo(x, y); c.stroke(); c.fillStyle = opsi2.garis || '#fff'; c.beginPath(); c.arc(x, y, 2.2 * d, 0, 7); c.fill(); }
      c.fillStyle = opsi2.latar || 'rgba(16,14,12,.82)'; rrect(x - w / 2, by - h / 2, w, h, 4 * d); c.fill();
      if (opsi2.tepi) { c.strokeStyle = opsi2.tepi; c.lineWidth = 1.2 * d; c.stroke(); }
      c.fillStyle = opsi2.warna || '#f4efe4'; c.fillText(t, x, by + .5 * d); c.globalAlpha = 1;
    }
    function rrect(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function gambarFitur(pt, sor) {
      const z = kam.z;
      for (const h of p.peta[pt].hiasan || []) {
        const [x, y] = S(h.x, h.y), w = h.lebar * z;
        if (h.ikon === 'semak' || h.ikon === 'palem') { c.fillStyle = 'rgba(40,60,20,.35)'; c.beginPath(); c.ellipse(x + w * .12, y + w * .12, w * .45, w * .32, 0, 0, 7); c.fill(); for (let i = 0; i < (h.ikon === 'palem' ? 6 : 4); i++) { const a = i * 1.7; c.fillStyle = i % 2 ? '#5d7a2e' : '#748f3a'; c.beginPath(); c.arc(x + Math.cos(a) * w * .2, y + Math.sin(a) * w * .16, w * (h.ikon === 'palem' ? .2 : .22), 0, 7); c.fill(); } }
        else if (h.ikon === 'batu') { c.fillStyle = 'rgba(60,45,30,.3)'; c.beginPath(); c.ellipse(x + w * .1, y + w * .1, w * .4, w * .26, 0, 0, 7); c.fill(); c.fillStyle = '#9d907d'; c.beginPath(); c.ellipse(x, y, w * .38, w * .25, .3, 0, 7); c.fill(); }
        else if (h.ikon === 'gundukan') { const g = c.createRadialGradient(x - w * .15, y - w * .1, 1, x, y, w * .5); g.addColorStop(0, 'rgba(250,230,185,.55)'); g.addColorStop(1, 'rgba(160,120,70,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .55, w * .26, 0, 0, 7); c.fill(); }
      }
      for (const f of p.peta[pt].fitur || []) {
        const [x, y] = S(f.x, f.y), w = (f.lebar_ikon || 14) * z, ik = f.ikon;
        c.save();
        if (ik === 'kolam') { c.fillStyle = 'rgba(40,30,10,.25)'; c.beginPath(); c.ellipse(x + 2, y + 2, w * .36, w * .2, 0, 0, 7); c.fill(); const g = c.createRadialGradient(x, y, 1, x, y, w * .36); g.addColorStop(0, '#9fdbe3'); g.addColorStop(1, '#2f7f95'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .34, w * .19, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, w * .2 * (1 + .1 * Math.sin(waktu * 2)), w * .1, 0, 0, 7); c.stroke(); }
        else if (ik === 'sumur') { c.fillStyle = '#8b8172'; c.beginPath(); c.arc(x, y, w * .3, 0, 7); c.fill(); c.fillStyle = '#2a241c'; c.beginPath(); c.arc(x, y, w * .18, 0, 7); c.fill(); }
        else if (ik === 'arisy') { c.fillStyle = 'rgba(40,30,10,.35)'; c.fillRect(x - w * .26 + 3, y - w * .2 + 3, w * .52, w * .4); c.fillStyle = '#7d6a3b'; c.fillRect(x - w * .26, y - w * .2, w * .52, w * .4); c.strokeStyle = '#a7c06a'; c.lineWidth = Math.max(1, z * .25); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x - w * .26, y + i * w * .08); c.lineTo(x + w * .26, y + i * w * .08 + w * .05); c.stroke(); } }
        else if (ik === 'bukit-pasir' || ik === 'bukit' || ik === 'gunung') {
          const g = c.createRadialGradient(x - w * .1, y - w * .06, 2, x, y, w * .5); g.addColorStop(0, ik === 'gunung' ? '#b08a5a' : '#f2d9a2'); g.addColorStop(.7, ik === 'gunung' ? '#7d5d38' : '#cfa86c'); g.addColorStop(1, 'rgba(140,100,50,0)');
          c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .5, ik === 'gunung' ? w * .3 : w * .14, 0, 0, 7); c.fill();
          c.strokeStyle = 'rgba(120,85,40,.35)'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.ellipse(x, y, w * .5 * i / 4, (ik === 'gunung' ? w * .3 : w * .14) * i / 4, 0, 0, 7); c.stroke(); }
        }
        else if (ik === 'kota') { const r = acak(f.id); for (let i = 0; i < 9; i++) { const bx = x + (r() - .5) * w * .7, by = y + (r() - .5) * w * .3, s = w * (.08 + r() * .06); c.fillStyle = 'rgba(50,35,15,.35)'; c.fillRect(bx + 2, by + 2, s, s * .8); c.fillStyle = r() < .5 ? '#e7d3a8' : '#cdb282'; c.fillRect(bx, by, s, s * .8); } }
        else if (ik === 'masjidil-haram' || ik === 'masjid-nabawi') { c.fillStyle = 'rgba(50,35,15,.3)'; c.fillRect(x - w * .22 + 2, y - w * .16 + 2, w * .44, w * .32); c.fillStyle = '#efe3c4'; c.fillRect(x - w * .22, y - w * .16, w * .44, w * .32); c.strokeStyle = '#9b8458'; c.lineWidth = 1.2; c.strokeRect(x - w * .22, y - w * .16, w * .44, w * .32); if (ik === 'masjidil-haram') { c.fillStyle = '#1c1915'; c.fillRect(x - w * .05, y - w * .05, w * .1, w * .1); } else { c.fillStyle = '#6f8b3a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x - w * .14 + i * w * .09, y + w * .08, w * .03, 0, 7); c.fill(); } } }
        else if (ik === 'lembah-kecil') { c.strokeStyle = 'rgba(120,85,45,.55)'; c.lineWidth = w * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * .5, y - w * .05); c.bezierCurveTo(x - w * .2, y + w * .15, x + w * .1, y - w * .15, x + w * .5, y + w * .05); c.stroke(); c.strokeStyle = 'rgba(95,120,45,.6)'; c.setLineDash([2, 6]); c.lineWidth = w * .05; c.stroke(); c.setLineDash([]); }
        else if (ik === 'penunjuk-arah') { const a = Math.atan2(f.y - 60, f.x - 90); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(30,24,16,.8)'; c.beginPath(); c.moveTo(w * .5, 0); c.lineTo(-w * .2, -w * .3); c.lineTo(0, 0); c.lineTo(-w * .2, w * .3); c.closePath(); c.fill(); }
        else if (ik === 'benteng' || ik === 'benteng-bukit') {
          if (ik === 'benteng-bukit') { const g = c.createRadialGradient(x, y, 2, x, y, w * .6); g.addColorStop(0, '#b08a5a'); g.addColorStop(1, 'rgba(140,100,50,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .6, w * .4, 0, 0, 7); c.fill(); }
          const bw = w * .42; c.fillStyle = 'rgba(40,28,12,.35)'; c.fillRect(x - bw / 2 + 3, y - bw / 2 + 3, bw, bw); c.fillStyle = '#a8916b'; c.fillRect(x - bw / 2, y - bw / 2, bw, bw); c.fillStyle = '#c9b48d'; c.fillRect(x - bw / 2 + bw * .18, y - bw / 2 + bw * .18, bw * .64, bw * .64);
          c.fillStyle = '#7d6a4a'; for (const [ox, oy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(x + ox * bw / 2, y + oy * bw / 2, bw * .13, 0, 7); c.fill(); } }
        else if (ik === 'kebun-kurma' || ik === 'kebun-anggur' || ik === 'pohon' || ik === 'semak') {
          const n = ik === 'pohon' || ik === 'semak' ? 1 : 9, r = acak(f.id);
          for (let i = 0; i < n; i++) { const px = n > 1 ? x + ((i % 3) - 1) * w * .26 + (r() - .5) * 2 : x, py = n > 1 ? y + (Math.floor(i / 3) - 1) * w * .14 : y, rr = (ik === 'kebun-anggur' ? .06 : .09) * w * (n > 1 ? 1 : 2);
            c.fillStyle = 'rgba(40,50,15,.35)'; c.beginPath(); c.arc(px + rr * .4, py + rr * .4, rr, 0, 7); c.fill();
            c.fillStyle = ik === 'kebun-anggur' ? '#6d8a35' : '#4f7a2c'; for (let j = 0; j < 5; j++) { const a = j * 1.256 + waktu * .2; c.beginPath(); c.ellipse(px + Math.cos(a) * rr * .5, py + Math.sin(a) * rr * .5, rr * .55, rr * .3, a, 0, 7); c.fill(); } } }
        else if (ik === 'pasar') { const r = acak(f.id); for (let i = 0; i < 6; i++) { const bx = x + (i % 3 - 1) * w * .2, by = y + (i < 3 ? -1 : 1) * w * .08; c.fillStyle = 'rgba(40,28,12,.3)'; c.fillRect(bx - w * .07 + 2, by - w * .05 + 2, w * .14, w * .1); c.fillStyle = ['#c9643e', '#e2b04a', '#6f8fa8'][Math.floor(r() * 3)]; c.fillRect(bx - w * .07, by - w * .05, w * .14, w * .1); } }
        else if (ik === 'rumah') { c.fillStyle = 'rgba(40,28,12,.3)'; c.fillRect(x - w * .2 + 2, y - w * .14 + 2, w * .4, w * .28); c.fillStyle = '#e2cfa4'; c.fillRect(x - w * .2, y - w * .14, w * .4, w * .28); c.strokeStyle = '#8b7350'; c.lineWidth = 1; c.strokeRect(x - w * .2, y - w * .14, w * .4, w * .28); }
        else if (ik === 'kemah' || ik === 'bukit-kemah') {
          if (ik === 'bukit-kemah') { const g = c.createRadialGradient(x, y, 2, x, y, w * .55); g.addColorStop(0, '#c7a06a'); g.addColorStop(1, 'rgba(140,100,50,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .55, w * .3, 0, 0, 7); c.fill(); }
          for (let i = 0; i < 3; i++) { const tx = x + (i - 1) * w * .2, ty = y + (i % 2) * w * .06, tw = w * .14; c.fillStyle = 'rgba(40,28,12,.3)'; c.beginPath(); c.moveTo(tx - tw + 2, ty + tw * .7 + 2); c.lineTo(tx + 2, ty - tw * .6 + 2); c.lineTo(tx + tw + 2, ty + tw * .7 + 2); c.fill(); c.fillStyle = '#efe5cc'; c.beginPath(); c.moveTo(tx - tw, ty + tw * .7); c.lineTo(tx, ty - tw * .6); c.lineTo(tx + tw, ty + tw * .7); c.closePath(); c.fill(); c.strokeStyle = '#9b8458'; c.lineWidth = 1; c.stroke(); } }
        else if (ik === 'celah') { for (const sg of [-1, 1]) { const g = c.createRadialGradient(x + sg * w * .32, y, 2, x + sg * w * .32, y, w * .32); g.addColorStop(0, '#9c7a4e'); g.addColorStop(1, 'rgba(120,85,45,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x + sg * w * .32, y, w * .3, w * .22, 0, 0, 7); c.fill(); } }
        else if (ik === 'gunung-panjang' || ik === 'lereng') { const g = c.createLinearGradient(x, y - w * .12, x, y + w * .12); g.addColorStop(0, '#b38c5c'); g.addColorStop(.5, '#8c6a42'); g.addColorStop(1, 'rgba(120,85,45,.15)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .5, w * (ik === 'lereng' ? .08 : .13), 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(80,55,25,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - w * .45, y); c.lineTo(x + w * .45, y); c.stroke(); }
        else if (ik === 'ternak') { const r = acak(f.id); for (let i = 0; i < 10; i++) { c.fillStyle = i % 3 ? '#eee6d4' : '#8a6a44'; c.beginPath(); c.ellipse(x + (r() - .5) * w * .7, y + (r() - .5) * w * .3, w * .035, w * .02, 0, 0, 7); c.fill(); } }
        else { c.fillStyle = '#5a4a32'; c.beginPath(); c.arc(x, y, w * .12, 0, 7); c.fill(); }
        c.restore();
        const s = sor.has(f.id);
        if (s) { c.strokeStyle = 'rgba(255,230,120,.95)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, w * .45 + Math.sin(waktu * 4) * 3, 0, 7); c.stroke(); }
        pil(f.nama, x, y - (f.tinggi_ikon || 8) * z * .35, { fs: s ? 11.5 : 10, alpha: s ? 1 : .86, naik: 12, warna: s ? '#ffe27a' : '#efe7d6' });
      }
    }
    function gambarPanah(a, umur) {
      const d = kv.width / kv.clientWidth;
      for (const q of a.panah || []) {
        const W = WARNA[q.pihak] || WARNA.netral, g = garis(q.titik), buka = Math.min(1, umur / 1.6);
        const n = Math.max(2, Math.ceil(q.titik.length * buka));
        const pts = q.titik.slice(0, n).map(t => S(t[0], t[1]));
        if (pts.length < 2) continue;
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = W.isi + '44'; c.lineWidth = Math.max(6 * d, kam.z * 2.4); jalur(pts); c.stroke();
        c.strokeStyle = W.terang; c.lineWidth = Math.max(2 * d, kam.z * .55); c.setLineDash([kam.z * 1.6, kam.z * 1.1]); c.lineDashOffset = -waktu * kam.z * 4; jalur(pts); c.stroke(); c.setLineDash([]);
        if (buka >= 1) {
          const [ex, ey, an] = g.titik(1), [sx, sy] = S(ex, ey), r = Math.max(9 * d, kam.z * 2.2);
          c.fillStyle = W.terang; c.beginPath(); c.moveTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); c.lineTo(sx + Math.cos(an + 2.5) * r * .8, sy + Math.sin(an + 2.5) * r * .8); c.lineTo(sx + Math.cos(an - 2.5) * r * .8, sy + Math.sin(an - 2.5) * r * .8); c.closePath(); c.fill();
          for (let i = 0; i < 12; i++) { const [px, py] = g.titik(((waktu * .18 + i / 12) % 1)); const [qx, qy] = S(px, py); c.fillStyle = W.isi; c.fillRect(qx - 1.6 * d, qy - 1.6 * d, 3.2 * d, 3.2 * d); }
          if (q.nomor) { const [nx, ny] = S(q.nomor[0], q.nomor[1]); pil(`${q.no}. ${q.arti}`, nx, ny, { fs: 10.5, pin: false, naik: 0, latar: W.tepi + 'e6', tepi: W.terang, warna: '#fff' }); }
        }
      }
    }
    const jalur = pts => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const t of pts.slice(1)) c.lineTo(t[0], t[1]); };

    function perbaruiUnit(dt, a) {
      const lama = 2.4;
      for (const [id, s] of unit) {
        s.alpha = Math.max(0, Math.min(1, s.alpha + (s.pergi ? -dt * 1.6 : dt * 1.4)));
        if (s.pergi && s.alpha <= 0) { unit.delete(id); continue; }
        const f = ease(Math.min(1, (waktu - s.tMulai) / lama));
        let px, py;
        if (s.jalan) [px, py] = s.jalan.titik(f); else { px = lerp(s.dari[0], s.ke[0], f); py = lerp(s.dari[1], s.ke[1], f); }
        const bergerak = f < 1 && jarak(s.dari, s.ke) > 2;
        if (bergerak && Math.random() < dt * 14 && s.n > 20) partikel.push({ x: px + (Math.random() - .5) * 6, y: py + (Math.random() - .5) * 3, vx: 0, vy: 0, h: 1.6, jenis: 'debu' });
        s.gerak = bergerak; s.x = px; s.y = py;
        // arah musuh terdekat untuk "maju"
        let mx = 0, my = 0, md = 1e9;
        for (const [, o] of unit) if (o !== s && o.info.pihak !== s.info.pihak && o.info.pihak !== 'netral' && o.peta === s.peta) { const dd = jarak([o.x, o.y], [s.x, s.y]); if (dd < md) { md = dd; mx = o.x - s.x; my = o.y - s.y; } }
        const ml = Math.hypot(mx, my) || 1; s.musuh = md < 1e9 ? [mx / ml, my / ml, md] : null;
        const kondisi = s.kondisi;
        const sebar = kondisi === 'mundur' ? 1.35 : kondisi === 'lutut' ? .85 : 1;
        const dorong = kondisi === 'maju' && s.musuh ? Math.min(3, s.musuh[2] * .08) : 0;
        for (let i = 0; i < s.titik.length; i++) {
          const t = s.titik[i], o = s.offset[i];
          const wob = kondisi === 'mundur' ? 1.2 : s.gerak ? .35 : .12;
          let tx = s.x + o[0] * sebar + Math.sin(waktu * (1.3 + t.v) + t.f) * wob, ty = s.y + o[1] * sebar + Math.cos(waktu * (1.1 + t.v) + t.f) * wob;
          if (kondisi === 'mundur') { tx += Math.sin(t.f * 7) * 1.4; ty += Math.cos(t.f * 5) * 1.4; }
          if (dorong && s.musuh) { const fr = .5 + .5 * Math.sin(waktu * 2.5 + t.f); tx += s.musuh[0] * dorong * fr; ty += s.musuh[1] * dorong * fr; }
          const k = Math.min(1, dt * (1.6 + t.v * 1.8));
          t.x += (tx - t.x) * k; t.y += (ty - t.y) * k;
        }
        // bentrokan: percikan di antara pihak yang berhadapan
        if (/gali/.test(s.ikon) && Math.random() < dt * 12) { const t = s.titik[Math.floor(Math.random() * s.titik.length)]; partikel.push({ x: t.x, y: t.y, vx: (Math.random() - .5) * 3, vy: -2, h: 1.4, jenis: 'debu' }); }
        if (s.ikon === 'manjaniq' && s.musuh && Math.random() < dt * 1.2) partikel.push({ x: s.x, y: s.y, vx: s.musuh[0], vy: s.musuh[1], d: Math.min(40, s.musuh[2]), h: 1.6, H: 1.6, jenis: 'batu', p: s.info.pihak });
        if (s.musuh && (kondisi === 'maju' || kondisi === 'memanah' || /memanah/.test(s.ikon)) && s.musuh[2] < (/memanah/.test(s.ikon) ? 60 : 34)) {
          if (kondisi === 'maju' && Math.random() < dt * (s.n > 20 ? 30 : 9)) {
            const fx = s.x + s.musuh[0] * s.musuh[2] * .5 + (Math.random() - .5) * (s.n > 20 ? 18 : 3), fy = s.y + s.musuh[1] * s.musuh[2] * .5 + (Math.random() - .5) * (s.n > 20 ? 6 : 3);
            for (let j = 0; j < 3; j++) partikel.push({ x: fx, y: fy, vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14, h: .35, jenis: 'percik' });
          }
          if ((kondisi === 'memanah' || /memanah/.test(s.ikon)) && Math.random() < dt * 10) partikel.push({ x: s.x + (Math.random() - .5) * 14, y: s.y, sx: s.x, sy: s.y, vx: s.musuh[0], vy: s.musuh[1], d: s.musuh[2], h: 1, H: 1, jenis: 'anak-panah', p: s.info.pihak });
        }
      }
      // efek khusus menurut ikon
      for (const [, s] of unit) {
        if ((s.ikon === 'api' || s.ikon === 'api-unggun') && Math.random() < dt * 18) partikel.push({ x: s.x + (Math.random() - .5) * 2, y: s.y, vx: (Math.random() - .5) * 1.5, vy: -4 - Math.random() * 3, h: 1, jenis: 'bara' });
        if (s.ikon === 'angin' && Math.random() < dt * 40) partikel.push({ layar: 1, x: -0.05, y: Math.random(), vx: .7 + Math.random() * .5, vy: (Math.random() - .5) * .05, h: 1.6, jenis: 'angin' });
        if (s.ikon === 'debu' && Math.random() < dt * 16) partikel.push({ x: s.x + (Math.random() - .5) * 16, y: s.y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 3, vy: (Math.random() - .5) * 2, h: 2, jenis: 'debu' });
        if (s.ikon === 'hujan' && Math.random() < dt * 80) partikel.push({ layar: 1, x: Math.random(), y: -0.05, vx: -.02, vy: .9 + Math.random() * .4, h: 1.2, jenis: 'hujan' });
        if (s.ikon === 'cahaya' && Math.random() < dt * 26) partikel.push({ x: s.x + (Math.random() - .5) * 60, y: s.y - 40 - Math.random() * 20, vx: (Math.random() - .5) * 2, vy: 10 + Math.random() * 8, h: 3, H: 3, jenis: 'cahaya' });
        if (s.ikon === 'kerikil' && Math.random() < dt * 40) { const pq = (a.panah || []).find(q => /kerikil/i.test(q.arti)); if (pq) { const g = garis(pq.titik); partikel.push({ g, f: 0, x: 0, y: 0, vx: 0, vy: 0, h: 1.1, H: 1.1, jenis: 'kerikil', ac: (Math.random() - .5) * 3 }); } }
      }
      for (let i = partikel.length - 1; i >= 0; i--) {
        const q = partikel[i]; q.h -= dt;
        if (q.h <= 0) { partikel.splice(i, 1); continue; }
        if (q.jenis === 'kerikil') { q.f += dt * .9; const [x, y] = q.g.titik(q.f); q.x = x + q.ac; q.y = y + q.ac * .5; if (q.f >= 1) { for (let j = 0; j < 2; j++) partikel.push({ x: q.x, y: q.y, vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 8, h: 1.2, jenis: 'debu' }); q.h = 0; } }
        else if (q.jenis === 'anak-panah') { /* posisi dihitung saat digambar */ }
        else { q.x += q.vx * dt; q.y += q.vy * dt; if (q.jenis === 'percik') { q.vx *= .9; q.vy *= .9; } }
      }
      if (partikel.length > 900) partikel.splice(0, partikel.length - 900);
    }
    function gambarUnit(a) {
      const d = kv.width / kv.clientWidth, z = kam.z, sor = new Set(a.sorot || []);
      const ukuran = Math.max(1.5 * d, z * .36);
      // titik korban
      for (const t of tewas) { const [x, y] = S(t.x, t.y); c.fillStyle = (WARNA[t.p] || WARNA.netral).redup; c.globalAlpha = .75; c.fillRect(x - ukuran * .5, y - ukuran * .5, ukuran, ukuran); }
      c.globalAlpha = 1;
      const urut = [...unit.values()].sort((u, v) => (u.n > 20 ? 0 : 1) - (v.n > 20 ? 0 : 1));
      for (const s of urut) {
        const W = WARNA[s.info.pihak] || WARNA.netral, kelompok = KELOMPOK[s.info.rupa] || s.n > 1;
        c.globalAlpha = s.alpha;
        if (s.ikon === 'komando') { gambarPanji(s, W, d); continue; }
        if (EFEK.has(s.ikon)) { gambarEfekUnit(s, d); continue; }
        if (BENDA.test(s.ikon) && !KELOMPOK[s.info.rupa]) { gambarBenda(s, d); continue; }
        if (s.ikon === 'kafilah') { gambarKafilah(s, W, d); continue; }
        const gugur = s.kondisi === 'gugur', besar = s.n <= 12;
        const uk = besar ? Math.max(3.4 * d, z * .9) : ukuran;
        const n = Math.min(s.aktif ?? s.n, s.titik.length);
        const kuda = !besar && /berkuda/.test(s.ikon), lw = kuda ? 1.8 : 1;
        if (s.samar) c.globalAlpha = s.alpha * .72;
        c.fillStyle = W.tepi;
        for (let i = 0; i < n; i++) { const [x, y] = S(s.titik[i].x, s.titik[i].y); c.fillRect(x - uk * .5 * lw - .6 * d, y - uk * .5 - .6 * d, uk * lw + 1.2 * d, uk + 1.2 * d); }
        c.fillStyle = gugur ? W.redup : s.ikon.includes('tawanan') ? '#b9b1a3' : W.isi;
        for (let i = 0; i < n; i++) { const [x, y] = S(s.titik[i].x, s.titik[i].y); if (besar) { c.beginPath(); c.arc(x, y, uk * .55, 0, 7); c.fill(); } else c.fillRect(x - uk * .5 * lw, y - uk * .5, uk * lw, uk); }
        if (kuda) { c.fillStyle = W.terang; for (let i = 0; i < n; i += 3) { const [x, y] = S(s.titik[i].x, s.titik[i].y); c.fillRect(x + uk * .35, y - uk * .5, uk * .35, uk * .4); } }
        c.globalAlpha = s.alpha;
        if (besar && /berkuda|berunta/.test(s.ikon)) { const [x, y] = S(s.titik[0].x, s.titik[0].y); c.strokeStyle = W.isi; c.lineWidth = uk * .5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - uk * 1.3, y + uk * .5); c.lineTo(x + uk * 1.3, y + uk * .5); c.stroke(); }
        if (gugur) { const [x, y] = S(s.x, s.y); c.strokeStyle = '#2b241c'; c.lineWidth = 1.4 * d; c.beginPath(); c.moveTo(x - uk * .4, y - uk * .4); c.lineTo(x + uk * .4, y + uk * .4); c.moveTo(x + uk * .4, y - uk * .4); c.lineTo(x - uk * .4, y + uk * .4); c.stroke(); }
        // panji kecil di tengah barisan besar
        if (s.n > 60) for (let i = 0; i < n; i += 57) { const t = s.titik[i], [x, y] = S(t.x, t.y), h = Math.max(7 * d, z * 1.6); c.strokeStyle = W.tepi; c.lineWidth = 1 * d; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.fillStyle = W.terang; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + h * .55, y - h * (.82 + .06 * Math.sin(waktu * 6 + i)), x, y - h * .62); c.lineTo(x, y - h * .62); c.closePath(); c.fill(); }
        // cincin sorot dan label
        let ax = Infinity, ay = Infinity, bx = -Infinity, by = -Infinity;
        for (let i = 0; i < n; i++) { const t = s.titik[i]; ax = Math.min(ax, t.x); ay = Math.min(ay, t.y); bx = Math.max(bx, t.x); by = Math.max(by, t.y); }
        const [cx, cy] = S((ax + bx) / 2, (ay + by) / 2), rr = Math.max((bx - ax), (by - ay)) / 2 * z + 7 * d;
        if (sor.has(s.id)) { c.strokeStyle = W.terang; c.lineWidth = 2 * d; c.setLineDash([5 * d, 4 * d]); c.lineDashOffset = -waktu * 20; c.beginPath(); c.arc(cx, cy, rr + Math.sin(waktu * 4) * 2 * d, 0, 7); c.stroke(); c.setLineDash([]); }
        if (kelompok || sor.has(s.id) || s.n === 1) { const [, ty] = S(0, ay); pil(s.label, cx, ty - 3 * d, { fs: sor.has(s.id) ? 11.5 : 10, alpha: s.alpha * (sor.has(s.id) || s.n > 20 ? 1 : .8), latar: 'rgba(14,12,10,.84)', tepi: sor.has(s.id) ? W.terang : null, warna: sor.has(s.id) ? W.terang : '#f1ece2', garis: W.terang, naik: 13 }); }
      }
      c.globalAlpha = 1;
    }
    function gambarPanji(s, W, d) {
      const [x, y] = S(s.x, s.y), h = Math.max(22 * d, kam.z * 4.5);
      c.strokeStyle = W.terang; c.lineWidth = 2 * d; c.globalAlpha = s.alpha * (.5 + .5 * Math.sin(waktu * 3)); c.beginPath(); c.arc(x, y, 9 * d + 4 * d * (1 + Math.sin(waktu * 3)), 0, 7); c.stroke();
      c.globalAlpha = s.alpha; c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x, y, 3 * d, 0, 7); c.fill();
      c.strokeStyle = '#1c1a17'; c.lineWidth = 1.8 * d; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
      c.fillStyle = '#f5f2ea'; c.beginPath(); c.moveTo(x, y - h); for (let i = 0; i <= 8; i++) { const fx = x + i / 8 * h * .7; c.lineTo(fx, y - h + Math.sin(waktu * 5 - i * .8) * 1.6 * d * i / 8); } for (let i = 8; i >= 0; i--) { const fx = x + i / 8 * h * .7; c.lineTo(fx, y - h * .58 + Math.sin(waktu * 5 - i * .8) * 1.6 * d * i / 8); } c.closePath(); c.fill(); c.strokeStyle = W.isi; c.lineWidth = 1 * d; c.stroke();
      pil(s.label, x, y - h, { fs: 11.5, naik: 12, warna: W.terang, tepi: W.terang, garis: W.terang, alpha: s.alpha });
    }
    function gambarEfekUnit(s, d) {
      const [x, y] = S(s.x, s.y), z = kam.z;
      const cahaya = (r, a1, a2, w) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${w},${a1})`); g.addColorStop(1, `rgba(${w},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
      if (s.ikon === 'cahaya') { const r = z * 16; cahaya(r, .7, 0, '255,240,190');
        c.strokeStyle = 'rgba(255,240,190,.35)'; c.lineWidth = 2 * d; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + waktu * .3; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .25, y + Math.sin(a) * r * .25); c.lineTo(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8); c.stroke(); } }
      if (s.ikon === 'hujan') { c.fillStyle = 'rgba(60,90,120,.10)'; c.fillRect(0, 0, kv.width, kv.height); }
      if (s.ikon === 'angin') { c.fillStyle = 'rgba(90,80,60,.10)'; c.fillRect(0, 0, kv.width, kv.height); }
      if (s.ikon === 'kerikil' || s.ikon === 'debu') cahaya(z * 6 * (1 + .1 * Math.sin(waktu * 3)), .6, 0, '230,205,160');
      if (s.ikon === 'api' || s.ikon === 'api-unggun') { cahaya(z * (4 + Math.sin(waktu * 11) * .5), .85, 0, '255,150,40'); c.fillStyle = '#ffd36b'; c.beginPath(); c.arc(x, y, Math.max(2.5 * d, z * .6), 0, 7); c.fill(); }
      pil(s.label, x, y, { fs: 11, naik: 14, warna: '#ffe8a8', tepi: '#ffe8a8', garis: '#ffe8a8', alpha: s.alpha });
    }
    function gambarBenda(s, d) {
      const [x, y] = S(s.x, s.y), z = kam.z, w = Math.max(10 * d, z * 3), ik = s.ikon, r = acak(s.id);
      const bayang = (bw, bh) => { c.fillStyle = 'rgba(40,28,12,.3)'; c.beginPath(); c.ellipse(x + 2 * d, y + 2 * d, bw, bh, 0, 0, 7); c.fill(); };
      const hewan = (n, warna, kecil) => { for (let i = 0; i < n; i++) { const hx = x + (r() - .5) * w * 1.3, hy = y + (r() - .5) * w * .6 + Math.sin(waktu * 2 + i) * .3, s2 = kecil ? .5 : 1; c.fillStyle = '#3b2a18'; c.beginPath(); c.ellipse(hx, hy, z * .6 * s2 + d, z * .28 * s2 + d, .2, 0, 7); c.fill(); c.fillStyle = warna; c.beginPath(); c.ellipse(hx, hy, z * .55 * s2, z * .23 * s2, .2, 0, 7); c.fill(); } };
      if (ik === 'harta') { for (let i = 0; i < 9; i++) { c.fillStyle = i % 3 ? '#d9b44a' : '#a9832b'; c.fillRect(x + (r() - .5) * w, y + (r() - .5) * w * .5, w * .22, w * .18); } }
      else if (ik === 'surat' || ik === 'perjanjian') { c.fillStyle = '#f3ecd9'; c.fillRect(x - w * .4, y - w * .26, w * .8, w * .52); c.strokeStyle = '#6b5a3c'; c.lineWidth = 1 * d; c.strokeRect(x - w * .4, y - w * .26, w * .8, w * .52); if (ik === 'surat') { c.beginPath(); c.moveTo(x - w * .4, y - w * .26); c.lineTo(x, y + w * .05); c.lineTo(x + w * .4, y - w * .26); c.stroke(); } else for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - w * .28, y - w * .12 + i * w * .12); c.lineTo(x + w * .28, y - w * .12 + i * w * .12); c.stroke(); } }
      else if (ik === 'kurma') { c.fillStyle = '#6b3a1c'; c.beginPath(); c.ellipse(x, y, w * .3, w * .14, .4, 0, 7); c.fill(); }
      else if (ik === 'kambing' || ik === 'ternak') hewan(12, '#eee6d4', true);
      else if (ik === 'kawanan-unta') hewan(10, '#b4884f');
      else if (/unta/.test(ik)) hewan(1, '#b4884f');
      else if (ik === 'berhala' || ik === 'batu-besar') { bayang(w * .4, w * .2); c.fillStyle = ik === 'berhala' ? '#3e3730' : '#8b8274'; c.beginPath(); c.ellipse(x, y, w * .32, w * .22, .3, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(x - w * .08, y - w * .06, w * .12, w * .07, .3, 0, 7); c.fill(); }
      else if (ik === 'manjaniq' || ik === 'dabbabah') { bayang(w * .4, w * .25); c.fillStyle = '#6a4a2a'; c.fillRect(x - w * .3, y - w * .2, w * .6, w * .4); c.strokeStyle = '#3a2614'; c.lineWidth = 1.4 * d; c.strokeRect(x - w * .3, y - w * .2, w * .6, w * .4); if (ik === 'manjaniq') { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(waktu) * w * .5, y - w * .4); c.stroke(); } }
      else if (ik === 'rumah' || ik === 'pintu' || ik === 'kemah') { bayang(w * .35, w * .22); c.fillStyle = ik === 'kemah' ? '#e8dcc0' : '#d8c39b'; c.beginPath(); if (ik === 'kemah') { c.moveTo(x - w * .35, y + w * .2); c.lineTo(x, y - w * .25); c.lineTo(x + w * .35, y + w * .2); } else c.rect(x - w * .3, y - w * .2, w * .6, w * .4); c.closePath(); c.fill(); c.strokeStyle = '#7b6440'; c.lineWidth = 1 * d; c.stroke(); }
      else if (ik === 'sumur' || ik === 'periuk') { c.fillStyle = ik === 'periuk' ? '#3b3530' : '#8b8172'; c.beginPath(); c.arc(x, y, w * .26, 0, 7); c.fill(); c.fillStyle = '#211c16'; c.beginPath(); c.arc(x, y, w * .15, 0, 7); c.fill(); }
      else if (ik === 'gundukan') { const g = c.createRadialGradient(x, y, 1, x, y, w * .6); g.addColorStop(0, '#d9b98a'); g.addColorStop(1, 'rgba(160,120,70,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * .6, w * .3, 0, 0, 7); c.fill(); }
      else if (ik === 'lebah') { for (let i = 0; i < 14; i++) { const a = waktu * 3 + i, rr = w * (.2 + .3 * ((i * 37) % 10) / 10); c.fillStyle = i % 2 ? '#e0b020' : '#2a2214'; c.fillRect(x + Math.cos(a) * rr, y + Math.sin(a * 1.3) * rr * .6, 2 * d, 2 * d); } }
      else if (/panji/.test(ik)) { c.strokeStyle = '#2a2117'; c.lineWidth = 1.6 * d; c.beginPath(); c.moveTo(x - w * .4, y + w * .1); c.lineTo(x + w * .4, y - w * .05); c.stroke(); c.fillStyle = (WARNA[s.info.pihak] || WARNA.netral).isi; c.beginPath(); c.moveTo(x + w * .4, y - w * .05); c.lineTo(x + w * .1, y - w * .25); c.lineTo(x + w * .15, y + w * .02); c.closePath(); c.fill(); }
      else { const W = WARNA[s.info.pihak] || WARNA.netral; c.fillStyle = W.tepi; c.beginPath(); c.moveTo(x, y - w * .3); c.lineTo(x + w * .3, y); c.lineTo(x, y + w * .3); c.lineTo(x - w * .3, y); c.closePath(); c.fill(); c.fillStyle = W.terang; c.beginPath(); c.arc(x, y, w * .1, 0, 7); c.fill(); }
      const sor = (p.adegan[ST.i].sorot || []).includes(s.id);
      if (sor) { c.strokeStyle = '#ffe27a'; c.lineWidth = 2 * d; c.setLineDash([5 * d, 4 * d]); c.beginPath(); c.arc(x, y, w * .7 + Math.sin(waktu * 4) * 2 * d, 0, 7); c.stroke(); c.setLineDash([]); }
      pil(s.label, x, y - w * .3, { fs: sor ? 11.5 : 10.5, naik: 12, alpha: s.alpha, warna: sor ? '#ffe27a' : '#f1ece2', tepi: sor ? '#ffe27a' : null });
    }
    function gambarKafilah(s, W, d) {
      const z = kam.z, ar = s.jalan ? s.jalan.titik(Math.min(1, ease((waktu - s.tMulai) / 2.4)))[2] : -Math.PI / 2 + .3;
      const ux = Math.cos(ar), uy = Math.sin(ar);
      for (let i = 0; i < 22; i++) { const o = (i - 11) * 1.25, [x, y] = S(s.x - ux * o + Math.sin(i) * .3, s.y - uy * o + Math.cos(i * 1.3) * .3 + Math.sin(waktu * 4 + i) * .08);
        c.fillStyle = '#4a3420'; c.beginPath(); c.ellipse(x, y, z * .62 + d, z * .3 + d, ar, 0, 7); c.fill(); c.fillStyle = i % 4 ? '#b4884f' : W.isi; c.beginPath(); c.ellipse(x, y, z * .55, z * .25, ar, 0, 7); c.fill(); }
      const [x, y] = S(s.x, s.y); pil(s.label, x, y - 8 * z * .4, { fs: 11, naik: 14, alpha: s.alpha, garis: W.terang, warna: (new Set(p.adegan[ST.i].sorot || [])).has(s.id) ? W.terang : '#f1ece2', tepi: (new Set(p.adegan[ST.i].sorot || [])).has(s.id) ? W.terang : null });
    }
    function gambarPartikel() {
      const d = kv.width / kv.clientWidth, z = kam.z;
      for (const q of partikel) {
        if (q.jenis === 'hujan') { const x = q.x * kv.width, y = (q.y + (1.2 - q.h) * q.vy) * kv.height; c.strokeStyle = 'rgba(210,230,250,.55)'; c.lineWidth = 1.2 * d; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3 * d, y + 14 * d); c.stroke(); continue; }
        if (q.jenis === 'angin') { const x = (q.x + (1.6 - q.h) * q.vx) * kv.width, y = (q.y + (1.6 - q.h) * q.vy) * kv.height; c.strokeStyle = `rgba(240,232,210,${q.h * .25})`; c.lineWidth = 1.4 * d; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 40 * d, y + 2 * d); c.stroke(); continue; }
        if (q.jenis === 'batu') { const f = 1 - q.h / q.H, x = q.x + q.vx * q.d * f, y = q.y + q.vy * q.d * f - Math.sin(f * Math.PI) * 10, [sx, sy] = S(x, y); c.fillStyle = '#5b5248'; c.beginPath(); c.arc(sx, sy, 2.4 * d, 0, 7); c.fill(); continue; }
        if (q.jenis === 'anak-panah') { const f = 1 - q.h, x = q.x + q.vx * q.d * f, y = q.y + q.vy * q.d * f - Math.sin(f * Math.PI) * 6, [sx, sy] = S(x, y); c.strokeStyle = (WARNA[q.p] || WARNA.netral).tepi; c.lineWidth = 1.2 * d; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - q.vx * z * 1.4, sy - q.vy * z * 1.4); c.stroke(); continue; }
        const [x, y] = S(q.x, q.y);
        if (q.jenis === 'percik') { c.fillStyle = `rgba(255,${180 + Math.random() * 60 | 0},90,${Math.min(1, q.h * 3)})`; c.fillRect(x - 1.2 * d, y - 1.2 * d, 2.4 * d, 2.4 * d); }
        else if (q.jenis === 'debu') { c.fillStyle = `rgba(225,200,150,${q.h * .22})`; c.beginPath(); c.arc(x, y, (2.2 - q.h) * z * 1.6 + 2, 0, 7); c.fill(); }
        else if (q.jenis === 'cahaya') { c.fillStyle = `rgba(255,244,200,${Math.min(1, q.h) * .8})`; c.beginPath(); c.arc(x, y, 1.6 * d, 0, 7); c.fill(); }
        else if (q.jenis === 'bara') { c.fillStyle = `rgba(255,${150 + Math.random() * 80 | 0},40,${q.h})`; c.fillRect(x - 1.2 * d, y - 1.2 * d, 2.4 * d, 2.4 * d); }
        else if (q.jenis === 'kerikil') { c.fillStyle = '#efe0b8'; c.fillRect(x - 1.1 * d, y - 1.1 * d, 2.2 * d, 2.2 * d); }
      }
    }
    function bingkaiUlang() {
      const d = Math.min(2, devicePixelRatio || 1), w = kv.clientWidth, h = kv.clientHeight;
      if (kv.width !== Math.round(w * d) || kv.height !== Math.round(h * d)) { kv.width = Math.round(w * d); kv.height = Math.round(h * d); arahKamera(true); }
    }
    function loop(t) {
      if (!akar.isConnected) return; // halaman sudah ditinggalkan
      const dt = Math.min(.05, (t - lalu) / 1000); lalu = t; waktu += dt;
      bingkaiUlang();
      tick(dt);
      const a = p.adegan[ST.i];
      const kk = 1 - Math.exp(-dt * 2.2); kam.x += (kamT.x - kam.x) * kk; kam.y += (kamT.y - kam.y) * kk; kam.z += (kamT.z - kam.z) * kk;
      perbaruiUnit(dt, a);
      c.fillStyle = '#2a2117'; c.fillRect(0, 0, kv.width, kv.height);
      LBL = [];
      gambarMedan(a.peta);
      gambarFitur(a.peta, new Set(a.sorot || []));
      gambarPanah(a, ST.main || ST.mulai ? (waktu - (ST.tPanah ?? 0)) : 9);
      gambarUnit(a);
      gambarPartikel();
      const vg = c.createRadialGradient(kv.width / 2, kv.height / 2, Math.min(kv.width, kv.height) * .35, kv.width / 2, kv.height / 2, Math.max(kv.width, kv.height) * .75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = vg; c.fillRect(0, 0, kv.width, kv.height);
      requestAnimationFrame(loop);
    }

    /* ----- kendali ----- */
    const kePanah = i => { ke(i); ST.tPanah = waktu; };
    akar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const A = b.dataset.a;
      if (b.classList.contains('sh-mulai')) { ST.mulai = true; bingkai.classList.add('mulai'); kePanah(0); main(true); return; }
      if (A === 'putar') { if (!ST.mulai) { ST.mulai = true; kePanah(ST.i); } if (!ST.main && ST.i === p.adegan.length - 1 && ST.tA > 0) kePanah(0); main(!ST.main); }
      if (A === 'maju') kePanah(ST.i + 1);
      if (A === 'mundur') kePanah(ST.i - 1);
      if (A === 'awal') kePanah(0);
      if (A === 'akhir') kePanah(p.adegan.length - 1);
      if (A === 'penuh') { const el = bingkai; (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen && el.requestFullscreen())?.catch?.(() => {}); }
      if (b.dataset.t != null) { kePanah(+b.dataset.t); bingkai.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      if (b.dataset.m) { ST.mode = b.dataset.m; akar.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); ST.item = -1; tampilItem(0); ST.tA = 0; }
      if (b.dataset.b) { bingkai.dataset.bingkai = b.dataset.b; akar.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x === b)); requestAnimationFrame(() => { bingkaiUlang(); arahKamera(true); }); }
      if (b.dataset.l) { ST.laju = +b.dataset.l; akar.querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
      if (ST.mulai) bingkai.classList.add('mulai');
    });
    document.addEventListener('keydown', function tombol(e) {
      if (!akar.isConnected) return document.removeEventListener('keydown', tombol);
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') kePanah(ST.i + 1);
      if (e.key === 'ArrowLeft') kePanah(ST.i - 1);
      if (e.key === ' ') { e.preventDefault(); $('[data-a="putar"]').click(); }
    });
    if (opsi.bingkai) { bingkai.dataset.bingkai = opsi.bingkai; akar.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', x.dataset.b === opsi.bingkai)); }
    bingkaiUlang();
    ke(opsi.adegan || 0, true);
    if (opsi.langsung) { ST.mulai = true; bingkai.classList.add('mulai'); ST.tPanah = -9; }
    requestAnimationFrame(t => { lalu = t; requestAnimationFrame(loop); });
    return { ke: kePanah, main, ST, waktuNow: () => waktu };
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }
  return { mulai, KONFIG };
})();
