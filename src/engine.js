/* Silnik turnieju: losowanie, terminarz, tabele, faza pucharowa, symulacja. Bez dostępu do ekranu. */
const Engine = (() => {
  const R = Math.random;
  const ri = n => Math.floor(R() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const flip = () => R() < 0.5;

  /* ---------- losowanie par fazy ligowej ---------- */

  // Losowe skojarzenie zbiorów A i B z zachowaniem warunku ok(a,b); null, gdy się nie da
  function match(A, B, ok) {
    const res = new Map(); let nodes = 0;
    const go = (left, right) => {
      if (!left.length) return true;
      if (++nodes > 1500) return false;
      let best = null, opts = null;
      for (const a of left) {
        const o = right.filter(b => ok(a, b));
        if (!opts || o.length < opts.length) { best = a; opts = o; if (!o.length) return false; }
      }
      for (const b of shuffle(opts)) {
        res.set(best, b);
        if (go(left.filter(x => x !== best), right.filter(x => x !== b))) return true;
        res.delete(best);
      }
      return false;
    };
    return go(shuffle(A), shuffle(B)) ? res : null;
  }

  function tryLeague(pots, per, C, level) {
    const cnt = {}, opp = {}, games = [];
    for (const t of pots.flat()) { cnt[t] = {}; opp[t] = new Set(); }
    const ok = (a, b) => a !== b && !opp[a].has(b) &&
      (level >= 2 || C[a] !== C[b]) &&
      (level >= 1 || ((cnt[a][C[b]] || 0) < 2 && (cnt[b][C[a]] || 0) < 2));
    const add = (h, a) => {
      games.push([h, a]); opp[h].add(a); opp[a].add(h);
      cnt[h][C[a]] = (cnt[h][C[a]] || 0) + 1; cnt[a][C[h]] = (cnt[a][C[h]] || 0) + 1;
    };
    const jobs = [];
    pots.forEach((P, i) => {
      jobs.push([i, i]);
      for (let j = i + 1; j < pots.length; j++) { jobs.push([i, j]); if (per === 2) jobs.push([j, i]); }
    });
    for (const [i, j] of [...jobs.filter(([a, b]) => a === b), ...shuffle(jobs.filter(([a, b]) => a !== b))]) {
      const P = pots[i], Q = pots[j];
      if (i === j && per === 2) {
        // cykle długości co najmniej 3: każdy gra raz u siebie i raz na wyjeździe wewnątrz koszyka
        let done = false;
        for (let k = 0; k < 60 && !done; k++) {
          const s = shuffle(P), n = s.length, cuts = n >= 6 && flip() ? [3 + ri(n - 5)] : [];
          const cyc = cuts.length ? [s.slice(0, cuts[0]), s.slice(cuts[0])] : [s];
          const e = cyc.flatMap(c => c.map((t, x) => [t, c[(x + 1) % c.length]]));
          const loc = {};
          const good = e.every(([a, b]) => {
            if (level < 2 && C[a] === C[b]) return false;
            if (level < 1) for (const [x, y] of [[a, b], [b, a]]) { const key = x + C[y]; loc[key] = (loc[key] || 0) + 1; if (loc[key] > 2) return false; }
            return true;
          });
          if (good) { e.forEach(([a, b]) => add(a, b)); done = true; }
        }
        if (!done) return null;
      } else if (i === j) {
        let pairs = null;
        for (let k = 0; k < 60 && !pairs; k++) {
          const s = shuffle(P), p = [];
          for (let x = 0; x < s.length; x += 2) p.push([s[x], s[x + 1]]);
          if (p.every(([a, b]) => ok(a, b))) pairs = p;
        }
        if (!pairs) return null;
        pairs.forEach(([a, b]) => add(a, b));
      } else {
        const m = match(P, Q, ok);
        if (!m) return null;
        m.forEach((b, a) => add(a, b));
      }
    }
    return per === 1 ? orient(games, pots) : games;
  }

  // Liga Konferencji: w każdej parze koszyków (1-2, 3-4, 5-6) jeden mecz u siebie i jeden na wyjeździe
  function orient(games, pots) {
    const pot = {}; pots.forEach((p, i) => p.forEach(t => pot[t] = i));
    const at = {}; games.forEach(([a, b], i) => { (at[a] = at[a] || {})[pot[b]] = i; (at[b] = at[b] || {})[pot[a]] = i; });
    const out = Array(games.length).fill(null);
    for (const start of shuffle(games.map((_, i) => i))) {
      if (out[start]) continue;
      let e = start, from = games[e][flip() ? 0 : 1];
      while (!out[e]) {
        const to = games[e][0] === from ? games[e][1] : games[e][0];
        out[e] = [from, to];
        e = at[to][pot[from] ^ 1];
        from = to;
      }
    }
    return out;
  }

  /* ---------- terminarz: podział meczów na kolejki ---------- */

  function schedule(games, k) {
    const ids = [...new Set(games.flat())], ix = {}; ids.forEach((t, i) => ix[t] = i);
    const E = games.map(([h, a]) => [ix[h], ix[a]]), n = ids.length;
    for (let attempt = 0; attempt < 40; attempt++) {
      const at = Array.from({ length: n }, () => Array(k).fill(-1)), col = Array(E.length).fill(-1);
      const set = (e, c) => { col[e] = c; at[E[e][0]][c] = e; at[E[e][1]][c] = e; };
      const unset = e => { const c = col[e]; at[E[e][0]][c] = -1; at[E[e][1]][c] = -1; col[e] = -1; };
      const free = v => at[v].flatMap((e, c) => e < 0 ? [c] : []);
      const chain = (v, a, b) => { const p = []; let c = a, e = at[v][c]; while (e >= 0 && !p.includes(e)) { p.push(e); v = E[e][0] === v ? E[e][1] : E[e][0]; c = c === a ? b : a; e = at[v][c]; } return [p, v]; };
      const swap = (p, a, b) => { const old = p.map(e => col[e]); p.forEach(unset); p.forEach((e, i) => set(e, old[i] === a ? b : a)); };
      const todo = shuffle(E.map((_, i) => i)); let steps = 0;
      while (todo.length && steps++ < 12000) {
        const e = todo.pop(), [u, v] = E[e], fu = shuffle(free(u)), fv = shuffle(free(v));
        const common = fu.find(c => fv.includes(c));
        if (common !== undefined) { set(e, common); continue; }
        let ok = false;
        for (const a of fu) { for (const b of fv) { const [p, end] = chain(v, a, b); if (end !== u) { swap(p, a, b); set(e, a); ok = true; break; } } if (ok) break; }
        if (!ok) { const c = fv[0], x = at[u][c]; unset(x); set(e, c); todo.unshift(x); }
      }
      if (todo.length) continue;
      // wygładzanie: bez trzech meczów z rzędu u siebie albo na wyjeździe
      const cost = v => {
        const s = at[v].map(e => E[e][0] === v); let c = 0;
        for (let i = 2; i < k; i++) if (s[i] === s[i - 1] && s[i] === s[i - 2]) c += 4;
        if (s[0] === s[1]) c += 2; if (s[k - 1] === s[k - 2]) c += 2; return c;
      };
      let T = 2;
      for (let i = 0; i < 14000; i++, T *= 0.9996) {
        const a = ri(k); let b = ri(k - 1); if (b >= a) b++;
        const [p] = chain(ri(n), a, b), vs = [...new Set(p.flatMap(e => E[e]))];
        const before = vs.reduce((s, v) => s + cost(v), 0); swap(p, a, b);
        const d = vs.reduce((s, v) => s + cost(v), 0) - before;
        if (d > 0 && R() > Math.exp(-d / T)) swap(p, a, b);
      }
      return games.map(([h, a], i) => ({ md: col[i] + 1, h, a, s: null }));
    }
    throw new Error('Nie udało się ułożyć terminarza');
  }

  /* ---------- faza grupowa ---------- */

  function tryGroups(pots, C, strict) {
    const n = pots[0].length, G = Array.from({ length: n }, () => []), seq = [];
    for (const P of pots) {
      const order = shuffle(P); let open = G.map((_, i) => i);
      const ok = (t, g) => !strict || G[g].every(x => C[x] !== C[t]);
      for (let i = 0; i < order.length; i++) {
        const t = order[i], rest = order.slice(i + 1);
        const g = open.find(g => ok(t, g) && (!rest.length || match(rest, open.filter(x => x !== g), ok)));
        if (g === undefined) return null;
        open = open.filter(x => x !== g); G[g].push(t); seq.push(t);
      }
    }
    return { groups: G, seq };
  }
  const RR = [[[0, 1], [2, 3]], [[3, 0], [1, 2]], [[0, 2], [1, 3]], [[2, 0], [3, 1]], [[1, 0], [3, 2]], [[0, 3], [2, 1]]];

  /* ---------- nowy turniej ---------- */

  function create(comp, fmt, pots, teams, cfg) {
    const C = {}; pots.flat().forEach(t => C[t] = teams[t].c === 'XXX' ? 'X' + t : teams[t].c);
    const T = { v: 1, comp, fmt, pots: pots.map(p => p.slice()), teams: {}, seq: [], slots: pots.map(p => p.map(() => null)), i: 0, relaxed: 0, ko: [], champ: null };
    pots.flat().forEach(t => T.teams[t] = JSON.parse(JSON.stringify(teams[t])));
    if (fmt === 'liga') {
      let g = null;
      for (let level = 0; level < 3 && !g; level++) { for (let k = 0; k < 250 && !g; k++) g = tryLeague(pots, cfg.per, C, level); if (g) T.relaxed = level; }
      T.matches = schedule(g, cfg.rounds);
      T.seq = pots.flatMap(shuffle);
      T.rounds = cfg.rounds;
    } else {
      let d = null;
      for (let k = 0; k < 300 && !d; k++) d = tryGroups(pots, C, true);
      if (!d) { d = tryGroups(pots, C, false); T.relaxed = 2; }
      T.groups = d.groups; T.seq = d.seq; T.rounds = 6;
      T.matches = RR.flatMap((r, m) => T.groups.flatMap((G, g) => r.map(([x, y]) => ({ md: m + 1, h: G[x], a: G[y], s: null, g }))));
    }
    T.matches.sort((a, b) => a.md - b.md || (a.g ?? 0) - (b.g ?? 0));
    T.matches.forEach((m, i) => m.id = i);
    return T;
  }

  /* ---------- tabele ---------- */

  const blank = id => ({ id, m: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, agf: 0, aw: 0 });
  function stats(ids, matches) {
    const S = {}; ids.forEach(t => S[t] = blank(t));
    for (const { h, a, s } of matches) {
      if (!s || !S[h] || !S[a]) continue;
      const H = S[h], A = S[a], [x, y] = s;
      H.m++; A.m++; H.gf += x; H.ga += y; A.gf += y; A.ga += x; A.agf += y;
      if (x > y) { H.w++; H.pts += 3; A.l++; } else if (x < y) { A.w++; A.aw++; A.pts += 3; H.l++; } else { H.d++; A.d++; H.pts++; A.pts++; }
    }
    return S;
  }
  const by = (...f) => (a, b) => { for (const g of f) { const d = g(b) - g(a); if (d) return d; } return 0; };
  const gd = t => t.gf - t.ga;

  function leagueTable(T) {
    const ids = T.pots.flat(), S = stats(ids, T.matches), seed = {}; ids.forEach((t, i) => seed[t] = -i);
    for (const t of ids) Object.assign(S[t], { op: 0, og: 0, of: 0 });
    for (const m of T.matches) if (m.s) for (const [x, y] of [[m.h, m.a], [m.a, m.h]]) { S[x].op += S[y].pts; S[x].og += gd(S[y]); S[x].of += S[y].gf; }
    return Object.values(S).sort(by(t => t.pts, gd, t => t.gf, t => t.agf, t => t.w, t => t.aw, t => t.op, t => t.og, t => t.of, t => seed[t.id]));
  }

  function groupTable(T, g) {
    const ids = T.groups[g], M = T.matches.filter(m => m.g === g), S = stats(ids, M);
    const rest = by(gd, t => t.gf, t => t.agf, t => t.w, t => t.aw, t => -ids.indexOf(t.id));
    // przy równej liczbie punktów najpierw mecze bezpośrednie
    const order = set => {
      if (set.length < 2) return set;
      const H = stats(set, M.filter(m => set.includes(m.h) && set.includes(m.a)));
      const key = t => [H[t].pts, gd(H[t]), H[t].gf].join();
      const sorted = set.slice().sort((a, b) => by(t => t.pts, gd, t => t.gf)(H[a], H[b])), out = [];
      for (let i = 0; i < sorted.length;) {
        const same = sorted.filter(t => key(t) === key(sorted[i]));
        out.push(...(same.length === set.length ? same.sort((a, b) => rest(S[a], S[b])) : order(same)));
        i += same.length;
      }
      return out;
    };
    const pts = [...new Set(ids.map(t => S[t].pts))].sort((a, b) => b - a);
    return pts.flatMap(p => order(ids.filter(t => S[t].pts === p))).map(t => S[t]);
  }

  const phaseDone = T => T.matches.every(m => m.s);

  /* ---------- faza pucharowa ---------- */

  const tie = (a, b, seed) => ({ a, b, seed, legs: [{ h: a, a: b, s: null }, { h: b, a, s: null }], pens: null, w: null });
  const roundDone = r => r.ties.every(t => t.w);
  const NAMES = { po: 'Baraże', r16: '1/8', qf: '1/4', sf: '1/2', f: 'Finał' };

  function nextRound(T) {
    if (!phaseDone(T)) return null;
    const last = T.ko[T.ko.length - 1];
    if (!last) return T.fmt === 'liga' ? 'po' : 'r16';
    if (!roundDone(last) || last.key === 'f') return null;
    return { po: 'r16', r16: 'qf', qf: 'sf', sf: 'f' }[last.key];
  }

  function drawRound(T) {
    const key = nextRound(T); if (!key) return null;
    const last = T.ko[T.ko.length - 1]; let ties;
    if (key === 'po') {
      const L = leagueTable(T).map(t => t.id), P = n => L[n - 1];
      ties = [[15, 16, 17, 18], [9, 10, 23, 24], [11, 12, 21, 22], [13, 14, 19, 20]].flatMap(([a, b, c, d]) => {
        const lo = flip() ? [c, d] : [d, c];
        return [tie(P(lo[0]), P(a), a), tie(P(lo[1]), P(b), b)];
      });
    } else if (key === 'r16' && T.fmt === 'liga') {
      const L = leagueTable(T).map(t => t.id), left = [], right = [];
      [[1, 2], [7, 8], [5, 6], [3, 4]].forEach(([x, y], i) => {
        const s = flip() ? [x, y] : [y, x], o = shuffle([last.ties[2 * i].w, last.ties[2 * i + 1].w]);
        left.push(tie(o[0], L[s[0] - 1], s[0])); right.push(tie(o[1], L[s[1] - 1], s[1]));
      });
      ties = [...left, ...right];
    } else if (key === 'r16') {
      const tb = T.groups.map((_, g) => groupTable(T, g)), W = tb.map(t => t[0].id), U = tb.map(t => t[1].id);
      const c = t => T.teams[t].c;
      const ok = strict => (w, u) => W.indexOf(w) !== U.indexOf(u) && (!strict || c(w) !== c(u) || c(w) === 'XXX');
      const m = match(W, U, ok(true)) || match(W, U, ok(false));
      ties = shuffle([...m]).map(([w, u]) => tie(u, w, 0));
    } else {
      const t = last.ties, open = T.fmt === 'grupy' ? shuffle(t) : t; ties = [];
      for (let i = 0; i < open.length; i += 2) {
        const [x, y] = [open[i], open[i + 1]];
        const yHost = T.fmt === 'grupy' ? flip() : y.seed < x.seed;
        const [a, b] = yHost ? [x.w, y.w] : [y.w, x.w];
        ties.push(tie(a, b, Math.min(x.seed, y.seed)));
      }
      if (key === 'f') { ties[0].legs.length = 1; ties[0].legs[0].n = true; }
    }
    const r = { key, ties }; T.ko.push(r); return r;
  }

  const agg = t => t.legs.reduce((s, l) => l.s ? [s[0] + (l.h === t.a ? l.s[0] : l.s[1]), s[1] + (l.h === t.a ? l.s[1] : l.s[0])] : s, [0, 0]);
  function settle(t) {
    t.w = null;
    if (t.legs.some(l => !l.s)) { t.pens = null; return t; }
    const [x, y] = agg(t);
    if (x !== y) { t.pens = null; t.w = x > y ? t.a : t.b; }
    else if (t.pens) t.w = t.pens[0] > t.pens[1] ? t.a : t.b;
    return t;
  }

  /* ---------- symulacja ---------- */

  const poisson = l => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= R(); } while (p > L); return k - 1; };
  const gauss = () => (R() + R() + R() + R() - 2) * 1.73;
  function lambdas(rh, ra, neutral) {
    const d = rh - ra + (neutral ? 0 : 4) + gauss() * 4, f = x => Math.min(5, Math.max(0.18, 1.32 * Math.exp(x * 0.036)));
    return [f(d), f(-d)];
  }
  const simScore = (rh, ra, neutral, part = 1) => lambdas(rh, ra, neutral).map(l => poisson(l * part));
  function simPens() {
    let a = 0, b = 0;
    for (let i = 0; i < 5; i++) {
      a += R() < 0.76; if (a > b + 5 - i || b > a + 4 - i) break;
      b += R() < 0.76; if (a > b + 4 - i || b > a + 4 - i) break;
    }
    while (a === b) { a += R() < 0.76; b += R() < 0.76; }
    return [a, b];
  }
  const r = (T, id) => T.teams[id].r;
  function simMatch(T, m) { m.s = simScore(r(T, m.h), r(T, m.a), m.n); return m; }
  function simLeg(T, t, i) {
    const l = t.legs[i]; l.et = null; simMatch(T, l);
    if (i === t.legs.length - 1) {
      const [x, y] = agg(t);
      if (x === y) {
        const e = simScore(r(T, l.h), r(T, l.a), l.n, 0.33); l.s = [l.s[0] + e[0], l.s[1] + e[1]]; l.et = e;
        const [p, q] = agg(t); if (p === q) t.pens = simPens();
      }
    }
    return settle(t);
  }

  return { create, leagueTable, groupTable, phaseDone, nextRound, drawRound, roundDone, agg, settle, simMatch, simLeg, simPens, NAMES, shuffle, ri, match };
})();
if (typeof module !== 'undefined') module.exports = Engine;
