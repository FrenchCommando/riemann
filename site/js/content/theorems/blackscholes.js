import { svg, path, text, dot, line } from '../figures.js';

const r = String.raw;

// Exported for tests: standard normal CDF and zero-rate Black-Scholes call C(F, K, v).
export function normCdf(x) {
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const s = x < 0 ? -1 : 1, ax = Math.abs(x) / Math.SQRT2, t = 1 / (1 + p * ax);
  const erf = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
  return 0.5 * (1 + s * erf);
}
export function bsCall(F, K, v) {
  if (F <= 0) return 0;
  if (K <= 0) return F - K;
  if (v <= 0) return Math.max(F - K, 0);
  const sv = Math.sqrt(v);
  const d1 = (Math.log(F / K) + 0.5 * v) / sv;
  return F * normCdf(d1) - K * normCdf(d1 - sv);
}

// Graph of the call payoff (F - K)^+ (dashed hockey stick) vs the smoothed Black-Scholes price
// C(F, K, v) for K = 100, v = 0.25, illustrating how the heat kernel rounds the kink at K.
const W = 270, H = 155;
const toX = (F) => ((F - 40) / 130) * W;
const toY = (C) => H - (C / 75) * H;
const bsPts = [];
for (let i = 0; i <= 100; i++) {
  const F = 40 + (130 * i) / 100;
  bsPts.push([toX(F), toY(bsCall(F, 100, 0.25))]);
}
const atmY = toY(bsCall(100, 100, 0.25));
const bsFig = svg('-24 -14 316 198', 'Graph of the European call payoff max(F - K, 0) as a dashed hockey stick with a kink at F = K, and the smooth Black-Scholes call price curve lying strictly above it as the heat kernel rounds the corner',
  path(`M0 ${H}H${W}M0 ${H}V4`, 'f-axis'),
  line([[toX(40), toY(0)], [toX(100), toY(0)], [toX(170), toY(70)]], 'f-alt'),
  line(bsPts, 'f-curve'),
  dot(toX(100), atmY, 'f-dot2', 3.8),
  path(`M${toX(100).toFixed(1)} ${H}V${atmY.toFixed(1)}`, 'f-mark'),
  text(toX(100), H + 16, 'K', 'f-sm'),
  text(W - 6, H + 16, 'F', 'f-pt'),
  text(toX(100) - 10, atmY - 14, 'time value', 'f-pt f-end'),
  text(toX(120), toY(58), 'C(F, K, v)', 'f-sm f-acc'),
  text(toX(152), toY(28), '(F − K)⁺', 'f-pt'));

export default {
  id: 'blackscholes',
  field: 'Analysis',
  title: 'The Black–Scholes formula',
  attribution: 'Fischer Black & Myron Scholes, 1973; Robert Merton, 1973',
  statement: r`Under geometric Brownian motion with volatility $\sigma$ and risk-free rate $r$, the European call price $V(S, t)$ solving $\partial_t V + \frac12\sigma^2 S^2 \partial_{SS} V + r S \partial_S V - r V = 0$ with $V(S, T) = (S - K)^+$ is
$$C(S, 0) = S\,N(d_1) - K e^{-rT} N(d_2), \qquad d_{1,2} = \frac{\log(S/K) + (r \pm \frac12\sigma^2)T}{\sigma\sqrt T}.$$`,
  figure: {
    svgs: [bsFig],
    caption: r`The call payoff $(F - K)^+$ (dashed) has a sharp corner at the strike $K$; convolving it with the Gaussian heat kernel smooths that corner into the Black–Scholes curve $C(F, K, v)$.`,
  },
  prereqs: ['calculus', 'logarithm', 'fourier'],
  requiresTheorems: ['heat'],
  intro: r`Under a simple change of variables, the Black–Scholes option-pricing PDE **is** the heat equation. Solving it by convolving the hockey-stick payoff $(F - K)^+$ with the Gaussian heat kernel gives the Black–Scholes formula in four clean steps — and reveals immediately why proportional dividends are trivial while **fixed cash** dividends break lognormality.`,
  steps: [
    {
      title: 'Strip interest rates by moving to forward coordinates',
      claim: r`Write $F = S e^{r(T-t)}$, variance time $v = \sigma^2(T - t)$, and $V(S, t) = e^{-r(T-t)}\tilde V(F, v)$. Then $\tilde V$ solves the pure zero-rate PDE
$$\partial_v \tilde V = \frac12 F^2 \partial_{FF}\tilde V, \qquad \tilde V(F, 0) = (F - K)^+.$$`,
      why: r`Differentiating $V = e^{-r(T-t)}\tilde V(S e^{r(T-t)}, \sigma^2(T-t))$ cancels both the $-rV$ discounting term and the $r S\partial_S V$ drift term identically, leaving only the scaling-invariant diffusion operator $A = \frac12 F^2 \partial_{FF}$.`,
      detail: r`Check each derivative by the chain rule:
- $\partial_t V = r V - r F e^{-r(T-t)}\partial_F \tilde V - \sigma^2 e^{-r(T-t)}\partial_v \tilde V$,
- $S\partial_S V = F e^{-r(T-t)}\partial_F \tilde V$,
- $S^2 \partial_{SS} V = F^2 e^{-r(T-t)}\partial_{FF} \tilde V$.

Plug all three into $\partial_t V + \frac12\sigma^2 S^2 \partial_{SS} V + r S \partial_S V - r V = 0$: the $rV$ and $r F\partial_F\tilde V$ terms cancel to zero, and dividing by $\sigma^2 e^{-r(T-t)}$ leaves
$$\partial_v \tilde V = A\,\tilde V, \qquad A := \tfrac12 F^2 \partial_{FF}.$$
Notice this same operator $A = \frac12 F^2 \partial_{FF}$ is the diffusion generator we will combine with cash-dividend shifts in Bos–Vandermark and Baker–Campbell–Hausdorff!`,
      concepts: ['calculus'],
    },
    {
      title: 'Log-moneyness turns the PDE into the heat equation',
      claim: r`Setting $x = \log(F/K)$ (so $F = K e^x$) and shifting to the moving frame $y = x - \frac12 v$ reduces $\partial_v \tilde V = \frac12 F^2 \partial_{FF}\tilde V$ to the **heat equation** $\partial_v w = \frac12 \partial_{yy} w$.`,
      why: r`Since $F\partial_F = \partial_x$, applying it twice gives $\partial_{xx} = (F\partial_F)(F\partial_F) = F\partial_F + F^2\partial_{FF}$, so $F^2\partial_{FF} = \partial_{xx} - \partial_x$. Setting $w(y, v) = \tilde V(K e^{y + v/2}, v)$ cancels the first-derivative drift $-\frac12\partial_x$.`,
      detail: r`Check the operator identity on any smooth $g(F) = h(\log F)$:
$$\partial_x h = F g'(F), \qquad \partial_{xx} h = F\partial_F\big(F g'(F)\big) = F g'(F) + F^2 g''(F) = \partial_x h + F^2 g''(F).$$
Thus $\partial_v h = \frac12(\partial_{xx} - \partial_x) h$. Now define $w(y, v) = h(y + \frac12 v, v)$: by the chain rule,
$$\partial_v w = \partial_v h + \tfrac12\partial_x h = \tfrac12\partial_{xx} h = \tfrac12\partial_{yy} w,$$
the standard 1D heat equation with diffusivity $\frac12$ and initial data $w(y, 0) = K(e^y - 1)^+$.`,
      concepts: ['calculus', 'logarithm'],
      check: {
        prompt: r`Where does the $-\frac12 v$ shift in $y = x - \frac12 v$ (the famous $-\frac12\sigma^2 T$ Itô correction) come from in the PDE?`,
        options: [
          r`From changing $F^2\partial_{FF}$ into $\partial_{xx} - \partial_x$: the extra $-\frac12\partial_x$ drift is removed by shifting $y = x - \frac12 v$`,
          r`From the interest rate $r$`,
          r`From the strike price $K$`,
        ],
        answer: 0,
        explain: r`Differentiating $e^x$ twice produces $F^2\partial_{FF} = \partial_{xx} - \partial_x$; that $-\frac12\partial_x$ term is literally the convexity (Itô) drift $-\frac12\sigma^2 t$ of $\log F$.`,
      },
    },
    {
      title: 'Convolve the payoff with the Gaussian heat kernel',
      claim: r`Solving $\partial_v w = \frac12\partial_{yy} w$ via the Gaussian heat kernel gives
$$\tilde V(F, v) = \mathbb{E}\!\left[\big(F\,e^{-\frac12 v + \sqrt v\, Z} - K\big)^+\right], \qquad Z \sim \mathcal{N}(0, 1).$$`,
      why: r`The heat equation $\partial_v w = \frac12\partial_{yy} w$ averages initial values with a Gaussian of variance $v$: $w(y, v) = \mathbb{E}[w(y + \sqrt v\, Z, 0)]$. Substituting $y = \log(F/K) - \frac12 v$ turns $K e^{y + \sqrt v\, Z}$ into $F e^{-\frac12 v + \sqrt v\, Z}$.`,
      detail: r`Verify directly that $p(z, v) = \frac{1}{\sqrt{2\pi v}} e^{-z^2/(2v)}$ solves $\partial_v p = \frac12\partial_{zz} p$ (just as in the heat-equation proof, with Fourier transform $e^{-\frac12 k^2 v}$!). Convolving $w(y, 0) = K(e^y - 1)^+$ with $p(\cdot, v)$ gives
$$w(y, v) = \int_{-\infty}^\infty K(e^{y + \sqrt v\, z} - 1)^+ \frac{e^{-z^2/2}}{\sqrt{2\pi}}\,dz = \int_{-\infty}^\infty \big(F e^{-\frac12 v + \sqrt v\, z} - K\big)^+ \frac{e^{-z^2/2}}{\sqrt{2\pi}}\,dz.$$
The integrand is positive precisely when $F e^{-\frac12 v + \sqrt v\, z} \gt K$, i.e.
$$z \gt \frac{\log(K/F) + \frac12 v}{\sqrt v} = -\frac{\log(F/K) - \frac12 v}{\sqrt v} =: -d_2.$$`,
      concepts: ['fourier', 'calculus'],
    },
    {
      title: 'Complete the square to get N(d₁) and N(d₂)',
      claim: r`Evaluating the two Gaussian integrals over $z \gt -d_2$ yields $\tilde V(F, v) = F\,N(d_1) - K\,N(d_2)$ with $d_{1,2} = \frac{\log(F/K) \pm \frac12 v}{\sqrt v}$, and discounting back gives $C = S\,N(d_1) - K e^{-rT} N(d_2)$. $\qquad\blacksquare$`,
      why: r`The $-K$ piece integrates the standard normal tail $\int_{-d_2}^\infty \phi(z)\,dz = N(d_2)$. In the $F$ piece, combining $e^{\sqrt v\, z - \frac12 v}$ with $e^{-\frac12 z^2}$ completes the square to $e^{-\frac12(z - \sqrt v)^2}$, shifting the lower limit from $-d_2$ to $-d_2 - \sqrt v = -d_1$ and giving $F\,N(d_1)$.`,
      detail: r`Do both integrals explicitly:
1. **Strike term:** by symmetry of $\phi(z) = \frac{1}{\sqrt{2\pi}} e^{-z^2/2}$,
$$K\int_{-d_2}^\infty \phi(z)\,dz = K\int_{-\infty}^{d_2} \phi(u)\,du = K\,N(d_2).$$
2. **Stock term:** combine exponents $-\frac12 z^2 + \sqrt v\, z - \frac12 v = -\frac12(z - \sqrt v)^2$. Substitute $u = z - \sqrt v$:
$$F\int_{-d_2}^\infty \frac{1}{\sqrt{2\pi}} e^{-\frac12(z - \sqrt v)^2}\,dz = F\int_{-d_2 - \sqrt v}^\infty \phi(u)\,du = F\,N(d_2 + \sqrt v) = F\,N(d_1),$$
since $d_1 = d_2 + \sqrt v = \frac{\log(F/K) + \frac12 v}{\sqrt v}$.

Finally multiply by $e^{-rT}$ and plug in $F = S e^{rT}$, $v = \sigma^2 T$:
$$C(S, 0) = e^{-rT}\big(S e^{rT} N(d_1) - K N(d_2)\big) = S\,N(d_1) - K e^{-rT} N(d_2).$$`,
      concepts: ['calculus', 'logarithm'],
      check: {
        prompt: r`What is the difference $d_1 - d_2$ in the Black–Scholes formula?`,
        options: [r`$\sigma\sqrt T = \sqrt v$`, r`$r T$`, r`$\frac12\sigma^2 T$`],
        answer: 0,
        explain: r`Completing the square shifted the Gaussian by $\sqrt v = \sigma\sqrt T$, so $d_1 = d_2 + \sqrt v$.`,
      },
    },
    {
      title: 'Why proportional dividends are trivial — and cash dividends break it',
      claim: r`A proportional dividend $F \mapsto (1 - q)F$ shifts log-price $x$ by a constant and **commutes** with $A = \frac12 F^2 \partial_{FF}$. A fixed cash dividend $F \mapsto F - D$ does not commute with $A$, breaking the closed-form formula.`,
      why: r`Scaling $F \mapsto \alpha F$ leaves $F^2 \partial_{FF}$ unchanged: $\alpha^2 F^2 (\alpha^{-2} \partial_{FF}) = F^2\partial_{FF}$. So any number of proportional dividends simply multiplies $F$ by $\prod(1 - q_i)$, regardless of when they fall. By contrast, shifting $F \mapsto F - D$ changes $F^2 \partial_{FF}$ to $(F - D)^2 \partial_{FF} \ne F^2\partial_{FF}$, so timing matters.`,
      detail: r`Verify scaling invariance directly: let $(M_\alpha f)(F) = f(\alpha F)$. Then
$$(A M_\alpha f)(F) = \tfrac12 F^2 \cdot \alpha^2 f''(\alpha F) = \tfrac12 (\alpha F)^2 f''(\alpha F) = (M_\alpha A f)(F),$$
so $[A, M_\alpha] = 0$! You can slide every proportional dividend straight to $t = 0$ with zero error.

For a **fixed cash** dividend $D$, the shift $(T_D f)(F) = f(F - D)$ does not commute with $A$:
$$(A T_D - T_D A)f(F) = \tfrac12\big(F^2 - (F - D)^2\big) f''(F - D) = \big(DF - \tfrac12 D^2\big) f''(F - D) \ne 0.$$
Because real equities announce fixed dollar dividends, that non-commutativity is why pricing options across cash dividends needs approximations — starting with Bos–Vandermark next.`,
      concepts: ['calculus'],
    },
  ],
  takeaway: r`In log-forward coordinates, Black–Scholes is the heat equation, giving $S\,N(d_1) - K e^{-rT} N(d_2)$ via one Gaussian convolution. Proportional dividends commute with the diffusion; fixed cash dividends do not.`,
};
