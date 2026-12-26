/* Quthuf min Kutubis Sirah an-Nabawiyyah (dahulu Ngaji Sirah Nabawiyyah) v5.2: menu bab, simulasi Badar, dan ringkasan kitab rujukan tambahan.
   Semua isi diambil dari berkas data/*.js (salinan apa adanya dari Kompilasi_Sirah_Lengkap.zip). */
{
const $ = i => document.getElementById(i);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HA = '\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF';
const AR = new RegExp(`[${HA}]+(?:[\\s\\u00AB\\u00BB().,:!?\\-\\u060C\\u061B\\u061F\\u06D4]+[${HA}]+)*`, 'g');
// Teks: di-escape, potongan huruf Arab dibungkus (hurufnya tidak diubah), tanda harakat penyusun ditonjolkan.
// Potongan Arab pendek (nama) tidak dipatah di tengah baris; potongan panjang tetap boleh turun baris.
const T = s => E(s).replace(AR, m => `<span class="ar${m.length <= 60 ? ' utuh' : ''}" lang="ar" dir="rtl">${m}</span>`)
                   .replace(/\[harakat: penyusun[^\]]*\]/g, m => `<span class="hp">${m}</span>`);
// Judul bab dan judul bagian: huruf awal setiap kata kapital, kecuali kata tugas (di, ke, dari, dan, yang, untuk) dan sandang al-/an-/as-.
const KATA_TUGAS = new Set(['di', 'ke', 'dari', 'dan', 'yang', 'untuk', 'per', 'bin', 'binti', 'wa', 'wal', 'fi', 'fil', 'li']);
const JK = s => { let n = 0; return String(s ?? '').replace(/[A-Za-z][A-Za-z'’‘ʼ-]*/g, w => {
  if (n++ && (KATA_TUGAS.has(w.toLowerCase()) || /^(al|an|as|ash|asy|at|ath|adz|ar|az|ad|adh)-/i.test(w))) return w;
  const p = w.split('-');
  p[0] = p[0][0].toUpperCase() + p[0].slice(1);
  if (p.length === 2 && p[0].toLowerCase() === p[1].toLowerCase()) p[1] = p[0];
  return p.join('-');
}); };
const S = window.SIRAH = window.SIRAH || {};
// Nomor bab yang tampil berurutan 1-89. Bab 3 lama digantikan halaman Pembukaan, jadi Bab 4-90 di berkas data menjadi Bab 3-89.
// Diterapkan sekali saat berkas data dimuat: nomor bab dan semua rujukan "Bab N" di dalam teks. Berkas data tidak diubah.
const NB = n => n === 3 ? 0 : n > 3 ? n - 1 : n;
const nomorBaru = x => typeof x === 'string'
  ? x.replace(/\b([Bb]ab )(\d+)(?:(–|-| dan )(\d+))?/g, (m, a, b, c, d) => a + (NB(+b) || b) + (c ? c + (NB(+d) || d) : ''))
  : Array.isArray(x) ? x.map(nomorBaru)
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'bab' && typeof v === 'number' ? NB(v) : nomorBaru(v)]))
  : x;
const dimuat = {};
const muat = nama => new Promise((ok, gagal) => {
  if (dimuat[nama]) return ok();
  const s = document.createElement('script');
  s.src = 'data/' + nama + '.js?v=5.2';
  s.onload = () => { S[nama] = nomorBaru(S[nama]); dimuat[nama] = 1; ok(); };
  s.onerror = () => gagal(new Error('Berkas data/' + nama + '.js tidak terbaca'));
  document.head.appendChild(s);
});
const isi = $('isi');
let jilidList = [], babIndex = {}, simMenu = [];

// Menu lain: [hash, judul, keterangan, berkas data]
const MENU_LAIN = [
  ['rute', 'Rute Perjalanan', 'Urutan tempat singgah menurut kitab', 'rute'],
  ['linimasa', 'Garis Waktu', 'Peristiwa per jilid dengan tanggal bila disebut', 'peristiwa'],
  ['tokoh', 'Tokoh', 'Nama, nasab, kabilah, dan peran', 'tokoh'],
  ['tempat', 'Tempat', 'Keterangan letak menurut kitab', 'tempat'],
  ['kutipan', 'Kutipan Arab dan Terjemahan', 'Kutipan per bab dengan rujukan', 'kutipan_arab'],
  ['perbedaan', 'Perbedaan Riwayat', 'Semua versi riwayat per bab', 'perbedaan_riwayat'],
  ['kitab-tambahan', 'Kitab Rujukan Tambahan', 'Kitab terjemahan Indonesia: edisi, pola penjelasan, dan bab yang memuat ringkasannya', 'kitab_tambahan']
];

// Penunjuk utara: letak dipilih di ruang kosong tiap peta (diuji tidak menumpuk unit, fitur, dan panah).
const KOMPAS = { mk: [170, 12], jl: [170, 90], md: [170, 100], ps: [170, 12] };
const kompas = ([x, y]) => `<g aria-label="Utara di atas" transform="translate(${x} ${y})"><circle r="5" fill="#fdf3d6" stroke="#7d5f30" stroke-width=".4"/><path d="M0 -4.2L1.7 0.6L0 -0.4L-1.7 0.6Z" fill="#7d2a14"/><path d="M0 4.2L1.7 -0.6L0 0.4L-1.7 -0.6Z" fill="#a58a58"/><text y="-6" text-anchor="middle" font-size="2.8" font-weight="700" fill="#4a3617">U</text></g>`;
// Dasar arah tiap peta, hanya dari keterangan di bahan; yang tidak ada keterangannya disebut skematis.
const ARAH = {
  md: "Atas = utara. Muslimin di sisi utara dan Quraisy di sisi selatan menurut al-Waqidi, 1/56. Sumur di sisi Madinah dan bukit pasir al-'Aqanqal di sisi Quraisy menurut Ibnu Hisyam, 1/617, 619–620. Letak 'arisy dan qalib tidak disebut arahnya dalam bahan, jadi masih skematis.",
  mk: "Atas = utara. Pantai di barat mengikuti denah Medan Badar (Ibnu Hisyam, 1/618). Bahan tidak menyebut arah mata angin Makkah, Badar, Madinah, Syam, dan Abu Qubais, jadi letaknya masih skematis.",
  jl: "Atas = utara. Bahan hanya memuat urutan tempat (Ibnu Hisyam, 1/613–616) tanpa arah mata angin, jadi letaknya masih skematis.",
  ps: "Atas = utara. Bahan tidak menyebut arah mata angin tempat-tempat di peta ini, jadi letaknya masih skematis."
};

/* ---------- Menu ---------- */
function siapkanMenu() {
  const m = S.menu;
  const baca = m.find(x => x.id === 'baca');
  // Nomor jilid berurutan 1-8 (5A, 5B, 6, 7 menjadi 5, 6, 7, 8). Nama berkas data tidak berubah.
  jilidList = baca.anak.map((j, i) => ({ ...j, id: 'jilid-' + (i + 1), nama: 'Jilid ' + (i + 1), anak: j.anak.filter(b => b.bab !== 0) })); // 0 = Bab 3 lama, kini halaman Pembukaan
  jilidList.forEach(j => j.anak.forEach(b => { b.nama = JK(b.nama); babIndex[b.bab] = { ...b, jilid: j }; }));
  simMenu = (m.find(x => x.id === 'simulasi') || {}).anak || [];
}
const urutBab = () => jilidList.flatMap(j => j.anak.map(b => b.bab));
const namaSim = id => (simMenu.find(s => s.id === id) || {}).nama || id;

function jejak(L) {
  return `<nav class="jejak" aria-label="Jejak">${L.map(([h, n]) => h ? `<a href="#${h}">${E(n)}</a>` : `<span>${E(n)}</span>`).join('<i>›</i>')}</nav>`;
}

// Halaman bergaya khusus (awal, pembukaan, pustaka) diambil dari halaman.js. "ke" = id bagian yang dituju.
let khususKini = null;
function halamanKhusus(nama, ke) {
  if (khususKini !== nama) {
    isi.innerHTML = S.halaman[nama];
    // Garis jalur HP direntangkan mengikuti tinggi panel supaya halaman awal pas satu layar
    isi.querySelectorAll('svg.aw-jl2').forEach(s => s.setAttribute('preserveAspectRatio', 'none'));
  }
  khususKini = nama;
  document.body.dataset.halaman = 'khusus';
  const el = ke && $(ke);
  if (el) el.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
}

function halamanJilid(id) {
  const j = jilidList.find(x => x.id === id);
  if (!j) return tidakAda();
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, j.nama]])}
    <h1 class="h1">${E(j.nama)}</h1>
    <ol class="daftar-bab">${j.anak.map(b => `<li><a href="#bab-${b.bab}"><span class="no">Bab ${b.bab}</span><span class="nm">${T(b.nama)}</span>${b.ada_simulasi ? `<span class="tg">Simulasi</span>` : ''}</a></li>`).join('')}</ol>
  </div>`;
}

/* ---------- Halaman bab ---------- */
function blok(b) {
  switch (b.tipe) {
    case 'paragraf': return `<p>${T(b.teks)}</p>`;
    case 'arab': return `<p class="arab" lang="ar" dir="rtl">${E(b.teks)}</p>`;
    case 'catatan': return `<aside class="cat">${T(b.teks)}</aside>`;
    case 'daftar': {
      const tg = b.bernomor ? 'ol' : 'ul';
      return `<${tg}>${(b.butir || []).map(x => `<li>${T(x)}</li>`).join('')}</${tg}>`;
    }
    case 'tabel':
      return `<div class="scroll"><table><thead><tr>${(b.kolom || []).map(c => `<th>${T(c)}</th>`).join('')}</tr></thead><tbody>${(b.baris || []).map(r => `<tr>${r.map(c => `<td>${T(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    default:
      return `<p class="janggal">Blok berjenis "${E(b.tipe)}" belum dikenali aplikasi: ${T(b.teks || JSON.stringify(b))}</p>`;
  }
}
function tahap(t) {
  const r = Array.isArray(t.rujukan) ? t.rujukan.join('; ') : (t.rujukan || '');
  return `<li class="tahap"><h4>Tahap ${E(t.no)}. ${T(t.judul)}</h4>${(t.isi || []).map(blok).join('')}${r ? `<p class="ruj">Rujukan: ${T(r)}</p>` : ''}</li>`;
}
async function halamanBab(n) {
  const info = babIndex[n];
  if (!info) return tidakAda('Bab ' + n + ' tidak ada. Nomor bab mulai dari 1 sampai 89.');
  const j = info.jilid, berkas = j.berkas.replace(/\.json$/, '');
  if (!dimuat[berkas]) isi.innerHTML = `<div class="lebar"><p class="muat">Memuat ${E(j.nama)}…</p></div>`;
  try { await muat(berkas); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#bab-' + n) return;
  // Ringkasan kitab rujukan tambahan (berkas terpisah; bila tidak terbaca, bab tetap tampil)
  const bTambah = berkas.replace(/^bab_/, 'tambahan_');
  let tambah = [];
  try { await muat('kitab_tambahan'); await muat(bTambah); tambah = (S[bTambah] || []).filter(x => x.bab === n); } catch (e) { tambah = null; }
  if (location.hash !== '#bab-' + n) return;
  const bab = (S[berkas] || []).find(b => b.bab === n);
  if (!bab) return tidakAda('Data Bab ' + n + ' tidak ditemukan di ' + j.berkas + '.');
  const urut = urutBab(), i = urut.indexOf(n), seb = urut[i - 1], ber = urut[i + 1];
  const sims = (info.simulasi || []).map(id => id === 'badar'
    ? `<a class="tombol utama" href="#simulasi-badar">Buka simulasi ${E(namaSim(id))}</a>`
    : `<span class="tombol mati" title="Menunggu persetujuan">Simulasi ${E(namaSim(id))}: menunggu persetujuan</span>`).join('');
  const bg = bab.bagian;
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [j.id, j.nama], [null, 'Bab ' + n]])}
    <header class="kepala-bab"><p class="lbl">${E(j.nama)} · Bab ${E(bab.bab)}</p><h1 class="h1">${T(JK(bab.judul))}</h1>
    <p class="status">Bahan dari kitab, belum narasi. Rujukan tercantum di setiap butir.</p>${sims ? `<div class="aksi">${sims}</div>` : ''}</header>
    <div class="bab-tata">
      <nav class="toc" aria-label="Isi bab"><details open><summary>Isi Bab</summary><ol>${bg.map((g, k) => `<li class="l${g.level}"><button data-g="${k}">${g.kode ? `<b>${E(g.kode)}</b> ` : ''}${T(JK(g.judul))}</button></li>`).join('')}${(tambah || []).map(x => `<li class="l2 tmb"><button data-g="t-${E(x.kitab)}">Kitab Tambahan: ${E(infoKitab(x.kitab).pendek)}</button></li>`).join('')}</ol></details></nav>
      <article class="bab">${bg.map((g, k) => {
        const H = g.level >= 3 ? 'h3' : 'h2';
        const tag = g.jenis === 'tinjauan_pembanding' ? '<span class="tg">Tinjauan Pembanding</span>' : g.jenis === 'pelengkap' ? '<span class="tg">Pelengkap</span>' : '';
        return `<section id="g-${k}" class="bag l${g.level} j-${E(g.jenis)}"><${H}>${g.kode ? `<span class="kd">${E(g.kode)}</span>` : ''}${T(JK(g.judul))} ${tag}</${H}>${(g.blok || []).map(blok).join('')}${g.tahap && g.tahap.length ? `<ol class="tahap-l">${g.tahap.map(tahap).join('')}</ol>` : ''}</section>`;
      }).join('')}${tambah ? tambah.map(bagTambahan).join('') : '<p class="janggal">Ringkasan kitab rujukan tambahan tidak terbaca.</p>'}</article>
    </div>
    <nav class="sebelah">${seb ? `<a href="#bab-${seb}">‹ Bab ${seb}. ${T(babIndex[seb].nama)}</a>` : '<span></span>'}${ber ? `<a href="#bab-${ber}">Bab ${ber}. ${T(babIndex[ber].nama)} ›</a>` : ''}</nav>
  </div>`;
  isi.querySelector('.toc').addEventListener('click', e => {
    const b = e.target.closest('button[data-g]');
    if (b) $('g-' + b.dataset.g).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  scrollTo(0, 0);
}

/* ---------- Kitab rujukan tambahan (terjemahan Indonesia) ---------- */
const PENDEK = { rahiq: 'Ar-Rahiq al-Makhtum', buthy: 'Fiqhus Sirah (al-Buthy)', ghadban: 'Manhaj Haraki (al-Ghadban)' };
const infoKitab = id => ({ ...((S.kitab_tambahan || []).find(k => k.id === id) || { judul: id, edisi: '' }), pendek: PENDEK[id] || id });
const hlm = h => h ? ` <span class="ruj">(hlm. ${E(h)})</span>` : '';
function bagTambahan(x) {
  const k = infoKitab(x.kitab), L = (a, f) => (a || []).length ? f(a) : '';
  return `<section id="g-t-${E(x.kitab)}" class="bag l2 j-tambahan"><h2>Kitab Tambahan: ${E(k.pendek)} <span class="tg abu">Terjemahan Indonesia</span></h2>
    <aside class="cat">Ringkasan penyusun dari ${E(k.judul)}, karya ${E(k.penulis || '')}. ${E(k.edisi)} Halaman cetak ${E(x.halaman)}. Isinya parafrase, bukan salinan teks kitab; nomor halaman di setiap butir.</aside>
    ${L(x.judul_dalam_kitab, a => `<details class="tmb-d"><summary>Subjudul dalam kitab (${a.length})</summary><ul>${a.map(j => `<li>${T(j.judul)}${hlm(j.hlm)}</li>`).join('')}</ul></details>`)}
    ${L(x.ringkasan, a => `<h3>Pokok isi menurut kitab</h3><ol class="tmb-l">${a.map(r => `<li>${T(r.teks)}${hlm(r.hlm)}</li>`).join('')}</ol>`)}
    ${L(x.pelajaran, a => `<h3>Pelajaran dan analisis penulis</h3><ul class="tmb-l">${a.map(r => `<li>${T(r.teks)}${hlm(r.hlm)}</li>`).join('')}</ul>`)}
    ${L(x.beda_dengan_data_lama, a => `<h3>Berbeda dengan bahan di atas</h3><p class="ruj">Kedua versi ditampilkan; tidak dipilih salah satu.</p><div class="scroll"><table><thead><tr><th>Tentang</th><th>Menurut ${E(k.pendek)}</th><th>Menurut bahan kitab di atas</th></tr></thead><tbody>${a.map(r => `<tr><td>${T(r.tentang)}</td><td>${T(r.kitab_baru)}</td><td>${T(r.data_lama)}</td></tr>`).join('')}</tbody></table></div>`)}
    ${L(x.rujukan_kitab, a => `<details class="tmb-d"><summary>Rujukan yang dikutip penulis di catatan kaki (${a.length})</summary><ul>${a.map(r => `<li>${T(r.rujukan)}${hlm(r.hlm)}</li>`).join('')}</ul></details>`)}
    ${(x.tak_terbaca || []).length + (x.dikecualikan || []).length ? `<details class="tmb-d"><summary>Catatan pembacaan teks</summary>${L(x.tak_terbaca, a => `<p class="lbl-k">Tidak terbaca jelas atau janggal (perlu dicek ke kitab cetak):</p><ul>${a.map(t => `<li>${T(t)}</li>`).join('')}</ul>`)}${L(x.dikecualikan, a => `<p class="lbl-k">Tidak dimuat (ciri fisik, atau dibahas di bab lain):</p><ul>${a.map(t => `<li>${T(t)}</li>`).join('')}</ul>`)}</details>` : ''}
  </section>`;
}

/* ---------- Simulasi ---------- */
function halamanSimulasi() {
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Simulasi Peperangan']])}
    <h1 class="h1">Simulasi Peperangan</h1>
    <p class="status">Perang Badar dipasang sebagai contoh. Perang lain dipasang setelah Badar disetujui.</p>
    <ol class="daftar-bab">${simMenu.map(s => s.id === 'badar'
      ? `<li><a href="#simulasi-badar"><span class="no">Bab ${E(s.bab)}</span><span class="nm">${E(s.nama)}</span><span class="tg">${E(s.jumlah_kejadian)} kejadian</span></a></li>`
      : `<li><div class="mati"><span class="no">Bab ${E(s.bab)}</span><span class="nm">${E(s.nama)}</span><span class="tg abu">Menunggu</span></div></li>`).join('')}</ol>
  </div>`;
}

let simTimer = null;
const simStop = () => { clearTimeout(simTimer); simTimer = null; const c = $('s-c'); if (c) c.textContent = 'Putar'; };
async function halamanBadar() {
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat simulasi…</p></div>`;
  try { await muat('sim_badar'); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#simulasi-badar') return;
  const D = S.sim_badar, p = D.perang, K = D.skala_ikon_unit;
  const UK = {};
  document.querySelectorAll('#ikon symbol').forEach(s => { const v = s.getAttribute('viewBox').split(/\s+/).map(Number); UK[s.id] = [v[2], v[3]]; });
  const C = { muslim: '#0f5a40', kafir: '#8f2f1b', netral: '#4b5080' };
  let t = 0;
  const A = () => p.adegan[t], PT = () => p.peta[A().peta];
  const RJ = s => s.replace(/ ?\((?=[^()]*(?:\d\/\d|QS ))[^()]*\)/g, m => `<small>${m}</small>`);
  const ik = (id, cx, by, w, f) => { if (!UK[id]) return ''; const [a, b] = UK[id], h = w * b / a; return `<use href="#${id}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" transform="translate(${cx} ${by}) scale(${f == 'kiri' ? -1 : 1} 1)"/>`; };
  const tx = (L, x, y, c, fs = 2.7) => (L || []).map((q, i) => `<text x="${x}" y="${y + i * 3}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="${c}" stroke="#f8ebc8" stroke-width=".7" stroke-linejoin="round" paint-order="stroke">${E(q)}</text>`).join('');
  function rng(s) { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) | 0; return () => ((h = Math.imul(h ^ h >>> 15, 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296; }
  function area(a) {
    const x = a.x - a.w / 2, y = a.y - a.h / 2, X = x + a.w, Y = y + a.h; let g = '';
    if (a.jenis == 'laut') {
      let e = `M0 0H${X - 1}`; for (let i = 0; i < 12; i++) e += `q${i % 2 ? 3 : -3} 5 0 10`;
      g = `<path d="${e}V120H0Z" fill="#f1dfae"/><path d="${e.replace(`H${X - 1}`, `H${X - 4}`)}V120H0Z" fill="#7fb9c4"/><path d="${e.replace(`H${X - 1}`, `H${X - 7}`)}V120H0Z" fill="#4f97a8"/>`;
      for (let i = 0; i < 14; i++) g += `<path d="M${1.5 + i % 2 * 2} ${6 + i * 8.4}q1.2 -1.3 2.4 0t2.4 0" fill="none" stroke="#cfe9ec" stroke-width=".45"/>`;
      return g + `<text x="${a.label[0] - 3}" y="${a.label[1]}" transform="rotate(-90 ${a.label[0] - 3} ${a.label[1]})" text-anchor="middle" font-size="3" font-weight="600" fill="#0e3f4b" stroke="#cfe9ec" stroke-width=".6" paint-order="stroke">${E(a.nama)}</text>`;
    }
    if (a.jenis == 'parit') {
      const s = (a1, b1, h) => { let u = '', d = ''; const n = Math.round((b1 - a1) / 4), q = (b1 - a1) / n; for (let i = 0; i <= n; i++) { const v = i % 2 ? .5 : -.3; u += `${i ? 'L' : 'M'}${a1 + i * q} ${a.y - h / 2 + v}`; d = `L${a1 + i * q} ${a.y + h / 2 - v}` + d; } return u + d + 'Z'; };
      const c = a.celah;
      g = `<path d="${s(x, c - 7, 6)}" fill="#c39a5c"/><path d="${s(c + 7, X, 6)}" fill="#c39a5c"/><path d="${s(c - 7.4, c + 7.4, 3.4)}" fill="#c39a5c"/><path d="${s(x + .6, c - 7, 3.8)}" fill="#4b3620"/><path d="${s(c + 7, X - .6, 3.8)}" fill="#4b3620"/><path d="${s(c - 7.4, c + 7.4, 1.6)}" fill="#4b3620"/>`;
      for (let i = x + 3; i < X - 2; i += 5.5) if (Math.abs(i - c) > 9) g += `<path d="M${i - 2.2} ${a.y + 4.3}q2.2 -2.7 4.4 0Z" fill="#d9b577" stroke="#a67f45" stroke-width=".25"/>`;
    } else if (a.jenis == 'lembah') {
      g = `<path d="M${x + 6} ${y}Q${x + 16} ${a.y - 20} ${x + 8} ${a.y}T${x + 10} ${Y}H${X - 10}Q${X - 16} ${a.y + 20} ${X - 8} ${a.y}T${X - 6} ${y}Z" fill="#f3e2b4"/><path d="M${a.x - 2} ${y + 4}Q${a.x + 9} ${a.y - 24} ${a.x - 3} ${a.y}T${a.x + 2} ${Y - 4}" fill="none" stroke="#e2c88c" stroke-width="7" stroke-linecap="round"/>`;
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
        if (i == 1 || i == 2) continue;
        const bx = s < 0 ? x + 3 + i % 3 : X - 3 - i % 3, by = y + 13 + i * (a.h - 14) / 8;
        g += `<path d="M${bx - 5} ${by}L${bx - 2.4} ${by - 5.5}L${bx} ${by - 8 - (i % 2) * 2}L${bx + 2.4} ${by - 5}L${bx + 5} ${by}Z" fill="#b08f64" stroke="#6f5636" stroke-width=".25"/><path d="M${bx} ${by - 8 - (i % 2) * 2}L${bx + 2.4} ${by - 5}L${bx + 5} ${by}H${bx + .6}Z" fill="#866a45"/>`;
      }
    } else if (a.jenis != 'teks' && a.jenis != 'lereng-lembah')
      g = `<rect x="${x}" y="${y}" width="${a.w}" height="${a.h}" rx="6" fill="${a.jenis == 'dataran' ? '#f4e6bd' : '#dfbf80'}" opacity=".5" stroke="#a68a52" stroke-width=".3" stroke-dasharray="1.6 1.2"/>`;
    return g;
  }
  const lab = a => a.jenis == 'laut' || !a.nama ? '' : tx([a.nama], a.label[0], a.label[1] + .9, '#5a4320');
  function latar() {
    const r = rng(p.id + A().peta);
    let g = `<defs><linearGradient id="ps" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3deaa"/><stop offset=".5" stop-color="#ebd097"/><stop offset="1" stop-color="#dfbd7d"/></linearGradient>${Object.entries(C).map(([k, c]) => `<marker id="m${k}" viewBox="0 0 6 6" refX="4.5" refY="3" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L6 3L0 6L1.4 3z" fill="${c}"/></marker>`).join('')}</defs><rect width="180" height="120" fill="url(#ps)"/>`;
    for (let i = 0; i < 30; i++) { const x = r() * 190 - 10, y = 4 + i * 4, w = 26 + r() * 44, h = 1.5 + r() * 3; g += `<path d="M${x} ${y}q${w * .3} ${-h} ${w * .55} ${-h * .2}t${w * .45} ${h * .3}" fill="none" stroke="${i % 2 ? '#cfa960' : '#fbeec8'}" stroke-width=".4" opacity=".6"/>`; }
    for (let i = 0; i < 150; i++) g += `<circle cx="${r() * 180}" cy="${r() * 120}" r=".22" fill="#a98246" opacity=".5"/>`;
    return g;
  }
  function dasar() {
    const T0 = A(), s = T0.sorot, m = PT();
    return latar() + m.area.map(area).join('') + m.hiasan.map(h => ik(h.ikon, h.x, h.y, h.lebar)).join('')
      + m.fitur.map(f => { const y = f.y - f.kotak[1] / 2; return (s.includes(f.id) ? `<ellipse cx="${f.x}" cy="${y + f.tinggi_ikon * .72}" rx="${f.lebar_ikon * .55}" ry="${f.tinggi_ikon * .42}" fill="#ffd257" opacity=".6"/>` : '') + ik(f.ikon, f.x, y + f.tinggi_ikon, f.lebar_ikon) + tx(f.baris_label, f.x, y + f.tinggi_ikon + 2.4, '#4a3617'); }).join('')
      + m.area.map(lab).join('')
      + T0.panah.map(a => `<g>${['#fdf3d6', 'c'].map(c => `<path d="M${a.titik.map(q => q.join(' ')).join('L')}" fill="none" stroke="${c == 'c' ? C[a.pihak] : c}" stroke-width="${c == 'c' ? .8 : 1.7}" stroke-linejoin="round" ${c == 'c' ? `stroke-dasharray="2.2 1.1" marker-end="url(#m${a.pihak})"` : 'opacity=".7"'}/>`).join('')}<circle cx="${a.nomor[0]}" cy="${a.nomor[1]}" r="1.9" fill="${C[a.pihak]}" stroke="#fdf3d6" stroke-width=".4"/><text x="${a.nomor[0]}" y="${a.nomor[1] + .95}" font-size="2.6" font-weight="700" text-anchor="middle" fill="#fff">${E(a.no)}</text></g>`).join('')
      + '<g id="s-us"></g><rect x=".7" y=".7" width="178.6" height="118.6" rx="1.5" fill="none" stroke="#7d5f30" stroke-width=".7"/><rect x="1.7" y="1.7" width="176.6" height="116.6" rx="1" fill="none" stroke="#7d5f30" stroke-width=".22"/>'
      + '<text x="176" y="116" text-anchor="end" font-size="2.6" font-style="italic" fill="#6d5a37">denah skematis</text>'
      + kompas(KOMPAS[A().peta] || [170, 12]);
  }
  function unit() {
    const g = $('s-us'), T0 = A(), q0 = t && p.adegan[t - 1], l = q0 && q0.peta == T0.peta ? q0.unit : {};
    g.innerHTML = p.unit.filter(u => T0.unit[u.id]).map(u => {
      const q = T0.unit[u.id], o = l[u.id] || q; if (!UK[q.ikon]) return '';
      const [a, b] = UK[q.ikon], h = b * K, y = -q.kotak[1] / 2;
      return `<g class="u" data-i="${E(u.id)}" style="transform:translate(${o.x}px,${o.y}px)">${T0.sorot.includes(u.id) ? `<ellipse cy="${y + h * .62}" rx="${a * K * .55 + 1}" ry="${h * .45}" fill="#ffd257" opacity=".65"/>` : ''}<ellipse cy="${y + h - .4}" rx="${a * K * .42}" ry="1" fill="#6b4d20" opacity=".28"/>${ik(q.ikon, 0, y + h, a * K, q.hadap)}${tx(q.baris_label || u.baris_label, 0, y + h + 2.4, C[u.pihak])}</g>`;
    }).join('');
    g.getBoundingClientRect();
    requestAnimationFrame(() => g.querySelectorAll('.u').forEach(e => { const q = T0.unit[e.dataset.i]; e.style.transform = `translate(${q.x}px,${q.y}px)`; }));
  }
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['simulasi', 'Simulasi Peperangan'], [null, p.nama]])}
    <header class="kepala-sim"><h1 class="h1">${E(p.nama)}</h1><p class="lbl">${E(p.waktu)} · <a href="#bab-${E(p.bab)}">Bab ${E(p.bab)}</a> · ${p.adegan.length} kejadian · denah skematis</p></header>
    <div class="sim">
      <section class="sim-peta"><div class="pj" id="s-pj"></div><div class="peta"><svg id="s-s" viewBox="0 0 180 120" role="img"></svg></div>
        <div class="kendali"><button id="s-a">Sebelumnya</button><button id="s-b">Berikutnya</button><button id="s-c">Putar</button><span id="s-h"></span></div>
        <ol class="panah" id="s-p"></ol><div class="lgd" id="s-l"></div></section>
      <section class="sim-kisah" id="s-d" aria-live="polite"></section>
      <section class="sim-daftar"><h2>Daftar kejadian</h2><div id="s-dk"></div></section>
    </div></div>`;
  $('s-l').innerHTML = [['prajurit-muslim-siaga', 'Prajurit Muslim'], ['prajurit-kafir-siaga', 'Prajurit kafir'], ['pasukan-muslim-siaga', 'Pasukan'], ['pasukan-berkuda-kafir', 'Pasukan berkuda'], ['pasukan-muslim-busur', 'Pasukan pemanah'], ['orang-netral', 'Orang tanpa senjata'], ['perempuan-muslim', 'Perempuan'], ['tawanan-kafir', 'Tawanan'], ['komando', 'Rasulullah ﷺ (panji dan kemah)'], ['gugur-muslim', 'Gugur atau terbunuh']]
    .filter(([i]) => UK[i]).map(([i, n]) => `<span><svg viewBox="${-UK[i][0] / 2} ${3 - UK[i][1]} ${UK[i][0]} ${UK[i][1]}" aria-hidden="true"><use href="#${i}" x="${-UK[i][0] / 2}" y="${3 - UK[i][1]}" width="${UK[i][0]}" height="${UK[i][1]}"/></svg>${E(n)}</span>`).join('');
  const kajianSeri = p.seri ? ` Tambahan Keterangan diambil dari transkrip kajian seri ${E(p.seri)}.` : '';
  function g() {
    $('s-s').innerHTML = dasar();
    const T0 = A(), m = PT(), n = p.adegan.length;
    $('s-s').setAttribute('aria-label', p.nama + ': ' + T0.judul);
    unit();
    $('s-h').textContent = `Kejadian ${t + 1} dari ${n}`;
    $('s-a').disabled = !t; $('s-b').disabled = t == n - 1;
    $('s-pj').textContent = m.judul;
    $('s-p').innerHTML = T0.panah.map(a => `<li><b style="background:${C[a.pihak]}">${E(a.no)}</b>${E(a.arti)}</li>`).join('');
    $('s-d').innerHTML = `<p class="lbl">${E(p.nama)}. ${E(p.waktu)}</p><h2>${E(T0.no)}. ${E(T0.judul)}</h2>`
      + (T0.ringkasan ? `<dl class="rk">${T0.ringkasan.map(x => `<dt>${E(x.label)}</dt><dd>${T(x.isi)}</dd>`).join('')}</dl>` : '')
      + `<h3>Kisahnya</h3><ol class="ks">${T0.kisah.map(x => `<li${x.sumber == 'kitab' ? '' : ' class="t"'}>${x.sumber == 'kitab' ? '' : '<small>Tambahan Keterangan</small>'}${RJ(T(x.teks))}</li>`).join('')}</ol>`
      + (T0.penjelasan && T0.penjelasan.length ? `<details><summary>Catatan ringkas dan perbedaan riwayat</summary>${T0.penjelasan.map(x => x.sumber == 'kitab' ? `<p>${RJ(T(x.teks))}</p>` : `<div class="kj"><span>Tambahan Keterangan</span>${T(x.teks)}</div>`).join('')}</details>` : '')
      + `<div class="cttn"><b>Denah skematis, bukan peta berskala.</b> ${E(ARAH[A().peta] || 'Atas = utara.')} ${E(m.catatan)} Pohon, batu, dan gundukan pasir hanya hiasan.${kajianSeri}</div>`;
    let k = '', o = '';
    p.adegan.forEach((a, i) => { if (a.peta != k) { o += `${k ? '</ol>' : ''}<h3>${E(p.peta[a.peta].judul)}</h3><ol start="${E(a.no)}">`; k = a.peta; } o += `<li><button data-t="${i}" aria-current="${i == t}">${E(a.judul)}</button></li>`; });
    $('s-dk').innerHTML = o + '</ol>';
  }
  const ke = n => { t = Math.max(0, Math.min(p.adegan.length - 1, n)); g(); };
  $('s-dk').onclick = e => { const i = e.target.dataset.t; if (i != null) { simStop(); ke(+i); $('s-s').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
  $('s-a').onclick = () => { simStop(); ke(t - 1); };
  $('s-b').onclick = () => { simStop(); ke(t + 1); };
  $('s-c').onclick = () => {
    if (simTimer) return simStop();
    if (t == p.adegan.length - 1) ke(0);
    $('s-c').textContent = 'Jeda';
    const J = () => { simTimer = setTimeout(() => { if (t < p.adegan.length - 1) { ke(t + 1); J(); } else simStop(); }, Math.min(40, Math.max(10, A().kisah.map(x => x.teks).join(' ').split(' ').length / 3.5)) * 1000); };
    J();
  };
  document.onkeydown = e => { if (location.hash !== '#simulasi-badar' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') { simStop(); ke(t + 1); } if (e.key === 'ArrowLeft') { simStop(); ke(t - 1); } };
  g();
  scrollTo(0, 0);
}

/* ---------- Lainnya ---------- */
function halamanLainnya() {
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Menu Lain']])}
    <h1 class="h1">Menu Lain</h1>
    <ul class="daftar-bab">${MENU_LAIN.map(([h, n, k]) => `<li><a href="#${h}"><span class="nm"><b>${E(n)}</b><br><small>${E(k)}</small></span></a></li>`).join('')}</ul></div>`;
}

const babLink = n => babIndex[n] ? `<a href="#bab-${E(n)}">Bab ${E(n)}. ${T(babIndex[n].nama)}</a>` : `Bab ${E(n)}`;
const tandaHarakat = hs => hs && hs !== 'kitab' ? ` <span class="hp">[harakat: ${E(hs)}]</span>` : '';
const baris = (label, v) => v == null || v === '' ? '' : `<p><span class="lbl-k">${E(label)}:</span> ${T(v)}</p>`;
const kartu = (isi, cls = '') => `<article class="kartu ${cls}">${isi}</article>`;
const kelompok = (arr, kunci) => { const m = new Map(); arr.forEach(x => { const k = kunci(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return [...m]; };

const RENDER = {
  rute: d => d.map(r => kartu(`<h3>${T(r.judul)}</h3><p class="lbl">${babLink(r.bab)}${r.lengkap === false ? ' · <b>Bahan mencatat rute ini belum lengkap</b>' : ''}</p>
    <ol class="singgah">${(r.singgah || []).map(s => `<li>${T(s.nama)}${s.catatan ? ` <small>(${T(s.catatan)})</small>` : ''}</li>`).join('')}</ol>
    ${(r.rujukan || []).length ? `<p class="ruj">Rujukan: ${T(r.rujukan.join('; '))}</p>` : ''}`)).join(''),
  peristiwa: d => kelompok(d, x => x.jilid || 'Tanpa jilid').map(([j, xs]) => `<section class="grup"><h2>${E(j)}</h2>${xs.map(x => kartu(`<h3>${T(x.judul)}</h3>
    <p class="lbl">${x.tanggal_hijriah || x.tanggal_masehi ? T([x.tanggal_hijriah, x.tanggal_masehi].filter(Boolean).join(' / ')) : 'Tanggal tidak disebut dalam bahan'}${x.tempat ? ' · ' + T(x.tempat) : ''}</p>
    ${baris('Perbedaan riwayat', x.catatan_perbedaan)}${x.rujukan ? `<p class="ruj">Rujukan: ${T(x.rujukan)}</p>` : ''}`)).join('')}</section>`).join(''),
  tokoh: d => d.map(t => kartu(`<h3>${T(t.nama)}</h3>${t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(t.nama_arab_berharakat)}</p>` : ''}
    ${(t.entri || []).map(e => `<div class="entri">${e.nama_arab_berharakat && e.nama_arab_berharakat !== t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(e.nama_arab_berharakat)}</p>` : ''}${tandaHarakat(e.harakat_sumber)}
      ${baris('Nasab', e.nasab)}${baris('Kabilah', e.kabilah)}${baris('Tahun wafat', e.tahun_wafat)}${baris('Peran', e.peran_singkat)}
      <p class="ruj">${E(e.jilid || '')}${e.rujukan ? ' · Rujukan: ' + T(e.rujukan) : ''}</p></div>`).join('')}`)).join(''),
  tempat: d => d.map(t => kartu(`<h3>${T(t.nama)}</h3>${t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(t.nama_arab_berharakat)}</p>` : ''}
    ${(t.entri || []).map(e => `<div class="entri">${e.nama_arab_berharakat && e.nama_arab_berharakat !== t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(e.nama_arab_berharakat)}</p>` : ''}${tandaHarakat(e.harakat_sumber)}
      ${baris('Letak menurut kitab', e.keterangan_lokasi_menurut_kitab)}
      <p class="ruj">${E(e.jilid || '')}${e.rujukan ? ' · Rujukan: ' + T(e.rujukan) : ''}</p></div>`).join('')}`)).join(''),
  kutipan_arab: d => kelompok(d, x => x.bab).map(([b, xs]) => `<section class="grup"><h2>${babLink(b)}</h2>${xs.map(x => kartu(`<p class="lbl"><b>${E(x.kode)}</b> ${T(x.keterangan)}${tandaHarakat(x.harakat_sumber)}</p>
    <p class="arab" lang="ar" dir="rtl">${E(x.arab)}</p><p>${T(x.terjemahan)}</p><p class="ruj">Rujukan: ${T(x.rujukan)}</p>`)).join('')}</section>`).join(''),
  perbedaan_riwayat: d => kelompok(d, x => x.bab).map(([b, xs]) => {
    const kol = []; xs.forEach(r => Object.keys(r).forEach(k => { if (k !== 'bab' && !kol.includes(k)) kol.push(k); }));
    const blok = []; xs.forEach(r => { if (!blok.length || (r[kol[0]] ?? '') !== '') blok.push([r]); else blok[blok.length - 1].push(r); });
    return `<section class="grup"><h2>${babLink(b)}</h2><div class="scroll"><table><thead><tr>${kol.map(k => `<th>${E(k)}</th>`).join('')}</tr></thead>${blok.map(bl => `<tbody class="kartu">${bl.map(r => `<tr>${kol.map(k => `<td>${T(r[k] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}</table></div></section>`;
  }).join('')
};
RENDER.kitab_tambahan = d => d.map(k => kartu(`<h3>${T(k.judul)}</h3><p class="lbl">${T(k.penulis)}</p>
  ${baris('Edisi', k.edisi)}${baris('Cara merujuk', k.cara_rujuk)}${baris('Keadaan bahan', k.status)}${baris('Latar', k.latar)}
  <p class="lbl-k">Pola penjelasan kitab:</p><ul>${(k.pola || []).map(p => `<li>${T(p)}</li>`).join('')}</ul>
  ${(k.peta_bab || []).length ? `<details class="tmb-d"><summary>Bab yang memuat ringkasannya (${k.peta_bab.length} bab)</summary><div class="scroll"><table><thead><tr><th>Bab aplikasi</th><th>Halaman kitab</th><th>Butir</th><th>Beda dengan bahan lama</th></tr></thead><tbody>${k.peta_bab.map(p => `<tr><td>${babLink(p.bab)}</td><td>${E(p.halaman)}</td><td>${E(p.butir)}</td><td>${E(p.beda)}</td></tr>`).join('')}</tbody></table></div></details>` : ''}`)).join('');
const RINGKAS = s => String(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '');
async function halamanData(h) {
  const [, nama, ket, berkas] = MENU_LAIN.find(x => x[0] === h);
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat ${E(nama)}…</p></div>`;
  try { await muat(berkas); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#' + h) return;
  const d = S[berkas] || [];
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['lainnya', 'Menu Lain'], [null, nama]])}
    <h1 class="h1">${E(nama)}</h1><p class="lbl">${E(ket)}. ${d.length} entri dari bahan, ditampilkan apa adanya.</p>
    <div class="cari"><label for="cari">Cari</label><input id="cari" type="search" autocomplete="off" placeholder="Ketik nama, tempat, atau kata"><span id="jml"></span></div>
    <div class="data-l">${RENDER[berkas](d)}</div></div>`;
  const kartuL = [...isi.querySelectorAll('.kartu')].map(el => [el, RINGKAS(el.textContent)]);
  $('jml').textContent = kartuL.length + ' tampil';
  $('cari').addEventListener('input', e => {
    const q = RINGKAS(e.target.value.trim()); let n = 0;
    kartuL.forEach(([el, t]) => { const ok = !q || t.includes(q); el.hidden = !ok; if (ok) n++; });
    isi.querySelectorAll('.grup').forEach(g => { g.hidden = !g.querySelector('.kartu:not([hidden])'); });
    $('jml').textContent = n + ' tampil';
  });
}

function tidakAda(pesan) {
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Tidak ditemukan']])}<h1 class="h1">Halaman tidak ditemukan</h1><p>${E(pesan || 'Alamat ini tidak ada di menu.')}</p><p><a href="#beranda">Kembali ke beranda</a></p></div>`;
}
function gagalMuat(e) {
  isi.innerHTML = `<div class="lebar"><h1 class="h1">Data tidak terbaca</h1><p>${E(e.message)}. Pastikan folder <b>data</b> berada di samping berkas index.html.</p></div>`;
}

/* ---------- Rute ---------- */
function rute() {
  simStop();
  document.onkeydown = null;
  const h = (location.hash || '#beranda').slice(1);
  const lain = MENU_LAIN.some(x => x[0] === h);
  document.querySelectorAll('.nav a').forEach(a => a.setAttribute('aria-current', String(h === a.getAttribute('href').slice(1) || (a.dataset.grup && h.startsWith(a.dataset.grup)) || (lain && a.getAttribute('href') === '#lainnya'))));
  let m;
  if (h === 'beranda' || h === '') return halamanKhusus('awal');
  if (h === 'jilid') return halamanKhusus('awal', 'aw-jilid');
  if (h === 'masukan') return halamanKhusus('awal', 'aw-masukan');
  if ((m = h.match(/^pembukaan(?:\/(\w+))?$/))) return halamanKhusus('pembukaan', m[1] && 'pb-' + m[1]);
  if (h === 'pustaka') return halamanKhusus('pustaka');
  khususKini = null;
  delete document.body.dataset.halaman;
  if (/^jilid-/.test(h)) halamanJilid(h);
  else if ((m = h.match(/^bab-(\d+)$/))) halamanBab(+m[1]);
  else if (h === 'simulasi') halamanSimulasi();
  else if (h === 'simulasi-badar') halamanBadar();
  else if (h === 'lainnya') halamanLainnya();
  else if (lain) halamanData(h);
  else tidakAda();
  if (!/^bab-/.test(h) && h !== 'simulasi-badar') scrollTo(0, 0);
}

muat('menu').then(() => { siapkanMenu(); addEventListener('hashchange', rute); rute(); }).catch(gagalMuat);
}
