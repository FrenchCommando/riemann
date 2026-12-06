import { svg, path, text, dot, line } from '../figures.js';

const r = String.raw;

// Exported for tests: Mertens' nonnegative trigonometric polynomial.
export const mertensPoly = (theta) => 3 + 4 * Math.cos(theta) + Math.cos(2 * theta);

// Graph of 3 + 4 cos(theta) + cos(2 theta) = 2(1 + cos theta)^2 on [-pi, pi], touching 0 at +-pi.
const W = 280, H = 140;
const toX = (th) => ((th + Math.PI) / (2 * Math.PI)) * W;
const toY = (v) => H - (v / 8.5) * H;
const pts = [];
for (let i = 0; i <= 120; i++) {
  const th = -Math.PI + (2 * Math.PI * i) / 120;
  pts.push([toX(th), toY(mertensPoly(th))]);
}
const mertensFig = svg('-24 -12 320 185', 'Graph of 3 + 4 cos theta + cos 2 theta = 2(1 + cos theta)^2 from minus pi to pi: it peaks at 8 at theta = 0, touches 0 at plus and minus pi, and never goes negative',
  path(`M0 ${H}H${W}M${W / 2} ${H}V4`, 'f-axis'),
  line(pts, 'f-curve'),
  dot(toX(0), toY(8), 'f-dot2', 3.5),
  dot(toX(-Math.PI), toY(0), 'f-dot', 3),
  dot(toX(Math.PI), toY(0), 'f-dot', 3),
  text(0, H + 15, '−π', 'f-pt'),
  text(W / 2, H + 15, '0', 'f-pt'),
  text(W, H + 15, 'π', 'f-pt'),
  text(W / 2 + 10, toY(8) + 4, '8', 'f-pt f-start'),
  text(W / 2 + 56, 48, '2(1 + cos θ)² ≥ 0', 'f-sm f-acc'));

export default {
  id: 'mertens',
  field: 'Number theory',
  title: r`Mertens' trick: $\zeta(1 + it) \ne 0$`,
  attribution: 'Franz Mertens, 1898 (simplifying Hadamard and de la Vallée Poussin, 1896)',
  statement: r`For every real $t \ne 0$, $\zeta(1 + it) \ne 0$.`,
  figure: {
    svgs: [mertensFig],
    caption: r`The trigonometric identity $3 + 4\cos\theta + \cos 2\theta = 2(1 + \cos\theta)^2 \ge 0$. Because the middle coefficient $4$ beats the first coefficient $3$, a zero at $1 + it$ would overwhelm the pole at $1$.`,
  },
  prereqs: ['complex', 'logarithm', 'series'],
  requiresTheorems: ['vonmangoldt'],
  intro: r`The heart of the Prime Number Theorem is showing that $\zeta(s)$ has no zeros on the edge $\operatorname{Re} s = 1$ of the critical strip. Hadamard and de la Vallée Poussin proved it in 1896; two years later Mertens condensed the entire argument into one trigonometric inequality.`,
  steps: [
    {
      title: 'A nonnegative cosine polynomial',
      claim: r`For every real $\theta$, $\displaystyle 3 + 4\cos\theta + \cos 2\theta = 2(1 + \cos\theta)^2 \ge 0$.`,
      why: r`Use the double-angle identity $\cos 2\theta = 2\cos^2\theta - 1$ and factor the quadratic in $\cos\theta$.`,
      detail: r`Expand the right side:
$$2(1 + \cos\theta)^2 = 2 + 4\cos\theta + 2\cos^2\theta = 2 + 4\cos\theta + (1 + \cos 2\theta) = 3 + 4\cos\theta + \cos 2\theta.$$
Notice the crucial feature of the coefficients $(3, 4, 1)$: the middle coefficient $4$ is **strictly larger** than the constant term $3$. That single gap ($4 \gt 3$) is what powers the contradiction below.`,
      concepts: ['complex'],
      check: {
        prompt: r`Why wouldn't the simpler nonnegative identity $1 + \cos\theta \ge 0$ work here?`,
        options: [
          r`Its coefficients are $(1, 1)$, so a simple zero at $1 + it$ would only cancel the simple pole at $1$, giving a finite nonzero limit instead of $0$`,
          r`Because $1 + \cos\theta$ can be negative`,
          r`Because it has no $\cos 2\theta$ term`,
        ],
        answer: 0,
        explain: r`With $(a_0, a_1) = (1, 1)$, $|\zeta(\sigma)\zeta(\sigma + it)|$ behaves like $(\sigma - 1)^{-1}(\sigma - 1)^1 = O(1)$, which does not contradict $\ge 1$. You need $a_1 \gt a_0$, and adding $\cos 2\theta$ makes $(3, 4, 1)$ nonnegative with $4 \gt 3$.`,
      },
    },
    {
      title: 'Expand Re log ζ(s) as a cosine series',
      claim: r`For real $\sigma \gt 1$ and any real $t$, $\displaystyle \log|\zeta(\sigma + it)| = \operatorname{Re}\log\zeta(\sigma + it) = \sum_{n \ge 2} \frac{\Lambda(n)}{n^\sigma \log n}\,\cos(t\log n)$.`,
      why: r`From Euler's product, $\log\zeta(s) = -\sum_p \log(1 - p^{-s}) = \sum_p \sum_{k \ge 1} \frac{p^{-ks}}{k} = \sum_{n \ge 2} \frac{\Lambda(n)}{n^s \log n}$. Taking real parts replaces $n^{-it} = e^{-it\log n}$ by $\cos(t\log n)$.`,
      detail: r`Check the coefficient of $n^{-s}$ when $n = p^k$: $\Lambda(p^k) = \log p$ and $\log(p^k) = k\log p$, so
$$\frac{\Lambda(p^k)}{\log(p^k)} = \frac{\log p}{k\log p} = \frac{1}{k}.$$
For $n$ not a prime power, $\Lambda(n) = 0$. Thus $\log\zeta(s) = \sum_{n \ge 2} \frac{\Lambda(n)}{n^s\log n}$ converges absolutely for $\operatorname{Re} s \gt 1$. Writing $n^{-\sigma - it} = n^{-\sigma}(\cos(t\log n) - i\sin(t\log n))$ and taking the real part gives the formula.`,
      concepts: ['logarithm', 'series', 'complex'],
    },
    {
      title: 'Combine σ, σ + it, and σ + 2it',
      claim: r`For every $\sigma \gt 1$ and real $t$, $\displaystyle |\zeta(\sigma)|^3\,|\zeta(\sigma + it)|^4\,|\zeta(\sigma + 2it)| \ge 1$.`,
      why: r`Take the logarithm of the left side: by Step 2, it is $\sum_{n \ge 2} \frac{\Lambda(n)}{n^\sigma\log n}\,\big(3 + 4\cos(t\log n) + \cos(2t\log n)\big)$. Every factor in every term is $\ge 0$, so the sum is $\ge 0$; exponentiating gives $\ge 1$.`,
      detail: r`Compute the log directly:
$$\log\Big(|\zeta(\sigma)|^3 |\zeta(\sigma + it)|^4 |\zeta(\sigma + 2it)|\Big) = \sum_{n \ge 2} \frac{\Lambda(n)}{n^\sigma \log n}\,\Big(3 + 4\cos(t\log n) + \cos(2t\log n)\Big).$$
Every $\Lambda(n) \ge 0$, $n^\sigma \log n \gt 0$, and $3 + 4\cos\theta + \cos 2\theta = 2(1 + \cos\theta)^2 \ge 0$ with $\theta = t\log n$. A sum of nonnegative numbers is $\ge 0$, and $e^{\ge 0} \ge 1$.`,
      concepts: ['logarithm', 'series'],
    },
    {
      title: 'Send σ → 1⁺ for a contradiction',
      claim: r`If $\zeta(1 + it) = 0$ for some $t \ne 0$, then $|\zeta(\sigma)|^3\,|\zeta(\sigma + it)|^4\,|\zeta(\sigma + 2it)| \to 0$ as $\sigma \to 1^+$, contradicting Step 3. $\qquad\blacksquare$`,
      why: r`As $\sigma \to 1^+$, the simple pole at $1$ gives $|\zeta(\sigma)| = O((\sigma - 1)^{-1})$, a zero at $1 + it$ gives $|\zeta(\sigma + it)| = O(\sigma - 1)$, and $\zeta$ is analytic at $1 + 2it$ (since $2t \ne 0$) so $|\zeta(\sigma + 2it)| = O(1)$. Multiplying gives $O\big((\sigma - 1)^{-3}(\sigma - 1)^4\big) = O(\sigma - 1) \to 0$.`,
      detail: r`Check all three factors as $\sigma \to 1^+$ (using the analytic continuation of $\zeta$ from the Theta subpath):
- $\zeta(\sigma) = \frac{1}{\sigma - 1} + O(1)$, so $|\zeta(\sigma)|^3 \le C_1 (\sigma - 1)^{-3}$.
- If $\zeta(1 + it) = 0$, analyticity at $1 + it$ gives $\zeta(\sigma + it) = (\sigma - 1)\zeta'(1 + it) + O((\sigma - 1)^2)$, so $|\zeta(\sigma + it)|^4 \le C_2 (\sigma - 1)^4$.
- Since $t \ne 0$, $1 + 2it \ne 1$, so $\zeta$ is analytic at $1 + 2it$ and $|\zeta(\sigma + 2it)| \le C_3$ near $\sigma = 1$.

Therefore
$$1 \le |\zeta(\sigma)|^3\,|\zeta(\sigma + it)|^4\,|\zeta(\sigma + 2it)| \le C_1 C_2 C_3\,(\sigma - 1) \longrightarrow 0 \quad\text{as } \sigma \to 1^+.$$
Contradiction! So $\zeta(1 + it) \ne 0$ for every $t \ne 0$.`,
      concepts: ['complex', 'contradiction'],
      check: {
        prompt: r`Where did we use $t \ne 0$ in the final step?`,
        options: [
          r`To ensure $1 + 2it \ne 1$, so that $|\zeta(\sigma + 2it)|$ stays bounded as $\sigma \to 1^+$`,
          r`Because $\cos 0 = 0$`,
          r`Because $\zeta(1) = 0$`,
        ],
        answer: 0,
        explain: r`If $t = 0$, then $1 + 2it = 1$ is also the pole, and all three factors blow up. For $t \ne 0$, $1 + 2it$ is away from the pole, so $|\zeta(\sigma + 2it)| = O(1)$.`,
      },
    },
    {
      title: 'What this unlocks — and why RH is harder',
      claim: r`A quantitative version of the same $3 + 4\cos\theta + \cos 2\theta$ inequality pushes zeros slightly inside the strip ($\operatorname{Re} s \lt 1 - \frac{c}{\log(|t| + 2)}$), which proves the Prime Number Theorem — but cannot reach $\operatorname{Re} s = \frac12$.`,
      why: r`The trick leans on the pole of $\zeta$ at $s = 1$: it compares a hypothetical zero at $1 + it$ directly against the pole at $1$. Move to $\operatorname{Re} s = 0.99$ and the pole at $1$ is no longer right next to you, so the local comparison loses its leverage.`,
      detail: r`de la Vallée Poussin (1899) turned this exact inequality into the classical **zero-free region** $\operatorname{Re} s \ge 1 - \frac{c}{\log(|t| + 2)}$, giving the error term $\psi(x) = x + O\big(x\,e^{-c'\sqrt{\log x}}\big)$ in the Prime Number Theorem.

Over 125 years later, the best classical zero-free regions still clung to the line $\operatorname{Re} s = 1$. Breaking all the way to $\operatorname{Re} s = \frac12$ required completely different tools — like the inert-prime one-sided bounds and iterated theta lifts of the November 2026 proof.`,
      concepts: ['complex', 'logarithm'],
    },
  ],
  takeaway: r`One elementary identity — $3 + 4\cos\theta + \cos 2\theta = 2(1 + \cos\theta)^2 \ge 0$ — forces $|\zeta(\sigma)|^3|\zeta(\sigma+it)|^4|\zeta(\sigma+2it)| \ge 1$, making any zero at $1 + it$ impossible because $4 \gt 3$.`,
};
