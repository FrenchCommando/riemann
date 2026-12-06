import { svg, path, text, dot, line } from '../figures.js';

const r = String.raw;

// Exported for tests: Jacobi theta(t) = 1 + 2 * sum_{n >= 1} exp(-pi * n^2 * t) for t > 0.
export function thetaVal(t) {
  let s = 1;
  for (let n = 1; n <= 40; n++) {
    const term = 2 * Math.exp(-Math.PI * n * n * t);
    s += term;
    if (term < 1e-16) break;
  }
  return s;
}

// Graph of psi_theta(t) = (theta(t) - 1) / 2 vs t on [0.22, 2.6], highlighting t = 1 where we split
// the integral and flip (0, 1) onto (1, infty) using theta(1/t) = sqrt(t) theta(t).
const W = 280, H = 155;
const toX = (t) => ((t - 0.15) / 2.45) * W;
const toY = (v) => H - Math.min(v, 0.85) / 0.85 * H;
const curvePts = [];
for (let i = 0; i <= 120; i++) {
  const t = 0.22 + (2.38 * i) / 120;
  curvePts.push([toX(t), toY((thetaVal(t) - 1) / 2)]);
}
const x1 = toX(1), y1 = toY((thetaVal(1) - 1) / 2);
const thetaFig = svg('-26 -14 320 198', 'Graph of psi_theta(t) = (theta(t) - 1) / 2 for t from 0.22 to 2.6: it grows like 1/(2 root t) near 0 and decays exponentially fast like e^(-pi t) past t = 1. A vertical dashed line marks the split at t = 1',
  path(`M0 ${H}H${W}M0 ${H}V0`, 'f-axis'),
  path(`M${x1.toFixed(1)} ${H}V4`, 'f-alt'),
  line(curvePts, 'f-curve'),
  dot(x1, y1, 'f-dot2', 3.5),
  text(x1, H + 15, 't = 1', 'f-sm f-acc'),
  text(toX(2), H + 15, '2', 'f-pt'),
  text(x1 - 50, 26, 'flip t ↦ 1/t', 'f-pt'),
  text(x1 + 92, 68, 'decays like e^(−πt)', 'f-pt'),
  text(x1 + 92, 86, 'integral converges ∀ s ∈ ℂ', 'f-pt'));

export default {
  id: 'theta',
  field: 'Analysis',
  title: r`Jacobi's theta function and Riemann's functional equation`,
  attribution: 'Carl Gustav Jacob Jacobi, 1829; Bernhard Riemann, 1859',
  statement: r`For $\theta(t) = \sum_{n \in \mathbb{Z}} e^{-\pi n^2 t}$ ($t \gt 0$), Poisson summation gives $\theta(1/t) = \sqrt t\,\theta(t)$. Taking its Mellin transform extends $\xi(s) = \frac12 s(s - 1)\pi^{-s/2}\Gamma\!\left(\frac s2\right)\zeta(s)$ to an entire function satisfying $\xi(s) = \xi(1 - s)$.`,
  figure: {
    svgs: [thetaFig],
    caption: r`$\psi_\theta(t) = \sum_{n \ge 1} e^{-\pi n^2 t}$ blows up near $t = 0$ but decays like $e^{-\pi t}$ for $t \ge 1$. Splitting the Mellin integral at $t = 1$ and reflecting $(0, 1)$ onto $(1, \infty)$ via $\theta(1/t) = \sqrt t\,\theta(t)$ gives both analytic continuation and $s \leftrightarrow 1 - s$ symmetry at once.`,
  },
  prereqs: ['fourier', 'complex', 'calculus', 'series'],
  requiresTheorems: ['euler'],
  intro: r`Step 1 of the Riemann Hypothesis roadmap cites the analytic continuation of $\zeta(s)$ and its functional equation $\xi(s) = \xi(1 - s)$. Riemann proved both in a single page in 1859 using **Jacobi's theta function** $\theta(t) = \sum_{n \in \mathbb{Z}} e^{-\pi n^2 t}$ — the simplest modular form, and the prototype of the theta series and theta lifts powering Stage 2 of the 2026 RH proof.`,
  steps: [
    {
      title: 'The Gaussian is its own Fourier transform',
      claim: r`For $g(x) = e^{-\pi x^2}$, $\displaystyle \hat g(\xi) = \int_{-\infty}^\infty e^{-\pi x^2} e^{-2\pi i x\xi}\,dx = e^{-\pi\xi^2}$.`,
      why: r`Differentiate $\hat g(\xi)$ under the integral sign and integrate by parts: $\hat g'(\xi) = -2\pi\xi\,\hat g(\xi)$. Solving this ODE gives $\hat g(\xi) = \hat g(0) e^{-\pi\xi^2}$, and $\hat g(0) = \int_{-\infty}^\infty e^{-\pi x^2}\,dx = 1$.`,
      detail: r`Compute $\hat g'(\xi)$ directly:
$$\hat g'(\xi) = \int_{-\infty}^\infty (-2\pi i x) e^{-\pi x^2} e^{-2\pi i x\xi}\,dx = i \int_{-\infty}^\infty \left(\frac{d}{dx} e^{-\pi x^2}\right) e^{-2\pi i x\xi}\,dx.$$
Integrate by parts (the boundary terms vanish since $e^{-\pi x^2} \to 0$ rapidly):
$$\hat g'(\xi) = -i \int_{-\infty}^\infty e^{-\pi x^2} (-2\pi i \xi) e^{-2\pi i x\xi}\,dx = -2\pi\xi\,\hat g(\xi).$$
So $\frac{d}{d\xi}\big(e^{\pi\xi^2}\hat g(\xi)\big) = 0$, meaning $\hat g(\xi) = \hat g(0)e^{-\pi\xi^2}$. Finally, $\hat g(0)^2 = \iint_{\mathbb{R}^2} e^{-\pi(x^2+y^2)}\,dx\,dy = \int_0^{2\pi}\int_0^\infty e^{-\pi r^2} r\,dr\,d\theta = 1$, so $\hat g(0) = 1$.

Scaling by $\sqrt t$ ($t \gt 0$): for $g_t(x) = e^{-\pi t x^2}$, substituting $u = \sqrt t\, x$ gives $\hat g_t(\xi) = t^{-1/2} e^{-\pi \xi^2 / t}$.`,
      concepts: ['fourier', 'calculus'],
    },
    {
      title: 'Poisson summation gives the theta symmetry',
      claim: r`For every $t \gt 0$, $\displaystyle \theta(1/t) = \sqrt t\,\theta(t)$, where $\theta(t) = \sum_{n \in \mathbb{Z}} e^{-\pi n^2 t}$.`,
      why: r`Poisson summation equates the sum of a smooth rapidly decaying function over $\mathbb{Z}$ to the sum of its Fourier transform over $\mathbb{Z}$: $\sum_{n \in \mathbb{Z}} g_t(n) = \sum_{n \in \mathbb{Z}} \hat g_t(n)$. Plugging in $g_t(x) = e^{-\pi t x^2}$ and $\hat g_t(\xi) = t^{-1/2} e^{-\pi \xi^2/t}$ gives $\theta(t) = t^{-1/2}\theta(1/t)$.`,
      detail: r`Why Poisson summation holds: define the $1$-periodic function $P(x) = \sum_{n \in \mathbb{Z}} g_t(x + n)$. Its $k$-th Fourier coefficient is
$$c_k = \int_0^1 \sum_{n \in \mathbb{Z}} g_t(x + n) e^{-2\pi i k x}\,dx = \int_{-\infty}^\infty g_t(u) e^{-2\pi i k u}\,du = \hat g_t(k).$$
Evaluating the Fourier series $P(x) = \sum_{k \in \mathbb{Z}} \hat g_t(k) e^{2\pi i k x}$ at $x = 0$ yields
$$\theta(t) = \sum_{n \in \mathbb{Z}} e^{-\pi n^2 t} = \sum_{k \in \mathbb{Z}} t^{-1/2} e^{-\pi k^2 / t} = t^{-1/2}\theta(1/t).$$
Writing $\psi_\theta(t) = \frac{\theta(t) - 1}{2} = \sum_{n \ge 1} e^{-\pi n^2 t}$, this symmetry becomes
$$\psi_\theta(1/t) = \sqrt t\,\psi_\theta(t) + \frac{\sqrt t - 1}{2}.$$`,
      concepts: ['fourier', 'series'],
      check: {
        prompt: r`What is $\theta(1/4) / \theta(4)$?`,
        options: [r`$2$`, r`$4$`, r`$\frac12$`],
        answer: 0,
        explain: r`$\theta(1/t) = \sqrt t\,\theta(t)$ with $t = 4$ gives $\theta(1/4) = \sqrt 4\,\theta(4) = 2\,\theta(4)$.`,
      },
    },
    {
      title: 'The Mellin transform turns θ into ζ',
      claim: r`For $\operatorname{Re} s \gt 1$, $\displaystyle \pi^{-s/2}\Gamma\!\left(\tfrac s2\right)\zeta(s) = \int_0^\infty t^{s/2 - 1}\,\psi_\theta(t)\,dt$, where $\psi_\theta(t) = \sum_{n=1}^\infty e^{-\pi n^2 t}$.`,
      why: r`In $\Gamma(s/2) = \int_0^\infty u^{s/2 - 1} e^{-u}\,du$, substitute $u = \pi n^2 t$ to pull out $(\pi n^2)^{-s/2} = \pi^{-s/2} n^{-s}$. Summing over $n = 1, 2, 3, \dots$ produces $\zeta(s)$ on the left and $\psi_\theta(t)$ inside the integral on the right.`,
      detail: r`For each integer $n \ge 1$ and $\operatorname{Re} s \gt 0$, the substitution $u = \pi n^2 t$ ($du = \pi n^2\,dt$) gives
$$\int_0^\infty t^{s/2 - 1} e^{-\pi n^2 t}\,dt = (\pi n^2)^{-s/2} \int_0^\infty u^{s/2 - 1} e^{-u}\,du = \pi^{-s/2}\Gamma\!\left(\tfrac s2\right) n^{-s}.$$
When $\operatorname{Re} s \gt 1$, $\sum_{n=1}^\infty n^{-\operatorname{Re} s}$ converges, so by dominated convergence we can sum over all $n \ge 1$ inside the integral:
$$\pi^{-s/2}\Gamma\!\left(\tfrac s2\right)\zeta(s) = \int_0^\infty t^{s/2 - 1} \sum_{n=1}^\infty e^{-\pi n^2 t}\,dt = \int_0^\infty t^{s/2 - 1}\,\psi_\theta(t)\,dt.$$`,
      concepts: ['calculus', 'series', 'complex'],
    },
    {
      title: 'Split at t = 1 and reflect (0, 1) onto (1, ∞)',
      claim: r`Splitting the integral at $t = 1$ and substituting $t \mapsto 1/t$ on $(0, 1)$ gives $\displaystyle \pi^{-s/2}\Gamma\!\left(\tfrac s2\right)\zeta(s) = \frac{1}{s(s - 1)} + \int_1^\infty \!\left(t^{s/2} + t^{(1 - s)/2}\right)\psi_\theta(t)\,\frac{dt}{t}$.`,
      why: r`On $(0, 1)$, replacing $t$ by $1/t$ turns $\int_0^1 t^{s/2}\psi_\theta(t)\frac{dt}{t}$ into $\int_1^\infty t^{-s/2}\psi_\theta(1/t)\frac{dt}{t}$. Substituting $\psi_\theta(1/t) = \sqrt t\,\psi_\theta(t) + \frac{\sqrt t - 1}{2}$ produces the partner term $t^{(1-s)/2}\psi_\theta(t)$ plus an elementary integral equal to $\frac{1}{s(s-1)}$.`,
      detail: r`Do the elementary integral explicitly (for $\operatorname{Re} s \gt 1$):
$$\int_1^\infty t^{-s/2}\,\frac{t^{1/2} - 1}{2}\,\frac{dt}{t} = \frac12 \int_1^\infty \!\left(t^{(1-s)/2 - 1} - t^{-s/2 - 1}\right)dt = \frac12\left(\frac{2}{s - 1} - \frac{2}{s}\right) = \frac{1}{s - 1} - \frac{1}{s} = \frac{1}{s(s - 1)}.$$
The remaining piece from $(0, 1)$ is $\int_1^\infty t^{-s/2}\cdot t^{1/2}\,\psi_\theta(t)\frac{dt}{t} = \int_1^\infty t^{(1-s)/2}\psi_\theta(t)\frac{dt}{t}$.

Adding back the untouched $\int_1^\infty t^{s/2}\psi_\theta(t)\frac{dt}{t}$ gives Riemann's formula:
$$\pi^{-s/2}\Gamma\!\left(\tfrac s2\right)\zeta(s) = \frac{1}{s(s - 1)} + \int_1^\infty \!\left(t^{s/2} + t^{(1 - s)/2}\right)\psi_\theta(t)\,\frac{dt}{t}.$$`,
      concepts: ['calculus', 'complex'],
      check: {
        prompt: r`Where does the pole of $\zeta(s)$ at $s = 1$ come from in Riemann's formula?`,
        options: [
          r`From the $\frac{1}{s(s - 1)}$ term produced by the $\frac{\sqrt t - 1}{2}$ boundary term in $\psi_\theta(1/t)$`,
          r`From the integral $\int_1^\infty (t^{s/2} + t^{(1-s)/2})\psi_\theta(t)\frac{dt}{t}$ diverging at $s = 1$`,
          r`From $\Gamma(1/2)$ blowing up`,
        ],
        answer: 0,
        explain: r`Because $\psi_\theta(t) = O(e^{-\pi t})$, the integral over $[1, \infty)$ converges for every $s \in \mathbb{C}$. The pole at $s = 1$ sits entirely in $\frac{1}{s(s - 1)}$.`,
      },
    },
    {
      title: 'Analytic continuation, ξ(s) = ξ(1 − s), and theta lifts',
      claim: r`The integral on $[1, \infty)$ converges for all $s \in \mathbb{C}$, so $\xi(s) = \frac12 s(s - 1)\pi^{-s/2}\Gamma\!\left(\frac s2\right)\zeta(s)$ is entire and satisfies $\xi(s) = \xi(1 - s)$. $\qquad\blacksquare$`,
      why: r`For $t \ge 1$, $\psi_\theta(t) = \sum_{n \ge 1} e^{-\pi n^2 t}$ decays faster than any power of $t$, so the integral defines an entire function of $s$. Both $\frac{1}{s(s-1)}$ and $t^{s/2} + t^{(1-s)/2}$ are manifestly unchanged when you swap $s$ and $1 - s$.`,
      detail: r`Multiply Riemann's identity by $\frac12 s(s - 1)$:
$$\xi(s) = \frac12 + \frac12 s(s - 1) \int_1^\infty \!\left(t^{s/2} + t^{(1 - s)/2}\right)\psi_\theta(t)\,\frac{dt}{t}.$$
Every factor on the right is invariant under $s \mapsto 1 - s$ and analytic on all of $\mathbb{C}$! Since $\Gamma(s/2)$ has simple poles at $s = 0, -2, -4, \dots$ and never vanishes, $\zeta(s)$ extends meromorphically to $\mathbb{C}$ with only a simple pole at $s = 1$ and trivial zeros at $-2, -4, -6, \dots$ — proving Step 1 of the Riemann Hypothesis roadmap.

**Why theta functions return in 2026:** $\theta(t)$ is the simplest **theta series** — a sum of a Gaussian over the 1-dimensional lattice $\mathbb{Z}$, whose transformation law $\theta(1/t) = \sqrt t\,\theta(t)$ makes it a modular form of weight $\frac12$. Summing over higher-dimensional lattices builds theta kernels that transport one automorphic form into another (**theta lifts**): chaining $m$ of those lifts is the engine of Stage 2 of the 2026 RH proof.`,
      concepts: ['complex', 'fourier'],
    },
  ],
  takeaway: r`Poisson summation gives Jacobi's theta function its $t \leftrightarrow 1/t$ symmetry; taking its Mellin transform hands us both the analytic continuation of $\zeta(s)$ and the functional equation $\xi(s) = \xi(1 - s)$ in one stroke.`,
};
