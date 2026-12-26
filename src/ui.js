/* Ekrany i obsługa. Stan zapisuje się w pamięci telefonu (localStorage). */
{
  const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#sheet'), toastEl = $('#toast');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'kapsle-v1', E = Engine;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let embedded = false; try { embedded = self !== top; } catch { embedded = true; }

  /* ---------- stan ---------- */
  const fresh = () => ({ pools: defaultPools(), fmt: { lm: 'liga', le: 'liga', lk: 'liga' }, custom: {}, r: {}, stars: [], manual: true, T: {}, cup: [] });
  let S = fresh();
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.pools && o.T) S = Object.assign(fresh(), o); } catch {}
  let saveWarned = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { if (!saveWarned) { saveWarned = true; toast('Telefon nie pozwala zapisać gry. Po zamknięciu turniej zniknie.'); } } };
  let V = { scr: 'home', c: 'lm', tab: 'mecze', rd: null, swap: null, last: null };
  let ed = null, live = null, auto = null, champShow = false, bankQ = { cat: 'pl', q: '', slot: null }, form = null;

  const tm = id => { const t = S.custom[id] || TEAMS[id]; return t && { ...t, r: S.r[id] ?? t.r }; };
  const all = () => [...Object.keys(TEAMS), ...Object.keys(S.custom)];
  const T = () => S.T[V.c];
  const tt = id => T()?.teams[id] || tm(id);
  const star = id => S.stars.includes(id);
  const pkey = (c = V.c) => c + ':' + S.fmt[c];
  const pool = (c = V.c) => S.pools[pkey(c)];
  const drawing = t => t && t.i < t.seq.length;
  const plural = (n, a, b, c) => n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;

  /* ---------- ikony i kapsle ---------- */
  const I = {
    back: '<path d="M15 5l-7 7 7 7"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l4.3 3.1-1.7 5H9.4l-1.7-5z"/>', table: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    tree: '<path d="M4 5h6v6H4M4 13h6v6M10 8h5v8h-5M15 12h5"/>', mix: '<path d="M4 7h3l9 10h4M4 17h3l2.5-2.8M13.5 9.8L16 7h4M17.5 4.5L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500"/>',
    undo: '<path d="M4 9h10a5 5 0 010 10H8M8 5L4 9l4 4"/>', sort: '<path d="M5 19V9M12 19V5M19 19v-6"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    swap: '<path d="M5 8h13M14 4l4 4-4 4M19 16H6M10 12l-4 4 4 4"/>', del: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>', phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>', fast: '<path d="M4 6l7 6-7 6zM12 6l7 6-7 6z"/>', edit: '<path d="M5 19l1-4L16 5l3 3L9 18z"/>'
  };
  const ic = n => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1b1600" d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.600l-6 3.300 1.300-6.700-5-4.700 6.800-.8z"/></svg>';

  const hex = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)); };
  const lum = c => { const [r, g, b] = hex(c); return (r * 299 + g * 587 + b * 114) / 255000; };
  const dark = (c, k) => '#' + hex(c).map(v => Math.round(v * k).toString(16).padStart(2, '0')).join('');
  const rect = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const PAT = {
    solid: () => '', stripes: b => [21, 44, 67].map(x => rect(x, 0, 12, 100, b)).join(''), hoops: b => [21, 44, 67].map(y => rect(0, y, 100, 12, b)).join(''),
    halves: b => rect(50, 0, 50, 100, b), diag: b => `<path d="M100 0V100H0z" fill="${b}"/>`, sleeves: b => rect(0, 0, 26, 100, b) + rect(74, 0, 26, 100, b),
    center: (b, a) => rect(35, 0, 30, 100, lum(a) > .7 ? a : '#fff') + rect(38, 0, 24, 100, b), band: b => rect(0, 35, 100, 30, b), sash: b => `<path d="M-8 22L22 -8 108 78 78 108z" fill="${b}"/>`
  };
  const PNAMES = { solid: 'gładki', stripes: 'pasy pionowe', hoops: 'pasy poziome', halves: 'połówki', sleeves: 'rękawy', center: 'pas na środku', band: 'pas przez pierś', sash: 'szarfa', diag: 'na skos' };
  function cap(t, sz = 44, style = '') {
    const [p, a, b, tx, ring] = t.kit, rim = lum(a) > .82 ? '#CFD5E0' : dark(a, .82), txt = sz >= 42;
    const out = lum(tx) > .55 ? (lum(a) > .55 || lum(b) > .55 ? '#111' : dark(a, .55)) : '#fff';
    const fs = t.code.length > 3 ? 22 : t.code.length < 3 ? 34 : 28;
    return `<svg class="cap" width="${sz}" height="${sz}" viewBox="0 0 100 100" aria-hidden="true"${style && ` style="${style}"`}><use href="#crimp" fill="${rim}"/><use href="#teeth"/><g clip-path="url(#face)">${rect(0, 0, 100, 100, a)}${PAT[p](b, a)}</g><circle cx="50" cy="50" r="38" fill="none" stroke="${ring || '#000'}" stroke-width="${ring ? 4 : 3}"${ring ? '' : ' stroke-opacity=".2"'}/><use href="#gloss"/>${txt ? `<text x="50" y="${50 + fs * .36}" font-size="${fs}" fill="${tx}" stroke="${out}" stroke-width="${p === 'solid' ? 0 : 6}">${esc(t.code)}</text>` : ''}</svg>`;
  }
  const back = (sz = 60) => `<svg class="cap" width="${sz}" height="${sz}" viewBox="0 0 100 100" aria-hidden="true"><use href="#crimp" fill="#B9C0CC"/><use href="#teeth"/><circle cx="50" cy="50" r="39" fill="#E3E7EE"/><circle cx="50" cy="50" r="31" fill="none" stroke="#C3CAD6" stroke-width="3"/><circle cx="50" cy="50" r="20" fill="#D3D9E3"/><use href="#gloss"/></svg>`;
  const hole = (sz = 60) => `<svg class="cap" width="${sz}" height="${sz}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="var(--tint)" stroke="var(--mut)" stroke-width="3" stroke-dasharray="8 6"/><path d="M50 33v34M33 50h34" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/></svg>`;

  /* ---------- drobne ---------- */
  let toastT;
  function toast(m) { const host = dlg.open ? dlg : document.body; host.append(toastEl); toastEl.textContent = m; requestAnimationFrame(() => toastEl.classList.add('on')); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); }
  function sheet(title, body, tall) {
    dlg.className = tall ? 'tall' : ''; dlg.dataset.c = V.c;
    dlg.innerHTML = `<div class="sh"><h2 id="sht">${esc(title)}</h2><button class="icon" data-a="close" aria-label="Zamknij">${ic('x')}</button></div><div class="sb">${body}</div>`;
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('.sb').scrollTop = 0;
  }
  function close() {
    if (!dlg.open) return; dlg.close(); document.body.append(toastEl); dlg.innerHTML = '';
    // remis w dwumeczu bez wskazanego zwycięzcy karnych: wynik nie zostaje zapisany
    const o = ed; ed = null; if (o?.tie && o.tie.legs.every(l => l.s) && !o.tie.w) { o.m.s = null; save(); render(); }
  }
  const row = (a, icon, name, sub = '', extra = '') => `<button class="row" data-a="${a}" ${extra}>${ic(icon)}<span>${name}${sub && `<small>${sub}</small>`}</span></button>`;

  function go(v) { stopAll(); V = { ...V, swap: null, last: null, ...v }; try { history.pushState({ ...V }, ''); } catch {} render(true); }
  let leaving = false;
  function home() { stopAll(); if (leaving) return; if (!embedded && history.state?.scr === 'cup') { leaving = true; history.back(); } else { V = { ...V, scr: 'home' }; render(true); } }
  addEventListener('popstate', e => {
    leaving = false;
    if (dlg.open || champShow) { close(); champShow = false; try { history.pushState({ ...V }, ''); } catch {} render(); return; }
    stopAll(); V = { ...V, scr: 'home', swap: null, ...(e.state || {}) }; render(true);
  });
  function stopAll() { clearInterval(auto); auto = null; if (live) endLive(true); }

  /* ---------- start ---------- */
  function status(c) {
    const t = S.T[c];
    if (!t) return S.fmt[c] === 'liga' ? 'Faza ligowa, 36 drużyn' : 'Osiem grup, 32 drużyny';
    if (drawing(t)) return `Losowanie trwa, zostało ${t.seq.length - t.i} ${plural(t.seq.length - t.i, 'kapsel', 'kapsle', 'kapsli')}`;
    if (t.champ) return `Wygrywa ${t.teams[t.champ].name}`;
    const r = curRound(t); return typeof r === 'number' ? `Gramy kolejkę ${r} z ${t.rounds}` : `Gramy ${rname(r).toLowerCase()}`;
  }
  function pile(c) {
    const t = S.T[c], ids = (t ? t.pots : S.pools[pkey(c)]).flat().filter(Boolean), get = id => t ? t.teams[id] : tm(id);
    const pick = [...new Set([...(t?.champ ? [t.champ] : []), ...ids.filter(star), ...ids])].slice(0, 5);
    const at = [[128, -26, 50, 12], [70, 86, 8, -16], [60, 92, 97, 24], [52, 150, 3, -8], [46, 14, 2, 30]];
    return pick.map((id, i) => { const [s, r, y, a] = at[i]; return cap(get(id), s, `right:${r}px;top:calc(${y}% - ${s * y / 100}px);rotate:${a}deg`); }).join('');
  }
  function vHome() {
    return `<div class="home"><header class="brand" data-c="lm"><h1>Kapsle</h1>${canInstall() ? '<button data-a="install">Dodaj do telefonu</button>' : ''}</header>
      <div class="bands">${Object.keys(COMPS).map(c => `<button class="band" data-c="${c}" data-a="open" data-id="${c}"><span class="pile">${pile(c)}</span><h2>${COMPS[c].name.replace(' ', '<br>')}</h2><p>${esc(status(c))}</p></button>`).join('')}</div>
      ${S.cup.length ? `<section class="shelf" data-c="lm"><h2>Gablota zwycięzców</h2><ul>${S.cup.slice().reverse().map(x => `<li>${cap(x.t, 64)}<b>${esc(x.t.name)}</b><span>${COMPS[x.c].name}</span></li>`).join('')}</ul></section>` : ''}
      <footer class="foot" data-c="lm"><p>Aplikację stworzył <a href="mailto:przemyslaw@plewinski.pl">przemyslaw@plewinski.pl</a> <span>przy pomocy Claude Code</span></p><p>Wersja ${APP.ver}, opublikowana ${APP.date}</p></footer></div>`;
  }

  /* ---------- pula drużyn ---------- */
  const topbar = (menu = true) => `<div class="top"><button class="icon" data-a="home" aria-label="Wróć do pucharów">${ic('back')}</button><h1>${COMPS[V.c].name}</h1>${menu ? `<button class="icon" data-a="menu" aria-label="Więcej">${ic('more')}</button>` : '<span></span>'}</div>`;
  function club(id, slot) {
    if (!id) return `<li><button class="club hole" data-a="${V.swap ? 'swapto' : 'addto'}" data-id="${slot}">${hole()}Dodaj drużynę</button></li>`;
    const t = tm(id), sel = V.swap === slot;
    return `<li><button class="club${sel ? ' pick' : ''}" data-a="${V.swap ? 'swapto' : 'club'}" data-id="${slot}">${cap(t, 64)}${esc(t.name)}${star(id) ? `<span class="star">${STAR}<span class="hid">nasza drużyna</span></span>` : ''}</button></li>`;
  }
  function vPool() {
    const f = S.fmt[V.c], P = pool(), n = P.flat().length, gaps = P.flat().filter(x => !x).length, ours = P.flat().filter(id => id && star(id));
    return `<div><div class="ground">${topbar()}<div class="wrap">
        <div class="seg" role="group" aria-label="Zasady turnieju"><button data-a="fmt" data-id="liga" aria-pressed="${f === 'liga'}"><b>Nowe zasady</b>Jedna wielka tabela</button><button data-a="fmt" data-id="grupy" aria-pressed="${f === 'grupy'}"><b>Stary styl</b>Osiem grup po cztery</button></div>
        <p class="lead">${f === 'liga' ? `36 drużyn. Każda gra ${COMPS[V.c].rounds} meczów z różnymi rywalami.` : '32 drużyny. W grupie każdy gra z każdym u siebie i na wyjeździe.'}</p></div></div><div class="edge"></div>
      <div class="wrap pad">
        <div class="ours">${ours.length ? `<div class="set">${ours.slice(0, 4).map(id => cap(tm(id), 44)).join('')}</div><p><b>Nasze drużyny.</b> Ich mecze możecie rozegrać sami i wpisać wyniki.</p>` : `<span class="star">${STAR}</span><p><b>Wybierzcie swoje drużyny.</b> Dotknij kapsla i oznacz go gwiazdką.</p>`}</div>
        <div class="tools"><button class="alt" data-a="mix">${ic('mix')}Zamieszaj</button><button class="alt" data-a="bysort">${ic('sort')}Koszyki według siły</button><button class="alt" data-a="season">${ic('undo')}Sezon 26/27</button></div>
        ${P.map((p, i) => `<section class="pot"><h2>Koszyk ${i + 1}</h2><ul class="${p.length === 8 ? 'c4' : ''}">${p.map((id, j) => club(id, i + '-' + j)).join('')}</ul></section>`).join('')}
      </div>
      <div class="dock"><div class="wrap">${V.swap ? `<p class="note" style="margin:0">Wybierz kapsel, z którym ${esc(tm(at(V.swap)).name)} zamieni się miejscem.</p><button class="alt" data-a="unswap">Anuluj zamianę</button>`
        : gaps ? `<button class="go" data-a="fill">Dolosuj ${gaps} ${plural(gaps, 'brakującą drużynę', 'brakujące drużyny', 'brakujących drużyn')}</button>` : `<button class="go" data-a="start">Losuj ${n} ${plural(n, 'drużynę', 'drużyny', 'drużyn')}</button>`}</div></div></div>`;
  }
  const at = (slot, P = pool()) => { const [i, j] = slot.split('-'); return P[i][j]; };
  const put = (slot, id, P = pool()) => { const [i, j] = slot.split('-'); P[i][j] = id; };
  const whereIs = id => { for (const c in COMPS) { const P = S.pools[c + ':' + S.fmt[V.c]]; for (let i = 0; i < P.length; i++) { const j = P[i].indexOf(id); if (j >= 0) return { c, slot: i + '-' + j, P }; } } return null; };
  const repot = (ids, P) => { const s = ids.slice().sort((a, b) => (b && tm(b).r || 0) - (a && tm(a).r || 0)); let k = 0; P.forEach(p => p.forEach((_, j) => p[j] = s[k++])); };

  function clubSheet(slot) {
    const id = at(slot), t = tm(id);
    sheet(t.name, `<div class="head">${cap(t, 92)}<p><b>${KRAJE[t.c]}</b>Koszyk ${+slot.split('-')[0] + 1}</p></div>
      <button class="sw row" role="switch" aria-checked="${star(id)}" data-a="star" data-id="${id}"><span>Nasza drużyna<small>Jej mecze możecie grać sami</small></span><i></i></button>
      <label class="field" style="margin-top:16px"><span>Siła w symulacji: <output id="rv">${t.r}</output></span><input type="range" id="rate" min="40" max="99" value="${t.r}" data-in="rate" data-id="${id}"></label>
      ${row('replace', 'mix', 'Zamień na inną drużynę', 'Z innego pucharu, z Polski, ze świata', `data-id="${slot}"`)}${row('swap', 'swap', 'Zamień miejscami w koszykach', '', `data-id="${slot}"`)}
      ${S.custom[id] ? row('editc', 'edit', 'Zmień wygląd i nazwę', '', `data-id="${id}"`) : ''}${row('drop', 'del', 'Wyrzuć z puli', 'Zostanie wolne miejsce', `data-id="${slot}"`)}`);
  }

  const CATS = { lm: 'Liga Mistrzów', le: 'Liga Europy', lk: 'Liga Konferencji', pl: 'Polska', eu: 'Reszta Europy', sw: 'Świat', my: 'Nasze własne' };
  function bank() {
    const x = bankQ.slot && at(bankQ.slot);
    sheet(x ? `Kto zamiast: ${tm(x).name}?` : 'Dodaj drużynę', `<label class="field"><span class="hid">Szukaj drużyny</span><input type="search" id="bq" placeholder="Szukaj drużyny lub kraju" value="${esc(bankQ.q)}" data-in="bank" autocomplete="off"></label>
      <div class="chips" role="group" aria-label="Skąd drużyna">${Object.entries(CATS).map(([k, n]) => `<button data-a="cat" data-id="${k}" aria-pressed="${!bankQ.q && bankQ.cat === k}">${n}</button>`).join('')}</div><div id="bl">${bankList()}</div>`, true);
    const ch = dlg.querySelector('.chips'), on = ch.querySelector('[aria-pressed=true]'); if (on) ch.scrollLeft = on.offsetLeft - 20;
  }
  function bankList() {
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/ø/g, 'o'), q = norm(bankQ.q.trim());
    let ids = q ? all().filter(id => { const t = tm(id); return norm(t.name + ' ' + KRAJE[t.c] + ' ' + t.code).includes(q); })
      : bankQ.cat === 'my' ? Object.keys(S.custom) : SEASON[bankQ.cat] ? SEASON[bankQ.cat].flat() : Object.keys(TEAMS).filter(id => TEAMS[id].grp === bankQ.cat);
    const mk = bankQ.cat === 'my' || q ? `<button class="alt" style="width:100%;margin-bottom:16px" data-a="newc">${ic('plus')}Stwórz własną drużynę</button>` : '';
    if (!ids.length) return mk + `<p class="muted">${q ? 'Nie ma takiej drużyny w bazie. Możecie ją stworzyć.' : 'Tu pojawią się drużyny, które sami wymyślicie.'}</p>`;
    return mk + `<ul class="bank">${ids.map(id => { const t = tm(id), w = whereIs(id), here = w && w.c === V.c; return `<li><button class="club" data-a="take" data-id="${id}" ${here ? 'aria-disabled="true"' : ''}>${cap(t, 60)}<span>${esc(t.name)}${w ? `<small><br>${here ? 'już w puli' : COMPS[w.c].name}</small>` : ''}</span></button></li>`; }).join('')}</ul>`;
  }
  function take(id) {
    const w = whereIs(id), slot = bankQ.slot; if (w && w.c === V.c) return toast(`${tm(id).name} już jest w tej puli`);
    const old = at(slot); put(slot, id); let msg = `${tm(id).name} gra ${COMPS[V.c].loc}`;
    if (w) { put(w.slot, old || null, w.P); msg += old ? `, a ${tm(old).name} idzie ${COMPS[w.c].to}` : `. ${COMPS[w.c].name} ma teraz wolne miejsce`; }
    save(); close(); render(); toast(msg);
  }

  /* ---------- własna drużyna ---------- */
  const COL = ['#E2061A', '#8A1538', '#F2700D', '#FFD500', '#0B8A44', '#7CC75A', '#5DB5E8', '#1550C0', '#12305E', '#5B2A86', '#F48FB9', '#7A4A22', '#111111', '#7D8696', '#D9DEE7', '#FFFFFF'];
  function formTeam() {
    const [p, a, b] = [form.p, form.a, form.b], tx = lum(p === 'band' || p === 'center' ? b : a) > .6 ? '#111' : '#fff';
    return { id: form.id, name: form.name.trim() || 'Moja drużyna', code: (form.code || autoCode(form.name)).toUpperCase(), c: 'XXX', r: form.r, kit: [p, a, b, tx, ''], grp: 'my' };
  }
  const autoCode = n => (n.replace(/^(FC|KS|MKS|UKS)\s+/i, '').replace(/[^\p{L}\d]/gu, '').slice(0, 3) || 'MY');
  function customSheet() {
    sheet(form.id ? 'Zmień drużynę' : 'Własna drużyna', `<div class="head"><span id="cp">${cap(formTeam(), 104)}</span><p>Wymyślcie nazwę, kolory i wzór. Kapsel zmienia się od razu.</p></div>
      <label class="field"><span>Nazwa</span><input type="text" id="cn" maxlength="18" value="${esc(form.name)}" data-in="cn" autocomplete="off"></label>
      <label class="field"><span>Skrót na kapslu (do 3 znaków)</span><input type="text" id="cc" maxlength="3" value="${esc(form.code)}" placeholder="${esc(autoCode(form.name).toUpperCase())}" data-in="cc" autocomplete="off"></label>
      <div class="field"><span>Wzór</span><div class="pats" id="pats"></div></div><div class="field"><span>Pierwszy kolor</span><div class="sws" id="sa"></div></div><div class="field"><span>Drugi kolor</span><div class="sws" id="sb"></div></div>
      <label class="field"><span>Siła w symulacji: <output id="rv">${form.r}</output></span><input type="range" min="40" max="99" value="${form.r}" data-in="cr"></label>
      <button class="go" data-a="savec">${form.id ? 'Zapisz zmiany' : 'Dodaj do puli'}</button>${form.id ? '<button class="alt" style="width:100%" data-a="delc">Usuń tę drużynę na zawsze</button>' : ''}`, true); paintForm();
  }
  function paintForm() {
    $('#cp').innerHTML = cap(formTeam(), 104);
    $('#pats').innerHTML = Object.keys(PNAMES).map(p => `<button data-a="fp" data-id="${p}" aria-pressed="${form.p === p}" aria-label="Wzór: ${PNAMES[p]}">${cap({ code: '', kit: [p, form.a, form.b, '#fff', ''] }, 40)}</button>`).join('');
    for (const k of ['a', 'b']) $('#s' + k).innerHTML = COL.map((c, i) => `<button data-a="f${k}" data-id="${c}" style="background:${c}" aria-pressed="${form[k] === c}" aria-label="Kolor ${i + 1}"></button>`).join('');
  }

  /* ---------- losowanie ---------- */
  function vDraw() {
    const t = T(), P = t.pots, done = t.i >= t.seq.length, size = P[0].length;
    const potOf = Math.min(P.length - 1, Math.floor(t.i / size)), between = t.i % size === 0 && t.i > 0 && V.last;
    const p = between ? potOf - (done ? 0 : 1) : potOf, slots = t.slots[p], L = V.last;
    const cols = size === 9 ? 5 : size === 8 ? 4 : 3;
    const bowl = `<div class="bowl" style="--n:${cols}">${slots.map((id, s) => id ? `<span class="${id === L ? 'new' : 'out'}">${cap(t.teams[id], 60)}</span>` : `<button data-a="pickcap" data-id="${s}" aria-label="Zakryty kapsel ${s + 1}">${back(60)}</button>`).join('')}</div>`;
    let body;
    if (t.fmt === 'grupy') {
      const seen = new Set(t.seq.slice(0, t.i));
      body = `<div class="gg">${t.groups.map((G, g) => `<section><h3>Grupa ${'ABCDEFGH'[g]}</h3><ul>${G.map(id => seen.has(id) ? `<li class="${id === L ? 'fresh' : ''}">${cap(t.teams[id], 26)}${esc(t.teams[id].name)}</li>` : '<li></li>').join('')}</ul></section>`).join('')}</div>`;
    } else if (L) {
      const po = {}; P.forEach((x, i) => x.forEach(y => po[y] = i));
      const side = (k, o) => t.matches.filter(m => m[k] === L).map(m => m[o]).sort((a, b) => po[a] - po[b]).map((id, i) => `<li class="pop" style="animation-delay:${.25 + i * .07}s">${cap(t.teams[id], 34)}${esc(t.teams[id].name)}</li>`).join('');
      body = `<div class="who">${cap(t.teams[L], 84)}<div><h2>${esc(t.teams[L].name)}</h2><p>${KRAJE[t.teams[L].c]}. Komputer dobrał rywali:</p></div></div><div class="opp"><section><h3>U siebie</h3><ul>${side('h', 'a')}</ul></section><section><h3>Na wyjeździe</h3><ul>${side('a', 'h')}</ul></section></div>`;
    } else body = `<div class="empty"><h2>Wybierz dowolny kapsel</h2><p>Po odwróceniu zobaczysz drużynę i wszystkich jej rywali w fazie ligowej.</p></div>`;
    const say = done ? 'Wszystkie kapsle odkryte' : between ? `Koszyk ${p + 1} gotowy` : `Koszyk ${p + 1}: ${auto ? 'losujemy' : 'dotknij kapsla'}, zostało ${size - t.i % size}`;
    return `<div class="draw"><div class="sticky"><div class="ground">${topbar()}<p class="say" aria-live="polite">${say}</p>${bowl}</div><div class="edge"></div></div>
      <div class="wrap pad">${t.relaxed ? `<p class="note">W puli jest dużo drużyn z jednego kraju, więc ${t.relaxed === 2 ? 'niektóre z nich zagrają ze sobą' : 'ktoś trafi na więcej niż dwóch rywali z tego samego kraju'}.</p>` : ''}${body}</div>
      <div class="dock"><div class="wrap">${done ? '<button class="go" data-a="play">Zaczynamy grać</button>' : between ? `<button class="go" data-a="nextpot">Koszyk ${p + 2}</button>` : auto ? '<button class="alt" data-a="stopauto">Zatrzymaj</button>' : `<div class="duo"><button class="alt" data-a="autopot">Odkryj cały koszyk</button><button class="alt" data-a="drawall">Odkryj wszystko</button></div>`}</div></div></div>`;
  }
  function reveal(s) {
    const t = T(), size = t.pots[0].length, p = Math.floor(t.i / size); if (t.i >= t.seq.length) return false;
    const free = t.slots[p].flatMap((x, i) => x ? [] : [i]); if (s === undefined || t.slots[p][s]) s = free[E.ri(free.length)];
    V.last = t.slots[p][s] = t.seq[t.i++]; save(); render(); return t.i % size !== 0;
  }

  /* ---------- turniej ---------- */
  const rname = k => typeof k === 'number' ? `Kolejka ${k}` : { po: 'Baraże', r16: '1/8 finału', qf: 'Ćwierćfinały', sf: 'Półfinały', f: 'Finał' }[k];
  const r1 = k => ({ po: 'Baraż', qf: 'Ćwierćfinał', sf: 'Półfinał' }[k] || rname(k));
  const keysOf = t => t.fmt === 'liga' ? ['po', 'r16', 'qf', 'sf', 'f'] : ['r16', 'qf', 'sf', 'f'];
  const koRound = (t, k) => t.ko.find(r => r.key === k);
  function curRound(t) { for (let r = 1; r <= t.rounds; r++) if (t.matches.some(m => m.md === r && !m.s)) return r; const l = t.ko[t.ko.length - 1]; return l ? l.key : t.rounds; }
  const ours = m => S.manual && (star(m.h) || star(m.a));
  const legIx = r => r.ties.some(t => !t.legs[0].s) ? 0 : r.ties[0].legs[1] && r.ties.some(t => !t.legs[1].s) ? 1 : -1;
  function openLegs(r) { const i = legIx(r); return i < 0 ? [] : r.ties.flatMap((t, x) => t.legs[i].s ? [] : [{ t, x, i, m: t.legs[i] }]); }

  function vPlay() {
    const t = T(); if (V.rd == null || (typeof V.rd === 'string' && !koRound(t, V.rd))) V.rd = curRound(t);
    const tabs = [['mecze', 'ball', 'Mecze'], ['tabela', 'table', t.fmt === 'liga' ? 'Tabela' : 'Grupy'], ['drabinka', 'tree', 'Drabinka']];
    const cur = curRound(t), chip = k => { const n = typeof k === 'number', has = n || koRound(t, k), done = n ? t.matches.every(m => m.md !== k || m.s) : has && E.roundDone(has);
      return `<button data-a="rd" data-id="${k}" class="${done ? 'done' : 'soon'}" ${V.rd === k ? 'aria-current="true"' : ''} ${has ? '' : 'disabled'} aria-label="${rname(k)}${done ? ', rozegrane' : ''}">${n ? k : E.NAMES[k]}</button>`; };
    const nums = Array.from({ length: t.rounds }, (_, i) => i + 1);
    return `<div class="sticky"><div class="ground">${topbar()}${V.tab === 'mecze' ? `<div class="rounds" id="rounds">${nums.map(chip).join('')}${keysOf(t).map(chip).join('')}</div>` : ''}</div><div class="edge"></div></div>
      <div class="${V.tab === 'drabinka' && t.ko.length ? '' : 'wrap'} pad">${V.tab === 'mecze' ? vMatches(t, cur) : V.tab === 'tabela' ? vTable(t) : vBracket(t)}</div>
      <div class="dock tabs">${V.tab === 'mecze' ? `<div class="wrap" id="act">${action(t)}</div>` : V.tab === 'tabela' && E.phaseDone(t) && !t.ko.length ? `<div class="wrap">${drawBtn(t)}</div>` : ''}<nav aria-label="Widoki turnieju">${tabs.map(([k, i, n]) => `<button data-a="tab" data-id="${k}" ${V.tab === k ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('')}</nav></div>${champShow ? vChamp(t) : ''}`;
  }

  const cs = id => tt(id);
  function score(m, k) {
    if (live && live.at[k]) return `<span class="sc on" data-k="${k}"><b>${live.at[k].n[0]}</b><i>:</i><b>${live.at[k].n[1]}</b></span>`;
    return m.s ? `<span class="sc on"><b>${m.s[0]}</b><i>:</i><b>${m.s[1]}</b></span>` : '<span class="sc"><b></b><i>:</i><b></b></span>';
  }
  function mrow(m) {
    const h = cs(m.h), a = cs(m.a);
    return `<button class="mrow${star(m.h) || star(m.a) ? ' mine' : ''}" data-a="match" data-id="${m.id}" aria-label="${esc(h.name)} - ${esc(a.name)}${m.s && !live ? `, ${m.s[0]} do ${m.s[1]}` : ', bez wyniku'}"><span>${esc(h.name)}</span>${cap(h, 32)}${score(m, 'm' + m.id)}${cap(a, 32)}<span>${esc(a.name)}</span></button>`;
  }
  function vMatches(t, cur) {
    if (typeof V.rd === 'string') return vTies(t, koRound(t, V.rd));
    const M = t.matches.filter(m => m.md === V.rd), left = M.filter(m => !m.s).length, mineFirst = l => [...l.filter(m => star(m.h) || star(m.a)), ...l.filter(m => !star(m.h) && !star(m.a))];
    const head = `<div class="ttl"><h2>Kolejka ${V.rd}</h2><p>${live ? '' : !left ? 'Rozegrana' : left === M.length ? `${M.length} meczów` : `Zostało: ${left}`}</p></div>`;
    if (t.fmt === 'grupy') return head + t.groups.map((_, g) => `<h3 class="gname">Grupa ${'ABCDEFGH'[g]}</h3>${M.filter(m => m.g === g).map(mrow).join('')}`).join('');
    return head + mineFirst(M).map(mrow).join('');
  }

  function tieCard(t, k, x, r) {
    const [A, B] = E.agg(t), two = t.legs.length > 1, playing = live && live.key === k, any = t.legs.some(l => l.s);
    const cell = (id, l, i) => { const kk = `${k}${x}-${i}`; if (live && live.at[kk]) return `<span class="n" data-k="${kk}" data-side="${l.h === id ? 0 : 1}">${live.at[kk].n[l.h === id ? 0 : 1]}</span>`; return `<span class="n">${l.s ? (l.h === id ? l.s[0] : l.s[1]) : ''}</span>`; };
    const line = (id, sum) => { const won = !playing && t.w === id, out = !playing && t.w && t.w !== id; return `<div class="tl ${won ? 'win' : out ? 'out' : ''}">${cap(cs(id), 36)}<span>${esc(cs(id).name)}</span>${two ? t.legs.map((l, i) => cell(id, l, i)).join('') + `<span class="n sum">${any && !playing ? sum : ''}</span>` : playing ? cell(id, t.legs[0], 0).replace('class="n"', 'class="n sum"') : `<span class="n sum">${any ? sum : ''}</span>`}</div>`; };
    const pen = !playing && t.w && (t.pens ? `Po karnych awansuje ${esc(cs(t.w).name)}${t.pm ? '' : ` (${Math.max(...t.pens)}:${Math.min(...t.pens)})`}` : t.legs[t.legs.length - 1].et ? 'Rozstrzygnięte po dogrywce' : '');
    return `<button class="tie${two ? '' : ' one'}${star(t.a) || star(t.b) ? ' star2' : ''}" data-a="tie" data-id="${x}" data-k2="${k}">${two && any ? '<div class="tl th"><span></span><span></span><span>1.</span><span>2.</span><span>Razem</span></div>' : ''}${line(t.a, A)}${line(t.b, B)}${pen ? `<div class="ft">${k === 'f' ? pen.replace('awansuje', 'wygrywa') : pen}</div>` : ''}</button>`;
  }
  function vTies(t, r) {
    const l = legIx(r), k = r.key;
    const sub = live ? '' : k === 'f' ? 'Jeden mecz o puchar' : l < 0 ? 'Rozegrane' : l ? 'Czas na rewanże' : 'Mecz i rewanż';
    const why = { po: 'Miejsca 9-24 walczą o wejście do 1/8 finału. Wyżej sklasyfikowani grają rewanż u siebie.', r16: t.fmt === 'liga' ? 'Zwycięzcy baraży trafiają na pierwszą ósemkę tabeli.' : 'Zwycięzcy grup trafiają na drużyny z drugich miejsc.' }[k];
    return `<div class="ttl"><h2>${rname(k)}</h2><p>${sub}</p></div>${why ? `<p class="muted" style="margin-bottom:12px">${why}</p>` : ''}<div class="ties">${r.ties.map((x, i) => tieCard(x, k, i, r)).join('')}</div>`;
  }

  function action(t) {
    if (live) return `<div class="clock"><div style="height:auto;background:none;margin:0"><b id="min">0'</b><div><i id="bar"></i></div></div><button class="alt" data-a="skip">${ic('fast')}Pomiń</button></div>`;
    const cur = curRound(t), k = V.rd, sw = `<button class="sw" role="switch" aria-checked="${S.manual}" data-a="manual"><span>Nasze mecze gramy sami</span><i></i></button>`;
    if (t.champ) return `<button class="go" data-a="champ">Zobacz zwycięzcę</button>`;
    if (k !== cur && (typeof k === 'string' ? E.roundDone(koRound(t, k)) : t.matches.every(m => m.md !== k || m.s)) && !(typeof cur === 'number' && E.phaseDone(t))) return `<button class="go" data-a="rd" data-id="${cur}">Przejdź dalej: ${rname(cur).toLowerCase()}</button>`;
    let open, label;
    if (typeof k === 'number') {
      open = t.matches.filter(m => m.md === k && !m.s); label = `Symuluj kolejkę ${k}`;
      if (!open.length && E.phaseDone(t)) return drawBtn(t);
    } else {
      const r = koRound(t, k), i = legIx(r); if (i < 0) return drawBtn(t);
      open = openLegs(r).map(o => o.m); label = k === 'f' ? 'Symuluj finał' : i ? 'Symuluj rewanże' : 'Symuluj pierwsze mecze';
    }
    const mine = open.filter(m => star(m.h) || star(m.a)), sim = open.filter(m => !ours(m));
    if (!mine.length) return `<button class="go" data-a="sim">${label}</button>`;
    if (!sim.length) return sw + `<button class="go" data-a="ourmatch">Wpisz wynik: ${esc(cs(mine[0].h).name)} - ${esc(cs(mine[0].a).name)}</button>`;
    return sw + `<button class="go" data-a="sim">${S.manual ? 'Symuluj pozostałe mecze' : label}</button>`;
  }
  function drawBtn(t) {
    const n = E.nextRound(t); if (!n) return '';
    const fixed = t.fmt === 'liga' && ['qf', 'sf', 'f'].includes(n) || n === 'f';
    return `<button class="go" data-a="drawko">${fixed ? `Przejdź dalej: ${rname(n).toLowerCase()}` : `Losuj pary: ${rname(n).toLowerCase()}`}</button>`;
  }

  /* ---------- tabele i drabinka ---------- */
  function rowsOf(list, z, t) {
    return list.map((x, i) => `<tr class="${z(i)}${star(x.id) ? ' me' : ''}"><td class="pos"><span>${i + 1}</span></td><td class="nm"><button data-a="team" data-id="${x.id}">${cap(cs(x.id), 30)}${esc(cs(x.id).name)}</button></td><td>${x.m}</td><td class="wide">${x.w}</td><td class="wide">${x.d}</td><td class="wide">${x.l}</td><td class="wide">${x.gf}:${x.ga}</td><td>${x.gf - x.ga > 0 ? '+' : ''}${x.gf - x.ga}</td><td class="pts">${x.pts}</td></tr>`);
  }
  const TH = '<thead><tr><th class="pos"><span class="hid">Miejsce</span></th><th class="nm">Drużyna</th><th><abbr title="Mecze" style="text-decoration:none">M</abbr></th><th class="wide">Z</th><th class="wide">R</th><th class="wide">P</th><th class="wide">Bramki</th><th>+/-</th><th>Pkt</th></tr></thead>';
  function vTable(t) {
    if (t.fmt === 'grupy') return `<div class="groups">${t.groups.map((_, g) => `<section><h2>Grupa ${'ABCDEFGH'[g]}</h2><table class="tab">${TH}<tbody>${rowsOf(E.groupTable(t, g), i => i < 2 ? 'z1' : '', t).join('')}</tbody></table></section>`).join('')}</div><p class="muted" style="margin-top:20px">Dwie najlepsze drużyny z każdej grupy grają w 1/8 finału.</p>`;
    const R = rowsOf(E.leagueTable(t), i => i < 8 ? 'z1' : i < 24 ? 'z2' : '', t), z = s => `<tr class="zone"><td colspan="9">${s}</td></tr>`;
    return `<table class="tab" style="margin-top:14px">${TH}<tbody>${z('Prosto do 1/8 finału')}${R.slice(0, 8).join('')}${z('Baraże o 1/8 finału')}${R.slice(8, 24).join('')}${z('Koniec gry')}${R.slice(24).join('')}</tbody></table>`;
  }
  function vBracket(t) {
    if (!t.ko.length) { const left = t.matches.filter(m => !m.s).length;
      return `<div class="empty" style="padding-top:56px"><h2>Drabinka czeka</h2><p>${left ? `Zostało ${left} ${plural(left, 'mecz', 'mecze', 'meczów')} ${t.fmt === 'liga' ? 'fazy ligowej' : 'fazy grupowej'}. Potem losujemy pary.` : 'Wszystkie mecze rozegrane. Można losować pary.'}</p><button class="go" style="margin-top:20px" data-a="${left ? 'simphase' : 'drawko'}">${left ? 'Symuluj wszystkie brakujące mecze' : 'Losuj pary'}</button></div>`; }
    // kolejność par w kolumnach wynika z późniejszych rund, żeby sąsiednie pary spotykały się dalej
    const cols = t.ko.map(r => r.ties.slice());
    for (let i = cols.length - 2; i >= 0; i--) { const w = []; for (const n of cols[i + 1]) for (const id of [n.a, n.b]) { const f = cols[i].find(x => x.w === id); if (f && !w.includes(f)) w.push(f); } cols[i] = [...w, ...cols[i].filter(x => !w.includes(x))]; }
    const want = { po: 8, r16: 8, qf: 4, sf: 2, f: 1 };
    const mini = (x, k) => { const [A, B] = E.agg(x), any = x.legs.some(l => l.s), li = (id, n) => `<span class="${x.w === id ? 'win' : x.w ? 'out' : ''}">${cap(cs(id), 24)}${esc(cs(id).name)}<b>${any ? n : ''}${x.pens && x.w === id ? '<abbr title="po karnych" style="text-decoration:none"> k.</abbr>' : ''}</b></span>`; return `<button class="mini${star(x.a) || star(x.b) ? ' star2' : ''}" data-a="tie" data-id="${koRound(t, k).ties.indexOf(x)}" data-k2="${k}">${li(x.a, A)}${li(x.b, B)}</button>`; };
    return `<div class="brk" tabindex="0" aria-label="Drabinka, przewijaj w bok">${keysOf(t).map((k, i) => `<section><h2>${rname(k)}</h2><div class="col">${cols[i] ? cols[i].map(x => mini(x, k)).join('') : Array(want[k]).fill('<div class="mini blank"></div>').join('')}</div></section>`).join('')}</div>`;
  }

  /* ---------- arkusze meczu i drużyny ---------- */
  function matchSheet(o) {
    ed = o; const { m } = o, t = T(), h = cs(m.h), a = cs(m.a); ed.v = m.s ? m.s.slice() : [0, 0];
    const side = (x, i) => `<div class="side">${cap(x, 88)}<span>${esc(x.name)}</span><div class="step"><button data-a="plus" data-id="${i}" aria-label="Dodaj gola: ${esc(x.name)}">${ic('plus')}</button><output id="g${i}">${ed.v[i]}</output><button data-a="minus" data-id="${i}" aria-label="Odejmij gola: ${esc(x.name)}">${ic('minus')}</button></div></div>`;
    let extra = ''; if (o.tie && o.i === 1) { const f = o.tie.legs[0]; extra = `<p class="note">Pierwszy mecz: ${esc(cs(f.h).name)} - ${esc(cs(f.a).name)} ${f.s[0]}:${f.s[1]}. Liczy się suma obu meczów.</p>`; }
    sheet(o.title, `<div class="duel">${side(h, 0)}${side(a, 1)}</div>${extra}<button class="go" data-a="saveres">Zapisz wynik</button><div class="${m.s ? 'duo' : ''}"><button class="alt" style="width:100%" data-a="simone">${m.s ? 'Wylosuj inny wynik' : 'Symuluj ten mecz'}</button>${m.s ? '<button class="alt" data-a="clearres">Usuń wynik</button>' : ''}</div>`);
  }
  function openMatch(id) {
    const t = T(), m = t.matches[id];
    if (t.ko.length) return sheet(rname(m.md), `<div class="duel"><div class="side">${cap(cs(m.h), 88)}${esc(cs(m.h).name)}</div><div class="side">${cap(cs(m.a), 88)}${esc(cs(m.a).name)}</div></div><p style="text-align:center;font:900 48px/1 var(--disp)">${m.s.join(':')}</p><p class="muted">Pary fazy pucharowej są już wylosowane, więc tego wyniku nie da się zmienić.</p>`);
    matchSheet({ m, title: rname(m.md) });
  }
  function openTie(k, x) {
    const t = T(), r = koRound(t, k), q = r.ties[x], last = t.ko[t.ko.length - 1] === r && !t.champ, li = legIx(r);
    const nm = l => `${esc(cs(l.h).name)} - ${esc(cs(l.a).name)}`;
    if (!q.legs[0].s) return matchSheet({ m: q.legs[0], tie: q, i: 0, k, title: q.legs.length > 1 ? `${r1(k)}, pierwszy mecz` : rname(k) });
    if (q.legs[1] && !q.legs[1].s) return matchSheet({ m: q.legs[1], tie: q, i: 1, k, title: `${r1(k)}, rewanż` });
    sheet(r1(k), q.legs.map((l, i) => last ? `<button class="row" data-a="editleg" data-k2="${k}" data-x="${x}" data-id="${i}">${ic('edit')}<span>${nm(l)}<small>${q.legs.length < 2 ? 'Finał' : i ? 'Rewanż' : 'Pierwszy mecz'}${l.et ? ', po dogrywce' : ''}</small></span><span class="r">${l.s.join(':')}</span></button>` : `<div class="row"><span>${nm(l)}<small>${q.legs.length < 2 ? 'Finał' : i ? 'Rewanż' : 'Pierwszy mecz'}${l.et ? ', po dogrywce' : ''}</small></span><span class="r">${l.s.join(':')}</span></div>`).join('') + (q.w ? `<p style="margin-top:16px"><b>${k === 'f' ? 'Wygrywa' : 'Awansuje'} ${esc(cs(q.w).name)}</b>${q.pens ? ` po karnych${q.pm ? '' : ` ${Math.max(...q.pens)}:${Math.min(...q.pens)}`}` : ''}</p>` : ''));
  }
  function penSheet() {
    const q = ed.tie; sheet('Remis! Kto wygrał karne?', `<div class="duel">${[q.a, q.b].map(id => `<button class="pickw" data-a="penwin" data-id="${id}">${cap(cs(id), 88)}${esc(cs(id).name)}</button>`).join('')}</div><button class="alt" style="width:100%" data-a="penrand">Wylosuj karne</button>`);
  }
  function saved(msg) { const t = T(); if (ed?.tie) { ed.tie.pm = ed.tie.pm && !!ed.tie.pens; E.settle(ed.tie); } save(); close(); checkChamp(); render(); if (msg && !champShow) toast(msg); }
  function saveRes() {
    const o = ed; o.m.s = o.v.slice(); o.m.et = null;
    if (o.tie) { o.tie.pens = null; o.tie.pm = false; if (o.i === 0 && o.tie.legs[1]?.s === null) E.settle(o.tie); else { E.settle(o.tie); if (!o.tie.w && o.tie.legs.every(l => l.s)) { save(); return penSheet(); } } }
    saved(`Zapisane: ${cs(o.m.h).name} - ${cs(o.m.a).name} ${o.m.s.join(':')}`);
  }
  function teamSheet(id) {
    const t = T(), x = cs(id), games = [...t.matches.filter(m => m.h === id || m.a === id).map(m => ({ m, n: rname(m.md) })), ...t.ko.flatMap(r => r.ties.filter(q => q.a === id || q.b === id).flatMap(q => q.legs.map(m => ({ m, n: r1(r.key) }))))];
    const pos = t.fmt === 'liga' ? `${E.leagueTable(t).findIndex(y => y.id === id) + 1}. miejsce` : (() => { const g = t.groups.findIndex(G => G.includes(id)); return `Grupa ${'ABCDEFGH'[g]}, ${E.groupTable(t, g).findIndex(y => y.id === id) + 1}. miejsce`; })();
    sheet(x.name, `<div class="head">${cap(x, 92)}<p><b>${pos}</b>${KRAJE[x.c]}, siła ${x.r}</p></div><button class="sw row" role="switch" aria-checked="${star(id)}" data-a="star" data-id="${id}"><span>Nasza drużyna<small>Wyróżnij ją na listach</small></span><i></i></button>
      <div>${games.map(({ m, n }) => { const home = m.h === id, o = cs(home ? m.a : m.h), res = m.s ? (home ? m.s : [m.s[1], m.s[0]]) : null; return `<div class="row">${cap(o, 34)}<span>${esc(o.name)}<small>${n}, ${m.n ? 'neutralne boisko' : home ? 'u siebie' : 'na wyjeździe'}</small></span><span class="r">${res ? res.join(':') : ''}</span></div>`; }).join('')}</div>`, true);
  }

  /* ---------- symulacja na żywo ---------- */
  function simOpen(inclOurs) {
    const t = T(), k = V.rd, at = {}; let max = 90;
    const plan = (kk, s, et) => { const g = [], reg = et ? [s[0] - et[0], s[1] - et[1]] : s; [0, 1].forEach(i => { for (let n = 0; n < reg[i]; n++) g.push([1 + E.ri(90), i]); if (et) for (let n = 0; n < et[i]; n++) g.push([91 + E.ri(30), i]); }); if (et) max = 120; at[kk] = { n: [0, 0], g: g.sort((a, b) => a[0] - b[0]) }; };
    if (typeof k === 'number') t.matches.filter(m => m.md === k && !m.s && (inclOurs || !ours(m))).forEach(m => { E.simMatch(t, m); plan('m' + m.id, m.s); });
    else openLegs(koRound(t, k)).filter(o => inclOurs || !ours(o.m)).forEach(o => { o.t.pm = false; E.simLeg(t, o.t, o.i); plan(`${k}${o.x}-${o.i}`, o.m.s, o.m.et); });
    save(); if (!Object.keys(at).length) return;
    if (calm) { checkChamp(); return render(); }
    live = { at, key: k, min: 0, max, t0: performance.now() }; render(); live.raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!live) return; const min = Math.min(live.max, Math.floor((now - live.t0) / 48));
    if (min !== live.min) {
      live.min = min; const m = $('#min'), b = $('#bar'); if (m) { m.textContent = min + "'"; b.style.width = min / live.max * 100 + '%'; }
      for (const k in live.at) { const x = live.at[k]; while (x.g.length && x.g[0][0] <= min) { const [, i] = x.g.shift(); x.n[i]++; document.querySelectorAll(`[data-k="${k}"]`).forEach(el => { const c = el.classList.contains('sc') ? el.querySelectorAll('b')[i] : +el.dataset.side === i ? el : null; if (c) { c.textContent = x.n[i]; c.classList.remove('goal'); void c.offsetWidth; c.classList.add('goal'); } }); } }
    }
    if (min >= live.max) { live.raf = setTimeout(() => endLive(), 500); return; }
    live.raf = requestAnimationFrame(tick);
  }
  function endLive(quiet) { if (!live) return; cancelAnimationFrame(live.raf); clearTimeout(live.raf); live = null; checkChamp(); if (!quiet) render(); }
  function checkChamp() {
    const t = T(), l = t && t.ko[t.ko.length - 1]; if (!l || l.key !== 'f' || !l.ties[0].w || t.champ) return;
    t.champ = l.ties[0].w; S.cup.push({ c: t.comp, t: t.teams[t.champ], f: t.fmt }); S.cup = S.cup.slice(-30); save(); champShow = true;
  }
  function vChamp(t) {
    const w = t.teams[t.champ], fin = t.ko[t.ko.length - 1].ties[0], lose = t.teams[fin.w === fin.a ? fin.b : fin.a], [x, y] = E.agg(fin), hi = fin.w === fin.a ? [x, y] : [y, x];
    return `<div class="champ" role="dialog" aria-label="Zwycięzca"><div class="rain">${Array.from({ length: 18 }, (_, i) => cap(w, 34, `left:${(i * 37 + i * i * 13) % 96}%;animation-duration:${3.4 + (i * 7 % 10) / 4}s;animation-delay:${-(i * 13 % 20) / 5}s`)).join('')}</div>
      <div class="mid">${cap(w, 208)}<h2>${esc(w.name)}</h2><p>wygrywa ${COMPS[t.comp].win}!<br>Finał: ${esc(w.name)} - ${esc(lose.name)} ${hi[0]}:${hi[1]}${fin.pens ? ', karne' : ''}</p></div><div class="btns"><button class="go" data-a="seebr">Zobacz drabinkę</button><button class="alt" data-a="reset">Nowe losowanie</button></div></div>`;
  }
  function simAll(phaseOnly) {
    const t = T(); stopAll(); t.matches.forEach(m => m.s || E.simMatch(t, m));
    if (!phaseOnly) for (;;) { const l = t.ko[t.ko.length - 1]; if (l) l.ties.forEach(q => q.legs.forEach((g, i) => { if (!g.s) { q.pm = false; E.simLeg(t, q, i); } else if (i === q.legs.length - 1 && !q.w) { q.pens = E.simPens(); E.settle(q); } })); if (!E.drawRound(t)) break; }
    V.rd = null; save(); checkChamp(); render(true);
  }

  /* ---------- menu, zasady, instalacja ---------- */
  function menu() {
    const t = T(), play = t && !drawing(t);
    sheet(COMPS[V.c].name, `${play && !t.champ ? (E.phaseDone(t) ? '' : row('simphase', 'fast', `Symuluj całą fazę ${t.fmt === 'liga' ? 'ligową' : 'grupową'}`, 'Także nasze mecze')) + row('simcup', 'fast', 'Symuluj cały turniej', 'Od razu poznasz zwycięzcę') : ''}
      ${row('rules', 'book', 'Zasady', (t ? t.fmt : S.fmt[V.c]) === 'liga' ? 'Jak działa faza ligowa' : 'Jak działały grupy')}${canInstall() ? row('install', 'phone', 'Dodaj do ekranu telefonu') : ''}${t ? row('askreset', 'undo', 'Zacznij od nowa', 'Wróć do wyboru drużyn') : ''}`);
  }
  function rules() {
    const c = COMPS[V.c], l = (T() ? T().fmt : S.fmt[V.c]) === 'liga';
    sheet(l ? 'Nowe zasady' : 'Stary styl', `<ul class="rules">${(l ? [
      `36 drużyn w jednej tabeli. Każda gra ${c.rounds} meczów, połowę u siebie.`,
      c.per === 2 ? 'Rywale to po dwie drużyny z każdego z czterech koszyków: jedna u siebie, jedna na wyjeździe.' : 'Rywale to po jednej drużynie z każdego z sześciu koszyków.',
      'Drużyny z jednego kraju nie grają ze sobą. Z innego kraju można trafić najwyżej na dwie.',
      'Miejsca 1-8 grają od razu w 1/8 finału. Miejsca 9-24 grają baraże. Reszta odpada.',
      'Wyżej sklasyfikowana drużyna gra rewanż u siebie, a drabinka jest ustalona aż do finału.',
      'Przy równej liczbie punktów decydują: różnica bramek, strzelone gole, gole na wyjeździe, zwycięstwa, zwycięstwa na wyjeździe, a potem wyniki rywali.'
    ] : [
      '32 drużyny, osiem grup po cztery. W grupie nie ma dwóch drużyn z jednego kraju.',
      'Każdy gra z każdym u siebie i na wyjeździe, razem sześć kolejek.',
      'Dwie najlepsze drużyny z grupy wchodzą do 1/8 finału. Zwycięzca grupy trafia na drugą drużynę z innej grupy i z innego kraju.',
      'Od ćwierćfinałów losujemy bez ograniczeń.',
      'Przy równej liczbie punktów najpierw liczą się mecze między tymi drużynami.',
      'Uproszczenie: trzecie drużyny odpadają. Naprawdę spadały do niższego pucharu.'
    ]).map(x => `<li>${x}</li>`).join('')}</ul><p class="muted">Siła drużyn w symulacji to nasza ocena. Możesz ją zmienić przed losowaniem, dotykając kapsla.</p>`);
  }
  let deferred = null; const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const canInstall = () => !standalone && !embedded;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  function install() {
    if (deferred) { close(); deferred.prompt(); deferred = null; return; }
    sheet('Dodaj do telefonu', `<p><b>iPhone</b></p><ul class="rules"><li>Otwórz tę stronę w Safari.</li><li>Dotknij przycisku udostępniania (kwadrat ze strzałką w górę).</li><li>Wybierz "Do ekranu początkowego".</li></ul><p><b>Android</b></p><ul class="rules"><li>Otwórz tę stronę w Chrome.</li><li>Dotknij menu z trzema kropkami.</li><li>Wybierz "Dodaj do ekranu głównego".</li></ul>`);
  }

  /* ---------- rysowanie ekranu ---------- */
  function render(top) {
    const f = document.activeElement?.dataset, key = f && f.a ? `[data-a="${f.a}"]${f.id ? `[data-id="${f.id}"]` : ''}` : '', rs = $('#rounds')?.scrollLeft, bs = $('.brk')?.scrollLeft;
    document.body.dataset.c = V.c; const t = T();
    app.innerHTML = V.scr === 'home' ? vHome() : !t ? vPool() : drawing(t) || V.last ? vDraw() : vPlay();
    $('meta[name=theme-color]').content = V.scr === 'home' ? '#2336E0' : { lm: '#2336E0', le: '#FF7A1A', lk: '#19B86B' }[V.c];
    if (top) { scrollTo(0, 0); toastEl.classList.remove('on'); }
    const r = $('#rounds'); if (r) { if (rs != null && !top) r.scrollLeft = rs; const c = r.querySelector('[aria-current]'); if (c && (c.offsetLeft < r.scrollLeft + 40 || c.offsetLeft + c.offsetWidth > r.scrollLeft + r.clientWidth - 40)) r.scrollLeft = c.offsetLeft - r.clientWidth / 2 + c.offsetWidth / 2; }
    if (bs != null && $('.brk')) $('.brk').scrollLeft = bs;
    if (key && !dlg.open) { try { app.querySelector(key)?.focus({ preventScroll: true }); } catch {} }
  }

  /* ---------- zdarzenia ---------- */
  const A = {
    close, home, menu, rules, install, bysort() { repot(pool().flat(), pool()); save(); render(); toast('Najsilniejsi są w koszyku 1'); },
    open: id => go({ scr: 'cup', c: id, tab: 'mecze', rd: null }),
    fmt(id) { S.fmt[V.c] = id; V.swap = null; save(); render(); },
    club: clubSheet, addto(s) { bankQ = { cat: V.c === 'lm' ? 'le' : 'lm', q: '', slot: s }; bank(); }, replace(s) { bankQ = { cat: 'pl', q: '', slot: s }; bank(); },
    star(id) { S.stars = star(id) ? S.stars.filter(x => x !== id) : [...S.stars, id]; save(); render(); dlg.querySelector('[data-a=star]')?.setAttribute('aria-checked', star(id)); },
    swap(s) { V.swap = s; close(); render(); }, unswap() { V.swap = null; render(); },
    swapto(s) { const a = at(V.swap), b = at(s); put(V.swap, b); put(s, a); V.swap = null; save(); render(); },
    drop(s) { put(s, null); save(); close(); render(); },
    cat(id) { bankQ.cat = id; bankQ.q = ''; const x = dlg.querySelector('.chips').scrollLeft; $('#bq').value = ''; dlg.querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id)); $('#bl').innerHTML = bankList(); dlg.querySelector('.chips').scrollLeft = x; },
    take, newc() { form = { id: '', name: bankQ.q.trim().slice(0, 18), code: '', p: 'stripes', a: '#1550C0', b: '#FFFFFF', r: 75 }; customSheet(); },
    editc(id) { const c = S.custom[id]; form = { id, name: c.name, code: c.code, p: c.kit[0], a: c.kit[1], b: c.kit[2], r: tm(id).r }; customSheet(); },
    fp(id) { form.p = id; paintForm(); }, fa(id) { form.a = id; paintForm(); }, fb(id) { form.b = id; paintForm(); },
    savec() {
      if (!form.name.trim()) { toast('Wpisz nazwę drużyny'); return $('#cn').focus(); }
      const neu = !form.id; if (neu) form.id = 'x' + Date.now().toString(36); const t = formTeam(); S.custom[t.id] = t; delete S.r[t.id];
      if (neu) { if (!star(t.id)) S.stars.push(t.id); take(t.id); } else { save(); close(); render(); }
    },
    delc() { const id = form.id, n = S.custom[id].name; delete S.custom[id]; delete S.r[id]; S.stars = S.stars.filter(x => x !== id); for (const k in S.pools) S.pools[k].forEach(p => p.forEach((x, j) => { if (x === id) p[j] = null; })); save(); close(); render(); toast(`${n} usunięta`); },
    fill() { const P = pool(), used = new Set(Object.keys(COMPS).flatMap(c => S.pools[c + ':' + S.fmt[V.c]].flat())), free = E.shuffle(all().filter(id => !used.has(id))); P.forEach(p => p.forEach((x, j) => { if (!x) p[j] = free.pop(); })); save(); render(); },
    mix() { sheet('Zamieszaj', row('mixpots', 'swap', 'Pomieszaj koszyki', 'Te same drużyny, inne koszyki') + row('mixcups', 'mix', 'Wymieszaj trzy puchary', 'Drużyny zamieniają się między ligami') + row('mixall', 'plus', 'Losuj z całej bazy', `Z ${all().length} drużyn, także z Polski i ze świata`)); },
    mixpots() { const P = pool(), s = E.shuffle(P.flat()); let k = 0; P.forEach(p => p.forEach((_, j) => p[j] = s[k++])); save(); close(); render(true); toast('Koszyki pomieszane'); },
    mixcups() { const f = S.fmt[V.c], Ps = Object.keys(COMPS).map(c => S.pools[c + ':' + f]), s = E.shuffle(Ps.flatMap(P => P.flat())); Ps.forEach(P => repot(s.splice(0, P.flat().length), P)); save(); close(); render(true); toast('Trzy puchary wymieszane'); },
    mixall() { const P = pool(), f = S.fmt[V.c], other = new Set(Object.keys(COMPS).filter(c => c !== V.c).flatMap(c => S.pools[c + ':' + f].flat())), keep = P.flat().filter(x => x && star(x)), n = P.flat().length, picks = [...keep, ...E.shuffle(all().filter(x => !keep.includes(x)))].slice(0, n);
      const out = E.shuffle(P.flat().filter(x => x && !picks.includes(x))); for (const c in COMPS) if (c !== V.c) { const Q = S.pools[c + ':' + f]; Q.forEach(p => p.forEach((x, j) => { if (picks.includes(x)) p[j] = out.pop() || null; })); }
      repot(picks, P); save(); close(); render(true); toast('Nowa pula wylosowana'); },
    season() { sheet('Wrócić do sezonu 26/27?', `<p>Wszystkie trzy puchary dostaną drużyny i koszyki z prawdziwego losowania UEFA z sierpnia 2026. Własne drużyny zostaną w bazie.</p><button class="go" data-a="doseason">Przywróć sezon 26/27</button>`); },
    doseason() { S.pools = defaultPools(); save(); close(); render(true); toast('Drużyny z sezonu 26/27 wróciły'); },
    start() { const c = V.c, teams = {}; pool().flat().forEach(id => teams[id] = tm(id)); S.T[c] = E.create(c, S.fmt[c], pool(), teams, COMPS[c]); V.last = null; V.rd = null; V.tab = 'mecze'; save(); render(true); },
    pickcap(s) { if (!auto) reveal(+s); }, nextpot() { V.last = null; render(true); },
    autopot() { V.last = null; const step = () => { if (!reveal()) { clearInterval(auto); auto = null; render(); } }; auto = setInterval(step, calm ? 60 : 650); step(); },
    stopauto() { clearInterval(auto); auto = null; render(); },
    drawall() { const t = T(); clearInterval(auto); auto = null; const size = t.pots[0].length; while (t.i < t.seq.length) { const p = Math.floor(t.i / size), s = t.slots[p].indexOf(null); t.slots[p][s] = t.seq[t.i++]; } V.last = null; save(); render(true); },
    play() { V.last = null; V.rd = null; render(true); },
    tab(id) { stopAll(); V.tab = id; render(true); }, rd(id) { stopAll(); V.rd = isNaN(id) ? id : +id; V.tab = 'mecze'; render(true); },
    sim: () => simOpen(false), skip: () => endLive(), manual() { S.manual = !S.manual; save(); render(); },
    ourmatch() { const t = T(); if (typeof V.rd === 'number') openMatch(t.matches.find(m => m.md === V.rd && !m.s && (star(m.h) || star(m.a))).id); else openTie(V.rd, openLegs(koRound(t, V.rd)).find(o => star(o.m.h) || star(o.m.a)).x); },
    match(id) { if (!live) openMatch(+id); }, tie(id, d) { if (!live) openTie(d.k2, +id); }, team: teamSheet,
    editleg(id, d) { const q = koRound(T(), d.k2).ties[d.x]; matchSheet({ m: q.legs[id], tie: q, i: +id, k: d.k2, title: `${r1(d.k2)}${q.legs.length > 1 ? (+id ? ', rewanż' : ', pierwszy mecz') : ''}` }); },
    plus(i) { ed.v[i] = Math.min(20, ed.v[i] + 1); $('#g' + i).textContent = ed.v[i]; }, minus(i) { ed.v[i] = Math.max(0, ed.v[i] - 1); $('#g' + i).textContent = ed.v[i]; },
    saveres: saveRes,
    simone() { const t = T(); if (ed.tie) { ed.tie.pm = false; ed.tie.pens = null; if (ed.i === ed.tie.legs.length - 1) E.simLeg(t, ed.tie, ed.i); else { E.simMatch(t, ed.m); E.settle(ed.tie); if (!ed.tie.w && ed.tie.legs.every(l => l.s)) { save(); return penSheet(); } } } else E.simMatch(t, ed.m); saved(`${cs(ed.m.h).name} - ${cs(ed.m.a).name} ${ed.m.s.join(':')}`); },
    clearres() { ed.m.s = null; ed.m.et = null; if (ed.tie && ed.i === 0 && ed.tie.legs[1]) { ed.tie.legs[1].s = null; ed.tie.legs[1].et = null; } saved('Wynik usunięty'); },
    penwin(id) { ed.tie.pens = id === ed.tie.a ? [1, 0] : [0, 1]; ed.tie.pm = true; saved(); }, penrand() { ed.tie.pens = E.simPens(); ed.tie.pm = false; saved(); },
    drawko() { const r = E.drawRound(T()); if (!r) return; V.tab = 'mecze'; V.rd = r.key; save(); render(true); },
    simphase() { close(); simAll(true); }, simcup() { close(); simAll(false); },
    champ() { champShow = true; render(); }, seebr() { champShow = false; V.tab = 'drabinka'; render(true); },
    askreset() { sheet('Zacząć od nowa?', `<p>${T().champ ? 'Zwycięzca zostanie w gablocie.' : 'Losowanie i wyniki tego turnieju znikną.'} Pula drużyn się nie zmieni.</p><button class="go" data-a="reset">Zacznij od nowa</button><button class="alt" style="width:100%" data-a="close">Graj dalej</button>`); },
    reset() { stopAll(); delete S.T[V.c]; champShow = false; V.last = null; V.rd = null; V.tab = 'mecze'; save(); close(); render(true); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.id, b.dataset); else if (e.target === dlg) close(); });
  document.addEventListener('input', e => {
    const d = e.target.dataset, v = e.target.value;
    if (d.in === 'bank') { bankQ.q = v; $('#bl').innerHTML = bankList(); dlg.querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed', !v && b.dataset.id === bankQ.cat)); }
    if (d.in === 'rate') { S.r[d.id] = +v; $('#rv').textContent = v; save(); }
    if (d.in === 'cn') { form.name = v; $('#cc').placeholder = autoCode(v).toUpperCase(); $('#cp').innerHTML = cap(formTeam(), 104); }
    if (d.in === 'cc') { form.code = v; $('#cp').innerHTML = cap(formTeam(), 104); }
    if (d.in === 'cr') { form.r = +v; $('#rv').textContent = v; }
  });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });

  // ząbki kapsla: prawdziwy kapsel ma ich 21
  const pts = []; for (let i = 0; i < 252; i++) { const a = i / 252 * 2 * Math.PI, r = 47.4 + 2.3 * Math.cos(21 * a); pts.push((50 + r * Math.cos(a)).toFixed(1) + ' ' + (50 + r * Math.sin(a)).toFixed(1)); }
  $('#crimp').setAttribute('d', 'M' + pts.join('L') + 'z');

  try { if (history.state?.scr) V = { ...V, ...history.state, swap: null, last: null }; else history.replaceState({ ...V }, ''); } catch {}
  render(true);
  if (!embedded && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
