# Riemann

Build up to a great theorem, one complete proof at a time. You pick a destination; the app lays out the proofs it is built from, in order, and adapts every step to what you already know. Static site: vanilla JS modules, vendored KaTeX, no build step, no backend, no tracking. Progress lives in the browser's localStorage (export/import in Settings).

**Destinations** (each reached through its own path of proofs):

| Destination | Path |
|---|---|
| Fermat's Last Theorem | Pythagoras → √2 → Fundamental Theorem of Arithmetic → all Pythagorean triples → Fermat for n = 4 → Wiles (with subpaths: n = 3 in ℤ[ω], ℤ[i] primes, Stepanov, Langlands) |
| The Langlands program | the Fermat path, plus primes, Fermat's Little Theorem, Lagrange, primes ≡ 3 mod 4 (with subpaths: quadratic reciprocity, primitive elements, Fermat, RH) |
| The Riemann Hypothesis | Euclid → FTA → Euler's product → Chebyshev → von Mangoldt → RH (with subpaths: Theta & ξ, ζ(1+it) ≠ 0, the Prime Number Theorem, ψ → π, Landau, ℤ[i] primes, Dirichlet's theorem, Bertrand's postulate, Stepanov) |
| Navier–Stokes | Pythagoras → heat equation (viscosity smooths) → energy identity and scaling → 2D vorticity bound → 3D vortex stretching → the blow-up question (with subpath: Burgers' equation) |
| Galois theory | FTA → Fermat's Little Theorem → Lagrange → the field of bytes 𝔽₂₅₆ → primitive elements → Frobenius (QR format strip) → Reed–Solomon (QR codes) → no formula for the quintic (with subpaths: Eisenstein's criterion, Cauchy's theorem) |
| The Kakeya conjecture | Pythagoras → Kakeya sets of tiny area (Perron trees) → Córdoba: planar Kakeya sets are 2-dimensional; FTA → 𝔽₂₅₆ → Dvir's finite-field Kakeya → Wang–Zahl in 3D (with subpath: Wolff's hairbrush) |
| The four colour theorem | Euler's formula V − E + F = 2 → the five colour theorem (Kempe chains) → four colours (discharging, Appel–Haken, the Coq proof) |
| The Poincaré conjecture | Euler's formula → χ = 2 − 2g → Descartes' angle defect (polyhedral Gauss–Bonnet) and π₁(circle) = ℤ; heat equation → Poincaré (Thurston, Hamilton's Ricci flow, Perelman, the 2026 Lean formalisations) |
| Option pricing with discrete dividends | Pythagoras → heat equation → Black–Scholes formula → Bos–Vandermark (2 dividends) → Baker–Campbell–Hausdorff (3 dividends) → discrete-dividend roadmap (with subpath: Fang–Oosterlee COS method) |

A path is the destination plus everything it builds on (`requiresTheorems`, transitively), in catalogue order. Proofs on no path (Cantor, halting, e) stay available under "All proofs".

**52 proofs and 9 destination roadmaps**
- *Geometry:* Pythagorean theorem (rearrangement, similar triangles, vectors) · Descartes' angle defect theorem · the fundamental group of the circle (π₁(S¹) = ℤ, Brouwer in 2D) · Kakeya sets of tiny area (Perron trees, computed by `perronTree` in `besicovitch.js`)
- *Number theory:* √2 irrational · infinitely many primes · Fundamental Theorem of Arithmetic · Fermat's Little Theorem · infinitely many primes ≡ 3 (mod 4) · quadratic reciprocity (Gauss's lemma and Eisenstein's rectangle) · Euler's ∑1/p diverges · Dirichlet's theorem (primes in progressions, mod 4 in full) · Chebyshev's bound π(x) ≳ x/log x · Bertrand's postulate (Erdős's proof) · all Pythagorean triples · Fermat for n = 4 (infinite descent) · Fermat for n = 3 (Eisenstein integers ℤ[ω]) · −ζ′/ζ = ∑Λ(n)n⁻ˢ · partial summation (ψ(x) to π(x) and zero-free regions) · Landau's theorem (one-sided bounds exclude zeros) · inert and split primes in ℤ[i] · Mertens' trick (ζ(1 + it) ≠ 0) · the Prime Number Theorem (Newman's proof)
- *Combinatorics:* Euler's formula V − E + F = 2 · the five colour theorem (Kempe chains) · the Euler characteristic of surfaces (χ = 2 − 2g)
- *Sets & logic:* Cantor's diagonal (ℝ uncountable) · Cantor's theorem (|P(S)| > |S|) · halting problem
- *Analysis:* e is irrational · Jacobi's theta function and Riemann's functional equation · the heat equation smooths · Burgers' equation (finite-time shock vs Cole–Hopf viscosity) · the Black–Scholes formula (heat kernel reduction) · Bos–Vandermark (2-dividend linear split) · the COS method (Fang–Oosterlee Fourier-cosine pricing) · cash dividends in Black–Scholes by Baker–Campbell–Hausdorff (reducing $n$ dividends to 3) · Navier–Stokes energy identity and scaling · 2D flows stay smooth (vorticity) · 3D vortex stretching and the Beale–Kato–Majda criterion · Kakeya sets in the plane are 2-dimensional (Córdoba's L² argument) · Wolff's hairbrush (dimension 5/2 in 3D)
- *Algebra:* Lagrange's theorem (→ Euler's theorem, a second proof of Fermat) · Cauchy's theorem on groups (McKay's counting proof) · Eisenstein's irreducibility criterion (Gauss's lemma) · a field with 256 elements · every finite field has a primitive element · Frobenius and the QR format strip · Reed–Solomon codes (with a real, scannable QR code drawn by `content/qrcode.js`) · Dvir's finite-field Kakeya bound (polynomial method) · Stepanov's method (√p bounds over 𝔽_p) · roadmap: Galois theory and the quintic
- *Frontiers (roadmaps):* Fermat's Last Theorem · the Langlands program · the Riemann Hypothesis · Navier–Stokes existence and smoothness · the Kakeya conjecture · the four colour theorem · the Poincaré conjecture · option pricing with discrete dividends

A **roadmap** (`kind: 'roadmap'`, with a `tagline` and `status` for its destination card) maps a proof too long to walk through: it works out what fits and marks the rest `cited`, with a source line, and lists `sources` at the end. Any step can also declare `subpaths: ['id', …]` to branch into deeper standalone proofs on demand (with a return breadcrumb back to the parent step). The RH, Navier–Stokes and Kakeya roadmaps end with the status of the 2026 claims as of early December 2026 (RH's proof steps follow Rubinstein's outline, v1.5.7 of 29 Nov, and Banks's exposition of 5 Dec, with the remainder computed to 10¹¹; Navier–Stokes covers both the September forced and the 20 November unforced blow-up claims). The Poincaré roadmap ends with the autumn 2026 Lean formalisations of Perelman's proof, taken from the linked sources; update them as the story moves.

## How it adapts

1. **Concept graph** (`site/js/content/concepts.js`) — 40 concepts with prerequisites, each with a primer and a diagnostic question.
2. **Diagnostic** — picks the question with the most expected inferences: a hit marks all prerequisites solid, a miss marks all dependents weak. It weights the two by the learner's running hit rate, so experts get asked deep concepts and novices shallow ones. With a destination chosen it only asks about the concepts on that path (inference still uses the whole graph). Capped at 12 questions; anything still unassessed starts at an estimate from the hit rate and calibrates as you go.
3. **Mastery model** — each concept has p ∈ (0,1), updated by a decaying learning rate (floored at 0.2 so it keeps tracking) on every check question, "Got it" and "I'm lost".
4. **Per-step mode** from the weakest concept the step uses:
   - **Challenge** (p ≥ 0.75): claim only; try to justify before revealing.
   - **Standard**: claim + justification, detail on demand.
   - **Guided** (p < 0.4): full walkthrough + inline refreshers for the weak concepts.

   A wrong check answer or "I'm lost" drops that step to Guided immediately and lowers the concepts.
5. **Journey** — with a destination chosen, the next proof is the first one on its path whose prerequisite proofs are done, and finishing a proof takes you to the next. Without one, it recommends the most ready proof in the catalogue (concept mastery + completed prerequisite proofs). Either way it lists the concepts you'll get refreshers on.

## Layout

```
site/                 everything served
  js/engine.js        adaptive model (pure, no DOM)
  js/format.js        $math$ / **md** → HTML, KaTeX rendered here
  js/app.js           hash router + views
  js/map.js           the home-page map: proofs laid out by dependency, flags for destinations
  js/content/         concepts + one file per theorem
  vendor/katex/       pinned KaTeX 0.16.47 (ES module + CSS + woff2 fonts)
test/                 node --test: content integrity, every formula through
                      KaTeX in strict mode, engine behaviour
deploy/               Pi: Dockerfile, inner nginx, host nginx vhost
docker-compose.yml    read-only nginx:alpine on 127.0.0.1:3020
```

## Develop

```sh
npm test          # Node ≥ 20, no dependencies
npm run serve     # http://localhost:8080 (/p/<id> needs the .html there; nginx adds it)
```

## Adding a theorem

Copy a file in `site/js/content/theorems/`, register it in `content/index.js`. Each step: `title`, `claim`, `why` (standard), `detail` (guided), `concepts` it relies on, optional `check` {prompt, options, answer, explain}, optional `figure` {svgs, caption} (inline SVG built with `content/figures.js`; a theorem can have one under its statement too). Write wrong options that come from real misconceptions, since that's what makes the check useful. Inside math, use `\lt`/`\gt` instead of `<`/`>`. `npm test` fails on any KaTeX error, unbalanced `$`, or a dangling concept or answer index.

After changing content, run `npm run pages`. It writes a plain page per proof (`site/p/<id>.html`, served at `/p/<id>`), an index at `/p/`, `sitemap.xml` and `robots.txt`. The app lives behind `#hash` routes, so these are what search engines index and what link previews show: each has its title, a description, an `og:image` and the whole proof with the math pre-rendered, plus a link into the app. A proof page in the app shows its `/p/` link for sharing. If a title, field, figure or destination changed, also run `npm run cards [id …]`, which photographs a 1200 × 630 preview card per proof (`site/og/<id>.png`, plus `home.png` with the map) with headless Chrome or Edge (`CHROME=` to point at one). The pictures are committed. `npm test` fails on stale pages or a missing card.

After changing anything under `site/`, run `npm run precache`. It rewrites the file list and the content hash (`VERSION`) in `site/sw.js`, which is how installed copies of the app (it is a PWA, usable offline) learn there is an update. `npm test` fails if you forget.

## Deploy on the Raspberry Pi

Served at https://riemann.http.nyc. Host nginx terminates TLS and proxies to a read-only nginx:alpine container on `127.0.0.1:3020`.

On push to `main`, `.github/workflows/ci.yml` runs the tests, then sends a `repository_dispatch` to [FrenchCommando/pi-deploy](https://github.com/FrenchCommando/pi-deploy), whose runner on the Pi pulls `/home/frenchcommando/riemann`, rebuilds and checks the site answers. Needs the `PI_DEPLOY_TOKEN` repo secret.

One-time setup on the Pi:

```sh
cd ~ && git clone https://github.com/FrenchCommando/riemann.git && cd riemann
sudo cp deploy/edge-riemann.conf /etc/nginx/sites-available/riemann.conf
sudo ln -s /etc/nginx/sites-available/riemann.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d riemann.http.nyc
```

Manual deploy: `git pull && docker compose up -d --build`. The only state is in users' browsers.
