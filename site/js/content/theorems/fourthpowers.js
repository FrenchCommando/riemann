import { svg, path, text, line } from '../figures.js';

const r = String.raw;

// B(T)/T^2 with B(T) = sum_{j <= T} 4 j^3 R(j^4), for T = 5, 10, ..., 175, where R is the
// remainder of the RH proof's prime sum (Q = 18480, d = 9239, constant from rh.js).
// Recomputed up to T = 100 in test/content.test.mjs.
export const sampledT = Array.from({ length: 35 }, (_, i) => 5 * (i + 1));
export const sampledRatio = [0.08, 0.186, 0.289, 0.369, 0.417, 0.437, 0.432, 0.42, 0.409, 0.402, 0.399, 0.397, 0.391, 0.384, 0.375, 0.364, 0.352, 0.337, 0.323, 0.308, 0.293, 0.277, 0.26, 0.244, 0.228, 0.214, 0.2, 0.187, 0.175, 0.164, 0.154, 0.146, 0.139, 0.134, 0.13];
const SX = (t) => 40 + t * 1.6, SY = (v) => 150 - v * 240;
const sampledFig = svg('0 0 360 172', 'One curve against T from 5 to 175: the fourth-power average B of T divided by T squared, for the actual prime sum of the Riemann hypothesis proof. It rises to about 0.44 and then falls to 0.13, staying far below any growth',
  path(`M40 ${SY(0.5)}H330`, 'f-alt'),
  path('M40 150H330M40 150V15', 'f-axis'),
  line(sampledT.map((t, i) => [SX(t), SY(sampledRatio[i])]), 'f-c0'),
  text(32, SY(0) + 4, '0', 'f-pt'), text(30, SY(0.5) + 4, '½', 'f-pt'),
  ...[0, 50, 100, 150].map((t) => text(SX(t), 166, String(t), 'f-pt')),
  text(334, 146, 'T', 'f-pt'),
  text(SX(118), SY(0.1), 'B(T) / T²', 'f-sm f-acc'));

export default {
  id: 'fourthpowers',
  field: 'Number theory',
  title: r`Sampling at fourth powers: a short criterion for RH`,
  attribution: 'Olga Holtz, "The Riemann Hypothesis for humans", arXiv:2612.03144 (Dec 2026, unrefereed); after Landau, 1905, and Heath-Brown, 1995',
  statement: r`Let $R_d(y)$ be the remainder of the inert-prime sum of the 2026 proof. If for every $\varepsilon \gt 0$ (and every admissible prime $d$) $\ \displaystyle\sum_{j \le T} 4j^3 R_d(j^4) \le C_{d,\varepsilon}\,T^{2+\varepsilon}$ for all $T \ge 2$, then the Riemann hypothesis holds.`,
  figure: {
    svgs: [sampledFig],
    caption: r`The hypothesis, tested on real data ($Q = 18480$, $d = 9239$): $B(T)/T^2$, where $B(T) = \sum_{j \le T} 4j^3R_d(j^4)$, for $T$ up to $175$, that is $j^4$ up to $10^9$. It stays below $\frac12$. A zero of $\zeta$ off the line, not hidden by the twists, would eventually make it grow like a positive power of $T$.`,
  },
  prereqs: ['complex', 'series', 'calculus', 'logarithm'],
  requiresTheorems: ['landau', 'dirichlet'],
  intro: r`The 2026 proof of RH has two halves: an **analytic reduction**, which says a one-sided bound on a sum over inert primes implies RH, and an **arithmetic engine**, hundreds of thousands of Lean lines, which proves that bound. Olga Holtz's note writes the first half in a few pages, using only theorems published before the proof. Her version asks for even less than the proof delivers: the bound is needed only **on average**, and only at the **fourth powers** $y = j^4$. The arithmetic half she leaves open, saying so plainly: "The arithmetic bound for its signed finite-place contribution is not derived here."`,
  steps: [
    {
      title: 'The sum and its transform',
      claim: r`With $w(n) = \Lambda(n)(1 - \chi_d(n))$ on $n \equiv 1 \pmod Q$, $\ S(y) = \sum_{n \le y} w(n)(\frac1n - \frac1y)$ has $\displaystyle\int_1^\infty S(y)\,y^{-s}\,dy = \frac{1}{s(s-1)}\sum_{n} \frac{w(n)}{n^s}$, and that Dirichlet series has a pole at every zero of $\zeta$ in $\operatorname{Re} s \gt \frac12$, unless a twist $L(s, \psi\chi_d)$ vanishes there too.`,
      cited: r`Holtz 2026, §3; the setting of Rubinstein's outline`,
      why: r`One term: $\int_n^\infty (\frac1n - \frac1y)\,y^{-s}\,dy = \frac{n^{-s}}{s(s-1)}$. Picking out $n \equiv 1 \pmod Q$ with characters, $\sum_n w(n)n^{-s} = \frac{1}{\varphi(Q)}\sum_{\psi \bmod Q}\Big(-\frac{L'}{L}(s, \psi) + \frac{L'}{L}(s, \psi\chi_d)\Big)$. A zero of $\zeta = L(s, \psi_0)$ up to finitely many Euler factors gives a pole of $-L'/L$ with residue $-1$; a zero of a twist gives one of the **opposite** sign.`,
      detail: r`So the transform of the remainder $R(y) = S(y) - \frac{\log y}{\varphi(Q)} - c_d$ is meromorphic in $\operatorname{Re} s \gt 0$. Its pole at $s = 1$ is removed by subtracting the main terms; the constant $c_d$ is fixed by the Prime Number Theorem in progressions, which also gives $R(y) \to 0$.

At a zero $\rho$ of $\zeta$, the residue is proportional to $\tilde n(\rho) - n(\rho)$, where $n$ counts zeros of the untwisted $L(s,\psi)$ and $\tilde n$ those of the twists. Untwisted zeros all push the same way, which is what will make the sign argument work.`,
      concepts: ['complex', 'series'],
      subpaths: ['dirichlet'],
    },
    {
      title: 'Sampling at fourth powers keeps every pole',
      claim: r`$\displaystyle\int_1^\infty R(y)\,y^{-s}\,dy - \sum_{j \ge 1} 4j^{3-4s} R(j^4)$ extends holomorphically to $\operatorname{Re} s \gt \frac12$.`,
      cited: r`Holtz 2026, Lemma 2.1`,
      why: r`Substitute $y = t^4$: the integral becomes $\int_1^\infty f_s(t)\,dt$ with $f_s(t) = 4t^{3-4s}R(t^4)$, and the sum is its trapezoid rule on the integers. On a unit interval the trapezoid error is at most the variation of $f_s$ there. Since $R$ moves slowly ($R'(y) = O(1/y)$ in the sense of variation), the variation of $f_s$ on $[J, 2J]$ is $O(J^{2-4\operatorname{Re} s})$, and those errors sum when $\operatorname{Re} s \gt \frac12$.`,
      detail: r`Why the variation is small: $R'(y) = \frac{\theta(y)}{y^2} - \frac{1}{\varphi(Q)\,y}$, where $\theta(y) = \sum_{n \le y} w(n)$ grows like $y/\varphi(Q)$, so on $[Y, 16Y]$ both terms are $O(1/Y)$ and $R$ has bounded variation. Then $f_s'(t) = 4(3 - 4s)t^{2-4s}R(t^4) + 16t^{6-4s}R'(t^4)$, and on $t \in [J, 2J]$ each part has variation $O(J^{2-4\operatorname{Re}s})$.

Summing over dyadic blocks $J = 2^k$ gives a geometric series exactly when $2 - 4\operatorname{Re} s \lt 0$. That is where the $\frac12$ comes from: fourth powers are as sparse as the sampling can get while still seeing the whole half-plane $\operatorname{Re} s \gt \frac12$.`,
      concepts: ['calculus', 'series'],
      check: {
        prompt: r`The quadrature error on $[J, 2J]$ is $O(J^{2 - 4\operatorname{Re}s})$. For which $s$ do these errors add up to a convergent series?`,
        options: [r`$\operatorname{Re} s \gt \frac12$`, r`$\operatorname{Re} s \gt \frac14$`, r`$\operatorname{Re} s \gt 1$`],
        answer: 0,
        explain: r`Over the blocks $J = 2^k$ the errors form a geometric series with ratio $2^{2 - 4\operatorname{Re}s}$, which is less than $1$ exactly when $\operatorname{Re} s \gt \frac12$. That is precisely the region where an off-line zero would sit.`,
      },
    },
    {
      title: 'Choosing a twist that hides nothing',
      claim: r`Fix a candidate zero $\rho = \beta + i\gamma$ with $\frac12 \lt \beta \lt 1$. Then all but $O(Z^{1-\eta})$ admissible primes $d \in (Z, 2Z]$ give twists $L(s, \psi\chi_d)$ with no zero at $\rho$ or on the real segment $[\beta, 1]$.`,
      cited: r`Holtz 2026, Lemma 3.1; Heath-Brown's quadratic large sieve, 1995; Pólya–Vinogradov`,
      why: r`Approximate $L(s, \psi\chi_d)$ by a short Dirichlet polynomial and multiply by a mollifier $\sum_{m \le U}\mu(m)\psi\chi_d(m)m^{-s}$. At a zero the product is $0$, so the mollified polynomial minus one is about $-1$. Heath-Brown's large sieve for quadratic characters shows that its mean square over $d$ is small, so only few $d$ can have a zero there.`,
      detail: r`This step is where the twist's job is done classically: the twists enter with the opposite sign, so a twist zero could cancel the pole from $\rho$ and hide it. With a good $d$ there is nothing to cancel, and on the real segment no twist zero can create a singularity that Landau's argument would stop at.

The proof of RH itself needs this for one $d$ at a time, so the bound of the statement may be asked only for a thin set of $d$: Holtz notes that $Z^{1-o(1)}$ primes in $(Z, 2Z]$ along an unbounded sequence of $Z$ suffice.`,
      concepts: ['primes', 'complex'],
    },
    {
      title: 'Landau finishes',
      claim: r`If $\sum_{j \le T} 4j^3 R_d(j^4) \le CT^{2+\varepsilon}$ with a good $d$ for $\rho$ and $(2 + \varepsilon)/4 \lt \beta$, then $\rho$ is not a zero. As $\varepsilon \to 0$ this excludes every zero with $\beta \gt \frac12$, and the functional equation does the rest.`,
      cited: r`Holtz 2026, proof of Theorem 1.1; Landau 1905`,
      why: r`Let $B(y) = \sum_{j^4 \le y} 4j^3 R(j^4)$ and $g(y) = Cy^{\sigma_*} - B(y) \ge 0$ with $\sigma_* = (2 + \varepsilon)/4$. The transform of $g$ is a sum of a simple pole at $\sigma_*$ and $-s^{-1}\sum_j 4j^{3-4s}R(j^4)$, which by the last two steps continues to $\operatorname{Re} s \gt \frac12$ with a pole at $\rho$. By Landau, its abscissa of convergence $v$ is a real singularity, so $v \ge \beta$. But at a real point the only possible pole comes from untwisted zeros, and its residue has the sign that would make the transform **negative** just to the right of $v$, impossible for the transform of $g \ge 0$.`,
      detail: r`Spelled out: $g \ge 0$, so its transform is a Laplace-type integral of a nonnegative function, and Landau's theorem applies verbatim. The transform is regular at $1$ (the main terms were subtracted), so $v \lt 1$. At $v$ every twist is nonzero by the choice of $d$, so a pole at $v$ comes only from real zeros of the untwisted $L$-functions, all with the same sign, and the transform would go to $-\infty$ as $s \to v^+$. Contradiction.

The same proof works for plain integer sampling, $\sum_{j \le T} R_d(j) \le CT^{1/2+\varepsilon}$, because $R$ moves slowly enough that sampling at every integer keeps all poles in $\operatorname{Re} s \gt 0$. Fourth powers are the sparsest sampling that still works.`,
      concepts: ['complex', 'contradiction'],
      subpaths: ['landau'],
      check: {
        prompt: r`What does this criterion still leave unproved, according to Holtz's note itself?`,
        options: [
          r`The arithmetic estimate: actually proving the bound on the sampled inert-prime sum`,
          r`Landau's theorem`,
          r`That the twists' zeros enter with the opposite sign`,
        ],
        answer: 0,
        explain: r`Everything on this page is classical. The bound on $R_d$ itself is what the 2026 proof's theta-lift machinery (Theorems A, B and C) supplies, and the note explicitly does not derive it.`,
      },
    },
  ],
  takeaway: r`RH follows from a one-sided bound on an inert-prime sum, needed only on average and only at the fourth powers $j^4$. The reduction uses nothing newer than the 1990s: a trapezoid rule, a large sieve for quadratic characters, and Landau's positivity theorem. The hard part of the 2026 proof is entirely in establishing the bound.`,
};
