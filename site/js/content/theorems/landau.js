import { svg, path, text, dot } from '../figures.js';

const r = String.raw;

// Complex s-plane: half-plane Re s > sigma_0, small disk B(sigma_0, R) of analyticity,
// and the larger disk centered at sigma_1 = sigma_0 + delta of radius sqrt(delta^2 + R^2)
// reaching strictly past sigma_0 to sigma_0 - eps.
const X0 = 155, Y0 = 110;
const D = 38, R = 64; // delta, R in SVG units
const RAD = Math.hypot(D, R); // sqrt(delta^2 + R^2) ≈ 74.4
const EPS = 18; // sigma_0 - eps lies inside the disk since D + EPS = 56 < 74.4
const landauFig = svg('0 0 340 220', 'The complex s-plane: a shaded half-plane to the right of sigma zero, a disk of radius R around sigma zero where F is assumed analytic, and a larger disk centered at sigma one reaching past sigma zero to sigma zero minus epsilon',
  `<rect x="${X0}" y="12" width="${330 - X0}" height="196" class="f-strip"/>`,
  `<circle cx="${X0}" cy="${Y0}" r="${R}" class="f-tri"/>`,
  `<circle cx="${X0 + D}" cy="${Y0}" r="${RAD.toFixed(1)}" class="f-ghost"/>`,
  path(`M20 ${Y0}H330M${X0} 12V208`, 'f-axis'),
  dot(X0, Y0, 'f-dot', 3.5),
  dot(X0 + D, Y0, 'f-dot2', 3.5),
  dot(X0 - EPS, Y0, 'f-dot2', 3.5),
  text(X0 + 4, Y0 + 16, 'σ₀', 'f-sm f-start'),
  text(X0 + D + 6, Y0 + 16, 'σ₁', 'f-sm f-start'),
  text(X0 - EPS - 4, Y0 - 10, 'σ₀ − ε', 'f-pt f-end'),
  text(X0 + 82, 30, 'Re s > σ₀', 'f-sm f-acc'),
  text(X0 - 44, Y0 + 52, 'B(σ₀, R)', 'f-pt'));

export default {
  id: 'landau',
  field: 'Number theory',
  title: r`Landau's theorem: why one-sided bounds exclude zeros`,
  attribution: 'Edmund Landau, 1905; the engine behind Stage 1 of the RH proof',
  statement: r`If $a_n \ge 0$ for all $n \ge 1$ and the Dirichlet series $F(s) = \sum_{n \ge 1} a_n n^{-s}$ has finite abscissa of convergence $\sigma_0$, then $F$ cannot be analytically continued to any disk around the real point $s = \sigma_0$.`,
  figure: {
    svgs: [landauFig],
    caption: r`If $F$ were analytic on $B(\sigma_0, R)$ as well as $\operatorname{Re} s \gt \sigma_0$, the dashed disk centred at $\sigma_1 = \sigma_0 + \delta$ of radius $\sqrt{\delta^2 + R^2}$ would sit inside their union and reach $\sigma_0 - \varepsilon$.`,
  },
  prereqs: ['complex', 'series', 'calculus', 'logarithm'],
  requiresTheorems: ['vonmangoldt'],
  intro: r`A Dirichlet series with **nonnegative** coefficients cannot hide its rightmost singularity off the real axis: the boundary of convergence always hits a real wall at $s = \sigma_0$. That one fact is why a **one-sided** bound on the prime-counting error $\psi(x) - x$ already pushes every zero of $\zeta(s)$ to the left.`,
  steps: [
    {
      title: 'Fit a disk that reaches past σ₀',
      claim: r`Assume for contradiction that $F$ is analytic on $\{\operatorname{Re} s \gt \sigma_0\} \cup B(\sigma_0, R)$ for some $R \gt 0$. Pick $\delta = R/2$ and $\sigma_1 = \sigma_0 + \delta$; then the disk $B\big(\sigma_1, \sqrt{\delta^2 + R^2}\big)$ lies inside that region.`,
      why: r`Write $z = \sigma_0 - u + iv$. If $u \lt 0$, then $\operatorname{Re} z \gt \sigma_0$, so $z$ is in the half-plane. If $u \ge 0$ and $|z - \sigma_1|^2 \lt \delta^2 + R^2$, expanding $(u + \delta)^2 + v^2$ drops the nonnegative term $2u\delta$ to give $u^2 + v^2 \lt R^2$, so $z \in B(\sigma_0, R)$.`,
      detail: r`Check the algebra directly for $u \ge 0$:
$$|z - \sigma_1|^2 = (u + \delta)^2 + v^2 = u^2 + v^2 + 2u\delta + \delta^2 \lt \delta^2 + R^2.$$
Cancel $\delta^2$ from both sides: $u^2 + v^2 \lt R^2 - 2u\delta \le R^2$, which says $|z - \sigma_0| \lt R$.

Because $\sqrt{\delta^2 + R^2} \gt \delta$, this disk pokes strictly to the left of $\sigma_0$. Specifically, with $\delta = R/2$ and $\varepsilon = R/4$, the point $s = \sigma_0 - \varepsilon$ sits at distance $\delta + \varepsilon = \frac34 R$ from $\sigma_1$, and
$$\left(\tfrac34 R\right)^2 = \tfrac{9}{16}R^2 \lt \tfrac54 R^2 = \delta^2 + R^2,$$
so $\sigma_0 - \varepsilon$ lies strictly inside the disk of convergence of $F$'s Taylor series around $\sigma_1$.`,
      concepts: ['complex', 'contradiction'],
      check: {
        prompt: r`Why is $\sigma_1$ placed slightly to the **right** of $\sigma_0$ instead of at $\sigma_0$ itself?`,
        options: [
          r`So that the Dirichlet series and all its derivatives converge at $\sigma_1$, giving us the Taylor coefficients explicitly`,
          r`Because $F(\sigma_0)$ is infinite`,
          r`Because Taylor series only work for real numbers greater than $1$`,
        ],
        answer: 0,
        explain: r`To the right of $\sigma_0$ we know $F^{(k)}(\sigma_1) = (-1)^k \sum a_n (\log n)^k n^{-\sigma_1}$ term by term; at $\sigma_0$ itself the series need not converge.`,
      },
    },
    {
      title: 'Differentiate the Dirichlet series at σ₁',
      claim: r`For every integer $k \ge 0$, $\displaystyle F^{(k)}(\sigma_1) = (-1)^k \sum_{n \ge 1} a_n (\log n)^k n^{-\sigma_1}$.`,
      why: r`Each term $n^{-s} = e^{-s\log n}$ differentiates to $-\log n \cdot n^{-s}$, so $k$ derivatives bring down $(-\log n)^k$. For $\operatorname{Re} s \ge \sigma_0 + \delta/2$, the factor $(\log n)^k$ is beaten by $n^{\delta/2}$, so the differentiated series converges uniformly.`,
      detail: r`By definition of the abscissa of convergence $\sigma_0$, the series $\sum a_n n^{-(\sigma_0 + \delta/2)}$ converges. For every $k \ge 0$, $(\log n)^k n^{-\delta/2} \to 0$ as $n \to \infty$, so there is a constant $C_k$ with $(\log n)^k \le C_k n^{\delta/2}$ for all $n \ge 1$.

Thus for $\operatorname{Re} s \ge \sigma_0 + \delta$,
$$\left|a_n (\log n)^k n^{-s}\right| \le C_k a_n n^{-(\sigma_0 + \delta/2)},$$
a convergent numerical series. By the Weierstrass $M$-test, term-by-term differentiation is valid at $\sigma_1 = \sigma_0 + \delta$ for every $k \ge 0$.`,
      concepts: ['calculus', 'series', 'logarithm'],
    },
    {
      title: 'Expand the Taylor series at σ₀ − ε',
      claim: r`At $s = \sigma_0 - \varepsilon$, the Taylor series around $\sigma_1$ converges and equals $\displaystyle \sum_{k=0}^\infty \frac{(\delta + \varepsilon)^k}{k!} \sum_{n=1}^\infty a_n (\log n)^k n^{-\sigma_1}$.`,
      why: r`Since $s - \sigma_1 = -(\delta + \varepsilon)$, the two factors of $(-1)^k$ — one from $F^{(k)}(\sigma_1)$ and one from $(s - \sigma_1)^k$ — multiply to $+1$.`,
      detail: r`Because $F$ is analytic on $B\big(\sigma_1, \sqrt{\delta^2 + R^2}\big)$ and $\sigma_0 - \varepsilon$ lies strictly inside it, Taylor's theorem gives
$$F(\sigma_0 - \varepsilon) = \sum_{k=0}^\infty \frac{F^{(k)}(\sigma_1)}{k!}\,(\sigma_0 - \varepsilon - \sigma_1)^k.$$
Substitute $F^{(k)}(\sigma_1) = (-1)^k \sum_{n=1}^\infty a_n (\log n)^k n^{-\sigma_1}$ and $\sigma_0 - \varepsilon - \sigma_1 = -(\delta + \varepsilon)$. Every minus sign cancels:
$$(-1)^k \cdot (-1)^k = +1.$$
Now every single term in the double sum is **nonnegative**: $a_n \ge 0$, $(\log n)^k \ge 0$, $n^{-\sigma_1} \gt 0$, and $\delta + \varepsilon \gt 0$.`,
      concepts: ['series', 'complex'],
      check: {
        prompt: r`Where does the assumption $a_n \ge 0$ enter the proof?`,
        options: [
          r`It makes every term in the double sum nonnegative, so we can freely swap the sums over $k$ and $n$`,
          r`It guarantees that $F(\sigma_1) = 0$`,
          r`It makes the disk $B(\sigma_0, R)$ larger`,
        ],
        answer: 0,
        explain: r`Without $a_n \ge 0$, the double sum could converge conditionally by cancellation and swapping the order of summation would fail. Nonnegativity makes swapping unconditional.`,
      },
    },
    {
      title: 'Swap the sums and reach a contradiction',
      claim: r`Swapping the sums gives $\displaystyle \sum_{n=1}^\infty a_n n^{-(\sigma_0 - \varepsilon)} = F(\sigma_0 - \varepsilon) \lt \infty$, contradicting the definition of $\sigma_0$. $\qquad\blacksquare$`,
      why: r`For nonnegative terms, the order of summation never changes the sum (Tonelli's theorem). The inner sum over $k$ is the exponential series for $e^{(\delta + \varepsilon)\log n} = n^{\delta + \varepsilon}$, which shifts the exponent from $-\sigma_1$ to $-(\sigma_0 - \varepsilon)$.`,
      detail: r`Since every summand is $\ge 0$, every partial sum over $n \le N$ is bounded above by the convergent double sum $F(\sigma_0 - \varepsilon)$:
$$\sum_{n=1}^N a_n n^{-\sigma_1} \sum_{k=0}^\infty \frac{((\delta + \varepsilon)\log n)^k}{k!} \le F(\sigma_0 - \varepsilon).$$
Recognise the inner sum as $\exp\big((\delta + \varepsilon)\log n\big) = n^{\delta + \varepsilon}$. Since $\sigma_1 - (\delta + \varepsilon) = \sigma_0 - \varepsilon$, this reads
$$\sum_{n=1}^N a_n n^{-(\sigma_0 - \varepsilon)} \le F(\sigma_0 - \varepsilon) \qquad\text{for all } N.$$
So $\sum a_n n^{-s}$ converges at $s = \sigma_0 - \varepsilon \lt \sigma_0$, contradicting that $\sigma_0$ is the abscissa of convergence.`,
      concepts: ['series', 'logarithm', 'contradiction'],
    },
    {
      title: 'How a one-sided prime bound kills off-line zeros',
      claim: r`If $\psi(x) \le x + C x^\theta$ for some $\theta \in [\frac12, 1)$, then $\zeta(s)$ has no zeros with $\operatorname{Re} s \gt \theta$.`,
      why: r`Set $E(x) = x + Cx^\theta - \psi(x) \ge 0$. By partial summation, $s\int_1^\infty E(x) x^{-s-1}\,dx = \frac{s}{s-1} + \frac{Cs}{s-\theta} + \frac{\zeta'(s)}{\zeta(s)}$. The poles at $s = 1$ cancel, and $\zeta(s) \ne 0$ for real $s \in (0, 1)$, so there is no real singularity for $s \gt \theta$.`,
      detail: r`The exact same proof works for a Laplace/Mellin integral $\int_1^\infty E(x) x^{-s-1}\,dx$ whenever $E(x) \ge 0$: its rightmost singularity must lie on the real axis.

Here, for $\operatorname{Re} s \gt 1$, partial summation gives $\int_1^\infty \psi(x) x^{-s-1}\,dx = -\frac{1}{s}\frac{\zeta'(s)}{\zeta(s)}$, so
$$g(s) = \int_1^\infty \big(x + C x^\theta - \psi(x)\big) x^{-s-1}\,dx = \frac{1}{s-1} + \frac{C}{s-\theta} + \frac{1}{s}\frac{\zeta'(s)}{\zeta(s)}.$$
Check the real axis for $s \gt \theta$:
- At $s = 1$, $\frac{1}{s-1}$ has residue $+1$ and $\frac{1}{s}\frac{\zeta'(s)}{\zeta(s)}$ has residue $-1$, so the pole at $s = 1$ **cancels**.
- On $(\theta, 1)$, $\zeta(s) \lt 0$ (no real zeros), so $\zeta'/\zeta$ has no poles there either.

Therefore $g(s)$ is analytic on the whole real ray $(\theta, \infty)$. By Landau's theorem, the integral must converge for all $\operatorname{Re} s \gt \theta$, which makes $\zeta'/\zeta(s)$ analytic there — so $\zeta(s)$ has **no zeros with $\operatorname{Re} s \gt \theta$**. Notice we never needed a lower bound on $\psi(x)$: **one side is enough**.`,
      concepts: ['complex', 'calculus'],
      check: {
        prompt: r`Why doesn't the pole of $\zeta(s)$ at $s = 1$ stop Landau's theorem from pushing past $s = 1$?`,
        options: [
          r`The residue $+1$ of $\frac{1}{s-1}$ cancels the residue $-1$ of $\frac{1}{s}\frac{\zeta'(s)}{\zeta(s)}$`,
          r`Because $\zeta(1) = 0$`,
          r`Because Landau's theorem ignores poles on the real axis`,
        ],
        answer: 0,
        explain: r`Subtracting $\psi(x)$ from $x$ subtracts out the main pole at $s = 1$, leaving a removable singularity there. That lets $g(s)$ continue past $1$ all the way to $\theta$.`,
      },
    },
  ],
  takeaway: r`Nonnegative Dirichlet series (and Mellin integrals) cannot hide a singularity off the real axis. That is why a one-sided bound on $\psi(x) - x$ already rules out every off-line zero of $\zeta(s)$ — the analytic foundation of Stage 1 of the 2026 RH proof.`,
};
