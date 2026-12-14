/* Mesin soal hitungan OAK — pembahasan mengikuti cara di slide Pertemuan 12–15 */
(function (root) {
  'use strict';
  const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => String(n).split('').map(c => SUPD[+c]).join('');
  const HX = '0123456789ABCDEF';
  const NB = { 2: 'biner', 8: 'oktal', 10: 'desimal', 16: 'heksadesimal' };
  const n2 = (s, b) => `<span class="nb">${s}<sub>${b}</sub></span>`;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const bin = (n, w) => n.toString(2).padStart(w || 1, '0');
  const pv = (s, b) => parseInt(s, b);
  const strip = s => s.replace(/^0+(?=.)/, '');
  const pre = s => `<pre class="pk">${s}</pre>`;
  const ol = a => `<ol class="st">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const fin = s => `<p class="fin">${s}</p>`;
  const h4 = s => `<h4>${s}</h4>`;

  /* ---------- KONVERSI ---------- */
  function decToBase(n, b) {
    const rows = []; let x = n;
    while (x >= b) { const q = Math.floor(x / b), r = x % b; rows.push({ x, q, r }); x = q; }
    const res = n.toString(b).toUpperCase();
    let h = `<p>Bagi terus dengan ${b}. Catat sisanya sampai hasil bagi lebih kecil dari ${b}.</p><div class="dvs">`;
    if (!rows.length) h += `<p>${n} &lt; ${b}, jadi langsung ditulis sebagai satu digit.</p>`;
    rows.forEach(o => {
      h += `<div class="dv"><span class="fr"><span>${o.x}</span><span>${b}</span></span><span class="eqq">= ${o.q}</span><span class="ar">sisa →</span><b>${o.r}${o.r > 9 ? ' = ' + HX[o.r] : ''}</b></div>`;
    });
    h += '</div>';
    if (rows.length) {
      const rd = [x, ...rows.map(o => o.r).reverse()].map(d => HX[d]);
      h += `<p>Pembacaan: mulai dari hasil bagi terakhir (<b>${HX[x]}</b>), lalu sisa dari bawah ke atas → <b>${rd.join(' ')}</b></p>`;
    }
    h += fin(`Jadi ${n2(n, 10)} = ${n2(res, b)}`);
    return { res, h };
  }

  function baseToDec(s, b) {
    s = s.toUpperCase(); const L = s.length;
    const t = s.split('').map((c, i) => ({ c, v: HX.indexOf(c), p: L - 1 - i }));
    const tot = t.reduce((a, o) => a + o.v * b ** o.p, 0);
    const lets = [...new Set(t.filter(o => o.v > 9).map(o => `${o.c} = ${o.v}`))];
    let h = `<p>Kalikan setiap digit dengan ${b} pangkat posisinya (posisi paling kanan = 0), lalu jumlahkan.</p>`;
    if (lets.length) h += `<p class="nt">Nilai huruf: ${lets.join(', ')}.</p>`;
    h += `<div class="eq">${n2(s, b)} = ${t.map(o => `(${o.v} × ${b}${sup(o.p)})`).join(' + ')}<br>= ${t.map(o => o.v * b ** o.p).join(' + ')}<br>= ${n2(tot, 10)}</div>`;
    return { res: String(tot), h };
  }

  function binToGroup(s, g) {
    const b = g === 3 ? 8 : 16;
    const pad = (g - s.length % g) % g;
    const p = '0'.repeat(pad) + s;
    const gr = p.match(new RegExp(`.{${g}}`, 'g'));
    const dg = gr.map(x => HX[parseInt(x, 2)]);
    const res = strip(dg.join(''));
    let h = `<p>Kelompokkan bit per ${g} dari kanan${pad ? `; tambahkan ${pad} nol di kiri agar kelompok paling kiri genap ${g} bit` : ''}. Ganti tiap kelompok dengan digit ${NB[b]}nya (lihat tabel representasi).</p>`;
    h += `<div class="eq">${n2(s, 2)} = ${gr.join(' ')}<br>= ${dg.map(d => b === 16 ? n2(d, 16) : d).join(' ')}<br>= ${n2(res, b)}</div>`;
    h += `<div class="mt">${gr.map((x, i) => `<span><code>${x}</code> → ${dg[i]}</span>`).join('')}</div>`;
    return { res, h };
  }

  function groupToBin(s, g) {
    const b = g === 3 ? 8 : 16; s = s.toUpperCase();
    const ds = s.split('');
    const bs = ds.map(c => bin(HX.indexOf(c), g));
    const res = strip(bs.join(''));
    let h = `<p>Ganti setiap digit ${NB[b]} dengan ${g} bit biner.</p>`;
    h += `<div class="eq">${n2(s, b)} = ${ds.join(' | ')}<br>= ${bs.join(' | ')}<br>= ${n2(res, 2)}</div>`;
    if (res.length !== bs.join('').length) h += `<p class="nt">Nol di depan tidak mengubah nilai, jadi boleh dibuang.</p>`;
    return { res, h };
  }

  /* ---------- VERIFIKASI (gaya slide) ---------- */
  const terms = s => s.split('').map((c, i) => +c * 2 ** (s.length - 1 - i)).join(' + ');
  const dsum = s => `${n2(s, 2)} = ${terms(s)} = ${n2(pv(s, 2), 10)}`;

  /* ---------- ARITMATIKA ---------- */
  function add(a, b) {
    const w = Math.max(a.length, b.length), A = a.padStart(w, '0'), B = b.padStart(w, '0');
    let c = 0; const res = [], cr = Array(w + 1).fill(' '), st = ['Mulai dari kolom paling kanan (2⁰).'];
    for (let i = 0; i < w; i++) {
      const x = +A[w - 1 - i], y = +B[w - 1 - i], s = x + y + c, bit = s % 2, co = s >= 2 ? 1 : 0;
      st.push(`Kolom 2${sup(i)}: ${x} + ${y}${c ? ' + carry 1' : ''} = ${s >= 2 ? bin(s) + '₂' : s} → tulis ${bit}${co ? ', carry 1 ke kiri' : ''}.`);
      res.unshift(bit); if (co) cr[w - 1 - i] = '1'; c = co;
    }
    if (c) { res.unshift(1); st.push('Carry terakhir menjadi digit paling kiri.'); }
    const out = res.join(''), T = w + 1;
    const lines = [
      `carry  ${cr.join('')}`,
      `       ${A.padStart(T)}`,
      `  +    ${B.padStart(T)}`,
      `       ${'─'.repeat(T)}`,
      `       ${out.padStart(T)}`];
    const sum = pv(A, 2) + pv(B, 2);
    let h = pre(lines.join('\n')) + ol(st) + fin(`Jadi ${n2(a, 2)} + ${n2(b, 2)} = ${n2(out, 2)}`);
    h += h4('Verifikasi numerik') + ol([`Konversi bilangan pertama: ${dsum(A)}`, `Konversi bilangan kedua: ${dsum(B)}`, `Hitung dalam desimal: ${pv(A, 2)} + ${pv(B, 2)} = ${sum}`, `Cocokkan hasil: ${dsum(out)} ✓`]);
    return { res: out, h };
  }

  function sub(a, b) {
    const w = Math.max(a.length, b.length), A = a.padStart(w, '0'), B = b.padStart(w, '0');
    let br = 0; const res = [], lend = Array(w).fill(' '), st = ['Mulai dari bit paling kanan (2⁰). Ingat: 0 − 1 = 1 dengan pinjam 1 dari kiri (10₂ − 1 = 1).'];
    for (let i = 0; i < w; i++) {
      const x = +A[w - 1 - i], y = +B[w - 1 - i];
      let d = x - br - y, nb = 0;
      if (d < 0) { d += 2; nb = 1; }
      const k = `Bit 2${sup(i)}: `, nx = `bit 2${sup(i + 1)}`;
      let t;
      if (!br && !nb) t = `${x} − ${y} = ${d}.`;
      else if (!br && nb) t = `${x} − ${y}, tidak cukup → pinjam 1 dari ${nx}: 10₂ − 1 = 1.`;
      else if (br && x === 1 && !nb) t = `sudah dipinjamkan ke kanan (1 → 0); 0 − ${y} = ${d}.`;
      else if (br && x === 1 && nb) t = `sudah dipinjamkan ke kanan (1 → 0); 0 − 1 tidak cukup → pinjam dari ${nx}: 10₂ − 1 = 1.`;
      else t = `bernilai 0 tetapi harus meminjamkan, jadi ia meminjam dari ${nx}: 10₂ − 1 = 1 tersisa, lalu 1 − ${y} = ${d}.`;
      st.push(k + t);
      if (nb && i + 1 < w) lend[w - 2 - i] = '1';
      res.unshift(d); br = nb;
    }
    const out = res.join(''), T = w;
    const lines = [
      `pinjam ${lend.join('')}`,
      `       ${A}`,
      `  −    ${B}`,
      `       ${'─'.repeat(T)}`,
      `       ${out}`];
    const df = pv(A, 2) - pv(B, 2);
    let h = pre(lines.join('\n')) + `<p class="nt">Baris "pinjam" menandai bit yang meminjamkan 1 ke kanannya.</p>` + ol(st) + fin(`Jadi ${n2(a, 2)} − ${n2(b, 2)} = ${n2(out, 2)}`);
    h += h4('Verifikasi numerik') + ol([`Konversi bilangan yang dikurangi: ${dsum(A)}`, `Konversi bilangan pengurang: ${dsum(B)}`, `Hitung dalam desimal: ${pv(A, 2)} − ${pv(B, 2)} = ${df}`, `Cocokkan hasil: ${dsum(out)} ✓`]);
    return { res: out, h };
  }

  function mul(a, b) {
    const rows = [];
    for (let i = 0; i < b.length; i++) {
      const bit = b[b.length - 1 - i];
      rows.push({ i, bit, s: bit === '1' ? a : '0'.repeat(a.length) });
    }
    const prod = pv(a, 2) * pv(b, 2), out = bin(prod);
    const T = Math.max(a.length + b.length, out.length) + 1;
    const lines = [`   ${a.padStart(T)}`, ` × ${b.padStart(T)}`, `   ${'─'.repeat(T)}`];
    rows.forEach(r => lines.push(`   ${(r.s + ' '.repeat(r.i)).padStart(T)}`));
    lines.push(`   ${'─'.repeat(T)}`, `   ${out.padStart(T)}`);
    const st = rows.map(r => r.bit === '1'
      ? `Bit pengali 2${sup(r.i)} = 1: tulis ${a}${r.i ? ` digeser ${r.i} tempat ke kiri` : ''}.`
      : `Bit pengali 2${sup(r.i)} = 0: baris nol.`);
    const nz = rows.filter(r => r.bit === '1').map(r => a + '0'.repeat(r.i));
    let acc = 0; const cum = [];
    nz.forEach((s, k) => { const v = pv(s, 2); if (k) cum.push(`${bin(acc)} + ${s} = ${bin(acc + v)}`); acc += v; });
    st.push(nz.length > 1 ? `Jumlahkan seluruh baris parsial (geseran diisi 0): ${cum.join('; ')}.` : 'Hanya ada satu baris bukan nol, itulah hasilnya.');
    let h = pre(lines.join('\n')) + ol(st) + fin(`Jadi ${n2(a, 2)} × ${n2(b, 2)} = ${n2(out, 2)}`);
    h += h4('Verifikasi numerik') + ol([`Konversi bilangan pertama: ${dsum(a)}`, `Konversi bilangan kedua: ${dsum(b)}`, `Hitung dalam desimal: ${pv(a, 2)} × ${pv(b, 2)} = ${prod}`, `Cocokkan hasil: ${dsum(out)} ✓`]);
    return { res: out, h };
  }

  function div(D0, d0) {
    const D = strip(D0), d = strip(d0), k = d.length, L = D.length, dv = pv(d, 2);
    const off = k + 2, W = off + L + 2;
    const at = (s, end) => ' '.repeat(Math.max(0, end - s.length + 1)) + s;
    const cm = (line, c) => line.padEnd(W) + `<i>${c}</i>`;
    const lines = []; const st = []; const q = [];
    let cur = pv(D.slice(0, k), 2);
    const body = [];
    for (let pos = k - 1; pos < L; pos++) {
      const end = off + pos;
      let cs;
      if (pos > k - 1) {
        cur = cur * 2 + +D[pos];
        cs = bin(cur, k);
        body.push(cm(at(cs, end), `turunkan ${D[pos]}`));
      } else cs = D.slice(0, k);
      const ge = cur >= dv;
      q.push(ge ? 1 : 0);
      const n = q.length;
      if (ge) {
        const rem = cur - dv, rs = bin(rem, k);
        let ln = at(d, end); const j = ln.length - d.length - 1; ln = (j >= 0 ? ln.slice(0, j) + '−' + ln.slice(j + 1) : ln);
        body.push(cm(ln, `${cs} ≥ ${d} → tulis 1`));
        body.push(at('─'.repeat(Math.max(cs.length, k)), end));
        body.push(at(rs, end));
        st.push(`Langkah ${n}: ${pos === k - 1 ? `ambil ${k} bit pertama ${n2(cs, 2)}` : `bagian sementara ${n2(cs, 2)}`}. Karena ${cs} ≥ ${d}, tulis <b>1</b> pada hasil bagi, lalu ${cs} − ${d} = ${rs}.`);
        cur = rem;
      } else {
        if (pos === k - 1) body.push(cm(' '.repeat(W - 1), `${cs} < ${d} → tulis 0`));
        else body[body.length - 1] = body[body.length - 1].replace(/<i>.*<\/i>$/, `<i>turunkan ${D[pos]}; ${cs} &lt; ${d} → tulis 0</i>`);
        st.push(`Langkah ${n}: ${pos === k - 1 ? `ambil ${k} bit pertama ${n2(cs, 2)}` : `bagian sementara ${n2(cs, 2)}`}. Karena ${cs} &lt; ${d}, tulis <b>0</b> pada hasil bagi dan tidak ada pengurangan.`);
      }
      if (pos < L - 1) st[st.length - 1] += ` Turunkan bit berikutnya (${D[pos + 1]}).`;
    }
    const qs = q.join(''), qv = pv(qs, 2), rem = cur;
    lines.push(' '.repeat(off + k - 1) + qs, ' '.repeat(k + 1) + '┌' + '─'.repeat(L), d + ' │' + D, ...body);
    const qo = strip(qs), ro = bin(rem);
    st.push(`Semua bit sudah diproses. Digit hasil bagi berurutan: ${q.join(' → ')}${qs !== qo ? ` (nol di depan dibuang)` : ''}; sisa akhir ${n2(ro, 2)}.`);
    let h = `<p>Tulis ${n2(d, 2)} di kiri tanda bagi dan ${n2(D, 2)} di dalamnya. Mulai dari ${k} bit pertama. Aturannya: nilai ≥ pembagi → tulis 1 lalu kurangi; nilai &lt; pembagi → tulis 0 lalu turunkan bit berikutnya.</p>`;
    h += pre(lines.join('\n')) + ol(st) + fin(`Jadi ${n2(D, 2)} ÷ ${n2(d, 2)} = ${n2(qo, 2)}, sisa ${n2(ro, 2)}`);
    h += h4('Verifikasi numerik') + ol([`Konversi pembilang: ${dsum(D)}`, `Konversi pembagi: ${dsum(d)}`, `Konversi hasil bagi dan sisa: ${dsum(qo)}; sisa = ${rem}`, `Buktikan: pembagi × hasil bagi + sisa = ${dv} × ${qv} + ${rem} = ${dv * qv + rem} ✓`]);
    return { res: qo, rem: ro, h };
  }

  /* ---------- LOGIKA ---------- */
  const OPF = { AND: (x, y) => x & y, OR: (x, y) => x | y, XOR: (x, y) => x ^ y };
  const USE = {
    AND: 'AND menyaring bit (masking): bit hasil 1 hanya jika kedua bit 1.',
    OR: 'OR mengaktifkan bit: hasil 1 jika sedikitnya satu bit 1.',
    XOR: 'XOR membalik bit terpilih: hasil 1 tepat ketika kedua bit berbeda.'
  };
  function logic(op, a, b) {
    const w = Math.max(a.length, b.length), A = a.padStart(w, '0'), B = b.padStart(w, '0');
    let out = '';
    const st = ['Baca dua bit pada kolom yang sama, dari kiri ke kanan.'];
    for (let i = 0; i < w; i++) {
      const x = +A[i], y = +B[i], r = OPF[op](x, y); out += r;
      st.push(`${x} ${op} ${y} = ${r}${op === 'XOR' ? (x === y ? ' (sama)' : ' (berbeda)') : ''}`);
    }
    st.push(op === 'XOR' ? 'XOR bukan penjumlahan biasa: tidak ada carry.' : 'Setiap kolom dievaluasi sendiri, tidak ada carry atau borrow.');
    const lines = [`     ${A}`, `${op.padEnd(4)} ${B}`, `     ${'─'.repeat(w)}`, `     ${out}`];
    const h = `<p class="nt">${USE[op]}</p>` + pre(lines.join('\n')) + ol(st) + fin(`Jadi ${n2(a, 2)} ${op} ${n2(b, 2)} = ${n2(out, 2)}`);
    return { res: out, h };
  }

  function not(a) {
    let out = ''; for (const c of a) out += c === '1' ? '0' : '1';
    const lines = [`     ${a}`, `NOT`, `     ${out}`];
    const h = pre(lines.join('\n')) + ol([
      'NOT hanya memerlukan satu operand.',
      `Lebar word ${a.length} bit: semua ${a.length} bit dibalik.`,
      'Setiap 0 berubah menjadi 1, setiap 1 berubah menjadi 0.',
      'Posisi bit tidak bergeser.',
      `Jumlah bit tetap ${a.length}; hasilnya ${out}₂.`]) + fin(`Jadi NOT ${n2(a, 2)} = ${n2(out, 2)}`);
    return { res: out, h };
  }

  function shift(a, dir, n, arith) {
    const w = a.length; let out, gone, fill;
    if (dir === 'L') { gone = a.slice(0, n); fill = '0'.repeat(n); out = a.slice(n) + fill; }
    else { gone = a.slice(w - n); fill = (arith ? a[0] : '0').repeat(n); out = fill + a.slice(0, w - n); }
    const sym = dir === 'L' ? '<<' : '>>';
    const lab = dir === 'L' ? 'Logical left shift' : arith ? 'Arithmetic right shift' : 'Logical right shift';
    const v0 = pv(a, 2), v1 = pv(out, 2);
    const st = [
      `${lab} ${n}: semua bit pindah ${n} posisi ke ${dir === 'L' ? 'kiri' : 'kanan'}.`,
      `Bit yang keluar dari word ${w} bit: <code>${gone}</code> → dibuang.`,
      dir === 'L' ? `Tambahkan ${fill} dari kanan.` : arith ? `Salin bit tanda (${a[0]}) dari kiri sebanyak ${n} kali: ${fill}.` : `Tambahkan ${fill} dari kiri.`,
      `Panjang tetap ${w} bit; hasilnya ${out}₂.`];
    let chk;
    if (dir === 'L') chk = gone.includes('1')
      ? `Cek: ada bit 1 yang terbuang (${gone}), jadi hasil BUKAN lagi ${v0} × ${2 ** n} (terjadi overflow); nilainya kini ${v1}.`
      : `Cek: tidak ada bit 1 yang terbuang, jadi ${v0} × 2${sup(n)} = ${v0 * 2 ** n} = ${v1} ✓ (unsigned).`;
    else if (!arith) chk = `Cek: geser kanan logis ${n} setara pembagian bulat unsigned ${v0} ÷ 2${sup(n)} = ${v1}${v0 % 2 ** n ? ' (sisa dibuang)' : ''}.`;
    else { const s0 = a[0] === '1' ? v0 - 2 ** w : v0, s1 = out[0] === '1' ? v1 - 2 ** w : v1; chk = `Cek (two's complement): ${s0} ÷ 2${sup(n)} dibulatkan ke bawah = ${s1} ✓; tanda bilangan tetap.`; }
    st.push(chk);
    const lines = [`awal  ${a}`, `${(sym + ' ' + n).padEnd(5)} ${out}`];
    return { res: out, h: pre(lines.join('\n')) + ol(st) + fin(`Jadi ${n2(a, 2)} ${sym} ${n} = ${n2(out, 2)}`) };
  }

  /* ---------- PEMBUAT SOAL ---------- */
  const rb = (w, lead = true) => { let s = lead ? '1' : String(R(0, 1)); while (s.length < w) s += R(0, 1); return s; };
  const rdg = (L, b) => { let s = HX[R(1, b - 1)]; while (s.length < L) s += HX[R(0, b - 1)]; return s; };
  const lv3 = (lv, a) => a[Math.min(2, Math.max(0, lv - 1))];
  const rr = r => Array.isArray(r) ? R(r[0], r[1]) : r;

  const ask = (s, b, t) => `${n2(s, b)} = …<sub>${t}</sub> ?`;
  const mk = (topic, q, ans, h) => ({ topic, q, ans, h });
  const A1 = (val, base, lab) => [{ lab: lab || `Jawaban (basis ${base})`, val, base }];

  // builders that accept explicit input (used by slide problems too)
  const B = {
    d2b: n => { const r = decToBase(n, 2); return mk('d2b', ask(n, 10, 2), A1(r.res, 2), r.h); },
    d2o: n => { const r = decToBase(n, 8); return mk('d2o', ask(n, 10, 8), A1(r.res, 8), r.h); },
    d2h: n => { const r = decToBase(n, 16); return mk('d2h', ask(n, 10, 16), A1(r.res, 16), r.h); },
    b2d: s => { const r = baseToDec(s, 2); return mk('b2d', ask(s, 2, 10), A1(r.res, 10), r.h); },
    o2d: s => { const r = baseToDec(s, 8); return mk('o2d', ask(s, 8, 10), A1(r.res, 10), r.h); },
    h2d: s => { const r = baseToDec(s, 16); return mk('h2d', ask(s, 16, 10), A1(r.res, 10), r.h); },
    b2o: s => { const r = binToGroup(s, 3); return mk('b2o', ask(s, 2, 8), A1(r.res, 8), r.h); },
    b2h: s => { const r = binToGroup(s, 4); return mk('b2h', ask(s, 2, 16), A1(r.res, 16), r.h); },
    o2b: s => { const r = groupToBin(s, 3); return mk('o2b', ask(s, 8, 2), A1(r.res, 2), r.h); },
    h2b: s => { const r = groupToBin(s, 4); return mk('h2b', ask(s, 16, 2), A1(r.res, 2), r.h); },
    o2h: s => {
      const a = groupToBin(s, 3), b = binToGroup(a.res, 4);
      return mk('o2h', ask(s, 8, 16), A1(b.res, 16), `<p class="nt">Oktal → heksa paling mudah lewat biner: oktal → biner (3 bit per digit), lalu biner → heksa (4 bit per kelompok).</p>` + h4('Langkah 1: oktal ke biner') + a.h + h4('Langkah 2: biner ke heksadesimal') + b.h);
    },
    h2o: s => {
      const a = groupToBin(s, 4), b = binToGroup(a.res, 3);
      return mk('h2o', ask(s, 16, 8), A1(b.res, 8), `<p class="nt">Heksa → oktal lewat biner: heksa → biner (4 bit per digit), lalu biner → oktal (3 bit per kelompok).</p>` + h4('Langkah 1: heksadesimal ke biner') + a.h + h4('Langkah 2: biner ke oktal') + b.h);
    },
    add: (a, b) => { const r = add(a, b); return mk('add', `${n2(a, 2)} + ${n2(b, 2)} = …<sub>2</sub>`, A1(r.res, 2), r.h); },
    sub: (a, b) => { const r = sub(a, b); return mk('sub', `${n2(a, 2)} − ${n2(b, 2)} = …<sub>2</sub>`, A1(r.res, 2), r.h); },
    mul: (a, b) => { const r = mul(a, b); return mk('mul', `${n2(a, 2)} × ${n2(b, 2)} = …<sub>2</sub>`, A1(r.res, 2), r.h); },
    div: (a, b) => { const r = div(a, b); return mk('div', `${n2(a, 2)} ÷ ${n2(b, 2)} = …<sub>2</sub> (hasil bagi dan sisa)`, [{ lab: 'Hasil bagi (basis 2)', val: r.res, base: 2 }, { lab: 'Sisa (basis 2)', val: r.rem, base: 2 }], r.h); },
    and: (a, b) => { const r = logic('AND', a, b); return mk('and', `${n2(a, 2)} AND ${n2(b, 2)} = …<sub>2</sub>`, A1(r.res, 2), r.h); },
    or: (a, b) => { const r = logic('OR', a, b); return mk('or', `${n2(a, 2)} OR ${n2(b, 2)} = …<sub>2</sub>`, A1(r.res, 2), r.h); },
    xor: (a, b) => { const r = logic('XOR', a, b); return mk('xor', `${n2(a, 2)} XOR ${n2(b, 2)} = …<sub>2</sub>`, A1(r.res, 2), r.h); },
    not: a => { const r = not(a); return mk('not', `NOT ${n2(a, 2)} = …<sub>2</sub> (${a.length} bit)`, A1(r.res, 2, 'Jawaban (8 bit)'), r.h); },
    shl: (a, n) => { const r = shift(a, 'L', n); return mk('shl', `${n2(a, 2)} &lt;&lt; ${n} = …<sub>2</sub> (logical, ${a.length} bit)`, A1(r.res, 2, 'Jawaban (8 bit)'), r.h); },
    shr: (a, n) => { const r = shift(a, 'R', n); return mk('shr', `${n2(a, 2)} &gt;&gt; ${n} = …<sub>2</sub> (logical, ${a.length} bit)`, A1(r.res, 2, 'Jawaban (8 bit)'), r.h); },
    sar: (a, n) => { const r = shift(a, 'R', n, true); return mk('sar', `Arithmetic right shift ${n}: ${n2(a, 2)} = …<sub>2</sub> (${a.length} bit, two's complement)`, A1(r.res, 2, 'Jawaban (8 bit)'), r.h); }
  };

  // random generators per level (1 mudah, 2 sedang, 3 sulit)
  const G = {
    d2b: lv => B.d2b(R(...lv3(lv, [[10, 63], [64, 255], [256, 1023]]))),
    d2o: lv => B.d2o(R(...lv3(lv, [[64, 511], [200, 999], [1000, 4095]]))),
    d2h: lv => B.d2h(R(...lv3(lv, [[100, 999], [256, 4095], [4096, 65535]]))),
    b2d: lv => B.b2d(rb(rr(lv3(lv, [[5, 6], [7, 8], [9, 11]])))),
    o2d: lv => B.o2d(rdg(rr(lv3(lv, [3, [3, 4], 4])), 8)),
    h2d: lv => B.h2d(rdg(rr(lv3(lv, [2, 3, [3, 4]])), 16)),
    b2o: lv => B.b2o(rb(rr(lv3(lv, [[6, 7], [7, 9], [10, 12]])))),
    b2h: lv => B.b2h(rb(rr(lv3(lv, [8, [9, 12], [13, 16]])))),
    o2b: lv => B.o2b(rdg(rr(lv3(lv, [3, 3, 4])), 8)),
    h2b: lv => B.h2b(rdg(rr(lv3(lv, [2, 3, 4])), 16)),
    o2h: lv => B.o2h(rdg(rr(lv3(lv, [3, 3, 4])), 8)),
    h2o: lv => B.h2o(rdg(rr(lv3(lv, [2, 3, 3])), 16)),
    add: lv => { const w = rr(lv3(lv, [4, 5, [6, 7]])); return B.add(rb(w), rb(w, Math.random() < .6)); },
    sub: lv => {
      const w = rr(lv3(lv, [5, [5, 6], [6, 8]]));
      let a, b;
      if (lv >= 2 && Math.random() < .3) a = '1' + '0'.repeat(w - 1); else a = rb(w);
      do { b = bin(R(1, pv(a, 2) - 1), w); } while (pv(b, 2) < 2);
      return B.sub(a, b);
    },
    mul: lv => { const [x, y] = lv3(lv, [[3, 2], [4, 3], [[4, 5], [3, 4]]]); return B.mul(rb(rr(x)), rb(rr(y))); },
    div: lv => {
      const dl = rr(lv3(lv, [2, [2, 3], 3])); let d; do { d = rb(dl); } while (pv(d, 2) < 2);
      const dv = pv(d, 2), q = R(...lv3(lv, [[4, 7], [5, 12], [8, 25]])), r = Math.random() < .5 ? 0 : R(1, dv - 1);
      return B.div(bin(dv * q + r), d);
    },
    and: lv => { const w = lv3(lv, [4, 6, 8]); return B.and(rb(w, false), rb(w, false)); },
    or: lv => { const w = lv3(lv, [4, 6, 8]); return B.or(rb(w, false), rb(w, false)); },
    xor: lv => { const w = lv3(lv, [4, 6, 8]); return B.xor(rb(w, false), rb(w, false)); },
    not: () => B.not(rb(8, false)),
    shl: lv => B.shl(rb(8, false), lv3(lv, [1, R(1, 2), R(2, 3)])),
    shr: lv => B.shr(rb(8, false), lv3(lv, [R(1, 2), R(1, 3), R(2, 4)])),
    sar: lv => B.sar(rb(8, false), R(1, 3))
  };

  const TOPICS = [
    { g: 'Konversi bilangan (P12–13)', t: [['d2b', 'Desimal → biner'], ['d2o', 'Desimal → oktal'], ['d2h', 'Desimal → heksa'], ['b2d', 'Biner → desimal'], ['o2d', 'Oktal → desimal'], ['h2d', 'Heksa → desimal'], ['b2o', 'Biner → oktal'], ['o2b', 'Oktal → biner'], ['b2h', 'Biner → heksa'], ['h2b', 'Heksa → biner'], ['o2h', 'Oktal → heksa'], ['h2o', 'Heksa → oktal']] },
    { g: 'Operasi aritmatika biner (P14)', t: [['add', 'Penjumlahan'], ['sub', 'Pengurangan'], ['mul', 'Perkalian'], ['div', 'Pembagian']] },
    { g: 'Operasi logika & shift (P15)', t: [['and', 'AND'], ['or', 'OR'], ['xor', 'XOR'], ['not', 'NOT 8 bit'], ['shl', 'Shift kiri'], ['shr', 'Shift kanan logis'], ['sar', 'Shift kanan aritmetika']] }
  ];
  const TNAME = {}; TOPICS.forEach(g => g.t.forEach(([id, n]) => TNAME[id] = n));

  /* ---------- SOAL GAYA DOSEN (pakai N = digit terakhir NPM) ---------- */
  // template: 'N' = digit NPM, 'x' = digit acak (basis b), digit lain tetap
  const tpl = (t, N, b) => t.replace(/x/g, () => HX[R(0, b - 1)]).replace(/N/g, N);
  const both = (topic, q, parts) => mk(topic, q, parts.map(p => p.a), parts.map(p => p.h).join(''));

  // konversi ke biner + konversi balik
  function toBinBack(s, b) {
    let fw, bk;
    if (b === 10) { fw = decToBase(+s, 2); bk = baseToDec(fw.res, 2); }
    else if (b === 8) { fw = groupToBin(s, 3); bk = binToGroup(fw.res, 3); }
    else { fw = groupToBin(s, 4); bk = binToGroup(fw.res, 4); }
    const ok = b === 10 ? bk.res === String(+s) : strip(bk.res) === strip(s.toUpperCase());
    return mk('back', `${n2(s, b)} → biner, lalu konversi balik`, A1(fw.res, 2), h4(`Konversi ${NB[b]} → biner`) + fw.h + h4(`Konversi balik biner → ${NB[b]} (pemeriksaan)`) + bk.h + fin(ok ? 'Hasil konversi balik sama dengan bilangan awal ✓' : 'Periksa ulang'));
  }
  // ke oktal & heksa + konversi balik
  function toOctHexBack(s, b) {
    let o, hx, bo, bh;
    if (b === 10) { const n = +s; o = decToBase(n, 8); hx = decToBase(n, 16); bo = baseToDec(o.res, 8); bh = baseToDec(hx.res, 16); }
    else { o = binToGroup(s, 3); hx = binToGroup(s, 4); bo = groupToBin(o.res, 3); bh = groupToBin(hx.res, 4); }
    const h = h4(`Ke oktal`) + o.h + h4('Konversi balik oktal → ' + NB[b]) + bo.h + h4('Ke heksadesimal') + hx.h + h4('Konversi balik heksa → ' + NB[b]) + bh.h;
    return mk('octhex', `${n2(s, b)} → oktal dan heksadesimal, lalu konversi balik`, [{ lab: 'Oktal (basis 8)', val: o.res, base: 8 }, { lab: 'Heksa (basis 16)', val: hx.res, base: 16 }], h);
  }

  const api = { sup, n2, HX, R, pick, bin, pv, strip, decToBase, baseToDec, binToGroup, groupToBin, add, sub, mul, div, logic, not, shift, B, G, TOPICS, TNAME, tpl, toBinBack, toOctHexBack, rb, rdg };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OAK = api;
})(this);
