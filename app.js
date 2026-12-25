/* Ngaji Sirah Nabawiyyah v4: menu bab dan simulasi Badar.
   Semua isi diambil dari berkas data/*.js (salinan apa adanya dari Kompilasi_Sirah_Lengkap.zip). */
{
const $ = i => document.getElementById(i);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HA = '\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF';
const AR = new RegExp(`[${HA}]+(?:[\\s\\u00AB\\u00BB().,:!?\\-\\u060C\\u061B\\u061F\\u06D4]+[${HA}]+)*`, 'g');
// Teks: di-escape, potongan huruf Arab dibungkus (hurufnya tidak diubah), tanda harakat penyusun ditonjolkan.
const T = s => E(s).replace(AR, m => `<span class="ar" lang="ar" dir="rtl">${m}</span>`)
                   .replace(/\[harakat: penyusun[^\]]*\]/g, m => `<span class="hp">${m}</span>`);
const S = window.SIRAH = window.SIRAH || {};
const dimuat = {};
const muat = nama => new Promise((ok, gagal) => {
  if (dimuat[nama]) return ok();
  const s = document.createElement('script');
  s.src = 'data/' + nama + '.js';
  s.onload = () => { dimuat[nama] = 1; ok(); };
  s.onerror = () => gagal(new Error('Berkas data/' + nama + '.js tidak terbaca'));
  document.head.appendChild(s);
});
const isi = $('isi');
let jilidList = [], babIndex = {}, simMenu = [];

/* ---------- Menu ---------- */
function siapkanMenu() {
  const m = S.menu;
  const baca = m.find(x => x.id === 'baca');
  jilidList = baca.anak.map(j => ({ ...j, anak: j.anak.filter(b => b.bab !== 3) })); // Bab 3 disembunyikan
  jilidList.forEach(j => j.anak.forEach(b => { babIndex[b.bab] = { ...b, jilid: j }; }));
  simMenu = (m.find(x => x.id === 'simulasi') || {}).anak || [];
}
const urutBab = () => jilidList.flatMap(j => j.anak.map(b => b.bab));
const namaSim = id => (simMenu.find(s => s.id === id) || {}).nama || id;

function jejak(L) {
  return `<nav class="jejak" aria-label="Jejak">${L.map(([h, n]) => h ? `<a href="#${h}">${E(n)}</a>` : `<span>${E(n)}</span>`).join('<i>›</i>')}</nav>`;
}

function beranda() {
  const jb = jilidList.reduce((n, j) => n + j.anak.length, 0);
  isi.innerHTML = `
  <section class="pita">
    <div class="lebar pita-isi">
      <div>
        <h1>Ngaji Sirah Nabawiyyah</h1>
        <p class="sub">Bahan sirah dari kitab, tersusun dalam ${jilidList.length} jilid dan ${jb} bab, lengkap dengan rujukan kitab, jilid, halaman, dan ID Shamela.</p>
        <p class="status">Narasi bab belum ditulis. Halaman bab saat ini menampilkan bahan dari kitab apa adanya.</p>
      </div>
      <a class="kartu-sim" href="#simulasi-badar">
        <svg viewBox="0 0 120 70" aria-hidden="true"><use href="#komando" x="10" y="8" width="44" height="46"/><use href="#pasukan-muslim-siaga" x="58" y="10" width="56" height="46"/></svg>
        <b>Simulasi Perang Badar</b><span>${E((simMenu[0] || {}).jumlah_kejadian || '')} kejadian, denah skematis</span>
      </a>
    </div>
  </section>
  <section class="lebar">
    <h2 class="judul-bagian">Baca per jilid</h2>
    <div class="jilid-grid">${jilidList.map(j => {
      const a = j.anak[0].bab, z = j.anak[j.anak.length - 1].bab;
      return `<a class="jilid" href="#${E(j.id)}"><b>${E(j.nama)}</b><span>Bab ${a}–${z}</span><small>${j.anak.length} bab${j.anak.some(b => b.ada_simulasi) ? ', ada simulasi' : ''}</small></a>`;
    }).join('')}</div>
    <h2 class="judul-bagian">Menu lain</h2>
    <div class="menu-lain">
      <a href="#simulasi"><b>Simulasi Peperangan</b><span>Badar terpasang. ${simMenu.length - 1} perang lain menunggu persetujuan.</span></a>
      <a href="#lainnya"><b>Rute, garis waktu, tokoh, tempat, kutipan, perbedaan riwayat</b><span>Datanya ada di bahan, belum dipasang.</span></a>
    </div>
  </section>`;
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
  if (!info) return tidakAda(n === 3 ? 'Bab 3 (metodologi) disembunyikan dulu dan akan ditulis terakhir.' : null);
  const j = info.jilid, berkas = j.berkas.replace(/\.json$/, '');
  if (!dimuat[berkas]) isi.innerHTML = `<div class="lebar"><p class="muat">Memuat ${E(j.nama)}…</p></div>`;
  try { await muat(berkas); } catch (e) { return gagalMuat(e); }
  if (location.hash !== '#bab-' + n) return;
  const bab = (S[berkas] || []).find(b => b.bab === n);
  if (!bab) return tidakAda('Data Bab ' + n + ' tidak ditemukan di ' + j.berkas + '.');
  const urut = urutBab(), i = urut.indexOf(n), seb = urut[i - 1], ber = urut[i + 1];
  const sims = (info.simulasi || []).map(id => id === 'badar'
    ? `<a class="tombol utama" href="#simulasi-badar">Buka simulasi ${E(namaSim(id))}</a>`
    : `<span class="tombol mati" title="Menunggu persetujuan">Simulasi ${E(namaSim(id))}: menunggu persetujuan</span>`).join('');
  const bg = bab.bagian;
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [j.id, j.nama], [null, 'Bab ' + n]])}
    <header class="kepala-bab"><p class="lbl">${E(bab.jilid)} · Bab ${E(bab.bab)}</p><h1 class="h1">${T(bab.judul)}</h1>
    <p class="status">Bahan dari kitab, belum narasi. Rujukan tercantum di setiap butir.</p>${sims ? `<div class="aksi">${sims}</div>` : ''}</header>
    <div class="bab-tata">
      <nav class="toc" aria-label="Isi bab"><details open><summary>Isi bab</summary><ol>${bg.map((g, k) => `<li class="l${g.level}"><button data-g="${k}">${g.kode ? `<b>${E(g.kode)}</b> ` : ''}${T(g.judul)}</button></li>`).join('')}</ol></details></nav>
      <article class="bab">${bg.map((g, k) => {
        const H = g.level >= 3 ? 'h3' : 'h2';
        const tag = g.jenis === 'tinjauan_pembanding' ? '<span class="tg">Tinjauan pembanding</span>' : g.jenis === 'pelengkap' ? '<span class="tg">Pelengkap</span>' : '';
        return `<section id="g-${k}" class="bag l${g.level} j-${E(g.jenis)}"><${H}>${g.kode ? `<span class="kd">${E(g.kode)}</span>` : ''}${T(g.judul)} ${tag}</${H}>${(g.blok || []).map(blok).join('')}${g.tahap && g.tahap.length ? `<ol class="tahap-l">${g.tahap.map(tahap).join('')}</ol>` : ''}</section>`;
      }).join('')}</article>
    </div>
    <nav class="sebelah">${seb ? `<a href="#bab-${seb}">‹ Bab ${seb}. ${T(babIndex[seb].nama)}</a>` : '<span></span>'}${ber ? `<a href="#bab-${ber}">Bab ${ber}. ${T(babIndex[ber].nama)} ›</a>` : ''}</nav>
  </div>`;
  isi.querySelector('.toc').addEventListener('click', e => {
    const b = e.target.closest('button[data-g]');
    if (b) $('g-' + b.dataset.g).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  scrollTo(0, 0);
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
      + '<text x="176" y="116" text-anchor="end" font-size="2.6" font-style="italic" fill="#6d5a37">denah skematis</text>';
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
      + `<div class="cttn"><b>Denah skematis, bukan peta berskala.</b> Arah: ${E(m.arah)}. ${E(m.catatan)} Pohon, batu, dan gundukan pasir hanya hiasan.${kajianSeri}</div>`;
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
  const m = S.menu.filter(x => x.id !== 'baca' && x.id !== 'simulasi');
  isi.innerHTML = `<div class="lebar">${jejak([['beranda', 'Beranda'], [null, 'Menu lain']])}
    <h1 class="h1">Menu lain</h1>
    <p class="status">Data untuk menu ini sudah ada di bahan, tetapi belum dipasang pada tahap ini. Kutipan Arab dan perbedaan riwayat setiap bab sudah tampil di halaman babnya (bagian 4 dan 7).</p>
    <ul class="daftar-bab">${m.map(x => `<li><div class="mati"><span class="nm">${E(x.nama)}</span><span class="tg abu">Belum dipasang</span></div></li>`).join('')}</ul></div>`;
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
  document.querySelectorAll('.nav a').forEach(a => a.setAttribute('aria-current', String(h === a.getAttribute('href').slice(1) || (a.dataset.grup && h.startsWith(a.dataset.grup)))));
  let m;
  if (h === 'beranda' || h === '') beranda();
  else if (/^jilid-/.test(h)) halamanJilid(h);
  else if ((m = h.match(/^bab-(\d+)$/))) halamanBab(+m[1]);
  else if (h === 'simulasi') halamanSimulasi();
  else if (h === 'simulasi-badar') halamanBadar();
  else if (h === 'lainnya') halamanLainnya();
  else tidakAda();
  if (!/^bab-/.test(h) && h !== 'simulasi-badar') scrollTo(0, 0);
}

muat('menu').then(() => { siapkanMenu(); addEventListener('hashchange', rute); rute(); }).catch(gagalMuat);
}
