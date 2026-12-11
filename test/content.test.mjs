import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { extname } from 'node:path';
import { concepts, conceptById, theorems, theoremById, labels } from '../site/js/content/index.js';
import { layout, renderMap } from '../site/js/map.js';
import { topoOrder } from '../site/js/engine.js';
import { inline, block } from '../site/js/format.js';
import { siteFiles, render, currentBlock } from '../scripts/precache.mjs';
import { pages, plain, description } from '../scripts/pages.mjs';
import { perronTree, treeArea } from '../site/js/content/theorems/besicovitch.js';
import { kakeyaSet } from '../site/js/content/theorems/dvir.js';
import { stepanovParams } from '../site/js/content/theorems/stepanov.js';
import { splitSquare } from '../site/js/content/theorems/gaussianprimes.js';
import { thetaVal } from '../site/js/content/theorems/theta.js';
import { mertensPoly } from '../site/js/content/theorems/mertens.js';
import { eisensteinCounts } from '../site/js/content/theorems/quadraticreciprocity.js';
import { mckayOrbits } from '../site/js/content/theorems/cauchy.js';
import { eisensteinPrime } from '../site/js/content/theorems/eisenstein.js';
import { eNorm, eMul, eDivRem, cubeModLambda4 } from '../site/js/content/theorems/flt3.js';
import { bushDim, hairbrushDim } from '../site/js/content/theorems/hairbrush.js';
import { burgersBlowup, coleHopfResidual } from '../site/js/content/theorems/burgers.js';
import { bsCall, normCdf } from '../site/js/content/theorems/blackscholes.js';
import { bvdmSplit, exactSecondMoment } from '../site/js/content/theorems/bvdm.js';
import { cosCall } from '../site/js/content/theorems/cos.js';
import { divides as bertrandDivides, chain as bertrandChain } from '../site/js/content/theorems/bertrand.js';
import { counts as mod4Counts } from '../site/js/content/theorems/dirichlet.js';
import { thetaRatio, piRatio } from '../site/js/content/theorems/pnt.js';
import { rimCls } from '../site/js/content/theorems/fourcolour.js';
import { toyOrders, toyFact, toySize, toyForced, remQ, remD, remPhi, remC, remSqrt } from '../site/js/content/theorems/rh.js';
import { sampledT, sampledRatio } from '../site/js/content/theorems/fourthpowers.js';
import { reduceDividends3 } from '../site/js/content/theorems/cashdividends.js';
import { abelCheck } from '../site/js/content/theorems/vonkoch.js';

const checkQ = (q, where) => {
  assert.ok(q.prompt && q.explain, `${where}: prompt/explain`);
  assert.ok(Array.isArray(q.options) && q.options.length >= 2, `${where}: options`);
  assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, `${where}: answer index`);
  assert.equal(new Set(q.options).size, q.options.length, `${where}: duplicate options`);
};

test('concept ids unique, prereqs exist, graph acyclic', () => {
  assert.equal(Object.keys(conceptById).length, concepts.length);
  for (const c of concepts) for (const p of c.prereqs) assert.ok(conceptById[p], `${c.id} -> ${p}`);
  assert.equal(topoOrder(concepts).length, concepts.length);
});

test('concept fields and questions', () => {
  for (const c of concepts) {
    for (const f of ['name', 'summary', 'primer']) assert.ok(c[f], `${c.id}.${f}`);
    checkQ(c.q, c.id);
  }
});

test('theorems reference valid concepts/theorems and are well formed', () => {
  assert.equal(Object.keys(theoremById).length, theorems.length);
  for (const t of theorems) {
    for (const f of ['title', 'attribution', 'statement', 'intro', 'takeaway']) assert.ok(t[f], `${t.id}.${f}`);
    assert.ok(t.prereqs.length, `${t.id} prereqs`);
    t.prereqs.forEach((c) => assert.ok(conceptById[c], `${t.id} prereq ${c}`));
    (t.requiresTheorems ?? []).forEach((x) => {
      assert.ok(theoremById[x], `${t.id} requires ${x}`);
      assert.ok(theorems.indexOf(theoremById[x]) < theorems.indexOf(t), `${t.id} requires later theorem ${x}`);
    });
    assert.ok(t.steps.length >= 3);
    t.steps.forEach((s, i) => {
      const w = `${t.id}#${i + 1}`;
      for (const f of ['title', 'claim', 'why', 'detail']) assert.ok(s[f], `${w}.${f}`);
      s.concepts.forEach((c) => assert.ok(conceptById[c], `${w} concept ${c}`));
      (s.subpaths ?? []).forEach((sid) => {
        assert.ok(theoremById[sid], `${w} subpath ${sid}`);
        assert.notEqual(sid, t.id, `${w} subpath points to itself`);
      });
      if (s.check) checkQ(s.check, w);
    });
  }
});

// Every piece of text, with every formula rendered by KaTeX in strict mode.
function* texts() {
  for (const c of concepts) {
    yield [c.id, c.summary, c.primer, c.q.prompt, c.q.explain, ...c.q.options];
  }
  for (const t of theorems) {
    yield [t.id, t.title, t.statement, t.intro, t.takeaway, ...(t.figure?.caption ? [t.figure.caption] : []),
      ...(t.tagline ? [t.tagline] : []),
      ...(t.sources ?? []).map((s) => s.label)];
    for (const s of t.steps) {
      yield [`${t.id}:${s.title}`, s.claim, s.why, s.detail,
        ...(s.check ? [s.check.prompt, s.check.explain, ...s.check.options] : []),
        ...(s.figure?.caption ? [s.figure.caption] : []),
        ...(s.cited ? [s.cited] : [])];
    }
  }
}

test('roadmaps: labelled, cite their unproved steps, list https sources', () => {
  for (const t of theorems) {
    assert.ok(t.kind === undefined || t.kind === 'roadmap', `${t.id}: kind`);
    for (const s of t.sources ?? []) assert.match(s.url, /^https:\/\/[^\s"<>]+$/, `${t.id}: source url`);
    if (t.kind !== 'roadmap') continue;
    assert.ok(t.sources?.length, `${t.id}: roadmap without sources`);
    assert.ok(t.tagline && t.status, `${t.id}: destination needs tagline and status`);
    assert.ok(t.steps.some((s) => s.cited), `${t.id}: roadmap with no cited step`);
    t.steps.forEach((s) => s.cited !== undefined && assert.ok(s.cited.trim(), `${t.id}: empty cited`));
  }
});

test('map: every proof has a label and a spot; every edge points right; no two dots collide', () => {
  const { pos } = layout(theorems);
  const seen = new Set();
  for (const t of theorems) {
    assert.ok(labels[t.id], `${t.id}: no map label`);
    assert.ok(pos[t.id], `${t.id}: not placed`);
    const key = `${pos[t.id].x},${pos[t.id].y}`;
    assert.ok(!seen.has(key), `${t.id}: overlaps another node`);
    seen.add(key);
    (t.requiresTheorems ?? []).forEach((p) => assert.ok(pos[p].x < pos[t.id].x, `${p} -> ${t.id} points left`));
  }
  const svgOut = renderMap(theorems, labels, { mastery: {}, progress: {} }, 'rh');
  theorems.forEach((t) => assert.ok(svgOut.includes(`#t-${t.id}`) || svgOut.includes(`data-id="${t.id}"`), `${t.id}: missing from map`));
});

function* figures() {
  for (const t of theorems) {
    if (t.figure) yield [t.id, t.figure];
    for (const s of t.steps) if (s.figure) yield [`${t.id}:${s.title}`, s.figure];
  }
}

test('figures: one or more labelled SVGs with balanced tags', () => {
  for (const [where, f] of figures()) {
    assert.ok(Array.isArray(f.svgs) && f.svgs.length, `${where}: svgs`);
    for (const s of f.svgs) {
      assert.match(s, /^<svg viewBox="[\d. -]+" role="img" aria-label="[^"]+"/, `${where}: svg header`);
      const stack = [];
      for (const [, close, name, self] of s.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
        if (self) continue;
        if (close) assert.equal(stack.pop(), name, `${where}: </${name}> mismatched`);
        else stack.push(name);
      }
      assert.deepEqual(stack, [], `${where}: unclosed ${stack.join(', ')}`);
    }
  }
});

test('all math renders in KaTeX (strict) and dollars are balanced', () => {
  for (const [where, ...ts] of texts()) {
    for (const s of ts) {
      const stripped = s.replace(/\$\$[\s\S]+?\$\$/g, '').replace(/\$[^$]+?\$/g, '');
      assert.ok(!stripped.includes('$'), `${where}: unbalanced $ in: ${s.slice(0, 60)}`);
      assert.doesNotThrow(() => block(s, true), `${where}`);
      assert.doesNotThrow(() => inline(s, true), `${where}`);
    }
  }
});

// Browsers refuse ES modules served with a non-JS MIME type, and stock nginx
// mime.types has no .mjs (it went out as application/octet-stream: blank page).
// Only ship extensions every static server types correctly.
test('site/ only contains files with standard served MIME types', () => {
  const ok = new Set(['.html', '.css', '.js', '.woff2', '.svg', '.png', '.json', '.xml', '.txt']);
  const files = readdirSync(new URL('../site/', import.meta.url), { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile());
  for (const f of files) assert.ok(ok.has(extname(f.name)), `site file with unsafe extension: ${f.name}`);
});

// A missing icon or precache file makes install fail silently on the phone.
test('PWA: manifest icons and service-worker shell exist', () => {
  const site = (p) => new URL(`../site/${p}`, import.meta.url);
  const manifest = JSON.parse(readFileSync(site('manifest.json'), 'utf8'));
  for (const size of ['192x192', '512x512']) {
    assert.ok(manifest.icons.some((i) => i.sizes === size && i.type === 'image/png'), `manifest: no ${size} PNG icon`);
  }
  for (const i of manifest.icons) assert.ok(existsSync(site(i.src)), `manifest icon missing: ${i.src}`);
});

// sw.js saves FILES at install, and VERSION decides when installed apps update:
// a stale block means a file missing offline or an update never delivered.
test('PWA: sw.js file list and version match site/ (run `npm run precache` if this fails)', () => {
  assert.equal(currentBlock().block.replace(/\r\n/g, '\n'), render(siteFiles()));
});

// The plain pages are what crawlers and link previews see (scripts/pages.mjs).
test('plain pages: site/p, sitemap and robots match the content (run `npm run pages` if this fails)', () => {
  for (const [f, s] of Object.entries(pages())) {
    const path = new URL(`../site/${f}`, import.meta.url);
    assert.ok(existsSync(path), `${f} missing`);
    assert.equal(readFileSync(path, 'utf8').replace(/\r\n/g, '\n'), s, `${f} is stale`);
  }
  const stray = readdirSync(new URL('../site/p/', import.meta.url)).filter((f) => !pages()[`p/${f}`]);
  assert.deepEqual(stray, [], 'site/p has pages for proofs that no longer exist');
});

test('plain pages: titles and descriptions are plain text of a sensible length', () => {
  for (const t of theorems) {
    for (const s of [plain(t.title), description(t)]) assert.doesNotMatch(s, /[\\$*{}]/, `${t.id}: markup left in "${s}"`);
    const d = description(t);
    assert.ok(d.length >= 60 && d.length <= 300, `${t.id}: description is ${d.length} characters`);
  }
});

// og:image: a missing or wrongly sized picture shows as a blank or cropped preview.
test('preview cards: a 1200 × 630 PNG for the home page and every proof (run `npm run cards` if this fails)', () => {
  for (const id of ['home', ...theorems.map((t) => t.id)]) {
    const path = new URL(`../site/og/${id}.png`, import.meta.url);
    assert.ok(existsSync(path), `og/${id}.png missing`);
    const b = readFileSync(path);
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [1200, 630], `og/${id}.png size`);
  }
});

test('Perron tree: the lemma area, the step-3 bound, and the areas in the captions', () => {
  const W = 2 / Math.sqrt(3), area = (k, a) => treeArea(perronTree(k, a, W), W, 4000);
  for (const a of [0.5, 0.6, 0.8]) {
    assert.ok(Math.abs(area(1, a) - (a * a + 2 * (1 - a) ** 2)) < 1e-3, `lemma, α = ${a}`);
  }
  for (const [k, a] of [[4, 0.7], [7, 0.6], [7, 0.85], [8, 0.8], [10, 0.9]]) {
    assert.ok(area(k, a) <= a ** (2 * k) + 2 * (1 - a), `bound, k = ${k}, α = ${a}`);
  }
  const quarter = area(8, 0.8);
  assert.ok(quarter > 0.2 && quarter < 0.3, `k = 8 tree covers ${quarter}`);
  // Step 4 compares two choices of α at k = 7: α near 1 must win.
  assert.ok(area(7, 0.85) < area(7, 0.6) - 0.1);
});

test('the F_5 Kakeya set in the Dvir figure has a line in every direction and 17 points', () => {
  for (const q of [3, 5, 7, 11]) {
    const K = kakeyaSet(q), has = new Set(K.map(([x, y]) => `${x},${y}`));
    assert.equal(K.length, (q * (q + 1)) / 2 + (q - 1) / 2, `q = ${q}: size`);
    assert.ok(K.length >= (q * (q + 1)) / 2, `q = ${q}: Dvir's bound`);
    const dirs = [[0, 1], ...Array.from({ length: q }, (_, m) => [1, m])];
    for (const [bx, by] of dirs) {
      const ok = Array.from({ length: q * q }, (_, i) => [i % q, Math.floor(i / q)])
        .some(([ax, ay]) => Array.from({ length: q }, (_, t) => `${(ax + t * bx) % q},${(ay + t * by) % q}`).every((p) => has.has(p)));
      assert.ok(ok, `q = ${q}: no line in direction (${bx}, ${by})`);
    }
  }
  assert.equal(kakeyaSet(5).length, 17);
});

test('Stepanov parameters: unknowns beat equations and bound stays under p/2 + 5√p', () => {
  for (const p of [29, 37, 101, 257, 1009, 10007]) {
    const r = stepanovParams(p);
    assert.ok(r.m < p, `p = ${p}: m < p`);
    assert.ok(2 * r.A + 3 < p, `p = ${p}: 2A + 3 < p`);
    assert.ok(r.unknowns > r.equations, `p = ${p}: unknowns ${r.unknowns} > equations ${r.equations}`);
    assert.ok(r.sBound < p / 2 + 5 * Math.sqrt(p), `p = ${p}: bound ${r.sBound}`);
  }
});

test('Gaussian primes: p ≡ 1 (mod 4) splits into two squares and p ≡ 3 (mod 4) stays inert', () => {
  for (const p of [5, 13, 17, 29, 37, 41, 53]) {
    const pair = splitSquare(p);
    assert.ok(pair && pair[0] * pair[0] + pair[1] * pair[1] === p, `p = ${p} should split`);
  }
  for (const p of [3, 7, 11, 19, 23, 31, 43]) {
    assert.equal(splitSquare(p), null, `p = ${p} should stay inert`);
  }
});

test('Jacobi theta symmetry: θ(1/t) = √t · θ(t)', () => {
  for (const t of [0.25, 0.5, 1, 2, 4]) {
    assert.ok(Math.abs(thetaVal(1 / t) - Math.sqrt(t) * thetaVal(t)) < 1e-12, `t = ${t}`);
  }
});

test('Mertens polynomial: 3 + 4 cos θ + cos 2θ = 2(1 + cos θ)² ≥ 0', () => {
  for (let i = 0; i <= 100; i++) {
    const th = -Math.PI + (2 * Math.PI * i) / 100;
    const expected = 2 * (1 + Math.cos(th)) ** 2;
    assert.ok(Math.abs(mertensPoly(th) - expected) < 1e-12);
    assert.ok(mertensPoly(th) >= -1e-12);
  }
});

test('Quadratic reciprocity: Eisenstein lattice split matches Legendre symbols', () => {
  const oddPrimes = [3, 5, 7, 11, 13, 17, 19, 23, 29];
  for (const p of oddPrimes) {
    for (const q of oddPrimes) {
      if (p === q) continue;
      const r = eisensteinCounts(p, q);
      assert.equal(r.below + r.above, r.total, `${p}, ${q} rectangle split`);
      assert.equal(r.legendreQP, r.below % 2 === 0 ? 1 : -1, `(${q}/${p})`);
      assert.equal(r.legendrePQ, r.above % 2 === 0 ? 1 : -1, `(${p}/${q})`);
      assert.equal(r.legendrePQ * r.legendreQP, r.total % 2 === 0 ? 1 : -1, `reciprocity ${p}, ${q}`);
    }
  }
});

test('Cauchy theorem: McKay orbits on S_3 (p = 2, 3) and C_5 (p = 5)', () => {
  // S_3 multiplication table: 0=e, 1=r, 2=r^2, 3=s, 4=sr, 5=sr^2 (sr = r^2 s).
  const s3 = [
    [0, 1, 2, 3, 4, 5],
    [1, 2, 0, 5, 3, 4],
    [2, 0, 1, 4, 5, 3],
    [3, 4, 5, 0, 1, 2],
    [4, 5, 3, 2, 0, 1],
    [5, 3, 4, 1, 2, 0],
  ];
  const o3 = mckayOrbits(s3, 3);
  assert.deepEqual(o3, { total: 36, fixed: 3, full: 11 });
  const o2 = mckayOrbits(s3, 2);
  assert.deepEqual(o2, { total: 6, fixed: 4, full: 1 });
  const c5 = Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => (i + j) % 5));
  const o5 = mckayOrbits(c5, 5);
  assert.equal(o5.fixed, 5);
  assert.equal(o5.fixed + 5 * o5.full, o5.total);
});

test('Eisenstein criterion: identifies primes for quintic and shifted cyclotomics', () => {
  assert.equal(eisensteinPrime([2, -4, 0, 0, 0, 1]), 2); // x^5 - 4x + 2
  assert.equal(eisensteinPrime([5, 10, 10, 5, 1]), 5); // Phi_5(y + 1)
  assert.equal(eisensteinPrime([4, 2, 1]), null); // p^2 | a_0 fails at p = 2
});

test('FLT n = 3: Eisenstein division shrinks norm and cubes satisfy α³ ≡ ±1 (mod λ⁴)', () => {
  for (let a = -3; a <= 3; a++) {
    for (let b = -3; b <= 3; b++) {
      // Check multiplicativity with (2, -1)
      const prod = eMul([a, b], [2, -1]);
      assert.equal(eNorm(...prod), eNorm(a, b) * eNorm(2, -1));
      // Check Euclidean division by (2, 1) (norm 3) and (3, 1) (norm 7)
      for (const d of [[2, 1], [3, 1]]) {
        const { q, r } = eDivRem([a, b], d);
        const [p0, p1] = eMul(q, d);
        assert.deepEqual([p0 + r[0], p1 + r[1]], [a, b]);
        assert.ok(eNorm(...r) <= 0.75 * eNorm(...d) + 1e-9);
      }
      // lambda = 1 - omega divides a + b*omega iff 3 | (a + b)
      if ((a + b) % 3 !== 0) {
        const s = cubeModLambda4(a, b);
        assert.ok(s === 1 || s === -1, `(${a}, ${b}) should cube to +-1 mod lambda^4`);
      }
    }
  }
});

test('Wolff hairbrush: bush gives (n+1)/2 and hairbrush gives (n+2)/2', () => {
  assert.equal(bushDim(3), 2);
  assert.equal(hairbrushDim(3), 2.5);
  assert.equal(hairbrushDim(4), 3);
});

test('Burgers equation: shock time and Cole-Hopf exact solution residual', () => {
  assert.equal(burgersBlowup(-1), 1);
  assert.equal(burgersBlowup(-2), 0.5);
  for (const nu of [0.1, 0.5, 2]) {
    for (const [x, t] of [[0.3, 0.2], [1.7, 1.1], [2.4, 0.8]]) {
      assert.ok(Math.abs(coleHopfResidual(x, t, nu)) < 1e-12, `residual at x=${x}, t=${t}, nu=${nu}`);
    }
  }
});

test('Abel partial summation: discrete sum matches boundary minus integral', () => {
  const a = [0, Math.log(2), Math.log(3), Math.log(2), Math.log(5), 0, Math.log(7), Math.log(2), Math.log(3), 0, Math.log(11)];
  const r1 = abelCheck(a, (t) => t ** -2);
  assert.ok(r1.diff < 1e-12);
  const r2 = abelCheck(a, (t) => 1 / Math.log(t + 1));
  assert.ok(r2.diff < 1e-12);
});

test('Black-Scholes: put-call parity, ATM identity, and heat-PDE residual', () => {
  const F = 100, K = 105, v = 0.16;
  const call = bsCall(F, K, v);
  const d1 = (Math.log(F / K) + 0.5 * v) / Math.sqrt(v);
  const put = K * normCdf(-(d1 - Math.sqrt(v))) - F * normCdf(-d1);
  assert.ok(Math.abs((call - put) - (F - K)) < 1e-9, 'put-call parity');
  // ATM exact formula: C(K, K, v) = K * (2*N(sqrt(v)/2) - 1)
  const atm = bsCall(100, 100, v);
  assert.ok(Math.abs(atm - 100 * (2 * normCdf(Math.sqrt(v) / 2) - 1)) < 1e-10);
  // Check PDE dC/dv = 0.5 * F^2 * d2C/dF2 via central finite differences (relative error)
  const dv = 1e-4, dF = 0.2;
  const dCdv = (bsCall(F, K, v + dv) - bsCall(F, K, v - dv)) / (2 * dv);
  const d2CdF2 = (bsCall(F + dF, K, v) - 2 * call + bsCall(F - dF, K, v)) / (dF * dF);
  assert.ok(Math.abs(dCdv - 0.5 * F * F * d2CdF2) / dCdv < 1e-4, `rel PDE residual`);
});

test('Bos-Vandermark: linear split matches exact forward and O(D*V) variance', () => {
  const S0 = 100, divs = [{ u: 0.2, d: 2 }, { u: 0.7, d: 3 }];
  const { d0, d1 } = bvdmSplit(divs);
  assert.ok(Math.abs(d0 - (2 * 0.8 + 3 * 0.3)) < 1e-12);
  assert.ok(Math.abs(d1 - (2 * 0.2 + 3 * 0.7)) < 1e-12);
  assert.ok(Math.abs(d0 + d1 - 5) < 1e-12);
  // Exact vs BVDM second moment agree to O(V^2) for small V (first derivative in V at V = 0 matches!)
  const V = 1e-4;
  const exactVar = exactSecondMoment(S0, V, divs) - (S0 - 5) ** 2;
  const bvdmVar = (Math.exp(V) - 1) * (S0 - d0) ** 2;
  // Difference is O(D^2 * V) = (d0*d1 - q)*V, while linear-in-S0 O(S0*D*V) cancels!
  const rel = Math.abs(exactVar - bvdmVar) / (V * S0 * S0);
  assert.ok(rel < 1e-3, `variance mismatch ${rel}`);
});

test('COS method: exponential convergence to Black-Scholes price', () => {
  const F = 100, K = 105, v = 0.16;
  const ref = cosCall(F, K, v, 128);
  assert.ok(Math.abs(cosCall(F, K, v, 32) - ref) < 1e-4);
  assert.ok(Math.abs(cosCall(F, K, v, 48) - ref) < 1e-11);
  assert.ok(Math.abs(cosCall(F, K, v, 64) - ref) < 1e-14);
  assert.ok(Math.abs(ref - bsCall(F, K, v)) < 1e-6);
});

test('Cash dividends BCH: 3-dividend reduction preserves m0..m3 with 0 < tau < 1 and nonnegative weights', () => {
  // Single dividend recovers itself identically
  const one = reduceDividends3([{ u: 0.37, d: 2.5 }]);
  assert.ok(Math.abs(one.tau - 0.37) < 1e-12);
  assert.ok(Math.abs(one.dm - 2.5) < 1e-12);
  assert.ok(Math.abs(one.d0) < 1e-12 && Math.abs(one.d1) < 1e-12);

  // Symmetric, asymmetric, and multi-dividend schedules
  const schedules = [
    [{ u: 0.15, d: 3 }, { u: 0.4, d: 3 }, { u: 0.65, d: 3 }, { u: 0.9, d: 3 }],
    [{ u: 0.08, d: 3 }, { u: 0.22, d: 5 }, { u: 0.35, d: 4 }],
    [{ u: 0.05, d: 1 }, { u: 0.2, d: 2 }, { u: 0.55, d: 0.5 }, { u: 0.78, d: 4 }, { u: 0.95, d: 1.5 }],
  ];
  for (const divs of schedules) {
    const r = reduceDividends3(divs);
    assert.ok(r.tau > 0 && r.tau < 1, `tau=${r.tau}`);
    assert.ok(r.d0 >= -1e-12 && r.dm >= -1e-12 && r.d1 >= -1e-12, `nonnegative dividends`);
    assert.ok(Math.abs(r.d0 + r.dm + r.d1 - r.m0) < 1e-12);
    assert.ok(Math.abs(r.dm * r.tau + r.d1 - r.m1) < 1e-12);
    assert.ok(Math.abs(r.dm * r.tau ** 2 + r.d1 - r.m2) < 1e-12);
    assert.ok(Math.abs(r.dm * r.tau ** 3 + r.d1 - r.m3) < 1e-12);
    // Check 3-dividend Q identity: d0*dm*tau + d0*d1 + dm*d1*(1-tau) = m1*(m0-m1) - tau*(1-tau)*dm^2
    const q3 = r.d0 * r.dm * r.tau + r.d0 * r.d1 + r.dm * r.d1 * (1 - r.tau);
    const q3Formula = r.m1 * (r.m0 - r.m1) - r.tau * (1 - r.tau) * r.dm ** 2;
    assert.ok(Math.abs(q3 - q3Formula) < 1e-12);
  }
});

test('formatter: escapes HTML outside math, keeps lists', () => {
  assert.match(block('a < b'), /a &lt; b/);
  assert.match(block('x\n\n- one\n- two'), /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(inline('**bold** and *it*'), /<strong>bold<\/strong> and <em>it<\/em>/);
});

const sieve = (n) => {
  const composite = new Uint8Array(n + 1);
  for (let i = 2; i * i <= n; i++) if (!composite[i]) for (let j = i * i; j <= n; j += i) composite[j] = 1;
  return (k) => k >= 2 && !composite[k];
};
const binomial = (n, k) => { let c = 1n; for (let i = 1n; i <= BigInt(k); i++) c = (c * (BigInt(n) - BigInt(k) + i)) / i; return c; };
const multiplicity = (big, p) => { let v = 0; for (let b = big; b % BigInt(p) === 0n; b /= BigInt(p)) v++; return v; };

test("Bertrand: the prime chain, Erdős's threshold 468, and the gap in the binomial's factors", () => {
  const isPrime = sieve(100000);
  bertrandChain.forEach((q, i) => {
    assert.ok(isPrime(q), `${q} prime`);
    if (i) assert.ok(q < 2 * bertrandChain[i - 1], `${q} < 2 * ${bertrandChain[i - 1]}`);
  });
  assert.ok(bertrandChain.at(-1) > 468, 'chain reaches past the threshold');
  const holds = (n) => (n / 3) * Math.log(4) <= (1 + Math.sqrt(2 * n)) * Math.log(2 * n);
  assert.ok(holds(467));
  for (let n = 468; n <= 100000; n++) assert.ok(!holds(n), `inequality should fail at ${n}`);
  const c30 = binomial(30, 15);
  assert.equal(c30, 155117520n);
  for (let p = 2; p <= 30; p++) if (isPrime(p)) assert.equal(c30 % BigInt(p) === 0n, bertrandDivides.has(p), `p = ${p}`);
  for (let n = 3; n <= 300; n++) {
    const c = binomial(2 * n, n);
    for (let p = 2; p <= 2 * n; p++) {
      if (!isPrime(p)) continue;
      const v = multiplicity(c, p);
      assert.ok(p ** v <= 2 * n, `p^v <= 2n for n = ${n}, p = ${p}`);
      if (3 * p > 2 * n && p <= n) assert.equal(v, 0, `n = ${n}, p = ${p} in (2n/3, n]`);
      if (p > n) assert.equal(v, 1, `n = ${n}, p = ${p} in (n, 2n]`);
    }
  }
  assert.equal(multiplicity(binomial(40, 20), 13), 1);
});

test('Dirichlet: prime counts mod 4 in the figure, and where 1 mod 4 first leads', () => {
  const isPrime = sieve(1000000);
  for (const [x, a, b] of mod4Counts) {
    let ones = 0, threes = 0;
    for (let p = 3; p <= x; p++) if (isPrime(p)) (p % 4 === 1 ? ones++ : threes++);
    assert.deepEqual([ones, threes], [a, b], `x = ${x}`);
  }
  let ones = 0, threes = 0, first = 0;
  for (let p = 3; !first; p++) if (isPrime(p)) { p % 4 === 1 ? ones++ : threes++; if (ones > threes) first = p; }
  assert.equal(first, 26861);
  let leibniz = 0;
  for (let k = 0; k < 1e6; k++) leibniz += (k % 2 ? -1 : 1) / (2 * k + 1);
  assert.ok(Math.abs(leibniz - Math.PI / 4) < 1e-5 && leibniz >= 2 / 3);
});

test('PNT: θ(x)/x and π(x) log x / x in the figure', () => {
  const isPrime = sieve(1000000);
  const xs = Array.from({ length: 41 }, (_, i) => Math.round(10 ** ((i + 8) / 8)));
  let theta = 0, count = 0, i = 0;
  for (let n = 2; i < xs.length; n++) {
    if (isPrime(n)) { theta += Math.log(n); count++; }
    while (i < xs.length && xs[i] === n) {
      assert.ok(Math.abs(thetaRatio[i] - theta / n) < 6e-4, `θ at ${n}`);
      assert.ok(Math.abs(piRatio[i] - (count * Math.log(n)) / n) < 6e-4, `π at ${n}`);
      i++;
    }
  }
});

test('Four colours: the wheel is properly coloured and its rim needs three colours', () => {
  const hub = 'f-d3';
  rimCls.forEach((c, i) => {
    assert.notEqual(c, rimCls[(i + 1) % rimCls.length], `rim ${i}`);
    assert.notEqual(c, hub, `spoke ${i}`);
  });
  assert.equal(new Set(rimCls).size, 3);
  assert.equal(rimCls.length % 2, 1, 'odd rim');
});

test('Lemniscate sine: derivatives 1, −12, 3024, −4390848 and divisibility by inert primes', () => {
  // sl'' = −2 sl³ with sl(0) = 0, sl'(0) = 1: build the derivatives A_k at 0 from that ODE.
  const fact = [1n]; for (let k = 1n; k <= 40n; k++) fact.push(fact.at(-1) * k);
  const A = [0n, 1n];
  for (let k = 0; k + 2 <= 33; k++) {
    let cube = 0n;
    for (let i = 0; i <= k; i++) for (let j = 0; i + j <= k; j++) {
      const l = k - i - j;
      cube += (fact[k] / (fact[i] * fact[j] * fact[l])) * A[i] * A[j] * A[l];
    }
    A.push(-2n * cube);
  }
  assert.deepEqual([A[1], A[5], A[9], A[13]], [1n, -12n, 3024n, -4390848n]);
  assert.equal(3024n, 2n ** 4n * 3n ** 3n * 7n);
  for (let a = 1; a <= 33; a++) {
    if (a % 4 !== 1) { assert.equal(A[a], 0n, `A_${a}`); continue; }
    for (const p of [3, 7, 11, 19, 23]) {
      const need = Math.floor((a * p) / (p * p - 1));
      assert.ok(multiplicity(A[a] < 0n ? -A[a] : A[a], p) >= need, `p = ${p}, a = ${a}`);
    }
  }
});

// The RH proof's prime sum (Q = 18480, d = 9239) up to `top`: returns R(y) for increasing y,
// R(y) = sum_{n <= y} w(n)(1/n - 1/y) - log y / phi(Q) - c.
const rhRemainder = (top) => {
  const modPow = (base, exp, mod) => {
    let result = 1n, b = BigInt(base) % BigInt(mod), e = BigInt(exp);
    const m = BigInt(mod);
    for (; e > 0n; e >>= 1n, b = (b * b) % m) if (e & 1n) result = (result * b) % m;
    return result;
  };
  const isPrime = (n) => {
    if (n < 2) return false;
    for (const p of [2, 3, 5, 7, 11, 13]) if (n % p === 0) return n === p;
    let odd = n - 1, twos = 0;
    while (odd % 2 === 0) { odd /= 2; twos++; }
    return [2, 3, 5, 7, 11, 13].every((a) => {
      let x = modPow(a, odd, n);
      if (x === 1n || x === BigInt(n - 1)) return true;
      for (let i = 1; i < twos; i++) { x = (x * x) % BigInt(n); if (x === BigInt(n - 1)) return true; }
      return false;
    });
  };
  const legendre = (n) => { const v = modPow(n % remD, (remD - 1) / 2, remD); return v === 0n ? 0 : v === 1n ? 1 : -1; };
  const events = [];
  for (let n = remQ + 1; n <= top; n += remQ) if (isPrime(n) && legendre(n) === -1) events.push([n, 2 * Math.log(n)]);
  for (let p = 2; p * p <= top; p++) {
    if (!isPrime(p)) continue;
    for (let power = p * p, h = 2; power <= top; power *= p, h++) {
      const weight = Math.log(p) * (1 - legendre(p) ** h);
      if (power % remQ === 1 && weight) events.push([power, weight]);
    }
  }
  events.sort((a, b) => a[0] - b[0]);
  let inv = 0, total = 0, next = 0;
  return (y) => {
    for (; next < events.length && events[next][0] <= y; next++) { inv += events[next][1] / events[next][0]; total += events[next][1]; }
    return inv - total / y - Math.log(y) / remPhi - remC;
  };
};

test('RH prime sum: √y·R(y) for Q = 18480, d = 9239 matches the figure up to 10^8 and stays in [0, 0.26]', () => {
  const top = 1e8, remainder = rhRemainder(top);
  remSqrt.forEach((want, k) => {
    const y = 10 ** (5 + k / 20);
    if (y > top * 1.0001) return;
    const got = Math.sqrt(y) * remainder(y);
    assert.ok(Math.abs(got - want) < 0.003, `y = 10^${5 + k / 20}: ${got} vs ${want}`);
  });
  assert.equal(new Set(Array.from({ length: remQ }, (_, k) => k).filter((k) => [2, 3, 5, 7, 11].every((p) => k % p))).size, remPhi);
  assert.ok(remSqrt.every((v) => v >= 0 && v <= 0.26));
});

test('Fourth-power criterion: B(T)/T² for the RH prime sum matches the figure up to T = 100 and stays below ½', () => {
  const remainder = rhRemainder(1e8);
  let sampled = 0;
  for (let j = 1; j <= 100; j++) {
    sampled += 4 * j ** 3 * remainder(j ** 4);
    const i = sampledT.indexOf(j);
    if (i >= 0) assert.ok(Math.abs(sampled / j ** 2 - sampledRatio[i]) < 0.003, `T = ${j}: ${sampled / j ** 2} vs ${sampledRatio[i]}`);
  }
  assert.ok(sampledRatio.every((v) => v > 0 && v < 0.5));
});

test('RH toy: lemniscate size and forced inert-prime divisibility match the figure; divisibility is about half', () => {
  const top = 121;
  const fact = [1n]; for (let k = 1n; k <= BigInt(top); k++) fact.push(fact.at(-1) * k);
  const choose = (n, k) => fact[n] / (fact[k] * fact[n - k]);
  // sl'' = −2 sl³ via two binomial convolutions: square, then cube.
  const A = [0n, 1n], square = [];
  for (let k = 0; k + 2 <= top; k++) {
    let sq = 0n; for (let i = 0; i <= k; i++) sq += choose(k, i) * A[i] * A[k - i];
    square.push(sq);
    let cube = 0n; for (let i = 0; i <= k; i++) cube += choose(k, i) * A[i] * square[k - i];
    A.push(-2n * cube);
  }
  assert.equal(A[13], -4390848n);
  const logAbs = (big) => {
    const digits = (big < 0n ? -big : big).toString();
    const lead = Math.min(15, digits.length - 1);
    return (digits.length - 1 - lead) * Math.LN10 + Math.log(Number(digits.slice(0, lead + 1)));
  };
  const isPrime = sieve(top);
  const inert = Array.from({ length: top + 1 }, (_, p) => p).filter((p) => p % 4 === 3 && isPrime(p));
  const near = (got, want, label) => assert.ok(Math.abs(got - want) <= 0.051, `${label}: ${got} vs ${want}`);
  toyOrders.forEach((a, i) => {
    near(logAbs(fact[a]), toyFact[i], `log ${a}!`);
    near(logAbs(A[a]), toySize[i], `log |A_${a}|`);
    let forced = 0;
    for (const p of inert) {
      const need = Math.floor((a * p) / (p * p - 1));
      assert.ok(multiplicity(A[a] < 0n ? -A[a] : A[a], p) >= need, `p = ${p}, a = ${a}`);
      forced += need * Math.log(p);
    }
    near(forced, toyForced[i], `forced, a = ${a}`);
    // Size sits within a·log(ϖ/√2) of log a!: the nearest pole of sl is at distance ϖ/√2 ≈ 1.854.
    if (a >= 41) assert.ok(Math.abs(toyFact[i] - toySize[i] - a * Math.log(1.8541)) < 2 * Math.log(a), `radius, a = ${a}`);
  });
  // The figure's point: forced divisibility is close to half the size bound, not all of it.
  const last = toyOrders.length - 1;
  assert.ok(Math.abs(toyForced[last] / toyFact[last] - 0.5) < 0.08);
});

test('Descartes and χ: Platonic defects add to 4π, and the glued 3 × 3 torus grid has χ = 0', () => {
  // [V, E, F, faces at a vertex, sides per face]
  for (const [V, E, F, m, n] of [[4, 6, 4, 3, 3], [8, 12, 6, 3, 4], [6, 12, 8, 4, 3], [20, 30, 12, 3, 5], [12, 30, 20, 5, 3]]) {
    assert.equal(V - E + F, 2);
    const defect = 2 * Math.PI - (m * (n - 2) * Math.PI) / n;
    assert.ok(Math.abs(V * defect - 4 * Math.PI) < 1e-12, `${V} vertices`);
  }
  // Grid points (i, j) mod 3 on the glued square; edges and faces likewise.
  const k = 3, key = (i, j) => `${((i % k) + k) % k},${((j % k) + k) % k}`;
  const verts = new Set(), edges = new Set();
  for (let i = 0; i <= k; i++) for (let j = 0; j <= k; j++) {
    verts.add(key(i, j));
    if (i < k) edges.add(`h${key(i, j)}`);
    if (j < k) edges.add(`v${key(i, j)}`);
  }
  assert.deepEqual([verts.size, edges.size, k * k], [9, 18, 9]);
});
