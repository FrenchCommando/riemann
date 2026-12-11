import { svg, rect, path, text, dot, line } from '../figures.js';

const r = String.raw;

// The complex plane: critical strip 0 <= Re s <= 1, critical line Re s = 1/2,
// trivial zeros at -2, -4, -6, pole at 1, first five non-trivial zeros (and conjugates).
const X = 30, Y = 5; // units per 1 on the real / imaginary axis
const gammas = [14.1347, 21.0220, 25.0109, 30.4249, 32.9351];
const strip = svg('-215 -195 335 390', 'The complex plane with the critical strip between real part 0 and 1, the critical line at real part one half carrying the first non-trivial zeros, trivial zeros at -2, -4, -6, and the pole at 1',
  `<rect x="0" y="-190" width="${X}" height="380" class="f-strip"/>`,
  path('M-210 0H115M0 -190V190', 'f-axis'),
  path(`M${X / 2} -190V190`, 'f-alt'),
  ...gammas.flatMap((g) => [dot(X / 2, -Y * g, 'f-dot2', 3.5), dot(X / 2, Y * g, 'f-dot2', 3.5)]),
  ...[-2, -4, -6].map((x) => dot(X * x, 0, 'f-dot', 3.5)),
  path(`M${X - 5} -5L${X + 5} 5M${X - 5} 5L${X + 5} -5`, 'f-vec'),
  ...[-2, -4, -6].map((x) => text(X * x, 16, String(x).replace('-', '−'), 'f-pt')),
  text(-8, 12, '0', 'f-pt'), text(X + 10, 16, '1', 'f-pt'),
  text(X + 6, -Y * gammas[0], '½ + 14.13i', 'f-pt f-start'),
  text(X + 6, -Y * gammas[1], '½ + 21.02i', 'f-pt f-start'),
  text(X + 6, -180, 'Re s = ½', 'f-sm f-acc f-start'),
  text(-120, 40, 'trivial zeros', 'f-pt'), text(75, 30, 'pole', 'f-pt'));

// Architecture of the 2026 proof (Rubinstein's outline, Steps 9-10): Theorems A and B
// bound a Gram determinant above by D(h - m*rem) + err, Theorem C below by D(h - err);
// h cancels, leaving m*rem <= err, and m ~ sqrt(x) lifts give the exponent 1/2.
const chainFig = svg('0 0 400 205', 'Two-box diagram of the 2026 proof engine. Upper box: Theorems A and B, short theta lifts after m steps, give an upper bound of h minus m times the prime-sum remainder plus error. Lower box: Theorem C, from the product formula, Hecke L-values and Euler systems, gives a lower bound of h minus error. Both feed into a box where h cancels, m times the remainder is at most the error, and taking m about the square root of x gives the exponent one half',
  rect(10, 12, 168, 76, 'f-tri'),
  text(94, 34, 'Theorems A & B (upper)', 'f-sm f-v'),
  text(94, 54, 'm theta lifts, short forms', 'f-pt'),
  text(94, 72, '≤ h − m·rem + err', 'f-sm'),
  rect(10, 114, 168, 76, 'f-sq'),
  text(94, 136, 'Theorem C (lower)', 'f-sm f-v'),
  text(94, 156, 'product formula, L-values', 'f-pt'),
  text(94, 174, '≥ h − err', 'f-sm'),
  path('M178 50L224 88M178 152L224 114', 'f-axis'),
  rect(224, 52, 166, 98, 'f-tri'),
  text(307, 74, 'h cancels', 'f-sm f-acc'),
  text(307, 94, 'm·rem ≤ err', 'f-sm'),
  text(307, 114, 'm ≈ √x, divide by m', 'f-pt'),
  text(307, 134, 'one-sided bound → RH', 'f-sm f-v'));

// The proof's prime sum, computed: Q = 18480, d = 9239, w(n) = Lambda(n)(1 - (n/d)) on
// n = 1 mod Q, S(y) = sum_{n <= y} w(n)(1/n - 1/y). remSqrt[k] is sqrt(y)(S(y) - log y/phi(Q) - c)
// at y = 10^(5 + k/20), with c the limit, estimated from y up to 1e11 (accurate to about 1e-8).
// Recomputed up to 1e8 in test/content.test.mjs.
export const remQ = 18480, remD = 9239, remPhi = 3840, remC = -0.00372176;
export const remSqrt = [0.229, 0.232, 0.235, 0.238, 0.24, 0.242, 0.243, 0.243, 0.242, 0.245, 0.248, 0.25, 0.251, 0.25, 0.248, 0.244, 0.239, 0.231, 0.222, 0.216, 0.211, 0.206, 0.202, 0.198, 0.194, 0.19, 0.187, 0.187, 0.188, 0.186, 0.183, 0.182, 0.18, 0.181, 0.183, 0.185, 0.187, 0.189, 0.191, 0.193, 0.195, 0.194, 0.188, 0.181, 0.176, 0.173, 0.17, 0.167, 0.162, 0.156, 0.153, 0.145, 0.138, 0.129, 0.122, 0.115, 0.106, 0.1, 0.095, 0.09, 0.081, 0.07, 0.06, 0.053, 0.043, 0.035, 0.029, 0.023, 0.019, 0.016, 0.013, 0.009, 0.006, 0.005, 0.004, 0.004, 0.009, 0.016, 0.023, 0.032, 0.041];
const RX = (k) => 40 + k * 3.5, RY = (v) => 150 - v * 480;
const remFig = svg('0 0 360 172', 'One curve against y from ten to the 5 to ten to the 9 on a log scale: the square root of y times the remainder of the proof\'s inert-prime sum. It stays between 0 and 0.25 throughout, so the remainder itself shrinks like one over the square root of y',
  path(`M40 ${RY(0.25)}H320`, 'f-alt'),
  path('M40 150H320M40 150V15', 'f-axis'),
  line(remSqrt.map((v, k) => [RX(k), RY(v)]), 'f-c0'),
  text(32, RY(0) + 4, '0', 'f-pt'), text(26, RY(0.25) + 4, '0.25', 'f-pt'),
  ...[5, 6, 7, 8, 9].map((e) => text(RX(20 * (e - 5)), 166, `10${'⁵⁶⁷⁸⁹'[e - 5]}`, 'f-pt')),
  text(334, 146, 'y', 'f-pt'),
  text(RX(52), RY(0.215), '√y · R(y)', 'f-sm f-acc'));

// The rank-one toy (Banks, arXiv:2612.09198, section 2.3) on the lemniscate: for orders
// a = 1, 5, ..., 121, natural logs of a!, of |A_a| (the a-th derivative of sl at 0, from
// sl'' = -2 sl^3), and of the divisor forced by the inert primes p = 3 mod 4,
// prod p^floor(a p / (p^2 - 1)). Recomputed in test/content.test.mjs.
export const toyOrders = Array.from({ length: 31 }, (_, i) => 4 * i + 1);
export const toyFact = [0, 4.8, 12.8, 22.6, 33.5, 45.4, 58, 71.3, 85.1, 99.3, 114, 129.1, 144.6, 160.3, 176.4, 192.7, 209.3, 226.2, 243.3, 260.6, 278.1, 295.8, 313.7, 331.7, 350, 368.4, 386.9, 405.6, 424.5, 443.5, 462.6];
export const toySize = [0, 2.5, 8, 15.3, 23.8, 33.2, 43.3, 54.1, 65.4, 77.3, 89.5, 102.1, 115.1, 128.4, 142, 155.8, 170, 184.4, 199, 213.8, 228.8, 244.1, 259.5, 275.1, 290.8, 306.8, 322.9, 339.1, 355.5, 372, 388.7];
export const toyForced = [0, 1.1, 5.2, 8.7, 12.9, 18.9, 26.6, 29.6, 37.7, 40.7, 45.9, 55.1, 66.2, 67.3, 76.8, 82, 89.5, 102.3, 108.8, 117.2, 123.7, 131.2, 139.5, 149.2, 160.1, 163.6, 172.4, 178.1, 184.7, 193.8, 202.5];
const TX = (a) => 35 + ((a - 1) * 250) / 120, TY = (v) => 178 - v * 0.34;
const toyPts = (vals) => vals.map((v, i) => [TX(toyOrders[i]), TY(v)]);
const toyFig = svg('0 0 430 200', 'Four curves against the derivative order a from 1 to 121: log a factorial on top, the actual size log of the absolute value of the a-th lemniscate derivative just below it, a dashed curve at half of log a factorial, and the logarithm of the divisor forced by the primes congruent to 3 mod 4, which runs close to the dashed half curve. Divisibility accounts for only about half of the size',
  path('M35 178H285M35 178V8', 'f-axis'),
  line(toyPts(toyFact), 'f-line'),
  line(toyPts(toySize), 'f-c0'),
  path(toyPts(toyFact).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${((178 + y) / 2).toFixed(1)}`).join(''), 'f-alt'),
  line(toyPts(toyForced), 'f-c1'),
  ...[1, 41, 81, 121].map((a) => text(TX(a), 193, String(a), 'f-pt')),
  text(160, 193, 'order a', 'f-pt'),
  text(290, TY(462.6) + 4, 'log a!', 'f-sm f-start'),
  text(290, TY(388.7) + 4, 'log |Aₐ|', 'f-sm f-acc f-start'),
  text(290, TY(231.3), '½ log a!', 'f-pt f-start'),
  text(290, TY(202.5) + 12, 'forced by p ≡ 3 (4)', 'f-pt f-start'));

export default {
  id: 'rh',
  kind: 'roadmap',
  field: 'Frontiers',
  title: 'The Riemann Hypothesis',
  attribution: 'Bernhard Riemann, 1859; a Millennium Prize problem since 2000',
  statement: r`Every non-trivial zero of the Riemann zeta function has real part $\frac12$. Equivalently, $\ \psi(x) = x + O\big(\sqrt{x}\,\log^2 x\big)$.`,
  figure: {
    svgs: [strip],
    caption: r`The complex $s$-plane. The non-trivial zeros lie in the shaded strip $0 \lt \operatorname{Re} s \lt 1$; the first ones, at heights $14.13, 21.02, 25.01, \dots$, sit on the line $\operatorname{Re} s = \frac12$. RH says they all do.`,
  },
  prereqs: ['complex', 'series', 'logarithm', 'primes'],
  requiresTheorems: ['chebyshev', 'vonmangoldt'],
  tagline: r`How regular are the primes? From Euclid to the zeros of $\zeta$.`,
  status: 'Machine-checked proof, Nov 2026',
  intro: r`This is the destination the number-theory track has been heading for: Euclid, Euler's product, Chebyshev's bounds and von Mangoldt's formula. Heavy steps offer optional **subpaths** (Jacobi's theta function, Mertens' trick, partial summation, Landau's theorem, Gaussian inert primes, Stepanov's method) so you can branch into full proofs on demand without cluttering the main route. The final steps walk through the November 2026 machine-checked proof as Michael Rubinstein's outline presents it (an analytic reduction, Chebyshev's principle with complex multiplication, and three theorems that cancel one enormous main term), then what has been verified and what it unlocks.`,
  steps: [
    {
      title: 'ζ on the complex plane',
      claim: r`$\zeta(s)$ extends from $\operatorname{Re} s \gt 1$ to all complex $s \ne 1$, with a simple pole at $s = 1$. It satisfies a functional equation relating $s$ and $1 - s$, has "trivial" zeros at $-2, -4, -6, \dots$, and all other zeros lie in the strip $0 \lt \operatorname{Re} s \lt 1$.`,
      cited: r`Riemann, 1859`,
      why: r`For $\operatorname{Re} s \gt 1$ Euler's product converges and none of its factors vanish, so $\zeta(s) \ne 0$ there. The functional equation $\xi(s) = \xi(1 - s)$, with $\xi(s) = \frac12 s(s-1)\pi^{-s/2}\Gamma(\tfrac s2)\zeta(s)$, mirrors that zero-free region to $\operatorname{Re} s \lt 0$, except for the trivial zeros forced by the poles of $\Gamma$.`,
      detail: r`So the non-trivial zeros live in the **critical strip** $0 \le \operatorname{Re} s \le 1$, and they come in symmetric sets: if $\rho$ is a zero, so are $\bar\rho$ (since $\zeta(\bar s) = \overline{\zeta(s)}$) and $1 - \rho$ (functional equation). The line $\operatorname{Re} s = \frac12$ is the axis of that symmetry.

How many zeros: the number with $0 \lt \operatorname{Im}\rho \le T$ is about $\frac{T}{2\pi}\log\frac{T}{2\pi e}$ (Riemann–von Mangoldt).`,
      concepts: ['complex'],
      subpaths: ['theta'],
      check: {
        prompt: r`If $\rho = 0.7 + 50i$ were a zero, which of these would also have to be one?`,
        options: [r`$0.3 + 50i$`, r`$0.7 + 25i$`, r`$-0.7 + 50i$`],
        answer: 0,
        explain: r`The functional equation sends $\rho$ to $1 - \rho = 0.3 - 50i$, and conjugation then gives $0.3 + 50i$. A zero off the line comes with a mirror partner, which is why RH is about the line $\operatorname{Re} s = \frac12$.`,
      },
    },
    {
      title: 'Zeros control the primes',
      claim: r`$\displaystyle \psi(x) = x - \sum_{\rho} \frac{x^\rho}{\rho} - \log 2\pi - \tfrac12\log(1 - x^{-2})$, summing over non-trivial zeros $\rho$.`,
      cited: r`von Mangoldt, 1895 (the explicit formula)`,
      why: r`Apply Perron's formula to $-\zeta'/\zeta = \sum \Lambda(n) n^{-s}$ (the previous proof) and shift the contour left: each pole of $-\zeta'/\zeta$ leaves its residue. The pole of $\zeta$ at $1$ gives $x$; each zero $\rho$ gives $-x^\rho/\rho$.`,
      detail: r`Each zero $\rho = \beta + i\gamma$ contributes a wave $x^\rho/\rho = x^{\beta} e^{i\gamma\log x}/\rho$: amplitude $x^\beta/|\rho|$, oscillating in $\log x$ with frequency $\gamma$. Paired with its conjugate it becomes a real cosine wave. The primes are the sum of the smooth term $x$ and this "music of the zeros". With enough zeros, the formula reproduces the jumps of the staircase $\psi(x)$ at every prime power.`,
      concepts: ['complex'],
      subpaths: ['vonmangoldt'],
    },
    {
      title: 'The Prime Number Theorem',
      claim: r`$\zeta(s) \ne 0$ on the line $\operatorname{Re} s = 1$, and hence $\psi(x) \sim x$, equivalently $\pi(x) \sim \dfrac{x}{\log x}$.`,
      cited: r`Hadamard; de la Vallée Poussin, 1896`,
      why: r`If no zero has real part $1$, every term $x^\rho/\rho$ is $o(x)$, and a uniform version of this makes the sum $o(x)$. The non-vanishing on $\operatorname{Re} s = 1$ comes from the inequality $3 + 4\cos\theta + \cos 2\theta = 2(1 + \cos\theta)^2 \ge 0$ applied to $\log\zeta$.`,
      detail: r`The trick (Mertens' version): for $\sigma \gt 1$, $\ |\zeta(\sigma)^3\,\zeta(\sigma + it)^4\,\zeta(\sigma + 2it)| \ge 1$, because its log is $\sum_n \frac{\Lambda(n)}{n^\sigma\log n}\,(3 + 4\cos(t\log n) + \cos(2t\log n)) \ge 0$. If $\zeta(1 + it) = 0$, then as $\sigma \to 1^+$ the left side behaves like $(\sigma - 1)^{-3}(\sigma - 1)^{4}\cdot\text{bounded} \to 0$: contradiction.

This settles Chebyshev's question. It says nothing yet about the **size of the error**: that depends on how far right the zeros reach inside the strip.`,
      concepts: ['complex', 'logarithm'],
      subpaths: ['mertens', 'pnt'],
    },
    {
      title: 'The hypothesis, and what it means',
      claim: r`RH $\iff$ $\psi(x) = x + O(\sqrt x\,\log^2 x)$ $\iff$ $\pi(x) = \operatorname{Li}(x) + O(\sqrt x\,\log x)$, where $\operatorname{Li}(x) = \int_2^x \frac{dt}{\log t}$.`,
      cited: r`von Koch, 1901`,
      why: r`If every $\rho$ has $\operatorname{Re}\rho = \frac12$, each wave has size $\sqrt x/|\rho|$, and summing them (using the zero count) gives $\sqrt x\log^2 x$. Conversely, an error of size $x^{\theta}$ makes $-\zeta'/\zeta(s) - \frac{1}{s-1}$ analytic for $\operatorname{Re} s \gt \theta$, so there are no zeros there.`,
      detail: r`Both directions are standard. The "conversely" direction is partial summation: $\sum \Lambda(n) n^{-s} = s\int_1^\infty \psi(x)x^{-s-1}dx$, and splitting $\psi(x) = x + E(x)$ gives $\frac{s}{s-1}$ plus $s\int E(x)x^{-s-1}dx$, which converges for $\operatorname{Re} s \gt \theta$ if $E(x) = O(x^{\theta})$.

So RH is exactly the statement that primes are as regularly distributed as they could possibly be: the error can't be smaller than about $\sqrt x$, since the zeros on the line already produce waves of that size.`,
      concepts: ['complex'],
      subpaths: ['vonkoch'],
      check: {
        prompt: r`Suppose a zero had real part $0.9$. What could you still say about $\psi(x) - x$?`,
        options: [
          r`Only that it is $O(x^{0.9 + \varepsilon})$ or so, far weaker than $\sqrt x$`,
          r`Still $O(\sqrt x\log^2 x)$`,
          r`That $\psi(x) \sim x$ fails`,
        ],
        answer: 0,
        explain: r`That zero's wave alone has size about $x^{0.9}$. The Prime Number Theorem would survive (it only needs no zeros on $\operatorname{Re} s = 1$), but the error term would be much worse.`,
      },
    },
    {
      title: 'The evidence before 2026',
      claim: r`Infinitely many zeros lie on the line (Hardy, 1914), a positive proportion do (Selberg, 1942), more than 40% do (Conrey, 1989), and the first $10^{13}$ zeros all do (Gourdon, 2004).`,
      cited: r`Hardy 1914; Selberg 1942; Conrey 1989; Gourdon 2004`,
      why: r`Each result is a theorem about the zeros on the line; none excluded a zero off it. The strongest structural evidence came from function fields: for curves over finite fields the analogue of RH is a theorem.`,
      detail: r`**The function field analogue.** For a curve $C$ over $\mathbb{F}_q$ there is a zeta function counting its points over $\mathbb{F}_{q^n}$, and the analogue of RH says $|\#C(\mathbb{F}_{q}) - (q + 1)| \le 2g\sqrt q$, with $g$ the genus. For elliptic curves ($g = 1$) that is Hasse's bound from the Fermat roadmap. Weil proved it for all curves in the 1940s, and Deligne (1974) for all smooth projective varieties. Stepanov (1969) found an elementary proof for curves using an auxiliary polynomial that vanishes to high order at the points being counted, later simplified by Bombieri.

Why it didn't transfer: over $\mathbb{F}_q$ there is a Frobenius map whose eigenvalues *are* the zeros, and geometry to control them. Over $\mathbb{Z}$ no such structure was known.`,
      concepts: ['curves', 'complex'],
      subpaths: ['stepanov'],
    },
    {
      title: 'The 2026 proof, part 1: a one-sided bound on inert primes',
      claim: r`To prove RH it suffices to bound **from above** one smoothed sum over the odd powers of primes that stay **inert** in an imaginary quadratic field $K = \mathbb{Q}(\sqrt{-d})$: its remainder must be at most $y^{-1/2 + \varepsilon}$.`,
      cited: r`Landau 1905; Rubinstein, An outline of the shortened proof of the Riemann hypothesis (v1.5.7, 29 Nov 2026), Steps 1–4`,
      figure: {
        svgs: [remFig],
        caption: r`The actual sum, for $Q = 18480$ and $d = 9239$: $\sqrt y\,R(y)$ for $y$ from $10^5$ to $10^9$, computed from the 535,919 weighted prime powers $n \equiv 1 \pmod Q$ below $10^{11}$, which also fix the constant ($c_d \approx -0.0037218$). It stays between $0$ and $0.25$, so $R(y)$ shrinks like $y^{-1/2}$, as the proof's bound requires. A zero of $\zeta$ at $\beta + i\gamma$ with $\beta \gt \frac12$, not hidden by the twists, would make it swing with amplitude growing like $y^{\beta - 1/2}$, without limit.`,
      },
      why: r`A zero $\rho = \beta + i\gamma$ with $\beta \gt \frac12$ makes $\psi(x) - x$ oscillate with amplitude about $x^\beta$ in **both** directions, so excluding the large positive swings already excludes the zero (Landau's positivity lemma). The proof applies this to a weighted prime sum $S_d(y)$ instead of $\psi$.`,
      detail: r`The outline's analytic reduction, which it proves or sketches in classical terms:
- **The sum.** Fix $Q = 18480 = 2^4\cdot 3\cdot 5\cdot 7\cdot 11$ and a prime $d \equiv 9239 \pmod Q$. Then $S_d(y) = \sum_{n \le y,\ n \equiv 1\,(Q)} \Lambda(n)\,(1 - \chi_d(n))\,(\frac1n - \frac1y)$, where $\chi_d$ is the Legendre symbol mod $d$. The weight $1 - \chi_d$ keeps only odd powers $p^h$ of inert primes (weight $2\log p$) and kills split ones. Its expected value comes from the Prime Number Theorem in progressions; the goal is $R(y) \le y^{-1/2+\varepsilon}$ for the remainder.
- **No circularity.** Detecting $n \equiv 1 \pmod Q$ brings in every character mod $Q$, so zeros of $\zeta$ and of the twisted $L(s, \psi\chi_d)$ both appear, **with opposite signs**. Zeros of $\zeta$ can only be hidden by zeros of the twists.
- **Choosing $d$.** For a given candidate zero $\rho$, a zero-density estimate for quadratic twists picks a $d$ whose twists have no zeros in a box around $\rho$ that also contains the real segment $(\beta, 1)$. Then the one-sided bound rules out $\rho$. The bound itself is proved for every $d$ in the class, with no information about zeros.

Why inert primes: at an inert prime $p$, Frobenius acts on $K$ as complex conjugation, which is what makes the algebra in part 2 produce divisibility by $p$.`,
      concepts: ['complex', 'primes'],
      subpaths: ['landau', 'fourthpowers', 'gaussianprimes', 'dirichlet'],
      check: {
        prompt: r`Why can a **one-sided** upper bound on a smoothed prime-sum error rule out a zero $\rho = \beta + i\gamma$ with $\beta \gt \frac12$?`,
        options: [
          r`An off-line zero adds an oscillating wave of amplitude $x^\beta$, which swings large in both the positive and negative directions`,
          r`Because $\psi(x)$ is always greater than $x$`,
          r`Because every non-trivial zero is real`,
        ],
        answer: 0,
        explain: r`A conjugate pair $\rho, \bar\rho$ contributes a real cosine wave of size $x^\beta$, which cannot stay bounded on either side by $o(x^\beta)$. (In fact $\psi(x) - x$ changes sign infinitely often.)`,
      },
    },
    {
      title: 'Part 2: Chebyshev\'s principle, with complex multiplication',
      claim: r`A nonzero algebraic integer that is divisible by many prime powers, but not too large at any of its conjugates, bounds a sum over those primes **from above**. The proof builds such numbers from derivatives of theta functions with complex multiplication by $K$, which are forced to be divisible by the inert primes.`,
      cited: r`Erdős 1932; Rubinstein's outline, Steps 5–8`,
      why: r`If $p^{e_p} \mid \Delta$ for each $p$ and $|\sigma(\Delta)| \le e^U$ at all $n$ conjugates, then the norm $N(\Delta)$ is a nonzero integer, so $|N(\Delta)| \ge 1$, and it is divisible by $p^{n e_p}$. Taking logs: $n\sum_p e_p\log p \le \log|N(\Delta)| \le nU$. This is Erdős's argument for Chebyshev's bound and Bertrand's postulate, with $\binom{2n}{n}$ replaced by $\Delta$.`,
      detail: r`What replaces the binomial coefficient, per the outline:
- **The model case.** The derivatives at $0$ of the lemniscate sine are integers, $1, -12, 3024, -4390848, \dots$, and every prime $p \equiv 3 \pmod 4$ (the primes inert in $\mathbb{Q}(i)$) divides them to a prescribed power growing with the order of the derivative. For instance $3024 = 2^4 \cdot 3^3 \cdot 7$. The proof uses the analogous sigma and theta functions of a lattice with complex multiplication by $K$.
- **Rounding once per prime.** Legendre's formula loses a rounding at every prime *power*, which is why Chebyshev's method stalls at constants. The forced divisibility here rounds once per prime.
- **Size against divisibility.** A Gaussian norm, in which the monomial $z^j$ has squared length $j!$, measures size; the Chowla–Selberg formula for the period of the lattice supplies exactly the constant that the expected value of the prime sum contains, so size and divisibility match at leading order.
- **Many numbers at once.** Instead of one integer, the proof uses a Gram determinant $\det(\langle v_i, v_j\rangle) \gt 0$ of many vectors: Hadamard's inequality bounds it above, the product formula below.`,
      concepts: ['primes', 'binomial'],
      subpaths: ['chebyshev', 'bertrand'],
      check: {
        prompt: r`In Chebyshev's principle, which fact plays the role of "a nonzero integer is at least 1"?`,
        options: [
          r`The norm of a nonzero algebraic integer is a nonzero rational integer, so its absolute value is at least $1$`,
          r`Every prime is at least $2$`,
          r`The determinant of any matrix is positive`,
        ],
        answer: 0,
        explain: r`$|N(\Delta)| \ge 1$ is what turns divisibility (a lower bound on prime factors) and size (an upper bound at each conjugate) into an inequality. For the Gram determinant, the outline calls Theorem C "the analogue of 'a nonzero integer is at least 1'", and the hard part.`,
      },
    },
    {
      title: 'A toy: one derivative, and the missing factor of two',
      claim: r`For a single derivative $\alpha_j$ of a function with complex multiplication, "divisibility cannot exceed size" already gives an upper bound on the inert-prime sum, $\ \sum_{n \le j}\frac{\Lambda(n)(1 - \chi_d(n))}{n} \le 2\log j + O(1)$, but the truth is $\log j + O(1)$. Seeing why it falls short explains each part of the real proof.`,
      cited: r`Katz 1975 (divisibility); Banks, The Alpöge–Claude proof of the Riemann hypothesis (arXiv:2612.09198, 5 Dec 2026), §2.3, a heuristic section`,
      figure: {
        svgs: [toyFig],
        caption: r`The lemniscate case, $\alpha_a = A_a = \operatorname{sl}^{(a)}(0)$. Its size $\log|A_a|$ (thick) stays within $a\log\frac{\varpi}{\sqrt2}$ of $\log a!$, set by the nearest pole of $\operatorname{sl}$. The part of $A_a$ forced by the inert primes, $\prod_{p \equiv 3\,(4)} p^{\lfloor ap/(p^2-1)\rfloor}$ (thin, bottom), tracks the dashed curve $\frac12\log a!$: divisibility explains only half of the size. All values are recomputed in the site's tests.`,
      },
      why: r`**Size:** a meromorphic function's Taylor series has a finite radius of convergence, so Cauchy's inequality gives $\log|\alpha_j| \le \log j! + O(j)$ at every conjugate. **Divisibility:** at an inert prime $p$ the curve is supersingular, and $\alpha_j$ is divisible by $p$ to the power $j(p^{-1} + p^{-3} + p^{-5} + \cdots)$, up to $O(\log j/\log p)$. If $\alpha_j \ne 0$, the product formula says the total divisibility is at most the size. Since $\Lambda(n)(1 - \chi_d(n))$ is $2\log p$ at odd powers of inert primes and $0$ at split primes and even powers (the ramified prime $d$ aside), that reads $j\sum_{n \le j}\frac{\Lambda(n)(1-\chi_d(n))}{n} \le 2\log j! + O(j)$; divide by $j$.`,
      detail: r`The toy fails in three ways, and each failure is a part of the actual proof:
- **A factor of two.** Mertens' theorem gives $\log j$, not $2\log j$: divisibility accounts for only half of the size, as the figure shows. The fix is theta functions in **several variables**, which grow like a Gaussian, so their derivatives are about $\sqrt{j!}$ rather than $j!$, and still keep the full divisibility. (A one-variable theta function shrinks enough but loses half the divisibility.)
- **Is $\alpha_j \ne 0$?** Nothing is known about that, and the product formula says nothing about $0$. The proof replaces the single number by a **lattice** and nonvanishing by a lower bound on its covolume: Theorem C.
- **No saving.** Even with the constants matched, the error in the prime sum is multiplied by $j$, and so is the error $O(j)$: nothing is gained. Weights at partner places remove the loss in the exponents, and a chain of $m$ theta lifts multiplies the prime-sum error by $m$ but leaves the others alone. That is the next step.

This is Chebyshev's principle at its simplest: the binomial coefficient of Erdős's proof of Bertrand's postulate replaced by one CM derivative.`,
      concepts: ['primes', 'curves'],
      subpaths: ['chebyshev', 'bertrand'],
      check: {
        prompt: r`In the one-derivative toy, why is the bound $2\log j$ rather than the true $\log j$?`,
        options: [
          r`The divisibility forced by the inert primes accounts for only about half of the derivative's size`,
          r`Because Cauchy's inequality only bounds even derivatives`,
          r`Because the product formula is off by a factor of two`,
        ],
        answer: 0,
        explain: r`Size is about $\log j!$, forced divisibility about $\frac12\log j!$, and the bound is the ratio. Several-variable theta functions shrink the size to about $\frac12\log j!$ while keeping the divisibility, so the two match.`,
      },
    },
    {
      title: 'Part 3: one main term, cancelled; m lifts give the square root',
      claim: r`Three theorems of the Lean development bound the same determinant relative to one enormous main term $h$: Theorems A and B from above by about $D(h - m\cdot\text{rem})$, Theorem C from below by $D(h - \text{error})$. $h$ cancels without ever being evaluated, leaving $m\cdot\text{rem} \le \text{error}$. A chain of $m \asymp \sqrt x$ theta lifts then gives the exponent $\frac12$.`,
      cited: r`Rubinstein's outline, Steps 9–14 (Theorems A, B and C are stated and their proofs outlined there; they rest on the formal proof); Sernau et al., grh-lean (25 Nov 2026); Alpöge's remarks (20 Nov 2026); Banks, arXiv:2612.09198, §2.2 and §9`,
      figure: {
        svgs: [chainFig],
        caption: r`The engine as Rubinstein's outline describes it: upper bounds from short lifts (A, B) and a lower bound from the product formula (C) share the main term $h$. Subtracting cancels $h$; with $m \asymp \sqrt x$ lifts, dividing by $m$ gives the one-sided bound of part 1.`,
      },
      why: r`Each of the $m$ theta lifts adds the inert-prime divisibility once more, a gain **linear** in $m$, while the accumulated costs of the lifts have bounds **quadratic** in $m$. Measured against the error allowance, which is $x$ times factors the costs share, they fit as long as $m \asymp \sqrt x$. The outline then gets $R(x) \lesssim (\log b)^6/m$ plus negligible terms, which is $x^{-1/2+\varepsilon}$. As the outline notes, simply raising one number to the $m$-th power wouldn't help, since that multiplies the error by $m$ too.`,
      detail: r`The three theorems, as the outline states their roles:
- **Theorem A (short forms):** a spanning family of integral source forms whose $m$-step lifts have log squared length at most $h - m\cdot\text{rem}$ plus an error, at every conjugate, where $\text{rem}$ combines the remainders of the prime sum. An auxiliary prime $N$ absorbs a leftover linear term.
- **Theorem B (enough forms):** a second-moment computation shows a controlled number of translates of these images span almost all of the target space, of dimension $D$.
- **Theorem C (integral forms are long):** for independent forms nearly filling the space, the log Gram determinant is at least $D(h - \text{error})$, from the product formula read prime by prime, with twists, Hecke $L$-values and Euler systems to control denominators.

The lifts run along a chain of unitary groups, and a **seesaw identity** turns them into finite matrices of theta derivatives whose size and divisibility are computable. Replacing $Q$ by $Q$ times a modulus gives GRH for every Dirichlet $L$-function the same way.

The analogy with Stepanov's method for curves over $\mathbb{F}_q$ is Alpöge's own: an auxiliary polynomial vanishing to order $m$ at each point gains $m$ times, and dividing by $m$ lands on $\sqrt q$. Here each theta lift plays the part of one order of vanishing. Alpöge singles out Claude's suggestion of a chain of about $\sqrt X$ lifts, for a prime sum of length $X$, as the one line that should astonish mathematicians.

**Why $m$ stops at $\sqrt x$, and why that is the best possible.** Banks locates the limit: in Theorem C each of the $m$ lifts pays a $p$-adic loss proportional to $m$, for a total of order $m^2$ against a budget of order $x$. He also proves, classically, that no bound $|R(x)| \le A x^{-\theta}$ with $\theta \gt \frac12$ can hold: by Landau's lemma the zeros on the line, through the twists, make $\sqrt x\,R(x)$ swing by a fixed amount infinitely often. For the one-sided bound alone the same holds unless some twist vanishes at $s = \frac12$ in an unexpected way. So, short of such a zero, the exponent $\frac12$ from about $\sqrt x$ lifts is the best that any argument through this prime sum can give.`,
      concepts: ['primes', 'curves'],
      subpaths: ['theta', 'stepanov'],
      check: {
        prompt: r`Why does the number of lifts $m$ have to be about $\sqrt x$, not larger?`,
        options: [
          r`The divisibility gain is linear in $m$, but the costs are quadratic in $m$ and must stay within an error budget of size about $x$`,
          r`Lean can only check $\sqrt x$ lifts`,
          r`Because the critical line is at $\frac12$ by definition`,
        ],
        answer: 0,
        explain: r`Costs of order $m^2$ against a budget of order $x$ allow $m$ up to about $\sqrt x$. Since the remainder ends up bounded by a power of a logarithm divided by $m$, taking $m$ as large as allowed gives $x^{-1/2+\varepsilon}$: the square root in RH is the square root of the error budget.`,
      },
    },
    {
      title: 'Verification and status, early December 2026',
      claim: r`On 20 November 2026 Levent Alpöge announced a proof of RH and of GRH for Dirichlet $L$-functions, found with Anthropic's Claude and released as a 17-million-line Lean 4 library; on 25 November Luke Sernau and colleagues compressed it to about 300,000 lines (76,000 in a compact edition). Both are machine-checked against Mathlib's standard statement. As of early December the analytic half has short human write-ups, and one 700-page preprint claims to write out the arithmetic core in full, but no refereed paper exists and no expert review has been completed.`,
      cited: r`Alpöge (20 Nov 2026); Lean FRO and Mathlib Initiative (21 Nov 2026); Sernau et al., grh-lean (25 Nov 2026); Rubinstein's outline (29 Nov 2026) and zeta guide (22 Nov 2026); preprints by Schiller, Liu, Askianakis, Holtz, Hassanat and Banks (27 Nov to 5 Dec 2026)`,
      why: r`Independent proof checkers (the Lean kernel, nanoda, lean4lean and others) verified that both the original library and grh-lean compile cleanly, depend only on Lean's three standard axioms (propext, Classical.choice, Quot.sound), and prove Mathlib's pre-existing RiemannHypothesis statement without redefining it.`,
      detail: r`What is settled, and what is still underway, from the sources below:
- **What Lean verification establishes.** If the Lean kernel and independent checkers are sound, the standard statement of RH (and GRH for Dirichlet $L$-functions) follows from standard foundational axioms.
- **The human-readable side.** Rubinstein's outline proves the analytic reduction and the deduction of the final bound from Theorems A, B and C, and outlines the proofs of A, B and C without proving them: "they are where the length of the Lean development lies". It also reports rebuilding both editions of grh-lean with $Q = 1680$ instead of $18480$, which compile with the same axioms. His longer guide for $\zeta$ alone (265 pages, a working draft) reduces RH to a main inequality and numbered hypotheses that rest on the formal proof. Compared with the original, the shortened proof avoids a Vandiver-type cohomology bound.
- **Shorter papers, 27 November to 5 December (preprints, none refereed).** Holtz ("The Riemann Hypothesis for humans", about 6 pages) proves only the analytic half: a one-sided bound on the inert-prime sum sampled at fourth powers $j^4$ implies RH. She states that the arithmetic bound "is not derived here". Banks (39 pages) writes the reduction and the final deduction in full, but only outlines Theorems A, B and C, relying for them on the Lean source. Liu (about 700 pages) claims a complete written proof of GRH for Dirichlet $L$-functions that follows Sernau's arrangement and cites only the literature: the first human-readable account of A, B and C, which has not yet been checked by experts.
- **Audits.** Nielsen argued that the Lean proof is vacuous because a geometry predicate on its route is defined as True. Schiller rebuilt the archive and confirmed both the predicate and the standard axioms, but argued that a trivial intermediate condition cannot make a kernel-checked closed theorem false; the mathematics that forces the zeros onto the line must lie elsewhere, and has not yet been located ("accepted by the kernel, not understood"). Askianakis found that 48 of 58 key steps repeat an earlier published argument, and that rebuilding the whole proof from prior work still hinges on one shared weighted prime-power estimate. Hassanat's Riemann Proof Atlas splits the readable edition into 816 review units, each needing approval from two reviewers; as of 4 December no expert review had been completed.
- **Beyond Dirichlet: number fields.** On 29 November AxiomMath released a preprint and Lean 4 proof that the Dedekind zeta function of every totally real field, and of every CM field, has no zeros with real part above $\frac12$, building on Alpöge's GRH proof. It is conditional on three published theorems, which enter Lean as axioms: the averaged Colmez formula (Yuan–Zhang) and the Brumer–Stark theorems (Dasgupta–Kakde; Dasgupta–Kakde–Silliman–Wang). Liu claims the same for totally real and CM fields by a different route (arXiv:2612.00545, revised 3 December after a new version of the Dasgupta–Kakde–Silliman–Wang paper). Neither has been refereed.
- **Still pending.** A conventional, refereed paper presenting the full argument, and the **Clay Mathematics Institute** prize process (publication in a refereed venue, a two-year wait and general acceptance). Terence Tao wrote that the proof "appears to use the full power of modern developments on the Langlands program and arithmetic geometry", and expects digesting it to take time.

A note on sources: this site's walkthroughs were written with the help of AI models, including Claude, the model involved in the proof. Everything in the last five steps is taken from the sources listed below, chiefly Rubinstein's outline and Banks's exposition, not from any model's own knowledge, and the situation is changing day by day.`,
      concepts: [],
      check: {
        prompt: r`What does the Lean certification of grh-lean establish?`,
        options: [
          r`That the formal proof checks under standard axioms and proves Mathlib's pre-existing statement of RH`,
          r`That a refereed journal paper has already been published`,
          r`That the Clay Millennium Prize has been awarded`,
        ],
        answer: 0,
        explain: r`Machine verification confirms logical soundness against Mathlib's exact statement and standard axioms. A human-readable account of Theorems A, B and C, journal peer review and Clay's two-year waiting period are separate steps still underway.`,
      },
    },
    {
      title: 'What it unlocks',
      claim: r`Hundreds of results were proved "assuming RH" or "assuming GRH". If the proof stands, they become unconditional.`,
      cited: r`von Koch 1901; Miller 1976; Bach 1990`,
      why: r`Examples: $\pi(x) = \operatorname{Li}(x) + O(\sqrt x\log x)$; under GRH, every composite $n$ has a Miller–Rabin witness below $2\log^2 n$ (Bach), so testing just those bases is a deterministic polynomial-time primality test (Miller).`,
      detail: r`Some consequences for primes:
- **Gaps:** under RH, there is a prime between $x$ and $x + C\sqrt x\log x$ (Cramér). Unconditionally the best known is $x^{0.525}$ (Baker–Harman–Pintz), and the elementary starting point is Bertrand's postulate: a prime before $2x$.
- **Primes in progressions:** GRH for Dirichlet $L$-functions gives the analogue of the RH error term for primes $\equiv a \pmod q$, and a bound on the least such prime.
- **Algorithms:** deterministic primality testing via Miller's test (AKS, 2002, already does this unconditionally, but more slowly).
- **Already in use:** the AxiomMath preprint applies its totally real case, with a published class-group certificate, to show that the Elkies–Klagsbrun–Li elliptic curve has rank exactly $32$, without assuming the Birch–Swinnerton-Dyer conjecture (unrefereed).

None of this depends on how RH is proved, only on its truth, which is why a machine-checked proof matters even before anyone understands it.`,
      concepts: ['primes'],
      subpaths: ['bertrand', 'dirichlet'],
    },
  ],
  takeaway: r`The primes are the sum of a smooth trend and waves, one per zero of $\zeta$; RH says no wave grows faster than $\sqrt x$. The November 2026 Lean-verified proof reduces RH to a one-sided bound on inert primes, proves it with Chebyshev's principle applied to determinants of theta derivatives, and gets the $\frac12$ from about $\sqrt x$ iterated theta lifts.`,
  sources: [
    { label: 'Levent Alpöge, Remarks accompanying the formal development (20 Nov 2026, PDF)', url: 'https://alpo.ge/remark.pdf' },
    { label: 'Lean FRO and Mathlib Initiative, joint verification statement (21 Nov 2026)', url: 'https://leanprover-community.github.io/blog/posts/riemann-hypothesis/' },
    { label: 'Luke Sernau et al., grh-lean: shortened Lean 4 proof of RH and GRH (GitHub)', url: 'https://github.com/lsernau/grh-lean' },
    { label: 'Michael Rubinstein (Waterloo), expository guides to the Alpöge–Claude proof', url: 'https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/' },
    { label: 'Michael Rubinstein, An outline of the shortened proof of the Riemann hypothesis (v1.5.7, 29 Nov 2026, PDF)', url: 'https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/rh-outline.pdf' },
    { label: 'Olga Holtz, The Riemann Hypothesis for humans (arXiv:2612.03144, 2 Dec 2026)', url: 'https://arxiv.org/abs/2612.03144' },
    { label: 'William D. Banks, The Alpöge–Claude proof of the Riemann hypothesis (arXiv:2612.09198, 5 Dec 2026)', url: 'https://arxiv.org/abs/2612.09198' },
    { label: 'Baiying Liu, On a complete written proof of the Generalized Riemann Hypothesis for Dirichlet L-functions (arXiv:2611.38136)', url: 'https://arxiv.org/abs/2611.38136' },
    { label: 'Eryk Schiller, Does a trivially true predicate invalidate a kernel-checked proof? (arXiv:2611.37492, 27 Nov 2026)', url: 'https://arxiv.org/abs/2611.37492' },
    { label: 'Leonidas Askianakis, Recombining earlier mathematics in an AI-assisted proof (arXiv:2612.00887, 1 Dec 2026)', url: 'https://arxiv.org/abs/2612.00887' },
    { label: 'Ahmad Hassanat, The Riemann Proof Atlas (arXiv:2612.08225, 4 Dec 2026)', url: 'https://arxiv.org/abs/2612.08225' },
    { label: 'AxiomMath, The extended Riemann hypothesis for Dedekind zeta functions of totally real fields (preprint, 29 Nov 2026)', url: 'https://github.com/AxiomMath/erh-preprint' },
    { label: 'AxiomMath, erh-totally-real: Lean 4 proof, conditional on three published theorems', url: 'https://github.com/AxiomMath/erh-totally-real' },
    { label: 'Baiying Liu, On the Extended Riemann Hypothesis for totally real and CM fields (arXiv:2612.00545)', url: 'https://arxiv.org/abs/2612.00545' },
    { label: 'Terence Tao, 20 Nov 2026: Unforced Euler singularity, unforced Navier–Stokes singularity, and the Generalized Riemann Hypothesis', url: 'https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/' },
    { label: "Alpöge's proof of the Riemann hypothesis (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Alp%C3%B6ge%27s_proof_of_the_Riemann_hypothesis' },
    { label: 'Riemann hypothesis (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Riemann_hypothesis' },
    { label: 'Millennium Prize Problems (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Millennium_Prize_Problems' },
  ],
};
