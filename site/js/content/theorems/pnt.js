import { svg, path, text, line } from '../figures.js';

const r = String.raw;

// theta(x)/x and pi(x) log(x)/x at x = 10^(k/8), k = 8..48 (x from 10 to 10^6),
// computed with a sieve. The first tends to 1 quickly, the second slowly.
export const thetaRatio = [0.535, 0.793, 0.73, 0.801, 0.813, 0.794, 0.802, 0.878, 0.837, 0.878, 0.883, 0.91, 0.931, 0.936, 0.922, 0.95, 0.956, 0.976, 0.972, 0.974, 0.968, 0.981, 0.98, 0.982, 0.99, 0.991, 0.991, 0.993, 0.992, 0.994, 0.995, 0.996, 0.997, 0.997, 0.996, 0.997, 0.997, 0.998, 0.998, 0.998, 0.998];
export const piRatio = [0.921, 1.184, 1.124, 1.192, 1.191, 1.157, 1.15, 1.209, 1.151, 1.177, 1.164, 1.177, 1.184, 1.175, 1.149, 1.165, 1.161, 1.171, 1.157, 1.15, 1.137, 1.142, 1.135, 1.13, 1.132, 1.128, 1.123, 1.12, 1.114, 1.113, 1.109, 1.107, 1.104, 1.101, 1.097, 1.096, 1.093, 1.091, 1.089, 1.087, 1.084];
const X0 = 30, W = 280, Y = (v) => 160 - (v - 0.5) * 180;
const pts = (vals) => vals.map((v, i) => [X0 + (W * i) / (vals.length - 1), Y(v)]);
const ratios = svg('0 0 340 200', 'Two curves against x from 10 to one million on a log scale: theta of x over x rises from about 0.5 to 0.998, and pi of x times log x over x falls slowly from about 1.2 to 1.08. A dashed line at 1 marks the limit both tend to',
  path(`M${X0} ${Y(1)}H${X0 + W}`, 'f-alt'),
  path(`M${X0} 170H${X0 + W}M${X0} 170V10`, 'f-axis'),
  line(pts(thetaRatio), 'f-c0'),
  line(pts(piRatio), 'f-c2'),
  text(X0 - 6, Y(1) + 4, '1', 'f-pt'),
  text(X0 - 6, Y(0.5) + 4, '½', 'f-pt'),
  ...[1, 2, 3, 4, 5, 6].map((k) => text(X0 + (W * (k - 1)) / 5, 186, `10${'⁰¹²³⁴⁵⁶'[k]}`, 'f-pt')),
  text(X0 + W - 4, Y(0.998) + 18, 'θ(x)/x', 'f-sm f-acc'),
  text(X0 + W - 30, Y(1.084) - 10, 'π(x) log x / x', 'f-sm'));

export default {
  id: 'pnt',
  field: 'Number theory',
  title: r`The Prime Number Theorem: $\pi(x) \sim x / \log x$`,
  attribution: 'Hadamard and de la Vallée Poussin, 1896; this proof is D. J. Newman\'s, 1980, in Zagier\'s version, 1997',
  statement: r`$\displaystyle \lim_{x \to \infty} \frac{\pi(x)}{x/\log x} = 1.$ Equivalently, $\theta(x) = \sum_{p \le x}\log p$ satisfies $\theta(x) \sim x$.`,
  figure: {
    svgs: [ratios],
    caption: r`From $x = 10$ to $10^6$: $\theta(x)/x$ (thick, rising) is already $0.998$, while $\pi(x)\log x/x$ (thin, falling) is still $1.084$, creeping down like $1 + \frac{1}{\log x}$. The theorem says both tend to $1$. This is why the proof works with $\theta$ and converts at the end.`,
  },
  prereqs: ['complex', 'calculus', 'logarithm', 'series'],
  requiresTheorems: ['bertrand', 'mertens'],
  intro: r`Chebyshev showed $\pi(x)$ is within constant factors of $x/\log x$; Bertrand's postulate came out of the same method. Closing the gap took complex analysis: no zeros of $\zeta$ on the line $\operatorname{Re} s = 1$ (Mertens' trick) plus a **Tauberian theorem** that turns this into the asymptotic. Newman found a Tauberian argument short enough to fit on a page, using only Cauchy's integral formula. With his idea the whole proof is seven steps.`,
  steps: [
    {
      title: 'ζ(s) − 1/(s − 1) continues to Re s > 0',
      claim: r`$\zeta(s) - \dfrac{1}{s-1}$, defined for $\operatorname{Re} s \gt 1$, extends to a holomorphic function on $\operatorname{Re} s \gt 0$.`,
      why: r`$\frac{1}{s-1} = \int_1^\infty x^{-s}\,dx$, so $\zeta(s) - \frac{1}{s-1} = \sum_{n \ge 1}\int_n^{n+1}(n^{-s} - x^{-s})\,dx$. Each term is holomorphic and at most $\frac{|s|}{n^{\operatorname{Re} s + 1}}$, so the series converges uniformly on compact subsets of $\operatorname{Re} s \gt 0$.`,
      detail: r`The bound: for $n \le x \le n + 1$, $\ |n^{-s} - x^{-s}| = \big|s\int_n^x u^{-s-1}\,du\big| \le |s|\,n^{-\operatorname{Re}s - 1}$. With $\sigma = \operatorname{Re} s \gt 0$, $\sum_n n^{-\sigma-1}$ converges.

A uniformly convergent series of holomorphic functions is holomorphic (Weierstrass). So $\zeta$ itself is meromorphic on $\operatorname{Re} s \gt 0$ with a single simple pole, at $s = 1$, residue $1$.`,
      concepts: ['complex', 'calculus'],
    },
    {
      title: 'θ(x) is at most a constant times x',
      claim: r`$\theta(x) = \sum_{p \le x}\log p \le x\log 4$ for all $x \ge 1$.`,
      why: r`This is the lemma from Bertrand's postulate, $\prod_{p \le x} p \le 4^{x}$, with logarithms taken.`,
      detail: r`Recall the reason: the primes in $(m + 1, 2m + 1]$ all divide $\binom{2m+1}{m} \le 4^m$, and induction does the rest.

Only a bound $\theta(x) = O(x)$ is needed: it makes the function in the analytic theorem below bounded. Chebyshev's lower bound plays no role.`,
      concepts: ['binomial', 'logarithm'],
      subpaths: ['bertrand'],
    },
    {
      title: 'Φ(s) − 1/(s − 1) is holomorphic on Re s ≥ 1',
      claim: r`Let $\Phi(s) = \sum_p \frac{\log p}{p^s}$ for $\operatorname{Re} s \gt 1$. Then $\zeta(s) \ne 0$ for $\operatorname{Re} s \ge 1$, and $\Phi(s) - \frac{1}{s - 1}$ extends holomorphically to an open set containing $\operatorname{Re} s \ge 1$.`,
      why: r`From the Euler product, $-\frac{\zeta'}{\zeta}(s) = \sum_p \frac{\log p}{p^s - 1} = \Phi(s) + \sum_p\frac{\log p}{p^s(p^s - 1)}$, and the last sum is holomorphic for $\operatorname{Re} s \gt \frac12$. So $\Phi$ is meromorphic there, with poles only at $s = 1$ (residue $1$, from the pole of $\zeta$) and at zeros of $\zeta$. Mertens' trick excludes zeros on $\operatorname{Re} s = 1$.`,
      detail: r`At a pole of $\zeta$ of order $1$, $-\zeta'/\zeta$ has a simple pole with residue $+1$; at a zero of order $k$, residue $-k$. Since $\zeta \ne 0$ on the closed half-plane $\operatorname{Re} s \ge 1$ (for $\operatorname{Re} s \gt 1$ by the Euler product, on the line by Mertens), the only pole of $\Phi$ there is at $s = 1$, and subtracting $\frac{1}{s-1}$ removes it.

Zeros of $\zeta$ are isolated, so "holomorphic on $\operatorname{Re} s \ge 1$" automatically means holomorphic on a slightly larger open set, which is what the next step needs.`,
      concepts: ['complex', 'logarithm'],
      subpaths: ['mertens', 'vonmangoldt'],
      check: {
        prompt: r`What would go wrong if $\zeta(1 + it_0) = 0$ for some $t_0 \ne 0$?`,
        options: [
          r`$\Phi$ would have a pole at $1 + it_0$, so $\Phi(s) - \frac{1}{s-1}$ wouldn't extend to the closed half-plane and the Tauberian step fails`,
          r`$\zeta$ would have a second pole`,
          r`Nothing: the proof only uses the point $s = 1$`,
        ],
        answer: 0,
        explain: r`A zero of order $k$ gives $\Phi$ a pole with residue $-k$ there. In terms of primes, it would make $\theta(x) - x$ oscillate with amplitude about $x$, and $\theta(x) \sim x$ would be false.`,
      },
    },
    {
      title: "Newman's analytic theorem",
      claim: r`Let $f(t)$, $t \ge 0$, be bounded and locally integrable, and suppose $g(z) = \int_0^\infty f(t)e^{-zt}\,dt$ (holomorphic for $\operatorname{Re} z \gt 0$) extends holomorphically to $\operatorname{Re} z \ge 0$. Then $\int_0^\infty f(t)\,dt$ exists and equals $g(0)$.`,
      why: r`Let $g_T(z) = \int_0^T f(t)e^{-zt}dt$, an entire function. By Cauchy's formula, $g_T(0) - g(0) = \frac{1}{2\pi i}\oint_C (g_T(z) - g(z))\,e^{zT}\big(1 + \frac{z^2}{R^2}\big)\frac{dz}{z}$, over a contour $C$ made of the semicircle $|z| = R$, $\operatorname{Re} z \gt 0$, closed slightly to the left of the imaginary axis. Each piece is at most about $\frac{B}{R}$ for large $T$, where $|f| \le B$.`,
      detail: r`The factor $e^{zT}(1 + z^2/R^2)/z$ is Newman's trick: it has residue $1$ at $0$, and on $|z| = R$ it satisfies $\big|e^{zT}(1 + \frac{z^2}{R^2})\frac1z\big| = e^{T\operatorname{Re}z}\cdot\frac{2|\operatorname{Re} z|}{R^2}$.

- **Right semicircle**, $\operatorname{Re} z \gt 0$: $|g(z) - g_T(z)| = \big|\int_T^\infty f(t)e^{-zt}dt\big| \le \frac{B e^{-T\operatorname{Re} z}}{\operatorname{Re} z}$. Times the bound above and the length $\pi R$, divided by $2\pi$: at most $\frac{B}{R}$.
- **Left part**, $\operatorname{Re} z \lt 0$: treat $g$ and $g_T$ separately. $g_T$ is entire, so its contour can be moved to the left semicircle $|z| = R$, where the same computation gives $\frac{B}{R}$. For $g$: on the fixed left contour, $g$ is bounded, and $e^{zT} \to 0$ as $T \to \infty$ since $\operatorname{Re} z \lt 0$; so that integral tends to $0$.

Hence $\limsup_{T\to\infty}|g_T(0) - g(0)| \le \frac{2B}{R}$ for every $R$: $\int_0^T f \to g(0)$. The holomorphy of $g$ on the closed half-plane is what allows the contour to bend left of the axis.`,
      concepts: ['complex', 'calculus'],
      check: {
        prompt: r`Why does the contour need to go to the **left** of the imaginary axis, which is where $g$ is only known by analytic continuation?`,
        options: [
          r`To enclose $z = 0$ while making $e^{zT}$ small on the left part as $T \to \infty$`,
          r`Because $g$ has a pole at $0$`,
          r`Because Cauchy's formula only works for semicircles`,
        ],
        answer: 0,
        explain: r`$0$ must be inside the contour to pick up $g_T(0) - g(0)$, and on the part with $\operatorname{Re} z \lt 0$ the factor $e^{zT}$ decays. That is why holomorphy on $\operatorname{Re} z \ge 0$, not just $\gt 0$, is the hypothesis, and why $\zeta(1+it) \ne 0$ is needed.`,
      },
    },
    {
      title: 'The integral of (θ(x) − x)/x² converges',
      claim: r`$\displaystyle\int_1^\infty \frac{\theta(x) - x}{x^2}\,dx$ is a convergent integral.`,
      why: r`Apply the analytic theorem to $f(t) = \theta(e^t)e^{-t} - 1$, bounded by step 2. Its Laplace transform is $g(z) = \frac{\Phi(z+1)}{z+1} - \frac1z$, which is holomorphic on $\operatorname{Re} z \ge 0$ by step 3. Substituting $x = e^t$ turns $\int_0^\infty f(t)\,dt$ into the integral above.`,
      detail: r`The transform, by partial summation: for $\operatorname{Re} s \gt 1$,
$$\Phi(s) = \sum_p \frac{\log p}{p^s} = \int_1^\infty x^{-s}\,d\theta(x) = s\int_1^\infty \frac{\theta(x)}{x^{s+1}}\,dx = s\int_0^\infty e^{-st}\theta(e^t)\,dt.$$
With $s = z + 1$: $\int_0^\infty \theta(e^t)e^{-t}e^{-zt}dt = \frac{\Phi(z+1)}{z+1}$, and $\int_0^\infty e^{-zt}dt = \frac1z$. Their difference is $\frac{1}{z+1}\big(\Phi(z+1) - \frac1z\big) - \frac{1}{z+1}$, holomorphic on $\operatorname{Re} z \ge 0$ because $\Phi(s) - \frac{1}{s-1}$ is.

Then $\int_0^\infty f(t)\,dt = \int_0^\infty (\theta(e^t)e^{-t} - 1)\,dt = \int_1^\infty \frac{\theta(x) - x}{x^2}\,dx$, with $x = e^t$, $dt = dx/x$.`,
      concepts: ['calculus', 'series'],
    },
    {
      title: 'θ(x) ~ x',
      claim: r`$\theta(x)/x \to 1$.`,
      why: r`Suppose $\theta(x) \ge \lambda x$ for some $\lambda \gt 1$ and arbitrarily large $x$. Since $\theta$ is increasing, $\int_x^{\lambda x}\frac{\theta(t) - t}{t^2}dt \ge \int_x^{\lambda x}\frac{\lambda x - t}{t^2}\,dt = \int_1^\lambda\frac{\lambda - u}{u^2}\,du$, a fixed positive number. But the tails of a convergent integral tend to $0$. Contradiction; the case $\lambda \lt 1$ is the same on $[\lambda x, x]$.`,
      detail: r`Substitute $t = xu$ to see that $\int_x^{\lambda x}\frac{\lambda x - t}{t^2}dt$ doesn't depend on $x$. It's positive because the integrand is positive for $u \lt \lambda$.

For $\lambda \lt 1$: if $\theta(x) \le \lambda x$, then for $\lambda x \le t \le x$, $\theta(t) \le \theta(x) \le \lambda x$, so $\int_{\lambda x}^x \frac{\theta(t) - t}{t^2}dt \le \int_\lambda^1\frac{\lambda - u}{u^2}du \lt 0$, again a fixed amount.

So for every $\varepsilon \gt 0$, eventually $(1 - \varepsilon)x \lt \theta(x) \lt (1 + \varepsilon)x$. The monotonicity of $\theta$ is the "Tauberian condition": it converts convergence of an average into convergence of the function itself.`,
      concepts: ['calculus'],
      check: {
        prompt: r`Why is it essential that $\theta$ is increasing?`,
        options: [
          r`An integral can converge while the integrand has tall, thin spikes; monotonicity stops $\theta$ from dropping right after a spike`,
          r`It guarantees $\theta(x) \le x\log 4$`,
          r`It makes $\theta$ continuous`,
        ],
        answer: 0,
        explain: r`Convergence of $\int (\theta(x) - x)/x^2$ only says the average error is small. Because $\theta$ can't decrease, a value $\theta(x) \ge \lambda x$ persists across the whole interval $[x, \lambda x]$, forcing a large contribution.`,
      },
    },
    {
      title: 'From θ to π',
      claim: r`$\pi(x) \sim \dfrac{x}{\log x}$. $\blacksquare$`,
      why: r`Upper: $\theta(x) \le \pi(x)\log x$. Lower: for $\varepsilon \gt 0$, $\theta(x) \ge \sum_{x^{1-\varepsilon} \lt p \le x}\log p \ge (1 - \varepsilon)\log x\,\big(\pi(x) - x^{1-\varepsilon}\big)$. Divide by $x$ and use $\theta(x)/x \to 1$; the $x^{1-\varepsilon}\log x / x$ term tends to $0$.`,
      detail: r`Putting the two together:
$$\frac{\theta(x)}{x} \le \frac{\pi(x)\log x}{x} \le \frac{1}{1-\varepsilon}\cdot\frac{\theta(x)}{x} + \frac{\log x}{x^{\varepsilon}}.$$
Let $x \to \infty$, then $\varepsilon \to 0$.

The figure shows why the proof prefers $\theta$: $\pi(x)\log x/x$ approaches $1$ only like $1 + \frac{1}{\log x}$, because $\frac{x}{\log x}$ is a worse approximation to $\pi(x)$ than $\operatorname{Li}(x) = \int_2^x\frac{dt}{\log t}$. The best possible error term in $\theta(x) = x + E(x)$ is what the Riemann Hypothesis is about: $E(x) = O(x^{1/2+\varepsilon})$.`,
      concepts: ['logarithm'],
    },
  ],
  takeaway: r`No zeros of $\zeta$ on $\operatorname{Re} s = 1$ makes the Laplace transform of $\theta(e^t)e^{-t} - 1$ regular up to the axis; Newman's contour turns that into a convergent integral, and monotonicity of $\theta$ turns the integral into $\theta(x) \sim x$.`,
};
