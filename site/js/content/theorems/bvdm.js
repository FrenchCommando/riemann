import { svg, path, text, dot, line } from '../figures.js';

const r = String.raw;

// Exported for tests: Bos-Vandermark split and exact second moment E[S_T^2] for n cash dividends.
export function bvdmSplit(divs) {
  let d0 = 0, d1 = 0;
  for (const { u, d } of divs) {
    d0 += d * (1 - u);
    d1 += d * u;
  }
  return { d0, d1 };
}
export function exactSecondMoment(S0, V, divs) {
  let lin = 0, quad = 0;
  for (let i = 0; i < divs.length; i++) {
    lin += divs[i].d * Math.exp(V * (1 - divs[i].u));
    for (let j = 0; j < divs.length; j++) {
      quad += divs[i].d * divs[j].d * Math.exp(V * (1 - Math.max(divs[i].u, divs[j].u)));
    }
  }
  return Math.exp(V) * S0 * S0 - 2 * S0 * lin + quad;
}

// Diagram of Bos-Vandermark linear split weights: (1 - u) to spot d0, u to strike d1,
// highlighting an ex-date at u = 0.35 splitting 65% to spot and 35% to strike.
const W = 260, H = 140;
const toX = (u) => u * W;
const toY = (w) => H - w * H;
const u0 = 0.35;
const bvdmFig = svg('-32 -18 322 194', 'Graph of Bos-Vandermark dividend weights versus normalized time u from 0 to 1: the spot weight 1 minus u drops linearly from 1 to 0, while the strike weight u rises linearly from 0 to 1, crossing at u = 0.5',
  path(`M0 ${H}H${W}M0 ${H}V0`, 'f-axis'),
  line([[toX(0), toY(1)], [toX(1), toY(0)]], 'f-curve'),
  line([[toX(0), toY(0)], [toX(1), toY(1)]], 'f-vec'),
  path(`M${toX(u0).toFixed(1)} ${H}V${toY(1 - u0).toFixed(1)}`, 'f-alt'),
  dot(toX(u0), toY(1 - u0), 'f-dot2', 4),
  dot(toX(u0), toY(u0), 'f-dot', 4),
  text(toX(u0) + 10, toY(1 - u0) - 8, '65% → spot d₀', 'f-pt f-start'),
  text(toX(u0) + 10, toY(u0) + 16, '35% → strike d₁', 'f-pt f-start'),
  text(0, H + 16, 'u = 0', 'f-pt'),
  text(toX(u0), H + 16, '0.35', 'f-sm f-acc'),
  text(W, H + 16, 'u = 1', 'f-pt'),
  text(-10, toY(1) + 4, '1', 'f-pt f-end'),
  text(22, -4, '1 − u (near)', 'f-pt f-start'),
  text(W - 10, -4, 'u (far)', 'f-pt f-end'));

export default {
  id: 'bvdm',
  field: 'Analysis',
  title: 'Bos–Vandermark: splitting cash dividends',
  attribution: 'Michael Bos & Stephen Vandermark, Risk Magazine (2002)',
  statement: r`For $n$ discounted cash dividends $D_1, \dots, D_n$ paid at variance fractions $u_i = v_i / V \in [0, 1]$, split each dividend linearly between start and end:
$$d_0 = \sum_{i=1}^n D_i(1 - u_i), \qquad d_1 = \sum_{i=1}^n D_i u_i.$$
Then $C_{\text{BVDM}}(S_0, K) = \operatorname{BS}(S_0 - d_0,\, K + d_1,\, V)$ matches both the exact forward and the first-order terminal variance, and stays continuous across every ex-dividend date.`,
  figure: {
    svgs: [bvdmFig],
    caption: r`Bos–Vandermark splits a dividend at time $u = v/V$ linearly: fraction $1 - u$ comes off spot $S_0$ (reducing diffusing variance) and fraction $u$ goes onto strike $K$. As an ex-date approaches ($u \to 0^+$), $100\%$ of it migrates into spot.`,
  },
  prereqs: ['calculus', 'series'],
  requiresTheorems: ['blackscholes'],
  intro: r`Once fixed cash dividends break exact Black–Scholes, what is the best **zero-integral** closed-form fix? Subtracting all dividends from spot (**escrowed**) underprices volatility; adding them all to the strike (**forward shift**) overprices it. In 2002 Bos and Vandermark showed that splitting each dividend linearly by its timing $u_i = v_i / V$ matches the exact first-order variance — and removes the price jump across ex-dividend dates.`,
  steps: [
    {
      title: 'Two naive extremes bracket the true price',
      claim: r`For a single cash dividend $D$ at time $u \in (0, 1)$, the **escrowed** model $\operatorname{BS}(S_0 - D, K, V)$ understates terminal variance, while the **strike-shifted** model $\operatorname{BS}(S_0, K + D, V)$ overstates it.`,
      why: r`Before the ex-date ($0$ to $uV$), the full stock $S_0$ diffuses; after the ex-date ($uV$ to $V$), only the smaller post-dividend stock $S_{uV} - D$ diffuses. Escrowing removes $D$ too early (killing diffusion on $D$ during $[0, uV]$); shifting the strike removes $D$ too late (leaving diffusion on $D$ during $[uV, V]$).`,
      detail: r`Write the terminal stock price under the three models (with independent lognormal multipliers $M_1, M_2$ of variances $uV$ and $(1 - u)V$, $\mathbb{E}[M_k] = 1$, $M = M_1 M_2$):
- **Escrowed ($u = 0$):** $S_T^{\text{esc}} = (S_0 - D) M_1 M_2 = S_0 M - D M_1 M_2$.
- **Exact ($u \in (0, 1)$):** $S_T = (S_0 M_1 - D) M_2 = S_0 M - D M_2$.
- **Strike-shifted ($u = 1$):** $S_T^{\text{end}} = S_0 M_1 M_2 - D = S_0 M - D$.

All three have the exact same mean $\mathbb{E}[S_T] = S_0 - D$, yet different variances: $M_2$ has variance $e^{(1-u)V} - 1$, strictly between $e^V - 1$ (escrowed) and $0$ (strike-shifted).`,
      concepts: ['calculus'],
      check: {
        prompt: r`Why does the escrowed-dividend model $\operatorname{BS}(S_0 - D, K, V)$ **underprice** an option when the dividend is paid near expiry ($u \approx 1$)?`,
        options: [
          r`It removes $D$ from the diffusing stock at $t = 0$, even though the full stock $S_0$ actually diffuses for almost the entire life of the option`,
          r`Because it uses the wrong forward price`,
          r`Because it adds $D$ to the strike`,
        ],
        answer: 0,
        explain: r`Both models have the same forward $S_0 - D$, but escrowing treats $D$ as riskless cash from $t = 0$ onward, artificially shrinking the stock's volatility.`,
      },
    },
    {
      title: 'Exact first and second moments of S_T for n dividends',
      claim: r`For $n$ cash dividends $D_i$ at variance times $v_i = u_i V$, the terminal stock has exact mean $\mathbb{E}[S_T] = S_0 - \sum D_i$ and exact second moment
$$\mathbb{E}[S_T^2] = e^V S_0^2 - 2 S_0 \sum_{i=1}^n D_i e^{V - v_i} + \sum_{i,j=1}^n D_i D_j e^{V - \max(v_i, v_j)}.$$`,
      why: r`Recall $A = \frac12 S^2 \partial_{SS}$ acts diagonally on monomials: $A(1) = A(S) = 0$ and $A(S^2) = S^2$, so $e^{\Delta v\, A}(S^2) = e^{\Delta v} S^2$, while $e^{D B}(S^2) = (S - D)^2$. Stepping backward across each ex-date multiplies every $S^2$ term by $e^{\Delta v}$ and leaves $S$ and constants unchanged.`,
      detail: r`Verify the backward induction step on $\mathcal{P}(S^2) = \mathbb{E}[S_T^2]$:
- At $v = V$, start with $S^2$.
- Diffuse backward over $(v_n, V]$: $e^{V - v_n} S^2$.
- Apply $e^{D_n B}$ ($S \mapsto S - D_n$): $e^{V - v_n}(S^2 - 2 D_n S + D_n^2)$.
- Diffuse backward over $(v_{n-1}, v_n]$: only $S^2$ picks up $e^{v_n - v_{n-1}}$, giving $e^{V - v_{n-1}} S^2 - 2 D_n e^{V - v_n} S + D_n^2 e^{V - v_n}$.
- Apply $e^{D_{n-1} B}$: the $S^2$ term contributes $-2 D_{n-1} e^{V - v_{n-1}} S + D_{n-1}^2 e^{V - v_{n-1}}$, and the $-2 D_n e^{V - v_n} S$ term contributes $+2 D_{n-1} D_n e^{V - v_n}$!

Repeating back to $v = 0$ yields the exact formula above. Expanding $e^{V - v_i} = 1 + V(1 - u_i) + O(V^2)$ gives the variance to leading order in $(D, V)$:
$$\operatorname{Var}(S_T) = \mathbb{E}[S_T^2] - \mathbb{E}[S_T]^2 = V S_0^2 - 2 V S_0 \sum_{i=1}^n D_i(1 - u_i) + O(D V^2, D^2 V).$$`,
      concepts: ['series', 'calculus'],
    },
    {
      title: 'Match mean and first-order variance with two endpoint dividends',
      claim: r`A two-endpoint schedule ($d_0$ at $u = 0$, $d_1$ at $u = 1$) gives $\tilde S_T = (S_0 - d_0) M - d_1$, which matches both $\mathbb{E}[S_T]$ and the $O(DV)$ term of $\operatorname{Var}(S_T)$ if and only if
$$d_0 = \sum_{i=1}^n D_i(1 - u_i), \qquad d_1 = \sum_{i=1}^n D_i u_i.$$`,
      why: r`For $\tilde S_T = (S_0 - d_0) M - d_1$, $\mathbb{E}[\tilde S_T] = S_0 - (d_0 + d_1)$ and $\operatorname{Var}(\tilde S_T) = (e^V - 1)(S_0 - d_0)^2 = V S_0^2 - 2 V S_0 d_0 + O(V^2, d_0^2 V)$. Equating coefficients of $1$ and $-2VS_0$ forces $d_0 + d_1 = \sum D_i$ and $d_0 = \sum D_i(1 - u_i)$.`,
      detail: r`Check the pricing formula immediately:
$$\mathbb{E}\big[(\tilde S_T - K)^+\big] = \mathbb{E}\Big[\big((S_0 - d_0) M - (K + d_1)\big)^+\Big] = \operatorname{BS}\big(S_0 - d_0,\; K + d_1,\; V\big).$$
So Bos–Vandermark costs **zero** numerical integration — it is literally one Black–Scholes call with spot lowered by the "near" dividends $d_0$ and strike raised by the "far" dividends $d_1$!

Notice the operator interpretation too: in Baker–Campbell–Hausdorff language, matching $d_0 + d_1 = m_0$ matches $B$ and matching $d_1 = m_1$ matches the first Lie bracket $[A, B] = S\partial_S^2$.`,
      concepts: ['calculus', 'series'],
    },
    {
      title: 'Why Bos–Vandermark never jumps across an ex-dividend date',
      claim: r`As time approaches an ex-dividend date $t_1$ ($u_1 \to 0^+$), $d_0 \to D_1 + \sum_{i \ge 2} D_i(1 - u_i)$ and $d_1 \to \sum_{i \ge 2} D_i u_i$. When $S$ drops by $D_1$ at $t_1$, both $S - d_0$ and $K + d_1$ remain **continuous**.`,
      why: r`Just before $t_1$, $u_1 = 0^+$, so $100\%$ of $D_1$ sits in $d_0$ and $0\%$ sits in $d_1$. Just after $t_1$, $S$ drops by $D_1$ while $D_1$ drops out of $d_0$: $(S - D_1) - (d_0 - D_1) = S - d_0$ is unchanged!`,
      detail: r`This continuity is a huge practical win over naive strike-shift or volatility-adjustment heuristics:
- In the pure strike-shift model $\operatorname{BS}(S, K + D_1, V)$, just before $t_1$ the option is priced at $(S, K + D_1)$, while just after $t_1$ it suddenly switches to $(S - D_1, K)$ — causing a spurious jump in option value (and an artificial arbitrage signal!) at the exact instant the stock goes ex-dividend.
- In Bos–Vandermark, the linear weight $1 - u_1$ smoothly carries $D_1$ from strike to spot as $t \to t_1^-$, so the price, delta, and gamma stay continuous across every ex-date.`,
      concepts: ['calculus'],
      check: {
        prompt: r`In Bos–Vandermark, what happens to a dividend $D_1$'s split $(D_1(1 - u_1),\, D_1 u_1)$ on the morning right before it goes ex-dividend ($u_1 \to 0^+$)?`,
        options: [
          r`$100\%$ of $D_1$ has moved into $d_0$ (spot), so when $S$ drops by $D_1$ at the open, $S - d_0$ doesn't jump`,
          r`$100\%$ of $D_1$ has moved into $d_1$ (strike)`,
          r`It stays split $50/50$ until expiry`,
        ],
        answer: 0,
        explain: r`As $u_1 \to 0^+$, $1 - u_1 \to 1$ and $u_1 \to 0$, so $D_1$ smoothly becomes purely escrowed just before it is paid, cancelling the spot drop $S \mapsto S - D_1$ cleanly.`,
      },
    },
    {
      title: 'Where Bos–Vandermark loses accuracy — setting up BCH',
      claim: r`Bos–Vandermark leaves two systematic errors: at $O(DV^2)$ it replaces $m_2 = \sum D_i u_i^2$ by $m_1$, and at $O(D^2 V)$ it replaces $q = \sum_{i \lt j} D_i D_j(u_j - u_i)$ by $d_0 d_1 = m_1(m_0 - m_1)$. $\qquad\blacksquare$`,
      why: r`Expand the exact second moment from Step 2 to the next order: the $O(S_0 D V^2)$ term depends on $m_2 = \sum D_i u_i^2$, and the $O(D^2 V)$ term depends on $\sum_{i,j} D_i D_j \max(u_i, u_j) = m_0 m_1 + q$. With only two endpoints ($u = 0$ and $u = 1$), $u^2 = u$ identically, so BVDM cannot tell a mid-life dividend ($u = \frac12$) apart from a $50/50$ split at $(0, 1)$!`,
      detail: r`Check a single dividend $D$ at the midpoint $u = \frac12$:
- Exact: $m_0 = D$, $m_1 = \frac12 D$, $m_2 = \frac14 D$, $q = 0$.
- BVDM ($d_0 = d_1 = \frac12 D$): $m_0 = D$, $m_1 = \frac12 D$, but $m_2^{\text{BVDM}} = \frac12 D$ (double!) and $q^{\text{BVDM}} = \frac14 D^2 \ne 0$.

For high volatility, long maturities, or large dividends, those missing higher brackets $[A, [A, B]]$ and $[B, [A, B]]$ create errors of several cents per share and distort the implied volatility smile. Adding just **one** interior dividend at $\tau \in (0, 1)$ via Baker–Campbell–Hausdorff (the next proof!) fixes both — cutting the error by an order of magnitude.`,
      concepts: ['series'],
    },
  ],
  takeaway: r`Splitting each cash dividend linearly into $d_0 = \sum D_i(1 - u_i)$ off spot and $d_1 = \sum D_i u_i$ onto strike matches the exact forward and first-order variance in one Black–Scholes call, with zero jump across ex-dates.`,
};
