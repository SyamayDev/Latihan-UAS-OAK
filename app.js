{
  const E = window.OAK, PERT = window.PERT, MCQ = window.MCQ, ESSAY = window.ESSAY;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TAG = { back: 'Ke biner + konversi balik', octhex: 'Ke oktal & heksa + balik' };

  /* ---------- N (digit terakhir NPM) ---------- */
  let N = ls.get('oak-N', '');
  const npm = $('#npmN'); npm.value = N;
  const getN = () => /^[0-9]$/.test(N) ? N : '0';

  /* ---------- skor global & rekap ---------- */
  let G = ls.get('oak-g', { c: 0, t: 0 });
  let S = ls.get('oak-s', {});
  const gUpd = () => { $('#gScore').textContent = `${G.c} / ${G.t}`; };

  /* ---------- registri soal ---------- */
  const P = new Map(); let pid = 0;
  const VALID = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9A-F]+$/ };
  const norm = s => s.toUpperCase().replace(/[\s_₀-₉]/g, '');
  const same = (inp, a) => { const s = norm(inp); return !!s && VALID[a.base].test(s) && parseInt(s, a.base) === parseInt(a.val, a.base); };

  function itemHTML(p, letter, exam) {
    const id = 'p' + (++pid); p.id = id; p.exam = !!exam; P.set(id, p);
    const lt = letter ? `<b class="lt">${letter}.</b>` : '';
    if (p.essay) {
      return `<div class="it" id="${id}"><div class="ih">${lt}<div class="qq">${esc(p.q)}</div><span class="tg">${esc(PERT[p.p])}</span></div>
<textarea id="${id}-t" aria-label="Jawaban esai" placeholder="Tulis jawabanmu di sini"></textarea>
<div class="ia"><button data-act="esa" data-id="${id}"${exam ? ' hidden' : ''}>Lihat jawaban contoh</button></div>
<div class="ea" id="${id}-s" hidden>${esc(p.a)}<div class="sbx"><button data-act="self" data-v="1" data-id="${id}">Jawabanku sudah benar</button><button data-act="self" data-v="0" data-id="${id}">Masih kurang</button></div></div>
<div class="fb" id="${id}-f"></div></div>`;
    }
    const ins = p.ans.map((a, i) => `<label for="${id}-${i}">${a.lab}<input id="${id}-${i}" data-id="${id}" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="${a.base === 16 ? 'text' : 'numeric'}"></label>`).join('');
    return `<div class="it" id="${id}"><div class="ih">${lt}<div class="qq">${p.q}</div><span class="tg">${E.TNAME[p.topic] || TAG[p.topic] || ''}</span></div>
<div class="ia">${ins}<button class="pri" data-act="cek" data-id="${id}"${exam ? ' hidden' : ''}>Periksa</button><button data-act="sol" data-id="${id}"${exam ? ' hidden' : ''}>Pembahasan</button></div>
<div class="fb" id="${id}-f"></div><div class="sol" id="${id}-s" hidden>${p.h}</div></div>`;
  }

  function check(id, reveal) {
    const p = P.get(id); if (!p || p.essay) return false;
    const res = p.ans.map((a, i) => { const el = $(`#${id}-${i}`); const ok = same(el.value, a); el.classList.toggle('ok', ok); el.classList.toggle('no', !ok); return ok; });
    const all = res.every(Boolean); p.ok = all;
    const key = p.ans.length > 1 ? p.ans.map(a => `${a.lab.replace(/ \(.*$/, '')} = <span class="nb">${a.val}<sub>${a.base}</sub></span>`).join(', ') : `<span class="nb">${p.ans[0].val}<sub>${p.ans[0].base}</sub></span>`;
    const blank = p.ans.every((a, i) => !$(`#${id}-${i}`).value.trim());
    $(`#${id}-f`).innerHTML = all ? `<span class="y">✓ Benar.</span>` : reveal ? `<span class="n">✗ Belum tepat.</span> ${blank ? 'Tidak dijawab. ' : ''}Kunci: ${key}` : `<span class="n">✗ Belum tepat.</span> Coba lagi, atau buka pembahasan.`;
    if (!p.counted && !blank) {
      p.counted = 1; G.t++; if (all) G.c++; ls.set('oak-g', G); gUpd();
      const t = p.topic; S[t] = S[t] || { c: 0, t: 0 }; S[t].t++; if (all) S[t].c++; ls.set('oak-s', S); renderRekap();
    }
    return all;
  }

  function toggleSol(id, btn) {
    const s = $(`#${id}-s`); s.hidden = !s.hidden;
    if (btn) btn.textContent = s.hidden ? 'Pembahasan' : 'Tutup pembahasan';
  }

  /* ---------- SIMULASI ---------- */
  let sim = null, tLeft = 0, tId = 0;
  const LET = 'abcdefgh';
  const T = (t, b) => t.replace(/y/g, () => E.HX[E.R(1, b - 1)]).replace(/x/g, () => E.HX[E.R(0, b - 1)]).replace(/N/g, getN());

  function genPaket(pk, lv) {
    const g = k => E.G[k](lv);
    const conv = () => ['d2b', 'd2o', 'd2h', 'b2d', 'o2d', 'h2d', E.pick(['b2o', 'b2h']), E.pick(['o2b', 'h2b'])].map(g);
    if (pk === 'A') return [
      { t: 'Konversi sistem bilangan', ins: 'Konversikan bilangan berikut dengan cara seperti di slide (pembagian berulang, penjumlahan berbobot, atau pengelompokan bit).', it: conv() },
      { t: 'Operasi aritmatika biner', ins: 'Hitung langsung dalam basis dua, lalu verifikasi dengan desimal.', it: ['add', 'add', 'sub', 'sub', 'mul', 'mul', 'div', 'div'].map(g) },
      { t: 'Operasi logika dan pergeseran bit', ins: 'Kerjakan bit demi bit. NOT dan shift memakai word 8 bit.', it: ['and', 'or', 'xor', 'not', 'shl', 'shr', E.pick(['and', 'or', 'xor']), E.pick(['shl', 'shr'])].map(g) }];
    if (pk === 'B') {
      const by = p => shuffle(ESSAY.filter(q => q.p === p));
      const es = [...by('P9').slice(0, 3), ...by('P10').slice(0, 3), ...by('P11').slice(0, 2)].map(q => ({ ...q, essay: 1 }));
      return [
        { t: 'Teori: memori eksternal, I/O, dan sistem operasi', ins: 'Jawab singkat dan jelas. Setelah dikumpulkan, bandingkan dengan jawaban contoh lalu nilai sendiri.', it: es },
        { t: 'Konversi sistem bilangan', ins: 'Konversikan bilangan berikut dengan cara seperti di slide.', it: conv() },
        { t: 'Operasi aritmatika dan logika biner', ins: 'Kerjakan dalam basis dua. NOT dan shift memakai word 8 bit.', it: ['add', 'sub', 'mul', 'div', 'and', 'or', 'xor', E.pick(['not', 'shl', 'shr'])].map(g) }];
    }
    const d = t => T(t, 10), h = t => T(t, 16), o = L => E.rdg(L, 8);
    return [
      { t: 'Ubah ke dalam sistem bilangan desimal', ins: `N = ${getN()} (digit terakhir NPM).`, it: [E.B.b2d(E.rb(7)), E.B.b2d(E.rb(11)), E.B.o2d(o(3)), E.B.o2d(o(5)), E.B.h2d(h('yNxx')), E.B.h2d(h('yxNxy')), E.B.b2d(E.rb(8)), E.B.h2d(h('yxx'))] },
      { t: 'Konversi ke biner, lalu konversi balik untuk memeriksa', ins: 'Tulis hasil biner; konversi balik ada di pembahasan.', it: [E.toBinBack(d('yNx'), 10), E.toBinBack(o(3), 8), E.toBinBack(h('Nyxx'), 16), E.toBinBack(d('yxN'), 10), E.toBinBack(d('yxxN'), 10), E.toBinBack(o(4), 8), E.toBinBack(h('yxx'), 16), E.toBinBack(d('yNxx'), 10)] },
      { t: 'Ubah ke oktal dan heksadesimal, lalu konversi balik', ins: 'Isi dua jawaban: oktal dan heksadesimal.', it: [E.toOctHexBack(d('yNx'), 10), E.toOctHexBack(d('yxNx'), 10), E.toOctHexBack(E.rb(7), 2), E.toOctHexBack(d('yxN'), 10), E.toOctHexBack(E.rb(9), 2), E.toOctHexBack(d('yNxx'), 10), E.toOctHexBack(E.rb(10), 2), E.toOctHexBack(d('yxx'), 10)] }];
  }

  function renderSim() {
    const pk = $('#simPk').value, lv = +$('#simLv').value;
    const parts = genPaket(pk, lv);
    sim = { parts, done: false };
    let h = `<div class="ph"><h2>Paket ${pk} · 3 bagian × 8 butir</h2><span class="tm" id="simClock"></span></div>`;
    parts.forEach((b, i) => {
      h += `<div class="bg"><h3><em>${['I', 'II', 'III'][i]}.</em> ${b.t}<span class="bs" id="bs${i}"></span></h3><p class="ins">${b.ins}</p>`;
      b.ids = b.it.map((p, j) => { h += itemHTML(p, LET[j], true); return p.id; });
      h += '</div>';
    });
    h += `<div class="bar"><button class="pri" id="simSubmit">Kumpulkan &amp; nilai</button></div><div id="simRes"></div>`;
    $('#simPaper').innerHTML = h;
    clock();
  }

  function submitSim() {
    if (!sim || sim.done) return;
    sim.done = true; stopTimer();
    sim.parts.forEach(b => b.ids.forEach(id => {
      const p = P.get(id); p.exam = false;
      $$(`#${id} .ia button`).forEach(x => x.hidden = false);
      if (p.essay) $(`#${id}-s`).hidden = false; else check(id, true);
    }));
    $('#simSubmit').hidden = true;
    scoreSim();
  }

  function scoreSim() {
    if (!sim || !sim.done) return;
    let tot = 0, tn = 0, pend = 0;
    const per = sim.parts.map((b, i) => {
      let c = 0;
      b.ids.forEach(id => { const p = P.get(id); if (p.essay) { if (p.self === 1) c++; if (p.self == null) pend++; } else if (p.ok) c++; });
      $(`#bs${i}`).textContent = `${c} / ${b.ids.length} benar`;
      tot += c; tn += b.ids.length; return c;
    });
    $('#simRes').innerHTML = `<div class="res"><div>Total benar<b>${tot} / ${tn}</b>${Math.round(tot / tn * 100)}%</div>${per.map((c, i) => `<div>Bagian ${['I', 'II', 'III'][i]}<b>${c} / 8</b>${esc(sim.parts[i].t)}</div>`).join('')}</div>${pend ? `<p class="mut">${pend} butir esai belum kamu nilai sendiri.</p>` : ''}<div class="bar"><button class="pri" data-act="simagain">Buat paket baru</button></div>`;
  }

  const fmtT = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  function clock() { const c = $('#simClock'); if (c) c.textContent = tId ? `Sisa ${fmtT(tLeft)}` : ''; }
  function stopTimer() { clearInterval(tId); tId = 0; $('#simTime').textContent = 'Mulai timer 100 menit'; clock(); }
  function startTimer() {
    tLeft = 100 * 60; $('#simTime').textContent = 'Hentikan timer';
    tId = setInterval(() => { tLeft--; clock(); if (tLeft <= 0) { stopTimer(); submitSim(); } }, 1000); clock();
  }

  /* ---------- LATIHAN ---------- */
  const ALLT = E.TOPICS.flatMap(g => g.t.map(x => x[0]));
  let sel = new Set(ls.get('oak-sel', ['d2b', 'd2h', 'b2d', 'h2d', 'add', 'sub', 'mul', 'div', 'and', 'xor', 'not', 'shl']));
  function renderChips() {
    $('#topicChips').innerHTML = E.TOPICS.map(g => `<p class="tg2">${g.g}</p><div class="chips">${g.t.map(([id, n]) => `<button data-act="tp" data-t="${id}" class="${sel.has(id) ? 'on' : ''}" aria-pressed="${sel.has(id)}">${n}</button>`).join('')}</div>`).join('');
  }
  function newLat() {
    const pool = sel.size ? [...sel] : ALLT;
    const p = E.G[E.pick(pool)](+$('#latLv').value);
    $('#latCard').innerHTML = `<div class="card">${itemHTML(p, '')}<div class="ia"><button data-act="next">Soal berikutnya →</button></div></div>`;
  }
  function renderRekap() {
    const rows = ALLT.filter(t => S[t] && S[t].t);
    $('#rekap').innerHTML = rows.length ? rows.map(t => { const r = S[t], pc = Math.round(r.c / r.t * 100); return `<div class="rr"><span>${E.TNAME[t] || TAG[t]}</span><span class="tr"><i style="width:${pc}%"></i></span><span>${r.c}/${r.t}</span></div>`; }).join('') + `<p class="mut" style="font-size:14px">Topik dengan bar pendek = prioritas latihan.</p>`
      : '<p class="mut">Belum ada data. Kerjakan beberapa soal, rekap benar/salah per topik muncul di sini.</p>';
  }

  /* ---------- SOAL SLIDE ---------- */
  function slideGroups() {
    const B = E.B, n = getN(), r = s => s.replace(/N/g, n);
    const tri = [205, 554, 789];
    return [
      { t: 'P12–13 · Contoh penyelesaian di slide', it: [B.d2b(9), B.d2o(529), B.d2h(2479), B.b2d('1011'), B.o2d('624'), B.h2d('624'), B.b2o('110010'), B.o2b('624'), B.b2h('100111001011'), B.h2b('2AC')] },
      {
        t: 'P12–13 · Latihan konversi', it: [...tri.map(B.d2b), ...tri.map(B.d2o), ...tri.map(B.d2h), ...['110101', '10110110', '111001011'].map(B.b2d), ...['527', '634', '1752'].map(B.o2d), ...['2A7', 'B4F', '1C9'].map(B.h2d),
        ...['1110101', '01100101', '101110011'].map(B.b2o), ...['723', '154', '607'].map(B.o2b), ...['101111000111', '100010001000', '110101101011'].map(B.b2h), ...['F1D', '9B7', '3AC'].map(B.h2b)]
      },
      {
        t: `P12–13 · "Latihan agar pemahamannya lebih paten" dengan N = ${n}`, lab: ['1a', '1b', '1c', '1d', '1e', '1f', '2a', '2b', '2c', '2d', '3a', '3b', '3c', 'Ka', 'Kb'],
        it: [B.b2d('1000110'), B.b2d('11010010011'), B.o2d('345'), B.o2d('15324'), B.h2d(r('1NAB')), B.h2d(r('2FNE2')),
        E.toBinBack(r('2N8'), 10), E.toBinBack('513', 8), E.toBinBack(r('NC2D'), 16), E.toBinBack(r('37N'), 10),
        E.toOctHexBack(r('2N9'), 10), E.toOctHexBack(r('50N0'), 10), E.toOctHexBack('1101110', 2),
        B.b2d('11011101'), B.d2b(+r('792N'))]
      },
      {
        t: 'P14 · Contoh dan latihan aritmatika biner', it: [B.add('1011', '0110'), B.add('1010', '0101'), B.add('1101', '0111'), B.add('10111', '01010'),
        B.sub('10110', '01101'), B.sub('11001', '00111'), B.sub('10110', '01001'), B.sub('100000', '001101'),
        B.mul('1011', '0101'), B.mul('101', '11'), B.mul('110', '101'), B.mul('1011', '11'),
        B.div('110010', '101'), B.div('10100', '100'), B.div('11110', '10'), B.div('11011', '101')]
      },
      {
        t: 'P15 · Contoh dan latihan logika &amp; shift', it: [B.and('1101', '1011'), B.and('1010', '1100'), B.and('1111', '0101'), B.and('100101', '111000'),
        B.or('1101', '1011'), B.or('1010', '1100'), B.or('1001', '0110'), B.or('001101', '110010'),
        B.xor('1101', '1011'), B.xor('1010', '1100'), B.xor('1111', '0101'), B.xor('100101', '111000'),
        B.not('00101101'), B.not('00001111'), B.not('10101010'), B.not('00110010'),
        B.shl('00110110', 1), B.shr('00110110', 2), B.shl('00010110', 1), B.shr('10110000', 2), B.shl('00100101', 2)]
      }];
  }
  function renderSlide() {
    const gs = slideGroups();
    $('#slideJump').innerHTML = gs.map((g, i) => `<button data-act="jump" data-g="${i}">${g.t.split(' · ')[0]} · ${g.t.split(' · ')[1].replace(/ dengan N.*$/, '').replace(/"/g, '')}</button>`).join('');
    $('#slideList').innerHTML = gs.map((g, i) => `<div class="sg paper" id="sg${i}"><h3>${g.t}</h3>${i === 2 && !/^[0-9]$/.test(N) ? '<p class="nt">Isi digit terakhir NPM di bagian atas halaman; sementara dipakai N = 0.</p>' : ''}${g.it.map((p, j) => itemHTML(p, g.lab ? g.lab[j] : String(j + 1))).join('')}</div>`).join('');
  }

  /* ---------- TEORI ---------- */
  const PK = Object.keys(PERT);
  let thSel = new Set(PK), thMode = 'mc', mcOrd = MCQ.map((_, i) => i), esOrd = ESSAY.map((_, i) => i), mcAns = {};
  const short = p => PERT[p].split(' ')[0];
  function renderThChips() {
    const src = thMode === 'mc' ? MCQ : ESSAY;
    $('#thChips').innerHTML = PK.map(k => { const c = src.filter(q => q.p === k).length; return c ? `<button data-act="th" data-k="${k}" class="${thSel.has(k) ? 'on' : ''}" aria-pressed="${thSel.has(k)}">${PERT[k]} (${c})</button>` : ''; }).join('');
  }
  function mcCard(i, k) {
    const q = MCQ[i], an = mcAns[i];
    const ops = q.o.map((o, j) => { let c = ''; if (an != null) { if (j === q.a) c = 'ok'; else if (j === an) c = 'no'; } return `<button data-act="mc" data-q="${i}" data-o="${j}" class="${c}"><b>${'ABCD'[j]}</b><span>${esc(o)}</span></button>`; }).join('');
    return `<div class="mc" id="mc${i}"><div class="qh"><span class="qt">${k}. ${esc(q.q)}</span><span class="pl">${short(q.p)}${q.x ? ' · pengayaan' : ''}</span></div><div class="opts">${ops}</div>${an != null ? `<div class="ex">${an === q.a ? '✓ Benar. ' : `✗ Jawaban benar: ${'ABCD'[q.a]}. `}${esc(q.e)}</div>` : ''}</div>`;
  }
  function esCard(i, k) {
    const q = ESSAY[i];
    return `<div class="mc"><div class="qh"><span class="qt">${k}. ${esc(q.q)}</span><span class="pl">${short(q.p)}</span></div><textarea aria-label="Jawaban esai" placeholder="Tulis poin-poin jawabanmu dulu…"></textarea><div class="sbx"><button data-act="esr">Lihat jawaban contoh</button></div><div class="ea" hidden>${esc(q.a)}</div></div>`;
  }
  function renderTheory() {
    const ord = thMode === 'mc' ? mcOrd : esOrd, src = thMode === 'mc' ? MCQ : ESSAY;
    const list = ord.filter(i => thSel.has(src[i].p));
    $('#thCount').textContent = `${list.length} soal ${thMode === 'mc' ? 'pilihan ganda' : 'esai'} ditampilkan.`;
    $('#thList').innerHTML = list.map((i, k) => thMode === 'mc' ? mcCard(i, k + 1) : esCard(i, k + 1)).join('');
    thScore();
  }
  function thScore() {
    const ks = Object.keys(mcAns); const c = ks.filter(i => mcAns[i] === MCQ[i].a).length;
    $('#thScore').textContent = `${c} / ${ks.length}`;
  }

  /* ---------- RINGKASAN ---------- */
  $('#rgTab').innerHTML = Array.from({ length: 16 }, (_, i) => `<tr><td class="m">${i}</td><td class="m">${E.bin(i, 4)}</td><td class="m">${i.toString(8)}</td><td class="m">${E.HX[i]}</td></tr>`).join('');
  $('#rgPow').innerHTML = Array.from({ length: 13 }, (_, n) => `<tr><td class="m">${n}</td><td class="m">${2 ** n}</td><td class="m">${n <= 5 ? 8 ** n : ''}</td><td class="m">${n <= 4 ? 16 ** n : ''}</td></tr>`).join('');

  /* ---------- EVENT ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-act], button[id]'); if (!b) return;
    const id = b.dataset.id;
    switch (b.dataset.act || b.id) {
      case 'cek': check(id); break;
      case 'sol': toggleSol(id, b); break;
      case 'esa': $(`#${id}-s`).hidden = false; b.hidden = true; break;
      case 'self': {
        const p = P.get(id); p.self = +b.dataset.v;
        $(`#${id}-f`).innerHTML = p.self ? '<span class="y">✓ Dinilai benar.</span>' : '<span class="n">✗ Dinilai kurang, pelajari jawaban contoh.</span>';
        scoreSim(); break;
      }
      case 'next': newLat(); { const i = $('#latCard input'); if (i) i.focus(); } break;
      case 'tp': { const t = b.dataset.t; sel.has(t) ? sel.delete(t) : sel.add(t); ls.set('oak-sel', [...sel]); renderChips(); break; }
      case 'jump': $('#sg' + b.dataset.g).scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'th': { const k = b.dataset.k; thSel.has(k) ? thSel.delete(k) : thSel.add(k); renderThChips(); renderTheory(); break; }
      case 'mc': { const i = +b.dataset.q; if (mcAns[i] != null) break; mcAns[i] = +b.dataset.o; const card = $('#mc' + i); const k = card.querySelector('.qt').textContent.split('.')[0]; card.outerHTML = mcCard(i, k); thScore(); break; }
      case 'esr': { const c = b.closest('.mc'); c.querySelector('.ea').hidden = false; b.hidden = true; break; }
      case 'simagain': renderSim(); $('#simPaper').scrollIntoView({ block: 'start' }); break;
      case 'simNew': renderSim(); break;
      case 'simSubmit': submitSim(); break;
      case 'simTime': tId ? stopTimer() : startTimer(); break;
      case 'latNew': newLat(); break;
      case 'latAll': sel = new Set(ALLT); ls.set('oak-sel', [...sel]); renderChips(); break;
      case 'latNone': sel = new Set(); ls.set('oak-sel', []); renderChips(); break;
      case 'rkReset': S = {}; ls.set('oak-s', S); renderRekap(); break;
      case 'thShuf': if (thMode === 'mc') mcOrd = shuffle(mcOrd); else esOrd = shuffle(esOrd); renderTheory(); break;
      case 'thReset': mcAns = {}; mcOrd = MCQ.map((_, i) => i); esOrd = ESSAY.map((_, i) => i); renderTheory(); break;
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.matches('.ia input')) return;
    e.preventDefault();
    const id = e.target.dataset.id, p = P.get(id); if (!p) return;
    if (p.exam) { const all = $$('#simPaper .ia input'); const nx = all[all.indexOf(e.target) + 1]; if (nx) nx.focus(); }
    else if (check(id) && $('#latCard').contains(e.target)) { const nb = $('#latCard [data-act=next]'); if (nb) nb.focus(); }
  });
  npm.addEventListener('input', () => { N = npm.value.replace(/\D/g, '').slice(-1); npm.value = N; ls.set('oak-N', N); renderSlide(); });
  $('#thMode').addEventListener('change', e => { thMode = e.target.value; renderThChips(); renderTheory(); });
  $('#latLv').addEventListener('change', newLat);

  /* ---------- ROUTER ---------- */
  const VIEWS = ['simulasi', 'latihan', 'slide', 'teori', 'ringkasan'];
  function route() {
    const h = location.hash.slice(1), v = VIEWS.includes(h) ? h : 'simulasi';
    VIEWS.forEach(x => $('#v-' + x).classList.toggle('on', x === v));
    $$('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  }
  addEventListener('hashchange', () => { route(); scrollTo(0, 0); });

  gUpd(); renderChips(); renderRekap(); newLat(); renderSim(); renderSlide(); renderThChips(); renderTheory(); route();
}
