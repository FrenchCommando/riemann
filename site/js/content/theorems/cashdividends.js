import { svg, rect, path, text, dot, arrowLine } from '../figures.js';

const r = String.raw;

// Exported for tests: BCH 3-dividend reduction (start d0 at 0, middle dm at tau, end d1 at 1)
// matching variance-time moments m0, m1, m2, m3 (nested brackets ad_A^k(B), k = 0..3).
export function reduceDividends3(divs) {
  const m0 = divs.reduce((s, { d }) => s + d, 0);
  const m1 = divs.reduce((s, { u, d }) => s + d * u, 0);
  const m2 = divs.reduce((s, { u, d }) => s + d * u * u, 0);
  const m3 = divs.reduce((s, { u, d }) => s + d * u * u * u, 0);
  let q = 0;
  for (let i = 0; i < divs.length; i++) {
    for (let j = i + 1; j < divs.length; j++) q += divs[i].d * divs[j].d * (divs[j].u - divs[i].u);
  }
  const denom = m1 - m2;
  if (denom <= 1e-15) return { d0: m0 - m1, dm: 0, d1: m1, tau: 0.5, m0, m1, m2, m3, q };
  const tau = (m2 - m3) / denom;
  const dm = denom / (tau * (1 - tau));
  const d1 = (m2 - tau * m1) / (1 - tau);
  const d0 = m0 - dm - d1;
  return { d0, dm, d1, tau, m0, m1, m2, m3, q };
}

// Diagram: top timeline has five arbitrary cash dividends on [0, V]; BCH arrow collapses them
// into three dividends (d0 at 0, dm at tau*V, d1 at V) separated by two diffusion legs.
const X0 = 36, X1 = 324, L = X1 - X0;
const YTOP = 64, YBOT = 170;
const orig = [[0.14, 24], [0.31, 34], [0.49, 20], [0.68, 30], [0.86, 26]];
const barsTop = orig.map(([u, h], i) => {
  const x = X0 + u * L;
  return rect((x - 5).toFixed(1), YTOP - h, 10, h, 'f-sq')
    + text(x.toFixed(1), YTOP + 15, `D${'₁₂₃₄₅'[i]}`, 'f-pt');
});
const tauX = X0 + 0.52 * L;
const divFig = svg('0 0 360 218', 'Two timelines from 0 to V: top shows five arbitrary discrete cash dividends D1 through D5 along the interval; a downward arrow labeled BCH and Lie brackets maps them onto three dividends below: d0 at 0, dm at tau V, and d1 at V, separated by two diffusion intervals',
  path(`M${X0} ${YTOP}H${X1}`, 'f-axis'),
  ...barsTop,
  text(X0, YTOP + 15, '0', 'f-pt'), text(X1, YTOP + 15, 'V', 'f-pt'),
  text(180, 18, 'n arbitrary cash dividends', 'f-pt'),
  arrowLine(180, 88, 180, 120, 'f-curve', 7),
  text(192, 108, 'BCH · [A, B]', 'f-sm f-acc f-start'),
  path(`M${X0} ${YBOT}H${X1}`, 'f-axis'),
  rect(X0 - 6, YBOT - 24, 12, 24, 'f-tri'),
  rect((tauX - 7).toFixed(1), YBOT - 48, 14, 48, 'f-d0'),
  rect(X1 - 6, YBOT - 28, 12, 28, 'f-tri'),
  dot(tauX, YBOT, 'f-dot2', 3.5),
  text(X0, YBOT + 16, '0 (d₀)', 'f-pt'),
  text(tauX.toFixed(1), YBOT + 16, 'τV (dₘ)', 'f-sm f-acc'),
  text(X1, YBOT + 16, 'V (d₁)', 'f-pt'),
  text(((X0 + tauX) / 2).toFixed(1), YBOT - 12, 'e^(τVA)', 'f-pt'),
  text(((tauX + X1) / 2).toFixed(1), YBOT - 12, 'e^((1−τ)VA)', 'f-pt'),
  text(180, 206, '3 dividends  ⇒  1D Gaussian integral of Black–Scholes', 'f-pt'));

export default {
  id: 'cashdividends',
  field: 'Analysis',
  title: 'Cash dividends by Baker–Campbell–Hausdorff',
  attribution: 'Bos & Vandermark, 2002 (2 dividends); Baker–Campbell–Hausdorff formula (3-dividend moment matching)',
  statement: r`In Black–Scholes with $n$ discrete cash dividends $D_1, \dots, D_n$ at variance times $0 \le v_1 \le \dots \le v_n \le V$, the pricing operator
$$\mathcal{P} = e^{v_1 A} e^{D_1 B} e^{(v_2 - v_1) A} e^{D_2 B} \cdots e^{D_n B} e^{(V - v_n) A} \qquad \big(A = \tfrac12 S^2 \partial_S^2,\; B = -\partial_S\big)$$
can be approximated, by matching its Baker–Campbell–Hausdorff expansion through $\operatorname{ad}_A^3(B)$, by **three** nonnegative dividends $(d_0, d_m, d_1)$ at $(0, \tau V, V)$, whose price is a single 1D Gaussian integral of Black–Scholes.`,
  figure: {
    svgs: [divFig],
    caption: r`Replacing an arbitrary schedule of $n$ cash dividends by three dividends at start ($0$), an interior point ($\tau V$), and end ($V$). Matching the nested Lie brackets $\operatorname{ad}_A^k(B)$ pins down all four parameters $(d_0, d_m, d_1, \tau)$ in closed form.`,
  },
  prereqs: ['calculus', 'cauchyschwarz', 'series'],
  requiresTheorems: ['bvdm'],
  intro: r`Under Black–Scholes, proportional dividends just scale the spot, but **fixed cash** dividends $S \mapsto S - D_i$ do not commute with geometric Brownian diffusion — pricing across $n$ ex-dates normally requires an $n$-dimensional integral or PDE grid. Writing diffusion and dividend drops as exponentials of two differential operators lets Baker–Campbell–Hausdorff compress all $n$ dividends into **three** (start, somewhere in between, end), which prices in one 1D integral.`,
  steps: [
    {
      title: 'Two operators that do not commute',
      claim: r`In discounted forward coordinates ($r = 0$, variance time $v = \sigma^2 t \in [0, V]$), Black–Scholes diffusion over $\Delta v$ is $e^{\Delta v\, A}$ with $A = \frac12 S^2 \partial_S^2$, and a cash dividend $D$ is the shift $e^{D B}$ with $B = -\partial_S$. Their Lie brackets are
$$[A, B] = S\partial_S^2, \qquad [B, [A, B]] = -\partial_S^2, \qquad [A, [A, B]] = -S\partial_S^2 - S^2\partial_S^3.$$`,
      why: r`By Taylor's theorem, $(e^{-D\partial_S} f)(S) = \sum_{k \ge 0} \frac{(-D)^k}{k!} f^{(k)}(S) = f(S - D)$. Computing $AB f - BA f$ on any smooth $f(S)$ cancels the third derivative $-\frac12 S^2 f'''$ and leaves $S f''$: diffusion and cash shifts fail to commute whenever $f'' \ne 0$.`,
      detail: r`Compute each Lie bracket $[X, Y] = XY - YX$ directly on a smooth function $f(S)$:
- **$[A, B]$:** $AB f = -\frac12 S^2 f'''$, while $BA f = -\partial_S\big(\frac12 S^2 f''\big) = -S f'' - \frac12 S^2 f'''$. Subtracting gives $[A, B] f = S f''$.
- **$[B, [A, B]]$:** $B(S f'') = -f'' - S f'''$ and $(S\partial_S^2)(-f') = -S f'''$, so $[B, [A, B]] f = -f''$ (and the next bracket with $B$ vanishes: $[B, -\partial_S^2] = 0$).
- **$[A, [A, B]]$:** $A(S f'') = \frac12 S^2(2 f''' + S f^{(4)})$ while $S\partial_S^2(\frac12 S^2 f'') = S(f'' + 2S f''' + \frac12 S^2 f^{(4)})$, leaving $-S f'' - S^2 f'''$.

Because $[A, B] \ne 0$, alternating $e^{\Delta v_k A}$ and $e^{D_i B}$ cannot be rearranged freely: the **timing** of each dividend changes option prices.`,
      concepts: ['calculus', 'series'],
      check: {
        prompt: r`Why does dividend timing change **option** prices but **not** forward prices $f(S) = S - K$?`,
        options: [
          r`For a linear payoff $f'' = 0$, so $[A, B] f = S f'' = 0$ — the operators commute on linear functions`,
          r`Because forwards expire before any dividend is paid`,
          r`Because $B f = 0$ for linear functions`,
        ],
        answer: 0,
        explain: r`On $f(S) = S - K$, $A f = 0$ and $[A, B] f = S f'' = 0$, so only the total dividend $\sum D_i$ matters. Options have curvature (gamma, $f'' \ne 0$), which feels $[A, B] = S\partial_S^2$.`,
      },
    },
    {
      title: 'Conjugate every dividend onto one timeline',
      claim: r`Defining $B(v) = e^{v A} B e^{-v A}$, the full $n$-dividend pricing operator factors as
$$\mathcal{P} = \left(\prod_{i=1}^n e^{D_i B(v_i)}\right) e^{V A}, \qquad B(v) = \sum_{k=0}^\infty \frac{v^k}{k!}\,\operatorname{ad}_A^k(B),$$
where $\operatorname{ad}_A(X) = [A, X]$.`,
      why: r`Insert $e^{-v_i A} e^{v_i A} = I$ after each dividend so the diffusion factors telescope into $e^{v_i A} e^{D_i B} e^{-v_i A} = e^{D_i B(v_i)}$, pushing the entire diffusion $e^{V A}$ to the right. Differentiating $B(v)$ gives $B'(v) = [A, B(v)]$, whose Taylor series is Hadamard's lemma.`,
      detail: r`Check the telescoping for $n = 2$ dividends at $v_1 \le v_2$:
$$e^{v_1 A} e^{D_1 B} e^{(v_2 - v_1) A} e^{D_2 B} e^{(V - v_2) A} = \big(e^{v_1 A} e^{D_1 B} e^{-v_1 A}\big)\big(e^{v_2 A} e^{D_2 B} e^{-v_2 A}\big) e^{V A} = e^{D_1 B(v_1)} e^{D_2 B(v_2)} e^{V A}.$$
Check Hadamard's lemma: let $B(v) = e^{vA} B e^{-vA}$. Then
$$B'(v) = e^{vA}(AB - BA)e^{-vA} = [A, B(v)] = \operatorname{ad}_A(B(v)).$$
Differentiating $k$ times at $v = 0$ gives $B^{(k)}(0) = \operatorname{ad}_A^k(B)$, so
$$B(v) = B + v[A, B] + \frac{v^2}{2}[A, [A, B]] + \frac{v^3}{6}[A, [A, [A, B]]] + \cdots$$`,
      concepts: ['calculus', 'series'],
    },
    {
      title: 'Baker–Campbell–Hausdorff exposes the moments (and Bos–Vandermark)',
      claim: r`Writing $\prod_{i=1}^n e^{D_i B(v_i)} = e^Z$ and normalising times $u_i = v_i / V \in [0, 1]$, Baker–Campbell–Hausdorff gives
$$Z = m_0 B + m_1 V [A, B] + \frac{m_2 V^2}{2}[A, [A, B]] + \frac{m_3 V^3}{6}[A, [A, [A, B]]] + \frac{q V}{2}[B, [A, B]] + \cdots,$$
where $m_k = \sum_{i=1}^n D_i u_i^k$ and $q = \sum_{1 \le i \lt j \le n} D_i D_j (u_j - u_i)$.`,
      why: r`BCH says $\log\big(e^{X_1}\cdots e^{X_n}\big) = \sum_i X_i + \frac12\sum_{i \lt j}[X_i, X_j] + O(D^3)$. Substituting $X_i = D_i B(v_i)$ puts $m_k = \sum D_i u_i^k$ in front of $\operatorname{ad}_A^k(B)$, and $[B(v_i), B(v_j)] = (v_j - v_i)[B, [A, B]] + O(V^2)$ puts $\frac12 q V$ in front of $[B, [A, B]]$.`,
      detail: r`Check the commutator $[B(v_i), B(v_j)]$ to leading order in $V$: since $[B, B] = 0$,
$$[B + v_i[A, B],\; B + v_j[A, B]] = v_j[B, [A, B]] + v_i[[A, B], B] = (v_j - v_i)[B, [A, B]].$$

**Warm-up — 2 dividends (Bos & Vandermark, 2002):** place $d_0$ at $u = 0$ and $d_1$ at $u = 1$. Matching the first two brackets $B$ ($m_0$) and $[A, B]$ ($m_1$) gives
$$d_1 = m_1 = \sum_{i=1}^n D_i u_i, \qquad d_0 = m_0 - m_1 = \sum_{i=1}^n D_i(1 - u_i).$$
This yields the classic closed-form approximation $\operatorname{BS}(S_0 - d_0, K + d_1, V)$ — exact to $O(DV)$, but it misses both $[A, [A, B]]$ (giving $m_1$ instead of $m_2$) and $[B, [A, B]]$ (giving $m_1(m_0 - m_1)$ instead of $q$).`,
      concepts: ['series', 'calculus'],
    },
    {
      title: 'Three dividends (start, middle, end) match four BCH brackets',
      claim: r`Approximate $\mathcal{P}$ by three dividends — $d_0$ at $0$, $d_m$ at an interior time $\tau V$, and $d_1$ at $V$:
$$\tilde{\mathcal{P}} = e^{d_0 B}\,e^{\tau V A}\,e^{d_m B}\,e^{(1 - \tau) V A}\,e^{d_1 B}.$$
Matching $m_0, m_1, m_2, m_3$ (every linear-in-$D$ bracket through $\operatorname{ad}_A^3(B)$) solves uniquely for
$$\tau = \frac{m_2 - m_3}{m_1 - m_2}, \qquad d_m = \frac{m_1 - m_2}{\tau(1 - \tau)}, \qquad d_1 = \frac{m_2 - \tau m_1}{1 - \tau}, \qquad d_0 = m_0 - d_m - d_1.$$`,
      why: r`The three dividends have moments $d_0 + d_m + d_1 = m_0$ and $d_m \tau^k + d_1 = m_k$ for $k = 1, 2, 3$. Subtracting $k = 2$ from $k = 1$ gives $d_m\tau(1 - \tau) = m_1 - m_2$, and subtracting $k = 3$ from $k = 2$ gives $d_m\tau^2(1 - \tau) = m_2 - m_3$. Dividing the two equations immediately yields $\tau = (m_2 - m_3)/(m_1 - m_2)$.`,
      detail: r`Walk through the back-substitution (when $m_1 \gt m_2$, i.e. at least one dividend has $0 \lt u_i \lt 1$):
1. From $d_m\tau(1 - \tau) = m_1 - m_2$ and $d_m\tau^2(1 - \tau) = m_2 - m_3$, divide to get $\tau = \frac{m_2 - m_3}{m_1 - m_2}$.
2. Plug $\tau$ back in to get $d_m = \frac{m_1 - m_2}{\tau(1 - \tau)}$.
3. Then $d_1 = m_1 - \tau d_m = m_1 - \frac{m_1 - m_2}{1 - \tau} = \frac{m_2 - \tau m_1}{1 - \tau}$, and $d_0 = m_0 - d_m - d_1$.

(If all dividends already sit at $u_i \in \{0, 1\}$, then $m_1 = m_2$ and $d_m = 0$ is exact.)

**Sanity check ($n = 1$ dividend $D$ at $u \in (0, 1)$):** $m_k = D u^k$, so $\tau = \frac{Du^2(1 - u)}{Du(1 - u)} = u$, $d_m = D$, and $d_0 = d_1 = 0$: it recovers the exact single dividend! (This is 3-point Gauss–Lobatto quadrature on $[0, 1]$ with endpoints $0, 1$ and one free interior node $\tau$.)`,
      concepts: ['calculus'],
      check: {
        prompt: r`Why shouldn't we just fix the middle dividend at the midpoint $\tau = \frac12$ and match only $(m_0, m_1, m_2)$?`,
        options: [
          r`For an asymmetric dividend schedule (say all dividends early), forcing $\tau = \frac12$ can make $d_1 = 2m_2 - m_1$ negative`,
          r`Because $\tau = \frac12$ makes $d_m$ infinite`,
          r`Because Black–Scholes cannot integrate at $\tau = \frac12$`,
        ],
        answer: 0,
        explain: r`If all dividends occur before $u = \frac12$, then $m_2 \lt \frac12 m_1$, so fixing $\tau = \frac12$ forces $d_1 = (m_2 - \frac12 m_1)/\frac12 \lt 0$. Letting $\tau$ float to $(m_2 - m_3)/(m_1 - m_2)$ eliminates negative dividends completely.`,
      },
    },
    {
      title: 'Cauchy–Schwarz guarantees 0 < τ < 1 and nonnegative dividends',
      claim: r`For any nonnegative dividends $D_i \ge 0$ with at least one $u_i \in (0, 1)$, the solution satisfies $0 \lt \tau \lt 1$ and $d_0, d_m, d_1 \ge 0$ automatically — and also slashes the $[B, [A, B]]$ error.`,
      why: r`Each positivity condition is a Cauchy–Schwarz inequality: $d_1 \ge 0 \iff m_2^2 \le m_1 m_3$, and $d_0 \ge 0 \iff (m_1 - m_2)^2 \le (m_0 - m_1)(m_2 - m_3)$. Both hold for every nonnegative measure on $[0, 1]$.`,
      detail: r`Verify all four inequalities directly:
1. **$0 \lt \tau \lt 1$:** $m_2 - m_3 = \sum D_i u_i^2(1 - u_i) \gt 0$ and $(m_1 - m_2) - (m_2 - m_3) = \sum D_i u_i(1 - u_i)^2 \gt 0$, so $0 \lt m_2 - m_3 \lt m_1 - m_2$, hence $0 \lt \tau \lt 1$.
2. **$d_m \gt 0$:** since $m_1 - m_2 = \sum D_i u_i(1 - u_i) \gt 0$ and $\tau(1 - \tau) \gt 0$, $d_m \gt 0$.
3. **$d_1 \ge 0$:** $m_2 - \tau m_1 \ge 0 \iff m_2(m_1 - m_2) \ge m_1(m_2 - m_3) \iff m_2^2 \le m_1 m_3$. By Cauchy–Schwarz with weights $w_i = D_i u_i \ge 0$,
$$m_2^2 = \Big(\sum w_i u_i\Big)^2 \le \Big(\sum w_i\Big)\Big(\sum w_i u_i^2\Big) = m_1 m_3.$$
4. **$d_0 \ge 0$:** writing $d_0 = m_0 - m_1 - \frac{m_1 - m_2}{\tau}$, we need $\tau(m_0 - m_1) \ge m_1 - m_2 \iff (m_2 - m_3)(m_0 - m_1) \ge (m_1 - m_2)^2$. By Cauchy–Schwarz with weights $\tilde w_i = D_i(1 - u_i) \ge 0$,
$$(m_1 - m_2)^2 = \Big(\sum \tilde w_i u_i\Big)^2 \le \Big(\sum \tilde w_i\Big)\Big(\sum \tilde w_i u_i^2\Big) = (m_0 - m_1)(m_2 - m_3).$$

**What about the quadratic bracket $[B, [A, B]]$ ($q$)?** For the 3-dividend operator, direct algebra gives
$$Q_{\text{3div}} = d_0 d_m \tau + d_0 d_1 + d_m d_1(1 - \tau) = m_1(m_0 - m_1) - \tau(1 - \tau)\,d_m^2,$$
whereas the exact schedule has $m_1(m_0 - m_1) - q = \sum_{i,j} D_i D_j \min(u_i, u_j)\big(1 - \max(u_i, u_j)\big) \ge 0$. Bos–Vandermark ($d_m = 0$) leaves that entire gap unmatched; inserting $d_m$ removes the bulk of it (and if instead you want to match $q$ identically at a given $\tau$, choosing $d_m = \sqrt{(m_1(m_0 - m_1) - q)/(\tau(1 - \tau))}$ matches $B$, $[A, B]$, and $[B, [A, B]]$ exactly).`,
      concepts: ['cauchyschwarz'],
    },
    {
      title: 'Three dividends price in one 1D Gaussian integral',
      claim: r`Applying $\tilde{\mathcal{P}} = e^{d_0 B}\,e^{\tau V A}\,e^{d_m B}\,e^{(1 - \tau) V A}\,e^{d_1 B}$ to the call payoff $(S - K)^+$ yields
$$\tilde{C}(S_0, K) = \mathbb{E}\!\left[\operatorname{BS}\!\left((S_0 - d_0)\,e^{-\frac12\tau V + \sqrt{\tau V}\,Z} - d_m,\; K + d_1,\; (1 - \tau) V\right)\right], \qquad Z \sim \mathcal{N}(0, 1). \qquad\blacksquare$$`,
      why: r`Read the five operators from right to left. First, $e^{d_1 B}$ shifts the strike to $K + d_1$; next, $e^{(1 - \tau) V A}$ prices that call in closed form by Black–Scholes with variance $(1 - \tau) V$; then $e^{d_m B}$ subtracts $d_m$ from spot; $e^{\tau V A}$ averages over one standard normal $Z$; and finally $e^{d_0 B}$ shifts $S_0$ to $S_0 - d_0$.`,
      detail: r`Follow the payoff $(S - K)^+$ step by step from maturity $V$ back to $0$:
1. $e^{d_1 B}(S - K)^+ = (S - d_1 - K)^+ = \big(S - (K + d_1)\big)^+$.
2. $e^{(1 - \tau) V A}\big(S - (K + d_1)\big)^+ = \operatorname{BS}\big(S,\, K + d_1,\, (1 - \tau) V\big)$ — exact Black–Scholes with no dividends remaining!
3. $e^{d_m B}$ replaces $S$ by $S - d_m$, giving $\operatorname{BS}\big(S - d_m,\, K + d_1,\, (1 - \tau) V\big)$.
4. $e^{\tau V A}$ takes the expectation under one lognormal step $S_{\tau V} = S\,e^{-\frac12\tau V + \sqrt{\tau V}\,Z}$ ($Z \sim \mathcal{N}(0, 1)$).
5. $e^{d_0 B}$ replaces $S$ by $S_0 - d_0$.

That single 1D Gauss–Hermite integral evaluates in microseconds for **any** number $n$ of cash dividends — whether $n = 4$ quarterly dividends or $n = 40$ on a 10-year option. It is still an approximation of the true $n$-dividend price: it matches every linear-in-$D$ bracket through $\operatorname{ad}_A^3(B)$, two more than Bos–Vandermark, but not the higher-order ones.`,
      concepts: ['calculus', 'series'],
      check: {
        prompt: r`Why do three dividends $(0, \tau V, V)$ need only a **1D** integral, whereas $n$ interior dividends need an **$n$-D** integral?`,
        options: [
          r`The end dividend $d_1$ is absorbed into the strike $K + d_1$, the start dividend $d_0$ into spot $S_0 - d_0$, and the second diffusion leg is closed-form Black–Scholes — leaving only the single diffusion leg before $d_m$ to integrate`,
          r`Because three dividends always commute with Black–Scholes diffusion`,
          r`Because $d_m$ is always zero`,
        ],
        answer: 0,
        explain: r`Endpoint dividends at $0$ and $V$ cost zero extra dimensions (they shift $S_0$ and $K$); only interior dividends split the diffusion into separate Gaussian steps. With one interior dividend $d_m$, the post-$d_m$ leg is analytical Black–Scholes and only the pre-$d_m$ leg is integrated.`,
      },
    },
  ],
  takeaway: r`Cash dividends and Black–Scholes diffusion don't commute ($[A, B] = S\partial_S^2$). Baker–Campbell–Hausdorff compresses any $n$-dividend schedule into three guaranteed-nonnegative dividends $(d_0, d_m, d_1)$ at $(0, \tau V, V)$ — turning an $n$-dimensional pricing problem into one 1D integral of Black–Scholes.`,
};
