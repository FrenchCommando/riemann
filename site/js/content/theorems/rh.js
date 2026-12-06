import { svg, rect, path, text, dot } from '../figures.js';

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

// Architecture of the 2026 proof: m-step theta lifts give an upper bound h - m*rem,
// covolumes and L-values give a matching lower bound h - err; h cancels and dividing by m hits 1/2.
const chainFig = svg('0 0 400 205', 'Two-box diagram of the 2026 proof engine. Upper box: m iterated theta lifts give an upper bound of h minus m times the prime-sum surplus plus error. Lower box: covolumes and L-values give a lower bound of h minus error. Both feed into a cancellation box where h cancels, dividing by m gives the square-root bound on inert primes, and Stage 1 turns that into the Riemann Hypothesis',
  rect(10, 12, 168, 76, 'f-tri'),
  text(94, 34, 'Theorem A (upper)', 'f-sm f-v'),
  text(94, 54, 'm-step theta lifts', 'f-pt'),
  text(94, 72, '≤ h − m·rem + err', 'f-sm'),
  rect(10, 114, 168, 76, 'f-sq'),
  text(94, 136, 'Theorems B & C (lower)', 'f-sm f-v'),
  text(94, 156, 'spanning + covolume', 'f-pt'),
  text(94, 174, '≥ h − err', 'f-sm'),
  path('M178 50L224 88M178 152L224 114', 'f-axis'),
  rect(224, 52, 166, 98, 'f-tri'),
  text(307, 74, 'h cancels', 'f-sm f-acc'),
  text(307, 94, 'm·rem ≤ error', 'f-sm'),
  text(307, 114, 'divide by m → √x', 'f-pt'),
  text(307, 134, 'Stage 1 → RH', 'f-sm f-v'));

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
  intro: r`This is the destination the number-theory track has been heading for: Euclid, Euler's product, Chebyshev's bounds and von Mangoldt's formula. Heavy steps offer optional **subpaths** (Jacobi's theta function, Mertens' trick, partial summation, Landau's theorem, Gaussian inert primes, Stepanov's method) so you can branch into full proofs on demand without cluttering the main route. The final steps walk through the two-stage architecture of the November 2026 machine-checked proof, what has been verified, and what it unlocks.`,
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
      subpaths: ['mertens'],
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
      title: 'Stage 1: one-sided bounds on inert primes',
      claim: r`To prove RH, it suffices to prove a **one-sided**, intermittent upper bound on a smoothed sum over prime powers — in particular, over primes that stay **inert** in an imaginary quadratic field.`,
      cited: r`Classical analytic reduction (Landau, Turán, de la Vallée Poussin); Alpöge–Claude, Nov 2026; Rubinstein's outline`,
      why: r`Each conjugate pair of off-line zeros $\rho = \beta \pm i\gamma$ ($\beta \gt \frac12$) adds a cosine wave of amplitude $x^\beta$ to the prime-counting error, which swings arbitrarily large in **both** the positive and negative directions. Capping even one side of a suitably smoothed prime sum therefore rules out every zero with $\operatorname{Re}\rho \gt \frac12$.`,
      detail: r`This is the analytic half of the 2026 proof, translating a global statement about zeros of $\zeta(s)$ (and Dirichlet $L$-functions) into a local arithmetic bound:
- **Why one-sided is enough.** A Landau-type argument (for Dirichlet series with nonnegative coefficients) and Mellin transforms turn a one-sided bound on a smoothed prime-power sum into a zero-free region. You do not need to control both signs of the oscillation.
- **Why inert primes.** In an imaginary quadratic field such as $\mathbb{Q}(i)$, odd primes split into two classes: those with $p \equiv 1 \pmod 4$ factor into two conjugate primes, while those with $p \equiv 3 \pmod 4$ stay prime (**inert**). Restricting to inert primes hands the algebraic half of the proof a set of primes where complex multiplication forces exact divisibility.`,
      concepts: ['complex', 'primes'],
      subpaths: ['landau', 'gaussianprimes'],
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
      title: 'Stage 2: chaining theta lifts to mimic multiplicity',
      claim: r`Over $\mathbb{Z}$ there is no derivative-based multiplicity like Stepanov's method over $\mathbb{F}_q$. The proof replaces it with a **chain of $m$ iterated theta lifts** of modular forms with complex multiplication, yielding an inequality that divides out $m$ to hit the exponent $\frac12$.`,
      cited: r`Alpöge, Remarks (20 Nov 2026); Sernau et al., grh-lean (25 Nov 2026); Rubinstein, Outline of the shortened proof`,
      figure: {
        svgs: [chainFig],
        caption: r`The engine of the shortened proof, as secondary summaries of Rubinstein's outline describe it: upper bounds from $m$-step theta lifts and lower bounds from covolumes share a huge main term $h$. Subtracting cancels $h$, and dividing by $m$ yields the $\sqrt x$ exponent.`,
      },
      why: r`In Stepanov's proof for curves over $\mathbb{F}_q$, an auxiliary polynomial vanishes to high order $m$ at every point being counted, so dividing by $m$ beats the trivial bound and lands on $\sqrt q$. Over $\mathbb{Z}$, chaining $m$ theta lifts multiplies the arithmetic divisibility at inert primes linearly in $m$ (gaining $-m \cdot \text{rem}$ in the log-norm upper bound), while a shared main term $h$ cancels between upper and lower bounds.`,
      detail: r`Michael Rubinstein's outline of the shortened Lean proof (*lsernau/grh-lean*) organises the engine around three theorems, A, B and C, of the Lean development. The roles below follow secondary summaries of that outline and may be simplified:
- **Theorem A (upper bound):** supplies a spanning family of integral source forms whose $m$-step theta lifts (and translates by a finite group) have log squared-lengths bounded above by $h - m \cdot \text{rem} + \text{error}$, where $\text{rem}$ measures the surplus of the inert-prime sum over its average.
- **Theorem B (spanning):** a controlled number of translates of the target images span almost all of the target space of dimension $D$.
- **Theorem C (lower bound):** covolumes, indices, the product formula, twists, Hecke $L$-values and Euler systems force a matching lower bound $D(h - \text{error})$ on any independent family nearly filling the space.

Combining the upper and lower bounds cancels the enormous main term $h$ completely, leaving $m \cdot \text{rem}$ controlled by the accumulated error. Choosing $m$ to scale with the problem size and dividing by $m$ produces the square-root exponent $\frac12$, the one-sided bound that Stage 1 needs. (Rubinstein's separate, longer zeta-paper draft deduces RH from a "main inequality (M)" and reduces (M) to numbered hypotheses that rest on the formal proof.)`,
      concepts: ['primes', 'curves'],
      subpaths: ['theta', 'stepanov'],
      check: {
        prompt: r`What role does chaining $m$ theta lifts play in the proof?`,
        options: [
          r`It substitutes for vanishing multiplicity over $\mathbb{Z}$, multiplying the prime-sum surplus by $m$ so that dividing by $m$ yields the $\frac12$ exponent`,
          r`It computes the first $10^{13}$ zeros of $\zeta(s)$ numerically`,
          r`It removes the need for complex analysis`,
        ],
        answer: 0,
        explain: r`Over $\mathbb{F}_q$, Stepanov's method uses derivatives to force vanishing to order $m$. Over $\mathbb{Z}$, chaining $m$ theta lifts gives a linear factor of $m$ in the inert-prime divisibility gain; after the main term $h$ cancels, dividing by $m$ gives $\frac12$.`,
      },
    },
    {
      title: 'Verification and status, late 2026',
      claim: r`On 20 November 2026 Levent Alpöge and Claude released a 17-million-line Lean 4 proof of RH and GRH for Dirichlet $L$-functions; on 25 November Luke Sernau and colleagues compressed it to ~76,000 lines of code (compact) and ~300,000 lines (readable). Both are machine-checked against Mathlib's standard statement.`,
      cited: r`Alpöge (20 Nov 2026); Lean FRO and Mathlib Initiative (21 Nov 2026); Sernau et al., grh-lean (25 Nov 2026); Sutherland and Rubinstein verifications`,
      why: r`Independent proof checkers (the Lean kernel, nanoda, lean4lean, con-leche, con-ron) verified that both the original library and grh-lean compile cleanly, depend only on Lean's three standard axioms (propext, Classical.choice, Quot.sound), and prove Mathlib's pre-existing RiemannHypothesis statement without redefining it.`,
      detail: r`What is settled, and what is still underway, from the sources below:
- **What Lean verification establishes.** If the Lean kernel and independent checkers are sound, the standard statement of RH (and GRH for Dirichlet $L$-functions) follows from standard foundational axioms.
- **From 17M lines to human-readable guides.** Sernau's 25 November refactoring (*lsernau/grh-lean*) cut the codebase by ~99.5% and removed auxiliary detours (including a dependency on the weak form of Vandiver's conjecture). Working from the shortened proof, Michael Rubinstein at the University of Waterloo and community projects have published expository outlines translating the Lean modules into classical analytic number theory.
- **What is still pending.** A conventional, refereed journal paper presenting the full argument in human-readable prose, and the **Clay Mathematics Institute** prize process (Clay's rules require publication in a refereed venue, a two-year wait and general acceptance).

A note on sources: this site's walkthroughs were written with the help of AI models, including Claude, the model involved in the proof. Everything in the last three steps is taken from the sources listed below, not from any model's own knowledge, and the situation is changing day by day.`,
      concepts: [],
      check: {
        prompt: r`What does the Lean certification of grh-lean establish?`,
        options: [
          r`That the formal proof checks under standard axioms and proves Mathlib's pre-existing statement of RH`,
          r`That a refereed journal paper has already been published`,
          r`That the Clay Millennium Prize has been awarded`,
        ],
        answer: 0,
        explain: r`Machine verification confirms logical soundness against Mathlib's exact statement and standard axioms. Journal peer review and Clay's two-year waiting period are separate steps still underway.`,
      },
    },
    {
      title: 'What it unlocks',
      claim: r`Hundreds of results were proved "assuming RH" or "assuming GRH". If the proof stands, they become unconditional.`,
      cited: r`von Koch 1901; Miller 1976; Bach 1990`,
      why: r`Examples: $\pi(x) = \operatorname{Li}(x) + O(\sqrt x\log x)$; under GRH, every composite $n$ has a Miller–Rabin witness below $2\log^2 n$ (Bach), so testing just those bases is a deterministic polynomial-time primality test (Miller).`,
      detail: r`Some consequences for primes:
- **Gaps:** under RH, there is a prime between $x$ and $x + C\sqrt x\log x$ (Cramér). Unconditionally the best known is far weaker.
- **Primes in progressions:** GRH for Dirichlet $L$-functions gives the analogue of the RH error term for primes $\equiv a \pmod q$, and a bound on the least such prime.
- **Algorithms:** deterministic primality testing via Miller's test (AKS, 2002, already does this unconditionally, but more slowly).

None of this depends on how RH is proved, only on its truth, which is why a machine-checked proof matters even before anyone understands it.`,
      concepts: ['primes'],
    },
  ],
  takeaway: r`The primes are the sum of a smooth trend and waves, one per zero of $\zeta$; RH says no wave grows faster than $\sqrt x$. The November 2026 Lean-verified proof reduces RH to a one-sided inert-prime bound and achieves the $\frac12$ exponent by chaining $m$ theta lifts to mimic multiplicity.`,
  sources: [
    { label: 'Levent Alpöge, Remarks accompanying the formal development (20 Nov 2026, PDF)', url: 'https://alpo.ge/remark.pdf' },
    { label: 'Lean FRO and Mathlib Initiative, joint verification statement (21 Nov 2026)', url: 'https://leanprover-community.github.io/blog/posts/riemann-hypothesis/' },
    { label: 'Luke Sernau et al., grh-lean: shortened Lean 4 proof of RH and GRH (GitHub)', url: 'https://github.com/lsernau/grh-lean' },
    { label: 'Michael Rubinstein (Waterloo), expository guides to the Alpöge–Claude proof', url: 'https://math.uwaterloo.ca/~mrubinst/alpoge_claude_grh/' },
    { label: "Alpöge's proof of the Riemann hypothesis (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Alp%C3%B6ge%27s_proof_of_the_Riemann_hypothesis' },
    { label: 'Riemann hypothesis (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Riemann_hypothesis' },
    { label: 'Millennium Prize Problems (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Millennium_Prize_Problems' },
  ],
};
