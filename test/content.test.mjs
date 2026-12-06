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

test('formatter: escapes HTML outside math, keeps lists', () => {
  assert.match(block('a < b'), /a &lt; b/);
  assert.match(block('x\n\n- one\n- two'), /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(inline('**bold** and *it*'), /<strong>bold<\/strong> and <em>it<\/em>/);
});
