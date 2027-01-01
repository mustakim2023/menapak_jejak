/* Quthuf min Kutubis Sirah an-Nabawiyyah v8.3 (bahasan gabungan, narasi dan butir pelajaran tanpa ulasan per kitab, simulasi hijrah): susunan 93 bab (kerangka v8), delapan lapisan bab, tujuh pintu masuk, pencarian semua isi, 16 simulasi, daftar istilah, dan penutup.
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
// v8.0: nomor bab mengikuti susunan 93 bab (Kerangka v8). Berkas data tetap bernomor data lama (1-90); peta_v8 memetakan
// setiap nomor data ke satu atau dua bab v8 (bab yang dipecah atau dilebur). Diterapkan sekali saat berkas data dimuat:
// nomor bab (bab = bab v8 pertama, babs = semua bab v8, bab_data = nomor data) dan semua rujukan "Bab N" di teks. Berkas data tidak diubah.
let PETA = null;
const ke8 = d => (PETA && PETA.lama[d]) || [];
const daftarNo = xs => {
  const g = [];
  [...new Set(xs)].sort((a, b) => a - b).forEach(x => { const l = g[g.length - 1]; if (l && x === l[1] + 1) l[1] = x; else g.push([x, x]); });
  const t = g.map(([a, b]) => a === b ? '' + a : a + '–' + b);
  return t.length < 3 ? t.join(' dan ') : t.slice(0, -1).join(', ') + ', dan ' + t[t.length - 1];
};
const rentang8 = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(...ke8(i)); return r; };
// Rujukan ke bab data yang dipecah: dipilih menurut kata di sekitarnya bila jelas.
const KONTEKS8 = { 44: [[/ifk/i, [54]], [/istisqa|tahun 6 H|Mumtahanah|al-Baqarah: 196/i, [55]]], 51: [[/Najran|mubahalah|Taghlib|Maqna/i, [69]], [/Hudaibiyah|Ridhwan|perjanjian|klausul|umrah/i, [56]]],
  73: [[/Usamah/i, [73]], [/sariyyah/i, [66]]], 80: [[/Saqifah|Riddah/i, [78]], [/Khulafa|'Utsman|'Umar|'Ali/i, [79]]] };
// Kata sesudah rujukan diperiksa lebih dulu, lalu kalimat di sekitarnya.
const pilih8 = (d, teks, i) => { const k = KONTEKS8[d]; if (!k) return ke8(d); for (const w of [teks.slice(i, i + 70), teks.slice(Math.max(0, i - 160), i + 70)]) { const r = k.find(([re]) => re.test(w)); if (r) return r[1]; } return ke8(d); };
const nomorBaru = x => typeof x === 'string'
  ? x.replace(/\b([Bb]ab )(\d+)(?:\s*(?:–|-)\s*(\d+)| dan (\d+))?/g, (m, a, b, c, d, i, all) => { const xs = c ? rentang8(+b, +c) : [...pilih8(+b, all, i), ...(d ? pilih8(+d, all, i) : [])]; return xs.length ? a + daftarNo(xs) : m; })
  : Array.isArray(x) ? x.map(nomorBaru)
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).flatMap(([k, v]) => k === 'bab' && typeof v === 'number' ? [['bab', ke8(v)[0] || 0], ['babs', ke8(v)], ['bab_data', v]] : [[k, nomorBaru(v)]]))
  : x;
// Berkas yang sudah bernomor v8 tidak diubah lagi
const SUDAH_V8 = /^(narasi_|jalur$|peta_v8$|istilah$|pengayaan_v81$)/;
const dimuat = {};
const muat = nama => new Promise((ok, gagal) => {
  if (dimuat[nama]) return ok();
  const s = document.createElement('script');
  s.src = 'data/' + nama + '.js?v=8.3';
  s.onload = () => { if (!SUDAH_V8.test(nama)) S[nama] = nomorBaru(S[nama]); dimuat[nama] = 1; ok(); };
  s.onerror = () => gagal(new Error('Berkas data/' + nama + '.js tidak terbaca'));
  document.head.appendChild(s);
});
const isi = $('isi');
let jilidList = [], babIndex = {}, simMenu = [];

// Menu lain: [hash, judul, keterangan, berkas data]
const MENU_LAIN = [
  ['tokoh', 'Tokoh', 'Nama, nasab, kabilah, dan peran', 'tokoh'],
  ['tempat', 'Tempat', 'Keterangan letak menurut kitab', 'tempat'],
  ['kutipan', 'Kutipan Arab dan Terjemahan', 'Kutipan per bab dengan rujukan', 'kutipan_arab'],
  ['perbedaan', 'Perbedaan Riwayat', 'Semua versi riwayat per bab', 'perbedaan_riwayat']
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
  // v8.0: jilid dan bab dari peta_v8 (Kerangka v8). Judul bab sama dengan judul narasi (Usulan 8).
  jilidList = PETA.jilid.map(j => ({ ...j, anak: j.bab }));
  jilidList.forEach(j => j.anak.forEach(b => { babIndex[b.bab] = { ...b, jilid: j }; }));
  simMenu = ((m.find(x => x.id === 'simulasi') || {}).anak || []).map(s => ({ ...s, bab: (PETA.kisah[s.id] || [s.bab])[0] }));
}
const BERKAS_BAB = () => [...new Set(Object.values(PETA.berkas))];
const babKisah = p => PETA.kisah[p.id] || p.babs || [p.bab];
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
  document.body.dataset.khusus = nama;
  const el = ke && $(ke);
  if (el) el.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
}

// Rentang waktu jilid menurut Jalur Tahapan (tahap yang memuat bab-babnya).
const waktuJilid = j => { const ts = ((S.jalur || {}).tahap || []).filter(t => j.anak.some(b => t.daftar_bab.includes(b.bab))); return ts.map(t => t.waktu).join('; '); };
async function halamanJilid(id) {
  const i = jilidList.findIndex(x => x.id === id), j = jilidList[i];
  if (!j) return tidakAda();
  try { await muat('jalur'); } catch (e) {}
  if (location.hash !== '#' + id) return;
  const seb = jilidList[i - 1], ber = jilidList[i + 1], a = j.anak[0], z = j.anak[j.anak.length - 1];
  const sims = [...new Set(j.anak.flatMap(b => b.simulasi || []))].filter(adaSim);
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['baca', 'Baca'], [null, j.nama]])}
    <p class="lbl">${E(j.nama)} dari 8</p><h1 class="h1">${T(j.judul)}</h1>
    ${j.pengantar ? `<p class="pengantar-j">${T(j.pengantar)}</p>` : ''}
    <ul class="angka">${[['Bab', `${a.bab}–${z.bab}`], ['Jumlah bab', j.anak.length], ['Simulasi', sims.length]].filter(([, v]) => v).map(([k, v]) => `<li><b>${E(v)}</b><span>${E(k)}</span></li>`).join('')}</ul>
    ${waktuJilid(j) ? `<p class="lbl">Masa: ${T(waktuJilid(j))}</p>` : ''}
    <ol class="daftar-bab">${j.anak.map(b => `<li><a href="#bab-${b.bab}"><span class="no">Bab ${b.bab}</span><span class="nm">${T(b.nama)}</span>${b.ada_simulasi ? `<span class="tg">Simulasi</span>` : ''}</a></li>`).join('')}</ol>
    <nav class="sebelah">${seb ? `<a href="#${seb.id}">‹ ${E(seb.nama)}. ${T(seb.judul)}</a>` : '<a href="#pembukaan">‹ Pembukaan</a>'}${ber ? `<a href="#${ber.id}">${E(ber.nama)}. ${T(ber.judul)} ›</a>` : '<a href="#penutup">Penutup ›</a>'}</nav>
  </div>`;
}

// Penutup (Usulan 10), dari naskah induk Jilid 8.
async function halamanPenutup() {
  try { await muat('narasi_jilid-8'); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#penutup') return;
  const p = (S['narasi_jilid-8'] || {}).penutup;
  if (!p) return tidakAda();
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['baca', 'Baca'], [null, 'Penutup']])}
    <h1 class="h1">Penutup</h1><div class="narasi-w"><section class="bag l2 narasi n-awal">${p}</section></div>
    <nav class="sebelah"><a href="#bab-93">‹ Bab 93. ${T(babIndex[93].nama)}</a><a href="#pustaka">Daftar Pustaka ›</a></nav></div>`;
}

// Daftar Istilah (Usulan 10): makna diambil dari kalimat naskah induk, dengan tautan ke bab tempat istilah itu dijelaskan.
async function halamanIstilah() {
  try { await muat('istilah'); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#istilah') return;
  const d = S.istilah || [];
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['sumber', 'Sumber'], [null, 'Daftar Istilah']])}
    <h1 class="h1">Daftar Istilah</h1>
    <p class="lbl">${d.length} istilah. Maknanya diambil dari kalimat di naskah induk, dan setiap istilah ditautkan ke bab tempat ia dijelaskan bersama rujukan kitabnya.</p>
    <div class="cari"><label for="cari">Cari</label><input id="cari" type="search" autocomplete="off" placeholder="Ketik istilah"><span id="jml"></span></div>
    <dl class="istilah-l">${d.map(x => `<div class="kartu"><dt>${T(x.istilah)}${x.arab ? ` <span class="ar utuh" lang="ar" dir="rtl">${E(x.arab)}</span>` : ''}</dt><dd>${T(x.makna)}. <span class="ruj">${babLink(x.bab)}</span></dd></div>`).join('')}</dl></div>`;
  const kartuL = [...isi.querySelectorAll('.kartu')].map(el => [el, RINGKAS(el.textContent)]);
  $('jml').textContent = kartuL.length + ' tampil';
  $('cari').addEventListener('input', e => { const cocok = saringKata(e.target.value.trim()); let n = 0; kartuL.forEach(([el, t]) => { const ok = cocok(t); el.hidden = !ok; if (ok) n++; }); $('jml').textContent = n + ' tampil'; });
}

/* ---------- Halaman bab ---------- */
function blok(b) {
  switch (b.tipe) {
    case 'paragraf': return `<p>${T(b.teks)}</p>`;
    case 'arab': return `<p class="arab" lang="ar" dir="rtl">${E(b.teks)}</p>`;
    case 'catatan': { const c = String(b.teks || '').replace(/^Kompilasi data dari Maktabah Syamilah\. Teks Arab disalin dari kitab; terjemahan oleh penyusun\.\s*/, ''); return c ? `<aside class="cat">${T(c)}</aside>` : ''; }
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
/* ---------- Halaman bab: delapan lapisan ---------- */
// Lapisan bab. Isi bab dari kompilasi tidak diubah; setiap bagian hanya ditempatkan di satu lapisan menurut jenisnya.
const LAPIS = [
  ['sekilas', 'Sekilas'], ['narasi', 'Narasi'], ['kisah', 'Kisah Bertahap'], ['data', 'Kutipan dan Data'], ['kitab', 'Riwayat Kitab Klasik'],
  ['pelajaran', 'Pelajaran dan Fiqh'], ['beda', 'Perbedaan Riwayat'], ['rujukan', 'Tokoh, Tempat, Rujukan'], ['semua', 'Semua']
];
const LAPIS_JENIS = { pengantar: 'sekilas', judul: 'sekilas', kronologi: 'data', kutipan_arab: 'data', ayat: 'data', hadits: 'data', lain: 'data', tahap_perang: 'data', narasi: 'kitab', perbedaan_riwayat: 'beda', tokoh: 'rujukan', tempat: 'rujukan' };
const TEMA = { akidah: 'Akidah dan Iman', ibadah: 'Ibadah', akhlak: 'Akhlak', dakwah: 'Dakwah dan Tarbiyah', jihad: 'Jihad dan Adab Perang', politik: 'Politik, Negara, dan Perjanjian', keluarga: 'Keluarga', metode: 'Metode Memahami Sirah' };
const PENDEK = { rahiq: 'Ar-Rahiq al-Makhtum', buthy: 'Fiqhus Sirah (al-Buthy)', ghadban: 'Manhaj Haraki (al-Ghadban)' };
const KITAB3 = ['rahiq', 'buthy', 'ghadban'];
const infoKitab = id => ({ ...((S.kitab_tambahan || []).find(k => k.id === id) || { judul: id, edisi: '' }), pendek: PENDEK[id] || id });
const hlm = h => h ? ` <span class="ruj">(hlm. ${E(h)})</span>` : '';
const pg = h => +((String(h ?? '').match(/\d+/) || [0])[0]);
const labelKitab = id => `<span class="lk lk-${E(id)}">${E(PENDEK[id] || id)}</span>`;
const bagHTML = (g, k) => {
  const H = g.level >= 3 ? 'h3' : 'h2';
  const tag = g.jenis === 'tinjauan_pembanding' ? '<span class="tg">Tinjauan Pembanding</span>' : g.jenis === 'pelengkap' ? '<span class="tg">Pelengkap</span>' : '';
  return `<section id="g-${k}" class="bag l${g.level} j-${E(g.jenis)}"><${H}>${g.kode ? `<span class="kd">${E(g.kode)}</span>` : ''}${T(JK(g.judul))} ${tag}</${H}>${(g.blok || []).map(blok).join('')}${g.tahap && g.tahap.length ? `<ol class="tahap-l">${g.tahap.map(tahap).join('')}</ol>` : ''}</section>`;
};
// Mengelompokkan bagian bab ke lapisan: bagian tingkat 3 ikut bagian tingkat 2 di atasnya.
function bagiLapis(bg, awal = '', label = '') {
  const L = {}; let kini = 'data';
  bg.forEach((g, k) => { if (g.level <= 2) kini = LAPIS_JENIS[g.jenis] || 'data'; if (!L[kini]) L[kini] = label ? [label] : []; L[kini].push(bagHTML(g, awal + k)); });
  return L;
}
const tahapBab = n => ((S.jalur || {}).tahap || []).find(t => t.daftar_bab.includes(n));
const kosong = t => `<p class="kosong">${t}</p>`;

function kisahPerang(p, info) {
  const sim = adaSim(p.id) ? `<a class="tombol utama" href="#simulasi-${E(p.id)}">Buka simulasi ${E(namaSim(p.id))}</a>` : '';
  const langkah = x => x.sumber === 'kajian' ? `<li class="t"><small>Tambahan Keterangan</small>${T(x.teks)}</li>` : `<li>${T(x.teks)}</li>`;
  return `<section id="g-kp-${E(p.id)}" class="bag l2 kisah-p"><h2>Jalannya Peristiwa: ${T(p.nama)}</h2>
    <p class="lbl">${p.waktu ? T(p.waktu) + ' · ' : ''}${p.adegan.length} adegan.</p>
    ${sim ? `<div class="aksi">${sim}</div>` : ''}
    <ol class="adegan">${p.adegan.map((a, i) => `<li><details${i < 1 ? ' open' : ''}><summary><span class="an">${E(a.no)}</span><span>${T(a.judul)}</span></summary>
      <ol class="ks">${(a.kisah || []).map(langkah).join('')}</ol>
      ${(a.penjelasan || []).length ? `<div class="pj-l"><p class="lbl-k">Keterangan adegan:</p>${a.penjelasan.map(x => x.sumber === 'kajian' ? `<div class="kj"><span>Tambahan Keterangan</span>${T(x.teks)}</div>` : `<p>${T(x.teks)}</p>`).join('')}</div>` : ''}
    </details></li>`).join('')}</ol></section>`;
}
// v8.1: bahasan gabungan dari kitab-kitab sirah. Tidak ada bagian khusus per kitab; sumber disebut hanya pada kutipan langsung dan perbedaan riwayat.
function kisahGabungan(xs) {
  const gr = xs.flatMap(x => x.pokok || []).filter(g => (g.butir || []).length);
  if (!gr.length) return '';
  return `<section id="g-pokok" class="bag l2 j-gabungan"><h2>Pokok Kisah</h2>${gr.map((g, i) => `<section id="g-pokok-${i}" class="bag l3"><h3>${T(g.judul)}</h3><ol class="tmb-l">${g.butir.map(b => `<li>${T(b)}</li>`).join('')}</ol></section>`).join('')}</section>`;
}
const butirPelajaran = (r, bab) => `<li class="plj" data-tema="${E((r.tema || [])[0] || 'metode')}">${T(r.teks)}${bab ? ` <span class="ruj">· ${babLink(bab)}</span>` : ''}<span class="tm">${(r.tema || []).map(t => E(TEMA[t] || t)).join(' · ')}</span></li>`;
function saringTema(wadah) {
  const ada = [...new Set([...wadah.querySelectorAll('.plj')].map(li => li.dataset.tema))];
  if (ada.length < 2) return '';
  return `<div class="chip-l" role="group" aria-label="Saring tema"><button class="chip" aria-pressed="true" data-tema="">Semua</button>${Object.keys(TEMA).filter(t => ada.includes(t)).map(t => `<button class="chip" aria-pressed="false" data-tema="${t}">${E(TEMA[t])}</button>`).join('')}</div>`;
}
function pasangSaring(root) {
  root.querySelectorAll('.chip-l').forEach(cl => cl.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    cl.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
    const t = b.dataset.tema, wadah = cl.parentElement;
    wadah.querySelectorAll('.plj').forEach(li => { li.hidden = t && li.dataset.tema !== t; });
    wadah.querySelectorAll('.plj-g').forEach(g => { g.hidden = !g.querySelector('.plj:not([hidden])'); });
  }));
}
function lapisPelajaran(xs) {
  const a = xs.flatMap(x => x.pelajaran || []);
  if (!a.length) return kosong('Belum ada butir pelajaran untuk bab ini.');
  return `<section id="g-plj" class="bag l2"><h2>Pelajaran dan Fiqh</h2>
    <div class="plj-w">@@SARING@@<div class="plj-g"><ul class="plj-l">${a.map(r => butirPelajaran(r, 0)).join('')}</ul></div></div></section>`;
}
function lapisBedaGabungan(xs) {
  const a = xs.flatMap(x => x.beda || []);
  if (!a.length) return '';
  return `<section id="g-beda-l" class="bag l2"><h2>Perbedaan Riwayat Lainnya</h2><p class="lbl">Riwayat dalam kitab-kitab sirah yang berbeda dengan bahan kitab Arab klasik di atas. Semua versi ditampilkan beserta sumbernya.</p>
    <div class="scroll"><table><thead><tr><th>Tentang</th><th>Satu riwayat</th><th>Riwayat lain</th></tr></thead><tbody>${a.map(r => `<tr><td>${T(r.tentang)}</td><td>${T(r.satu)}</td><td>${T(r.lain)}</td></tr>`).join('')}</tbody></table></div></section>`;
}
// v8.1: petikan kitab sirah klasik yang baru dibaca, dikelompokkan per peristiwa. Rujukan ditulis sesudah tiap petikan.
function lapisPengayaan(n) {
  const a = ((S.pengayaan_v81 || {})[n]) || [];
  if (!a.length) return '';
  const g = kelompok(a, x => x.kelompok);
  return `<section id="g-pgy" class="bag l2"><h2>Petikan Tambahan dari Kitab Sirah Klasik</h2><p class="lbl">${a.length} petikan dari kitab-kitab sirah klasik yang mulai dibaca pada versi 8.1. Teks Arab disalin dari Maktabah Syamilah; terjemahan oleh penyusun.</p>
    ${g.map(([k, xs], i) => `<section id="g-pgy-${i}" class="bag l3"><h3>${T(k)}</h3>${xs.map(x => `<div class="pgy"><p class="lbl-k">${T(x.ringkas)}</p><p class="arab" lang="ar" dir="rtl">${E(x.arab)}</p><p>“${T(x.terjemahan)}” <span class="ruj">(${T(x.rujukan)})</span></p>${x.beda ? `<aside class="cat">${T(x.beda)}</aside>` : ''}</div>`).join('')}</section>`).join('')}</section>`;
}
function lapisRujukanGabungan(xs) {
  const a = [...new Set(xs.flatMap(x => x.rujukan || []))];
  if (!a.length) return '';
  return `<section id="g-ruj-l" class="bag l2"><h2>Kitab yang Dikutip di Catatan Kaki</h2><details class="tmb-d"><summary>Rujukan yang dikutip di catatan kaki kitab-kitab sirah (${a.length})</summary><ul>${a.map(r => `<li>${T(r)}</li>`).join('')}</ul></details></section>`;
}
function lapisSekilas(n, bab, info, tambah, kp, L, nar) {
  const t = tahapBab(n), j = info.jilid;
  const hitung = jenis => bab.bagian.filter(g => g.jenis === jenis).reduce((s, g) => s + (g.blok || []).reduce((a, b) => a + (b.tipe === 'daftar' ? (b.butir || []).length : b.tipe === 'tabel' ? (b.baris || []).length : b.tipe === 'arab' ? 1 : 0), 0), 0);
  const fakta = [
    ['Jilid', `<a href="#${E(j.id)}">${E(j.nama)}</a>`],
    t ? ['Tahapan', `<a href="#jalur/${E(t.id)}">${E(t.nama)}</a>`] : null,
    kp[0] && kp[0].waktu ? ['Waktu', T(kp[0].waktu)] : null,
  ].filter(Boolean);
  const angka = [
    ['Kutipan Arab', hitung('kutipan_arab')], ['Ayat', hitung('ayat')], ['Hadits', hitung('hadits')],
    ['Adegan', kp.reduce((s, p) => s + p.adegan.length, 0)],
    ['Pokok kisah', tambah.reduce((s, x) => s + (x.pokok || []).reduce((a, g) => a + (g.butir || []).length, 0), 0)],
    ['Butir pelajaran', tambah.reduce((s, x) => s + (x.pelajaran || []).length, 0)]
  ].filter(([, v]) => v);
  const cuplik = tambah.flatMap(x => x.pokok || []).flatMap(g => g.butir || []).slice(0, 3);
  return `<div class="sekilas">
    <dl class="fakta">${fakta.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>
    ${angka.length ? `<ul class="angka">${angka.map(([a, v]) => `<li><b>${E(v)}</b><span>${E(a)}</span></li>`).join('')}</ul>` : ''}
    ${cuplik.length ? `<section class="cuplik"><h2>Cuplikan Kisah</h2><p class="lbl">Tiga butir pertama Pokok Kisah; lengkapnya di lapisan Kisah Bertahap.</p><ol class="tmb-l">${cuplik.map(b => `<li>${T(b)}</li>`).join('')}</ol></section>` : ''}
    ${nar ? `<p class="status"><a href="#bab-${n}/narasi">Baca narasi lengkap bab ini</a></p>` : `<p class="status">Narasi untuk ${E(j.nama)} belum ditulis.</p>`}
    ${info.berbagi ? `<aside class="cat">${catatBerbagi(n, info)}</aside>` : ''}
    <nav class="pintu-l" aria-label="Pilih lapisan">${LAPIS.filter(([id]) => !['sekilas', 'semua'].includes(id) && (nar || id !== 'narasi')).map(([id, nm]) => `<a href="#bab-${n}/${id}" data-lapis="${id}"${KOSONG_L.has(id) ? ' class="kosong-l"' : ''}><b>${E(nm)}</b><small>${KOSONG_L.has(id) ? 'Belum ada untuk bab ini' : E(KET_LAPIS[id])}</small></a>`).join('')}</nav>
    ${(L.sekilas || []).join('')}
  </div>`;
}
// Narasi penyusun per jilid (naskah induk yang sudah disetujui).
const NARASI = { 'jilid-1': 'narasi_jilid-1', 'jilid-2': 'narasi_jilid-2', 'jilid-3': 'narasi_jilid-3', 'jilid-4': 'narasi_jilid-4', 'jilid-5': 'narasi_jilid-5', 'jilid-6': 'narasi_jilid-6', 'jilid-7': 'narasi_jilid-7', 'jilid-8': 'narasi_jilid-8' };
const KET_LAPIS = { narasi: 'Kisah bab ini sebagai bacaan utuh', kisah: 'Adegan dan pokok kisah berurutan', data: 'Kronologi, kutipan Arab, ayat, hadits', kitab: 'Petikan riwayat dari kitab-kitab Arab klasik', pelajaran: 'Pelajaran per tema', beda: 'Semua versi riwayat berdampingan', rujukan: 'Nama, tempat, dan catatan kaki' };
let KOSONG_L = new Set();
// Bab yang dipecah atau dilebur: bahan kitab di lapisan selain Narasi dipakai bersama.
const catatBerbagi = (n, info) => `Sebagian bahan kitab di lapisan selain Narasi juga tampil di ${info.berbagi.map(b => `<a href="#bab-${b}">Bab ${b}</a>`).join(' dan ')}, karena kedua bab disusun dari bahan yang sama. Narasinya sudah dibagi sesuai isi tiap bab.`;

let babKini = null;
async function halamanBab(n, lapis) {
  lapis = LAPIS.some(l => l[0] === lapis) ? lapis : 'sekilas';
  if (babKini === n && isi.querySelector('.bab-v6')) return pilihLapis(lapis, true);
  const info = babIndex[n];
  if (!info) return tidakAda('Bab ' + n + ' tidak ada. Nomor bab mulai dari 1 sampai 93.');
  const j = info.jilid, sumber = info.sumber, berkasL = [...new Set(sumber.map(d => PETA.berkas[d]))];
  const masih = () => (location.hash.match(/^#bab-(\d+)/) || [])[1] === String(n);
  if (!berkasL.every(b => dimuat[b])) isi.innerHTML = `<div class="lebar"><p class="muat">Memuat ${E(j.nama)}…</p></div>`;
  try { await Promise.all(berkasL.map(muat)); } catch (e) { return gagalMuat(e); }
  if (!masih()) return;
  const bTambahL = berkasL.map(b => b.replace(/^bab_/, 'gabungan_'));
  let tambah = [], kp = [];
  try { await Promise.all(bTambahL.map(muat)); tambah = bTambahL.flatMap(b => S[b] || []).filter(x => sumber.includes(x.bab_data)); } catch (e) { tambah = null; }
  try { await muat('pengayaan_v81'); } catch (e) {}
  try { await Promise.all([muat('kisah_perang'), muat('jalur')]); kp = (S.kisah_perang || []).filter(p => babKisah(p).includes(n)); } catch (e) { kp = []; }
  let nar = null;
  if (NARASI[j.id]) { try { await muat(NARASI[j.id]); nar = ((S[NARASI[j.id]] || {}).bab || {})[n] || null; } catch (e) { nar = null; } }
  if (!masih()) return;
  const recs = sumber.map(d => (S[PETA.berkas[d]] || []).find(b => b.bab_data === d)).filter(Boolean);
  if (!recs.length && !nar) return tidakAda('Data Bab ' + n + ' tidak ditemukan.');
  const bab = { bab: n, judul: info.nama, bagian: recs.flatMap(r => r.bagian) };
  const T0 = [...(tambah || [])];
  const urut = urutBab(), i = urut.indexOf(n), seb = urut[i - 1], ber = urut[i + 1];
  const L = {};
  recs.forEach((r, i) => { const Li = bagiLapis(r.bagian, i + '-', recs.length > 1 ? `<p class="lbl-k sumber-l">Bahan kitab: ${T(JK(r.judul))}</p>` : ''); Object.entries(Li).forEach(([k, v]) => (L[k] = L[k] || []).push(...v)); });
  const panel = {
    sekilas: '',
    narasi: nar ? `<div class="narasi-w">${nar.html}</div>` : kosong('Narasi bab ini belum ditulis.'),
    kisah: (kp.map(p => kisahPerang(p, info)).join('') + kisahGabungan(T0))
      || kosong('Bab ini belum punya kisah bertahap. Bahan kitab Arab klasik ada di lapisan Kutipan dan Data dan lapisan Riwayat Kitab Klasik.'),
    data: ((L.data || []).join('') + lapisPengayaan(n)) || kosong('Tidak ada bagian data untuk bab ini.'),
    kitab: (L.kitab || []).join('') || kosong('Belum ada petikan riwayat kitab klasik untuk bab ini.'),
    pelajaran: lapisPelajaran(T0),
    beda: ((L.beda || []).join('') + lapisBedaGabungan(T0)) || kosong('Tidak ada perbedaan riwayat yang dicatat untuk bab ini.'),
    rujukan: ((L.rujukan || []).join('') + lapisRujukanGabungan(T0)) || kosong('Tidak ada daftar tokoh dan tempat untuk bab ini.')
  };
  // Usulan 7: tab yang isinya kosong disamarkan
  KOSONG_L = new Set(Object.entries(panel).filter(([k, v]) => k !== 'sekilas' && /^<p class="kosong">/.test(v)).map(([k]) => k));
  panel.sekilas = lapisSekilas(n, bab, info, T0, kp, L, nar);
  if (info.berbagi) ['kisah', 'data', 'kitab', 'pelajaran', 'beda', 'rujukan'].forEach(k => { if (!KOSONG_L.has(k)) panel[k] = `<aside class="cat">${catatBerbagi(n, info)}</aside>` + panel[k]; });
  if (tambah === null) panel.kisah += '<p class="janggal">Bahasan gabungan kitab-kitab sirah tidak terbaca.</p>';
  const sims = (info.simulasi || []).filter(adaSim).map(id => `<a class="tombol utama" href="#simulasi-${E(id)}">Buka simulasi ${E(namaSim(id))}</a>`).join('');
  const t = tahapBab(n);
  isi.innerHTML = `<div class="lebar bab-v6" data-bab="${n}">${jejak([['beranda', 'Beranda'], ['baca', 'Baca'], [j.id, j.nama], [null, 'Bab ' + n]])}
    <header class="kepala-bab"><p class="lbl">${E(j.nama)} · Bab ${E(n)}${t ? ` · <a href="#jalur/${E(t.id)}">${E(t.nama)}</a>` : ''}</p><h1 class="h1">${T(info.nama)}</h1>
    <p class="status">${nar ? `<a href="#bab-${n}/narasi">Baca narasi bab ini</a>` : 'Bahan dari kitab, belum narasi.'}</p>${sims ? `<div class="aksi">${sims}</div>` : ''}</header>
    <div class="lapis-bar" role="tablist" aria-label="Lapisan bab">${LAPIS.filter(l => nar || l[0] !== 'narasi').map(([id, nm]) => `<a role="tab" href="#bab-${n}/${id}" data-lapis="${id}" aria-selected="false"${KOSONG_L.has(id) ? ' class="kosong-l" title="Belum ada untuk bab ini"' : ''}>${E(nm)}${id === 'pelajaran' && T0.some(x => (x.pelajaran || []).length) ? ` <span class="bdg">${T0.reduce((s, x) => s + (x.pelajaran || []).length, 0)}</span>` : ''}</a>`).join('')}</div>
    <div class="bab-tata">
      <nav class="toc" aria-label="Isi lapisan"><details${matchMedia('(min-width: 901px)').matches ? ' open' : ''}><summary>Isi Lapisan</summary><ol></ol></details></nav>
      <article class="bab">${LAPIS.filter(l => l[0] !== 'semua' && (nar || l[0] !== 'narasi')).map(([id, nm]) => `<div class="panel" id="L-${id}" data-lapis="${id}" role="tabpanel"><h2 class="panel-j">${E(nm)}</h2>${panel[id]}</div>`).join('')}</article>
    </div>
    <nav class="sebelah">${seb ? `<a href="#bab-${seb}">‹ Bab ${seb}. ${T(babIndex[seb].nama)}</a>` : '<a href="#pembukaan">‹ Pembukaan</a>'}${ber ? `<a href="#bab-${ber}">Bab ${ber}. ${T(babIndex[ber].nama)} ›</a>` : '<a href="#penutup">Penutup ›</a>'}</nav>
  </div>`;
  const sw = $('L-pelajaran').querySelector('.plj-w');
  if (sw) sw.innerHTML = sw.innerHTML.replace('@@SARING@@', saringTema(sw));
  pasangSaring($('L-pelajaran'));
  isi.querySelector('.toc').addEventListener('click', e => {
    const b = e.target.closest('button[data-ke]');
    if (b) document.getElementById(b.dataset.ke).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  babKini = n;
  if (lapis === 'narasi' && !nar) lapis = 'sekilas';
  pilihLapis(lapis, false);
  scrollTo(0, 0);
}
function pilihLapis(lapis, gulir) {
  const root = isi.querySelector('.bab-v6'); if (!root) return;
  const n = +root.dataset.bab;
  if (lapis !== 'semua' && !root.querySelector(`.panel[data-lapis="${lapis}"]`)) lapis = 'sekilas';
  root.dataset.lapis = lapis;
  root.querySelectorAll('.lapis-bar a').forEach(a => a.setAttribute('aria-selected', String(a.dataset.lapis === lapis)));
  root.querySelectorAll('.panel').forEach(p => { p.hidden = lapis !== 'semua' && p.dataset.lapis !== lapis; });
  const aktif = root.querySelector(`.lapis-bar a[data-lapis="${lapis}"]`);
  if (aktif) aktif.scrollIntoView({ block: 'nearest', inline: 'center' });
  // Daftar isi mengikuti lapisan yang tampil
  const secs = [...root.querySelectorAll('.panel:not([hidden]) section.bag')].filter(s => s.querySelector(':scope > h2, :scope > h3'));
  root.querySelector('.toc ol').innerHTML = secs.map(s => { const h = s.querySelector(':scope > h2, :scope > h3'), c = h.cloneNode(true); c.querySelectorAll('.tg').forEach(x => x.remove()); c.querySelectorAll('.kd').forEach(x => x.append(' ')); return `<li class="${h.tagName === 'H3' ? 'l3' : 'l2'}"><button data-ke="${s.id}">${E(c.textContent.replace(/\s+/g, ' ').trim())}</button></li>`; }).join('') || '<li class="lbl">Lapisan ini tidak berbagian.</li>';
  root.querySelector('.toc').hidden = secs.length < 2 || lapis === 'sekilas';
  try { localStorage.setItem('quthuf-terakhir', JSON.stringify({ bab: n, lapis, nama: babIndex[n].nama, waktu: Date.now(), v: 8 })); } catch (e) {}
  if (gulir) { const bar = root.querySelector('.lapis-bar'); if (bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' }); }
}

/* ---------- Simulasi ---------- */
function halamanSimulasi() {
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Simulasi']])}
    <h1 class="h1">Simulasi</h1>
    <p class="status">Tujuh belas simulasi bergerak: enam belas peperangan dan ekspedisi, serta hijrah dari Habasyah sampai Masjid Nabawi. Semua denah skematis dengan atas = utara; denah per kejadian tetap bisa dibuka dari halaman tiap simulasi.</p>
    <ol class="daftar-bab">${simMenu.map(liSim).join('')}</ol>
  </div>`;
}

let simTimer = null;
const simStop = () => { clearTimeout(simTimer); simTimer = null; const c = $('s-c'); if (c) c.textContent = 'Putar'; };
const SIM_ADA = ['badar', 'qainuqa-sawiq', 'uhud', 'raji-maunah', 'bani-nadhir', 'khandaq', 'quraizhah', 'muraisi', 'hudaibiyah', 'khaibar', 'mutah', 'fathu-makkah', 'hunain', 'thaif', 'tabuk', 'salasil-usamah', 'hijrah'];
const adaSim = id => SIM_ADA.includes(id);
const liSim = s => adaSim(s.id)
  ? `<li><a href="#simulasi-${E(s.id)}"><span class="no">Bab ${E(s.bab)}</span><span class="nm">${E(s.nama)}</span><span class="tg">${E(s.jumlah_kejadian)} kejadian</span></a></li>`
  : `<li><div class="mati"><span class="no">Bab ${E(s.bab)}</span><span class="nm">${E(s.nama)}</span><span class="tg abu">Belum ada</span></div></li>`;
/* v7.1: simulasi bergerak (titik pasukan, panji, papan angka). Denah per kejadian tetap bisa dibuka. */
let simDenah = false;
function halamanSimHidup(id) {
  const p = S['sim_' + id].perang;
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['peristiwa/simulasi', 'Simulasi'], [null, p.nama]])}
    <header class="kepala-sim"><h1 class="h1">${E(p.nama)}</h1><p class="lbl">${E(p.waktu)} · ${(PETA.kisah[id] || [p.bab]).map(b => `<a href="#bab-${E(b)}">Bab ${E(b)}</a>`).join(' dan ')} · ${p.adegan.length} kejadian · versi bergerak</p>
    <p><button type="button" class="tombol" id="s-denah">Lihat denah per kejadian</button></p></header>
    <div id="s-gerak" class="sh-akar"></div></div>`;
  $('s-denah').onclick = () => { simStop(); simDenah = true; halamanSim(id); };
  window.SimHidup.mulai($('s-gerak'), p, { bingkai: innerWidth > 900 ? 'lebar' : 'tegak' });
}
async function halamanSim(id) {
  const hash = '#simulasi-' + id, kunci = 'sim_' + id;
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat simulasi…</p></div>`;
  try { await muat(kunci); } catch (e) { return gagalMuat(e); }
  if (location.hash !== hash) return;
  if (!simDenah) return halamanSimHidup(id);
  const D = S[kunci], p = D.perang, K = D.skala_ikon_unit;
  const kompasPeta = k => (p.peta[k].kompas || (p.id === 'badar' && KOMPAS[k]) || [170, 12]).slice(0, 2);
  const arahPeta = k => p.peta[k].arah_penyusun || (p.id === 'badar' && ARAH[k]) || 'Atas = utara.';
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
      + (([tx, ty, ta]) => `<text x="${tx}" y="${ty}" text-anchor="${ta}" font-size="2.6" font-style="italic" fill="#6d5a37">denah skematis</text>`)(m.teks_denah || [176, 116, 'end'])
      + kompas(kompasPeta(A().peta));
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
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['peristiwa/simulasi', 'Simulasi'], [null, p.nama]])}
    <header class="kepala-sim"><h1 class="h1">${E(p.nama)}</h1><p class="lbl">${E(p.waktu)} · <a href="#bab-${E(p.bab)}">Bab ${E(p.bab)}</a> · ${p.adegan.length} kejadian · denah skematis</p><p><button type="button" class="tombol" id="s-hidup">Lihat versi bergerak</button></p></header>
    <div class="sim">
      <section class="sim-peta"><div class="pj" id="s-pj"></div><div class="peta"><svg id="s-s" viewBox="0 0 180 120" role="img"></svg></div>
        <div class="kendali"><button id="s-a">Sebelumnya</button><button id="s-b">Berikutnya</button><button id="s-c">Putar</button><span id="s-h"></span></div>
        <ol class="panah" id="s-p"></ol><div class="lgd" id="s-l"></div></section>
      <section class="sim-kisah" id="s-d" aria-live="polite"></section>
      <section class="sim-daftar"><h2>Daftar kejadian</h2><div id="s-dk"></div></section>
    </div></div>`;
  $('s-hidup').onclick = () => { simDenah = false; halamanSim(id); };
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
      + `<div class="cttn"><b>Denah skematis, bukan peta berskala.</b> Atas = utara. Pohon, batu, dan gundukan pasir hanya hiasan.</div>`;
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
  document.onkeydown = e => { if (location.hash !== hash || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') { simStop(); ke(t + 1); } if (e.key === 'ArrowLeft') { simStop(); ke(t - 1); } };
  g();
  scrollTo(0, 0);
}

/* ---------- Pintu masuk (v6.0) ---------- */
const PINTU = [
  ['baca', 'Baca per Jilid', 'Delapan jilid, 93 bab, Pembukaan, dan Penutup. Setiap bab punya delapan lapisan.', 'buku'],
  ['jalur', 'Jalur Tahapan', 'Sirah per periode dan tahapan dakwah.', 'jalur'],
  ['peristiwa', 'Peristiwa dan Peta', 'Garis waktu per tahun, peperangan, rute perjalanan, dan simulasi.', 'peta'],
  ['tokoh', 'Tokoh dan Tempat', 'Kartu tokoh dan tempat dengan nama Arab berharakat dan rujukan.', 'orang'],
  ['pelajaran', 'Pelajaran dan Fiqh', 'Butir pelajaran yang dihimpun dari kitab-kitab sirah, dikelompokkan per tema.', 'lampu'],
  ['sumber', 'Perbandingan Sumber', 'Daftar pustaka, daftar istilah, perbedaan riwayat, dan kutipan Arab.', 'rak']
];
const IKON = {
  buku: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5zM13 4h5.5c.8 0 1.5.7 1.5 1.5v12c0 .8-.7 1.5-1.5 1.5H13z"/>',
  jalur: '<circle cx="5" cy="18" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="19" cy="15" r="2"/><path d="M6.5 16.5 10.5 7.5M13.5 7.5l4 6"/>',
  peta: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  orang: '<circle cx="9" cy="8" r="3"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17" cy="9" r="2.3"/><path d="M15.5 14.2c2.8-.4 4.9 1.2 5.5 4.8"/>',
  lampu: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.2h5.2c0-.9.4-1.7 1-2.2A6 6 0 0 0 12 3z"/>',
  rak: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.5 4.5l3.8 1-3.9 14.5-3.8-1z"/>',
  cari: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'
};
const ikon = (n, c = '') => `<svg class="ikn ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IKON[n] || ''}</svg>`;
const kartuPintu = ([h, n, k, i]) => `<a class="pintu" href="#${h}">${ikon(i)}<b>${E(n)}</b><span>${E(k)}</span></a>`;
const terakhir = () => { try { return JSON.parse(localStorage.getItem('quthuf-terakhir') || 'null'); } catch (e) { return null; } };
const NAMA_LAPIS = id => (LAPIS.find(l => l[0] === id) || [, 'Sekilas'])[1];
// Nama jilid di bahan lama (5A, 5B, 6, 7) ke nomor jilid aplikasi.
// v8: jilid lama yang seluruh babnya pindah ke satu jilid v8. Jilid lain tidak ditulis karena babnya tersebar.
const JILID8 = j => ({ 'Jilid 1': 'Jilid 1', 'Jilid 3': 'Jilid 3', 'Jilid 6': 'Jilid 7', 'Jilid 7': 'Jilid 8' })[j] || '';
const JILID_BARU = { 'Jilid 1': 'Jilid 1', 'Jilid 2': 'Jilid 2', 'Jilid 3': 'Jilid 3', 'Jilid 4': 'Jilid 4', 'Jilid 5A': 'Jilid 5', 'Jilid 5B': 'Jilid 6', 'Jilid 6': 'Jilid 7', 'Jilid 7': 'Jilid 8' };

function halamanJelajah() {
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Jelajah']])}
    <h1 class="h1">Jelajah Sirah</h1><p class="lbl">Enam pintu masuk.</p>
    <div class="pintu-grid">${PINTU.map(kartuPintu).join('')}</div>
    <h2 class="judul-bagian">Daftar Data</h2>
    <ul class="daftar-bab">${[['peristiwa/waktu', 'Garis Waktu', 'Peristiwa per tahun dengan tanggal bila disebut'], ['peristiwa/rute', 'Rute Perjalanan', 'Urutan tempat singgah menurut kitab'], ['peristiwa/simulasi', 'Simulasi', '16 peperangan dan ekspedisi, serta hijrah'], ['istilah', 'Daftar Istilah', 'Makna istilah dari naskah, dengan tautan ke babnya'], ...MENU_LAIN.filter(([h]) => h !== 'kitab-tambahan')].map(([h, n, k]) => `<li><a href="#${h}"><span class="nm"><b>${E(n)}</b><br><small>${E(k)}</small></span></a></li>`).join('')}</ul></div>`;
}

function halamanBaca() {
  const t = terakhir();
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Baca per Jilid']])}
    <h1 class="h1">Baca per Jilid</h1>
    ${t && babIndex[t.bab] ? `<a class="lanjut" href="#bab-${t.bab}/${E(t.lapis)}">${ikon('buku')}<span><small>Lanjutkan membaca</small><b>Bab ${t.bab}. ${T(babIndex[t.bab].nama)}</b><small>Lapisan ${E(NAMA_LAPIS(t.lapis))}</small></span><i>›</i></a>` : ''}
    <div class="jilid-grid v6"><a class="jilid" href="#pembukaan"><b>Pembukaan</b><span>Muqaddimah, doa, makna, dan metode</span><small>Halaman pengantar penyusun</small></a>
    ${jilidList.map(j => { const a = j.anak[0], z = j.anak[j.anak.length - 1]; return `<a class="jilid" href="#${j.id}"><b>${E(j.nama)}</b><span>${T(j.judul)}</span><small>Bab ${a.bab}–${z.bab} · ${j.anak.length} bab${j.anak.some(b => b.ada_simulasi) ? ' · ada simulasi' : ''}</small></a>`; }).join('')}
    <a class="jilid" href="#penutup"><b>Penutup</b><span>Akhir kitab dan cara kitab ini disusun</span><small>Sesudah Bab 93</small></a></div>
    <p><a href="#jilid">Lihat jalur jilid bergambar di beranda</a></p>
  </div>`;
}

async function halamanJalur(pilih) {
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat Jalur Tahapan…</p></div>`;
  try { await Promise.all([muat('jalur'), muat('kisah_perang')]); } catch (e) { return gagalMuat(e); }
  if (!/^#jalur/.test(location.hash)) return;
  const D = S.jalur, J = D.tahap;
  const per = kelompok(J, x => x.periode);
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Jalur Tahapan']])}
    <h1 class="h1">Jalur Tahapan</h1>
    <ol class="tahap-bar">${J.map((t, i) => `<li><a href="#jalur/${E(t.id)}" data-t="${E(t.id)}"><span class="tn">${i + 1}</span><span>${E(t.nama.replace(/^Tahapan \d+: /, ''))}</span></a></li>`).join('')}</ol>
    ${per.map(([p, ts]) => `<section class="periode"><h2 class="judul-bagian">${E(p)}</h2>${ts.map(t => {
      const sims = [...new Set(t.daftar_bab.flatMap(b => (babIndex[b] && babIndex[b].simulasi) || []))];
      const perang = (S.kisah_perang || []).filter(k => babKisah(k).some(b => t.daftar_bab.includes(b)));
      return `<article class="tahap-k" id="t-${E(t.id)}"><header><p class="lbl">${E(t.waktu)}</p><h3>${E(t.nama)}</h3></header>
        ${t.ciri.length ? `<ul class="ciri">${t.ciri.map(c => `<li>${T(c.teks)}</li>`).join('')}</ul>` : ''}
        <p class="lbl-k">${t.daftar_bab.length} bab${perang.length ? ` · ${perang.length} peperangan dengan kisah per adegan` : ''}${sims.length ? ` · ${sims.length} simulasi` : ''}</p>
        <ol class="daftar-bab rapat">${t.daftar_bab.map(b => babIndex[b] ? `<li><a href="#bab-${b}"><span class="no">Bab ${b}</span><span class="nm">${T(babIndex[b].nama)}</span>${babIndex[b].ada_simulasi ? '<span class="tg">Simulasi</span>' : ''}</a></li>` : '').join('')}</ol></article>`;
    }).join('')}</section>`).join('')}
    </div>`;
  const el = pilih && $('t-' + pilih);
  isi.querySelectorAll('.tahap-bar a').forEach(a => a.setAttribute('aria-current', String(a.dataset.t === pilih)));
  if (el) el.scrollIntoView({ block: 'start' }); else scrollTo(0, 0);
}

// Masa sebuah peristiwa dari tanggalnya; bila tanpa tahun Hijriah, dari jilidnya.
const masaPeristiwa = x => {
  const m = String(x.tanggal_hijriah || '').match(/(\d+)\s*H\b/);
  if (m) return +m[1];
  const j = JILID_BARU[x.jilid] || x.jilid;
  if (/kenabian|bi'tsah|hijrah|nubuwah|Musim haji/i.test(x.tanggal_hijriah || '') || j === 'Jilid 3') return 0;
  if (j === 'Jilid 1' || j === 'Jilid 2') return -1;
  return null;
};
const NAMA_MASA = m => m === -1 ? 'Sebelum kenabian' : m === 0 ? 'Masa Makkah' : m == null ? 'Tanpa tahun' : m + ' H';
async function halamanPeristiwa(tab) {
  tab = ['waktu', 'perang', 'rute', 'simulasi'].includes(tab) ? tab : 'waktu';
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat Peristiwa dan Peta…</p></div>`;
  try { await Promise.all(['peristiwa', 'rute', 'kisah_perang'].map(muat)); } catch (e) { return gagalMuat(e); }
  if (!/^#peristiwa/.test(location.hash)) return;
  const P = S.peristiwa, masa = [...new Set(P.map(masaPeristiwa))].sort((a, b) => (a ?? 99) - (b ?? 99));
  const TABS = [['waktu', 'Garis Waktu'], ['perang', 'Peperangan'], ['rute', 'Rute Perjalanan'], ['simulasi', 'Simulasi dan Denah']];
  let badan = '';
  if (tab === 'waktu') badan = `<div class="chip-l" id="masa">${['semua', ...masa].map(m => `<button class="chip" aria-pressed="${m === 'semua'}" data-m="${m}">${m === 'semua' ? 'Semua' : E(NAMA_MASA(m))}</button>`).join('')}</div>
    <ol class="garis">${P.map(x => { const m = masaPeristiwa(x); return `<li data-m="${m}"><span class="titik"></span><article class="kartu"><p class="lbl">${E(NAMA_MASA(m))}${x.tanggal_hijriah || x.tanggal_masehi ? ' · ' + T([x.tanggal_hijriah, x.tanggal_masehi].filter(Boolean).join(' / ')) : ''}${x.tempat ? ' · ' + T(x.tempat) : ''}${JILID8(x.jilid) ? ' · ' + E(JILID8(x.jilid)) : ''}</p><h3>${T(x.judul)}</h3>${baris('Perbedaan riwayat', x.catatan_perbedaan)}${x.rujukan ? `<p class="ruj">Rujukan: ${T(x.rujukan)}</p>` : ''}</article></li>`; }).join('')}</ol>`;
  if (tab === 'perang') badan = `<p class="lbl">${S.kisah_perang.length} peperangan dan pengiriman pasukan yang punya kisah per adegan.</p>
    <div class="perang-grid">${[...S.kisah_perang].map(p => ({ ...p, b8: babKisah(p) })).sort((a, b) => a.b8[0] - b.b8[0]).map(p => `<div class="kartu-p"><a href="#bab-${p.b8[0]}/kisah"><small>Bab ${daftarNo(p.b8)}${p.waktu ? ' · ' + T(p.waktu) : ''}</small><b>${T(p.nama)}</b><span>${p.adegan.length} adegan · ${p.adegan.reduce((s, a) => s + (a.kisah || []).filter(k => k.sumber === 'kajian').length + (a.penjelasan || []).filter(k => k.sumber === 'kajian').length, 0)} Tambahan Keterangan</span></a>${adaSim(p.id) ? `<a class="tg sim-l" href="#simulasi-${E(p.id)}">Simulasi ›</a>` : ''}</div>`).join('')}</div>`;
  if (tab === 'rute') badan = `<div class="data-l">${RENDER.rute(S.rute)}</div>`;
  if (tab === 'simulasi') badan = `<p class="lbl">Denah bergerak skematis, atas = utara.</p>
    <ol class="daftar-bab">${simMenu.map(liSim).join('')}</ol>`;
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Peristiwa dan Peta']])}
    <h1 class="h1">Peristiwa dan Peta</h1>
    <div class="lapis-bar" role="tablist">${TABS.map(([id, nm]) => `<a role="tab" href="#peristiwa/${id}" aria-selected="${id === tab}">${E(nm)}</a>`).join('')}</div>
    ${badan}</div>`;
  const ml = $('masa');
  if (ml) ml.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    ml.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
    isi.querySelectorAll('.garis > li').forEach(li => { li.hidden = b.dataset.m !== 'semua' && li.dataset.m !== b.dataset.m; });
  });
}

const BERKAS_GABUNGAN = () => BERKAS_BAB().map(b => b.replace(/^bab_/, 'gabungan_'));
async function semuaTambahan() { await Promise.all(BERKAS_GABUNGAN().map(muat)); return BERKAS_GABUNGAN().flatMap(b => S[b] || []); }

async function halamanPelajaran() {
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat butir pelajaran…</p></div>`;
  let xs; try { xs = await semuaTambahan(); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#pelajaran') return;
  const butir = xs.flatMap(x => (x.pelajaran || []).map(r => ({ r, bab: x.bab }))).sort((a, b) => a.bab - b.bab);
  const hit = {}; butir.forEach(({ r }) => { const t = (r.tema || [])[0] || 'metode'; hit[t] = (hit[t] || 0) + 1; });
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Pelajaran dan Fiqh']])}
    <h1 class="h1">Pelajaran dan Fiqh</h1>
    <p class="lbl">${butir.length} butir pelajaran yang dihimpun dari kitab-kitab sirah, dikelompokkan per tema.</p>
    <div class="tema-grid">${Object.keys(TEMA).filter(t => hit[t]).map(t => `<button class="tema-k" data-tema="${t}" aria-pressed="false"><b>${E(TEMA[t])}</b><span>${hit[t]} butir</span></button>`).join('')}</div>
    <div class="cari"><label for="cari">Cari</label><input id="cari" type="search" autocomplete="off" placeholder="Ketik kata, misalnya ghanimah, musyawarah, sabar"><span id="jml"></span></div>
    <ul class="plj-l besar">${butir.map(({ r, bab }) => butirPelajaran(r, bab)).join('')}</ul></div>`;
  const li = [...isi.querySelectorAll('.plj')].map(el => [el, RINGKAS(el.textContent)]);
  let tema = '';
  const saring = () => {
    const cocok = saringKata($('cari').value.trim()); let n = 0;
    li.forEach(([el, t]) => { const ok = (!tema || el.dataset.tema === tema) && cocok(t); el.hidden = !ok; if (ok) n++; });
    $('jml').textContent = n + ' butir';
  };
  isi.querySelector('.tema-grid').addEventListener('click', e => {
    const b = e.target.closest('.tema-k'); if (!b) return;
    tema = tema === b.dataset.tema ? '' : b.dataset.tema;
    isi.querySelectorAll('.tema-k').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.tema === tema)));
    saring();
  });
  $('cari').addEventListener('input', saring); saring();
}

function halamanSumber() {
  const L = [
    ['pustaka', 'Daftar Pustaka', 'Kitab-kitab Arab klasik dari Maktabah Syamilah yang menjadi bahan aplikasi.', 'rak'],
    ['istilah', 'Daftar Istilah', 'Makna istilah yang sering muncul, dengan tautan ke bab tempat ia dijelaskan.', 'buku'],
    ['perbedaan', 'Perbedaan Riwayat', 'Semua versi riwayat per bab, tanpa memilih salah satu.', 'jalur'],
    ['kutipan', 'Kutipan Arab dan Terjemahan', 'Teks Arab berharakat dari kitab dengan terjemahan penyusun.', 'lampu']
  ];
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Perbandingan Sumber']])}
    <h1 class="h1">Perbandingan Sumber</h1><p class="lbl">Dari mana setiap kalimat berasal, dan bagaimana kitab-kitab berbeda.</p>
    <div class="pintu-grid">${L.map(kartuPintu).join('')}</div>
    <h2 class="judul-bagian">Label Sumber</h2>
    <div class="scroll"><table><thead><tr><th>Label</th><th>Dipakai untuk</th><th>Contoh rujukan</th></tr></thead><tbody>
      <tr><td><b>Kitab</b></td><td>Kitab Arab klasik dari Maktabah Syamilah</td><td>Ibnu Hisyam, 1/612 (Shamela ID: 23833)</td></tr>
      <tr><td><span class="tg abu">Kitab Terjemahan</span></td><td>Kitab sirah berbahasa Indonesia; isinya dilebur dalam Pokok Kisah dan Pelajaran, dan namanya disebut hanya pada kutipan langsung dan perbedaan riwayat</td><td>(Ar-Rahiq al-Makhtum, hlm. 233)</td></tr>
      <tr><td><span class="kj-l">Tambahan Keterangan</span></td><td>Rincian dari transkrip kajian</td><td>Nomor seri kajian</td></tr>
      <tr><td><b>Catatan Penyusun</b></td><td>Catatan penyusun aplikasi (bahan kurang, teks janggal, pengelompokan)</td><td>Tanpa rujukan, selalu ditandai</td></tr>
    </tbody></table></div></div>`;
}

async function halamanKitab(kitab) {
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat ${E(PENDEK[kitab])}…</p></div>`;
  let xs; try { xs = await semuaTambahan(); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#kitab-' + kitab) return;
  const k = infoKitab(kitab);
  const ent = xs.filter(x => x.kitab === kitab).map(x => ({ x, p: Math.min(...[...(x.ringkasan || []), ...(x.pelajaran || [])].map(r => pg(r.hlm)).filter(Boolean), 9999) })).sort((a, b) => a.p - b.p);
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], ['sumber', 'Perbandingan Sumber'], [null, k.pendek]])}
    <h1 class="h1">${E(k.pendek)}</h1><p class="lbl">${E(k.penulis || '')}. ${E(k.edisi)}</p>
    <aside class="cat">Pokok isi kitab ini disusun menurut urutan halaman kitabnya, dikelompokkan per bab aplikasi. Isinya parafrase penyusun, bukan salinan teks kitab.</aside>
    <div class="cari"><label for="cari">Cari</label><input id="cari" type="search" autocomplete="off" placeholder="Ketik nama, tempat, atau kata"><span id="jml"></span></div>
    ${ent.map(({ x }) => `<section class="grup kitab-b"><h2><span class="ruj">Hlm. ${E(x.halaman)}</span> ${babLinks(x)}</h2>
      ${(x.ringkasan || []).length ? `<ol class="tmb-l">${x.ringkasan.map(r => `<li class="kartu-i">${T(r.teks)}${hlm(r.hlm)}</li>`).join('')}</ol>` : ''}
      ${(x.pelajaran || []).length ? `<h3>Pelajaran</h3><ul class="tmb-l">${x.pelajaran.map(r => `<li class="kartu-i">${T(r.teks)}${hlm(r.hlm)}</li>`).join('')}</ul>` : ''}</section>`).join('')}</div>`;
  const li = [...isi.querySelectorAll('.kartu-i')].map(el => [el, RINGKAS(el.textContent)]);
  $('jml').textContent = li.length + ' butir';
  $('cari').addEventListener('input', e => {
    const cocok = saringKata(e.target.value.trim()); let n = 0;
    li.forEach(([el, t]) => { const ok = cocok(t); el.hidden = !ok; if (ok) n++; });
    isi.querySelectorAll('.kitab-b').forEach(g => { g.hidden = !g.querySelector('.kartu-i:not([hidden])'); });
    $('jml').textContent = n + ' butir';
  });
}

/* ---------- Pencarian semua isi ---------- */
let INDEKS = null;
const teksBlok = b => [b.teks, ...(b.butir || []), ...(b.kolom || []), ...((b.baris || []).flat())].filter(Boolean).join(' ');
async function bangunIndeks() {
  if (INDEKS) return INDEKS;
  const berkas = BERKAS_BAB();
  await Promise.all([...berkas, ...Object.values(NARASI), 'tokoh', 'tempat', 'peristiwa', 'kutipan_arab', 'kisah_perang'].map(muat));
  const xs = await semuaTambahan();
  const I = [];
  berkas.forEach(f => (S[f] || []).forEach(b => {
    const L = {}; let kini = 'data';
    b.bagian.forEach(g => { if (g.level <= 2) kini = LAPIS_JENIS[g.jenis] || 'data'; I.push({ j: 'Bab', h: `#bab-${b.bab}/${kini}`, t: `Bab ${b.bab}. ${babIndex[b.bab] ? babIndex[b.bab].nama : JK(b.judul)} · ${JK(g.judul)}`, s: [g.judul, ...(g.blok || []).map(teksBlok), ...((g.tahap || []).flatMap(t => [t.judul, ...(t.isi || []).map(teksBlok)]))].join(' ') }); });
  }));
  Object.values(NARASI).forEach(f => Object.entries((S[f] || {}).bab || {}).forEach(([n, b]) => {
    const d = document.createElement('div'); d.innerHTML = b.html;
    d.querySelectorAll('section').forEach(sec => { const h = sec.querySelector('h2'); I.push({ j: 'Narasi', h: `#bab-${n}/narasi`, t: `Bab ${n}. ${b.judul}${h ? ' · ' + h.textContent : ''}`, s: sec.textContent }); });
  }));
  xs.forEach(x => {
    (x.pokok || []).forEach(g => (g.butir || []).forEach(b => I.push({ j: 'Pokok kisah', h: `#bab-${x.bab}/kisah`, t: `Bab ${x.bab} · ${g.judul}`, s: b })));
    (x.pelajaran || []).forEach(r => I.push({ j: 'Pelajaran', h: `#bab-${x.bab}/pelajaran`, t: `Pelajaran · Bab ${x.bab}`, s: r.teks }));
  });
  (S.kisah_perang || []).forEach(p => p.adegan.forEach(a => I.push({ j: 'Kisah perang', h: `#bab-${p.bab}/kisah`, t: `${p.nama} · Adegan ${a.no}. ${a.judul}`, s: [a.judul, ...(a.kisah || []).map(k => k.teks), ...(a.penjelasan || []).map(k => k.teks)].join(' ') })));
  S.tokoh.forEach(t => I.push({ j: 'Tokoh', h: '#tokoh', t: t.nama, s: [t.nama, t.nama_arab_berharakat, ...(t.entri || []).flatMap(e => [e.nasab, e.kabilah, e.peran_singkat])].filter(Boolean).join(' ') }));
  S.tempat.forEach(t => I.push({ j: 'Tempat', h: '#tempat', t: t.nama, s: [t.nama, t.nama_arab_berharakat, ...(t.entri || []).map(e => e.keterangan_lokasi_menurut_kitab)].filter(Boolean).join(' ') }));
  S.peristiwa.forEach(x => I.push({ j: 'Peristiwa', h: '#peristiwa/waktu', t: x.judul, s: [x.judul, x.tanggal_hijriah, x.tempat, x.catatan_perbedaan].filter(Boolean).join(' ') }));
  S.kutipan_arab.forEach(x => I.push({ j: 'Kutipan Arab', h: `#bab-${x.bab}/data`, t: `Bab ${x.bab} · ${x.kode} ${x.keterangan || ''}`, s: [x.keterangan, x.arab, x.terjemahan].filter(Boolean).join(' ') }));
  I.forEach((e, no) => { e.no = no; e.kj = kataKata(e.t, 1).map(k => k[0]); e.k = [...e.kj, ...kataKata(e.s, 1).map(k => k[0])]; });
  return (INDEKS = I);
}
/* Mesin cari v7.2: dicocokkan per kata, bukan potongan huruf di tengah kata.
   Latin: huruf kecil, tanda baca dan 'ain/hamzah (' ‘ ’ ʿ ʾ) dibuang, huruf bertanda (ā, ī) disamakan, ejaan transliterasi disamakan
   (sy/sh/ts → s, th → t, dh → d, dz/zh → z, kh → k, gh → g, q → k, oe/o → u, huruf ganda → satu, h di akhir kata dibuang).
   Arab: harakat dan tatwil dibuang, أ إ آ ٱ → ا, ى → ي, ة di akhir kata boleh ditulis ه, awalan و ف ب ك ل dan ال dilepas.
   Tingkat cocok: 3 = kata sama; 2,5 = kata sama dengan akhiran idafah (mis. 'Udwah → 'Udwatud); 1 = awal kata (dipakai bila tidak ada
   yang sama persis); 0,5 = ejaan mirip satu-dua huruf (dipakai hanya bila tidak ada hasil lain, dan diberi keterangan). */
const HR = '\u0621-\u064A\u0671-\u06D3\u06FA-\u06FF';
const KATA_RE = new RegExp(`[A-Za-z\\u00C0-\\u024F\\u1E00-\\u1EFF'‘’ʼʿʾ\`\\u0300-\\u036f]+|[${HR}\\u064B-\\u065F\\u0670\\u0640]+|[0-9]+`, 'g');
const AKHIRAN = /^(nya|lah|kah|pun|ku|mu)$/;
const lipatLatin = w => {
  let x = w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'‘’ʼʿʾ`]/g, '');
  x = x.replace(/oe/g, 'u').replace(/o/g, 'u').replace(/sy|sh|ts/g, 's').replace(/th/g, 't').replace(/dh/g, 'd').replace(/dz|zh/g, 'z')
       .replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/q/g, 'k').replace(/(.)\1+/g, '$1');
  return x.length > 2 ? x.replace(/([aiu])h$/, '$1') : x;
};
const lipatArab = w => {
  let x = w.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي');
  if (x.length > 3) x = x.replace(/^[وف](?=.{3})/, '');
  if (x.length > 3) x = x.replace(/^لل(?=.{2})/, 'ال').replace(/^[بكل](?=ال.{2})/, '');
  if (x.length > 4) x = x.replace(/^ال(?=.{2})/, '');
  return x;
};
const ARAB1 = new RegExp(`[${HR}]`);
const lipat = w => ARAB1.test(w) ? lipatArab(w) : lipatLatin(w);
// Pecah teks jadi kata beserta letaknya, supaya sorotan tepat di teks asli.
const ASLI = new Map(); // bentuk lipatan → ejaan asli pertama di teks (untuk keterangan ejaan mirip)
const kataKata = (s, catat) => { const r = []; String(s || '').replace(KATA_RE, (m, i) => { const f = lipat(m); if (f) { r.push([f, i, i + m.length]); if (catat && !ASLI.has(f)) ASLI.set(f, m.replace(/^['‘’ʼʿʾ`]+|['‘’ʼʿʾ`]+$/g, '')); } return m; }); return r; };
const CARI_N = s => kataKata(s).map(k => k[0]).join(' ');
const RINGKAS = CARI_N;
// Jarak ejaan (Damerau sederhana), berhenti bila sudah melewati batas.
const jarak = (a, b, maks) => {
  if (Math.abs(a.length - b.length) > maks) return maks + 1;
  let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let kecil = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
      c.push(v); if (v < kecil) kecil = v;
    }
    if (kecil > maks) return maks + 1;
    p2 = p; p = c;
  }
  return p[b.length];
};
// Nilai satu kata teks (w) terhadap satu kata cari (q).
const nilaiKata = (w, q, longgar) => {
  if (w === q) return 3;
  const arab = ARAB1.test(q);
  if (arab && w.replace(/ة$/, 'ه') === q.replace(/ة$/, 'ه')) return 3;
  if (w.startsWith(q)) {
    const sisa = w.slice(q.length);
    if (arab ? /^(ه|ها|هم|هما|كم|نا|ي|ك)$/.test(sisa) : AKHIRAN.test(sisa)) return 3;
  }
  if (!arab) {
    const akar = /a$/.test(q) ? q : /at$/.test(q) ? q.slice(0, -1) : null; // ta marbuthah: 'udwah, 'udwat → 'udwatud, 'udwatul
    if (akar && akar.length >= 3 && w.startsWith(akar) && /^t[uia]?[a-z]{0,2}$/.test(w.slice(akar.length))) return 2.5;
  }
  if (q.length >= 3 && w.startsWith(q)) return 1;
  if (longgar && q.length >= 4) {
    const maks = q.length >= 8 ? 2 : 1;
    const potongan = w.length > q.length ? w.slice(0, q.length) : w;
    if (jarak(potongan, q, maks) <= maks || jarak(w, q, maks) <= maks) { let n = 0; while (n < q.length && w[n] === q[n]) n++; return 0.5 + n / 100; }
  }
  return 0;
};
// Cari di indeks: setiap kata cari harus ada. Kembali: [{e, skor, cocok:Set kata teks}], dan keterangan bila memakai ejaan mirip.
function cariIndeks(I, teks) {
  const qs = [...new Set(kataKata(teks).map(k => k[0]))];
  if (!qs.length) return { r: [], qs, mirip: [] };
  if (!I.kosakata) { const m = new Map(); I.forEach((e, n) => e.k.forEach(w => { let s = m.get(w); if (!s) m.set(w, s = []); if (s[s.length - 1] !== n) s.push(n); })); I.kosakata = m; }
  const V = I.kosakata, mirip = [];
  // Untuk tiap kata cari: kata-kata teks yang cocok dan nilainya, dari tingkat tertinggi yang ada.
  const per = qs.map(q => {
    let cocok = new Map();
    V.forEach((_, w) => { const v = nilaiKata(w, q, false); if (v) cocok.set(w, v); });
    const tinggi = [...cocok.values()].some(v => v >= 2.5);
    if (tinggi) cocok = new Map([...cocok].filter(([, v]) => v >= 2.5));
    if (!cocok.size) {
      V.forEach((_, w) => { const v = nilaiKata(w, q, true); if (v) cocok.set(w, v); });
      // Ejaan mirip: ambil yang awal hurufnya paling panjang sama dengan kata cari.
      const top = Math.max(0, ...cocok.values());
      cocok = new Map([...cocok].filter(([, v]) => v >= top - 0.001));
      if (cocok.size) mirip.push(q);
    }
    return cocok;
  });
  let calon = null;
  per.forEach(c => { const s = new Set(); c.forEach((_, w) => V.get(w).forEach(n => s.add(n))); calon = calon ? new Set([...calon].filter(n => s.has(n))) : s; });
  const r = [...(calon || [])].map(n => {
    const e = I[n]; let skor = 0; const kena = new Set();
    per.forEach(c => { let best = 0, jml = 0; e.k.forEach(w => { const v = c.get(w); if (v) { kena.add(w); jml++; if (v > best) best = v; } }); skor += best * 10 + Math.min(jml, 5); });
    if (per.every(c => e.kj.some(w => c.has(w)))) skor += 15; // kata ada di judul
    if (qs.length > 1) { const urut = e.k.join(' '); if (urut.includes(qs.join(' '))) skor += 20; }
    return { e, skor, kena };
  }).sort((a, b) => b.skor - a.skor || a.e.no - b.e.no);
  return { r, qs, mirip };
}
// Cuplikan di sekitar kata yang cocok, kata itu disorot.
const SOROT = ['\uE000', '\uE001'];
const sorot = (s, kena) => { let o = '', a = 0; kataKata(s).forEach(([f, i, j]) => { if (kena.has(f)) { o += s.slice(a, i) + SOROT[0] + s.slice(i, j) + SOROT[1]; a = j; } }); return o + s.slice(a); };
const potong = (s, kena) => {
  const t = String(s || '').replace(/\s+/g, ' '), k = kataKata(t), x = k.find(([f]) => kena.has(f));
  let a = x ? Math.max(0, x[1] - 80) : 0;
  if (a) { const sp = t.lastIndexOf(' ', x[1] - 60); a = sp > a ? sp + 1 : a; }
  let b = Math.min(t.length, a + 240); if (b < t.length) { const sp = t.indexOf(' ', b); b = sp > 0 && sp < b + 30 ? sp : b; }
  return (a ? '… ' : '') + sorot(t.slice(a, b), kena) + (b < t.length ? ' …' : '');
};
const TM = s => T(s).replace(/\uE000/g, '<mark>').replace(/\uE001/g, '</mark>');
// Saringan untuk halaman daftar (Pelajaran, kitab, Tokoh, Tempat, dan lain-lain): semua kata cari harus ada sebagai kata.
const saringKata = q => {
  const qs = kataKata(q).map(k => k[0]); if (!qs.length) return () => true;
  return t => { const ws = t.split(' '); return qs.every(x => ws.some(w => nilaiKata(w, x, false) >= 1)); };
};
async function halamanCari(awal) {
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Cari']])}
    <h1 class="h1">Cari di Seluruh Isi</h1>
    <div class="cari besar">${ikon('cari')}<input id="cari" type="search" autocomplete="off" placeholder="Nama tokoh, tempat, peristiwa, atau kata" value="${E(awal || '')}" aria-label="Kata yang dicari"><span id="jml"></span></div>
    <div id="hasil"><p class="lbl">Ketik paling sedikit dua huruf. Pencarian mencakup 93 bab, narasi Jilid 1–8, ringkasan kitab terjemahan, kisah perang, tokoh, tempat, peristiwa, dan kutipan Arab beserta terjemahannya.</p></div></div>`;
  const inp = $('cari'); inp.focus();
  $('jml').textContent = 'Menyiapkan…';
  let I; try { I = await bangunIndeks(); } catch (e) { return gagalMuat(e); }
  if (!/^#cari/.test(location.hash)) return;
  $('jml').textContent = I.length.toLocaleString('id') + ' entri siap dicari';
  let tunda;
  const jalan = () => {
    const mentah = inp.value.trim();
    try { history.replaceState(null, '', '#cari' + (mentah ? '/' + encodeURIComponent(mentah) : '')); } catch (e) {}
    if (CARI_N(mentah).replace(/ /g, '').length < 2) { $('hasil').innerHTML = ''; $('jml').textContent = ''; return; }
    const { r, mirip } = cariIndeks(I, mentah);
    const g = kelompok(r, x => x.e.j).sort((a, b) => b[1][0].skor - a[1][0].skor);
    $('jml').textContent = r.length.toLocaleString('id') + ' hasil';
    const ket = mirip.length && r.length ? `<p class="cari-ket">Tidak ada kata yang persis sama. Ditampilkan ejaan yang mirip: ${[...new Set(r.flatMap(x => [...x.kena]).map(w => ASLI.get(w) || w))].slice(0, 8).map(w => `<b>${E(w)}</b>`).join(', ')}.</p>` : '';
    $('hasil').innerHTML = g.length ? ket + g.map(([j, es]) => `<section class="grup"><h2>${E(j)} <span class="lbl">(${es.length})</span></h2><ul class="hasil-l">${es.slice(0, 40).map(x => `<li><a href="${E(x.e.h)}"><b>${TM(sorot(x.e.t, x.kena))}</b><span>${TM(potong(x.e.s, x.kena))}</span></a></li>`).join('')}</ul>${es.length > 40 ? `<p class="lbl">${es.length - 40} hasil lain; tambah kata supaya lebih sempit.</p>` : ''}</section>`).join('') : '<p>Tidak ada yang cocok. Coba ejaan lain atau nama pendek, misalnya Umar, Badar, Khandaq.</p>';
  };
  inp.addEventListener('input', () => { clearTimeout(tunda); tunda = setTimeout(jalan, 160); });
  if (awal) jalan();
}

const babLinks = x => (x.babs && x.babs.length > 1 ? x.babs : [x.bab]).map(babLink).join(' dan ');
const babLink = n => babIndex[n] ? `<a href="#bab-${E(n)}">Bab ${E(n)}. ${T(babIndex[n].nama)}</a>` : `Bab ${E(n)}`;
const tandaHarakat = hs => hs && hs !== 'kitab' ? ` <span class="hp">[harakat: ${E(hs)}]</span>` : '';
const baris = (label, v) => v == null || v === '' ? '' : `<p><span class="lbl-k">${E(label)}:</span> ${T(v)}</p>`;
const kartu = (isi, cls = '') => `<article class="kartu ${cls}">${isi}</article>`;
const urutBab8 = d => d.map((x, i) => [x, i]).sort((a, b) => (a[0].bab - b[0].bab) || (a[1] - b[1])).map(a => a[0]);
const kelompok = (arr, kunci) => { const m = new Map(); arr.forEach(x => { const k = kunci(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return [...m]; };

const RENDER = {
  rute: d => d.map(r => kartu(`<h3>${T(r.judul)}</h3><p class="lbl">${babLinks(r)}${r.lengkap === false ? ' · <b>Bahan mencatat rute ini belum lengkap</b>' : ''}</p>
    <ol class="singgah">${(r.singgah || []).map(s => `<li>${T(s.nama)}${s.catatan ? ` <small>(${T(s.catatan)})</small>` : ''}</li>`).join('')}</ol>
    ${(r.rujukan || []).length ? `<p class="ruj">Rujukan: ${T(r.rujukan.join('; '))}</p>` : ''}`)).join(''),
  peristiwa: d => kelompok(d, x => x.jilid || 'Tanpa jilid').map(([j, xs]) => `<section class="grup"><h2>${E(j)}</h2>${xs.map(x => kartu(`<h3>${T(x.judul)}</h3>
    <p class="lbl">${x.tanggal_hijriah || x.tanggal_masehi ? T([x.tanggal_hijriah, x.tanggal_masehi].filter(Boolean).join(' / ')) : 'Tanggal tidak disebut dalam bahan'}${x.tempat ? ' · ' + T(x.tempat) : ''}</p>
    ${baris('Perbedaan riwayat', x.catatan_perbedaan)}${x.rujukan ? `<p class="ruj">Rujukan: ${T(x.rujukan)}</p>` : ''}`)).join('')}</section>`).join(''),
  tokoh: d => d.map(t => kartu(`<h3>${T(t.nama)}</h3>${t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(t.nama_arab_berharakat)}</p>` : ''}
    ${(t.entri || []).map(e => `<div class="entri">${e.nama_arab_berharakat && e.nama_arab_berharakat !== t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(e.nama_arab_berharakat)}</p>` : ''}${tandaHarakat(e.harakat_sumber)}
      ${baris('Nasab', e.nasab)}${baris('Kabilah', e.kabilah)}${baris('Tahun wafat', e.tahun_wafat)}${baris('Peran', e.peran_singkat)}
      <p class="ruj">${[JILID8(e.jilid) && E(JILID8(e.jilid)), e.rujukan && 'Rujukan: ' + T(e.rujukan)].filter(Boolean).join(' · ')}</p></div>`).join('')}`)).join(''),
  tempat: d => d.map(t => kartu(`<h3>${T(t.nama)}</h3>${t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(t.nama_arab_berharakat)}</p>` : ''}
    ${(t.entri || []).map(e => `<div class="entri">${e.nama_arab_berharakat && e.nama_arab_berharakat !== t.nama_arab_berharakat ? `<p class="arab-k" lang="ar" dir="rtl">${E(e.nama_arab_berharakat)}</p>` : ''}${tandaHarakat(e.harakat_sumber)}
      ${baris('Letak menurut kitab', e.keterangan_lokasi_menurut_kitab)}
      <p class="ruj">${[JILID8(e.jilid) && E(JILID8(e.jilid)), e.rujukan && 'Rujukan: ' + T(e.rujukan)].filter(Boolean).join(' · ')}</p></div>`).join('')}`)).join(''),
  kutipan_arab: d => kelompok(urutBab8(d), x => x.bab).map(([b, xs]) => `<section class="grup"><h2>${babLink(b)}</h2>${xs.map(x => kartu(`<p class="lbl"><b>${E(x.kode)}</b> ${T(x.keterangan)}${tandaHarakat(x.harakat_sumber)}</p>
    <p class="arab" lang="ar" dir="rtl">${E(x.arab)}</p><p>${T(x.terjemahan)}</p><p class="ruj">Rujukan: ${T(x.rujukan)}</p>`)).join('')}</section>`).join(''),
  perbedaan_riwayat: d => kelompok(urutBab8(d), x => x.bab).map(([b, xs]) => {
    const kol = []; xs.forEach(r => Object.keys(r).forEach(k => { if (!['bab', 'babs', 'bab_data'].includes(k) && !kol.includes(k)) kol.push(k); }));
    const blok = []; xs.forEach(r => { if (!blok.length || (r[kol[0]] ?? '') !== '') blok.push([r]); else blok[blok.length - 1].push(r); });
    return `<section class="grup"><h2>${babLink(b)}</h2><div class="scroll"><table><thead><tr>${kol.map(k => `<th>${E(k)}</th>`).join('')}</tr></thead>${blok.map(bl => `<tbody class="kartu">${bl.map(r => `<tr>${kol.map(k => `<td>${T(r[k] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>`).join('')}</table></div></section>`;
  }).join('')
};
RENDER.kitab_tambahan = d => d.map(k => kartu(`<h3>${T(k.judul)}</h3><p class="lbl">${T(k.penulis)}</p>
  ${baris('Edisi', k.edisi)}${baris('Cara merujuk', k.cara_rujuk)}${baris('Keadaan bahan', k.status)}${baris('Latar', k.latar)}
  <p class="lbl-k">Pola penjelasan kitab:</p><ul>${(k.pola || []).map(p => `<li>${T(p)}</li>`).join('')}</ul>
  ${(k.peta_bab || []).length ? `<details class="tmb-d"><summary>Bab yang memuat ringkasannya (${k.peta_bab.length} bab)</summary><div class="scroll"><table><thead><tr><th>Bab aplikasi</th><th>Halaman kitab</th><th>Butir</th><th>Beda dengan bahan lama</th></tr></thead><tbody>${k.peta_bab.map(p => `<tr><td>${babLink(p.bab)}</td><td>${E(p.halaman)}</td><td>${E(p.butir)}</td><td>${E(p.beda)}</td></tr>`).join('')}</tbody></table></div></details>` : ''}`)).join('');
async function halamanData(h) {
  const [, nama, ket, berkas] = MENU_LAIN.find(x => x[0] === h);
  isi.innerHTML = `<div class="lebar"><p class="muat">Memuat ${E(nama)}…</p></div>`;
  try { await muat(berkas); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#' + h) return;
  const d = S[berkas] || [];
  const induk = { rute: ['peristiwa', 'Peristiwa dan Peta'], linimasa: ['peristiwa', 'Peristiwa dan Peta'], tokoh: ['tokoh', 'Tokoh dan Tempat'], tempat: ['tokoh', 'Tokoh dan Tempat'] }[h] || ['sumber', 'Perbandingan Sumber'];
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], induk, [null, nama]])}${h === 'tokoh' || h === 'tempat' ? `<div class="lapis-bar" role="tablist"><a role="tab" href="#tokoh" aria-selected="${h === 'tokoh'}">Tokoh</a><a role="tab" href="#tempat" aria-selected="${h === 'tempat'}">Tempat</a></div>` : ''}
    <h1 class="h1">${E(nama)}</h1><p class="lbl">${E(ket)}. ${d.length} entri.</p>
    <div class="cari"><label for="cari">Cari</label><input id="cari" type="search" autocomplete="off" placeholder="Ketik nama, tempat, atau kata"><span id="jml"></span></div>
    <div class="data-l">${RENDER[berkas](d)}</div></div>`;
  const kartuL = [...isi.querySelectorAll('.kartu')].map(el => [el, RINGKAS(el.textContent)]);
  $('jml').textContent = kartuL.length + ' tampil';
  $('cari').addEventListener('input', e => {
    const cocok = saringKata(e.target.value.trim()); let n = 0;
    kartuL.forEach(([el, t]) => { const ok = cocok(t); el.hidden = !ok; if (ok) n++; });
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
// Menu atas: pintu mana yang menyala untuk tiap alamat
const NAV_GRUP = h => /^(bab-|jilid-|baca|pembukaan|penutup|metodologi|kitab-(rahiq|buthy|ghadban))/.test(h) ? 'baca' : /^jalur/.test(h) ? 'jalur' : /^(peristiwa|simulasi|rute|linimasa)/.test(h) ? 'peristiwa'
  : /^(tokoh|tempat)$/.test(h) ? 'tokoh' : /^pelajaran/.test(h) ? 'pelajaran' : /^(sumber|pustaka|istilah|kutipan|perbedaan|kitab-tambahan)/.test(h) ? 'sumber' : /^cari/.test(h) ? 'cari' : h;
function rute() {
  simStop();
  document.onkeydown = null;
  const h = decodeURIComponent((location.hash || '#beranda').slice(1));
  const lain = MENU_LAIN.some(x => x[0] === h);
  const grup = NAV_GRUP(h);
  document.querySelectorAll('.nav a').forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href').slice(1) === grup)));
  document.body.dataset.rute = grup;
  let m;
  if (!/^bab-/.test(h)) babKini = null;
  if (h === 'beranda' || h === '') return halamanKhusus('awal');
  if (h === 'jilid') return halamanKhusus('awal', 'aw-jilid');
  if (h === 'masukan') { halamanKhusus('awal'); return bukaSaran(); }
  if ((m = h.match(/^pembukaan(?:\/(\w+))?$/))) return halamanKhusus('pembukaan', m[1] && 'pb-' + m[1]);
  if (h === 'pustaka') return halamanKhusus('pustaka');
  khususKini = null;
  delete document.body.dataset.halaman; delete document.body.dataset.khusus;
  if (/^jilid-/.test(h)) halamanJilid(h);
  else if ((m = h.match(/^bab-(\d+)(?:\/(\w+))?$/))) return halamanBab(+m[1], m[2]);
  else if (h === 'metodologi') return location.replace('#bab-3');
  else if (h === 'penutup') halamanPenutup();
  else if (h === 'istilah') halamanIstilah();
  else if (h === 'rute') return location.replace('#peristiwa/rute');
  else if (h === 'linimasa') return location.replace('#peristiwa/waktu');
  else if (h === 'baca') halamanBaca();
  else if ((m = h.match(/^jalur(?:\/(\w+))?$/))) return halamanJalur(m[1]);
  else if ((m = h.match(/^peristiwa(?:\/(\w+))?$/))) halamanPeristiwa(m[1]);
  else if (h === 'pelajaran') halamanPelajaran();
  else if (h === 'sumber') halamanSumber();
  else if (/^kitab-(rahiq|buthy|ghadban|tambahan)$/.test(h)) return location.replace('#pustaka');
  else if ((m = h.match(/^cari(?:\/(.*))?$/))) halamanCari(m[1]);
  else if (h === 'simulasi') return location.replace('#peristiwa/simulasi');
  else if (h.startsWith('simulasi-') && adaSim(h.slice(9))) halamanSim(h.slice(9));
  else if (h === 'lainnya') halamanJelajah();
  else if (lain) halamanData(h);
  else tidakAda();
  if (!h.startsWith('simulasi-')) scrollTo(0, 0);
}
// v8.1: tombol "Saran dan Masukan" membuka kotak berisi alamat saran dan masukan (tanpa pindah halaman, halaman awal tetap satu layar).
function bukaSaran() {
  let d = $('dlg-saran');
  if (!d) {
    d = document.createElement('div'); d.id = 'dlg-saran'; d.className = 'dlg-saran'; d.hidden = true;
    d.innerHTML = `<div class="dlg-latar" data-tutup></div><div class="dlg-kotak" role="dialog" aria-modal="true" aria-labelledby="dlg-saran-j">
      <h2 id="dlg-saran-j">Saran dan Masukan</h2>
      <p>Kesalahan dan kekurangan tentu masih ada. Penyusun terbuka menerima koreksi, saran, dan masukan. Sebutkan nomor bab dan kalimatnya supaya cepat ditelusuri.</p>
      <ul class="dlg-alamat">
        <li><span>Email</span><a href="mailto:mustakimsr@gmail.com?subject=Saran%20untuk%20Quthuf%20Sirah">mustakimsr@gmail.com</a></li>
        <li><span>Instagram (DM atau mention)</span><a href="https://www.instagram.com/mustakim_way" target="_blank" rel="noopener">@mustakim_way</a></li>
      </ul>
      <div class="dlg-aksi"><button type="button" class="tombol" data-salin="mustakimsr@gmail.com">Salin alamat email</button><button type="button" class="tombol utama" data-tutup>Tutup</button></div>
      <p class="dlg-info" aria-live="polite"></p></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', e => {
      if (e.target.closest('[data-tutup]')) { d.hidden = true; if (location.hash === '#masukan') try { history.replaceState(null, '', '#beranda'); } catch (er) {} }
      const s = e.target.closest('[data-salin]');
      if (s) { const info = d.querySelector('.dlg-info'); const ok = () => { info.textContent = 'Alamat email sudah disalin.'; };
        try { navigator.clipboard.writeText(s.dataset.salin).then(ok, () => { info.textContent = 'Alamat email: ' + s.dataset.salin; }); } catch (er) { info.textContent = 'Alamat email: ' + s.dataset.salin; } }
    });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !d.hidden) d.querySelector('[data-tutup].tombol').click(); });
  }
  d.hidden = false;
  d.querySelector('.tombol.utama').focus();
}
document.addEventListener('click', e => { const a = e.target.closest('a[href="#masukan"]'); if (a) { e.preventDefault(); bukaSaran(); } });
// Garis kemajuan baca di halaman bab
addEventListener('scroll', () => { const g = $('kemajuan'); if (!g) return; const d = document.documentElement; g.style.transform = `scaleX(${document.body.dataset.rute === 'baca' && /^#bab-/.test(location.hash) ? Math.min(1, d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight)) : 0})`; }, { passive: true });

{
  const t = $('jelajah-apung'), nav = document.querySelector('header.atas .nav');
  if (t && nav) {
    const m = document.createElement('nav'); m.id = 'menu-apung'; m.hidden = true; m.setAttribute('aria-label', 'Menu utama');
    m.innerHTML = nav.innerHTML; document.body.appendChild(m);
    t.setAttribute('aria-expanded', 'false'); t.setAttribute('aria-controls', 'menu-apung');
    const tutup = () => { m.hidden = true; t.setAttribute('aria-expanded', 'false'); };
    t.addEventListener('click', e => { if (document.body.dataset.halaman !== 'khusus') return; e.preventDefault(); m.hidden = !m.hidden; t.setAttribute('aria-expanded', String(!m.hidden)); });
    m.addEventListener('click', tutup); addEventListener('hashchange', tutup);
    addEventListener('keydown', e => { if (e.key === 'Escape') tutup(); });
  }
}
muat('peta_v8').then(() => { PETA = S.peta_v8; return muat('menu'); }).then(() => {
  siapkanMenu();
  // Tanda "lanjutkan membaca" dari versi sebelum v8 memakai nomor lama: disesuaikan sekali.
  try { const t = JSON.parse(localStorage.getItem('quthuf-terakhir') || 'null'); if (t && !t.v) { const d = t.bab < 3 ? t.bab : t.bab + 1, b = ke8(d)[0]; if (b) localStorage.setItem('quthuf-terakhir', JSON.stringify({ ...t, bab: b, nama: babIndex[b].nama, v: 8 })); else localStorage.removeItem('quthuf-terakhir'); } } catch (e) {}
  addEventListener('hashchange', rute); rute();
}).catch(gagalMuat);
}
