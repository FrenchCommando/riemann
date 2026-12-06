import { svg, rect, path, text, line } from '../figures.js';

const r = String.raw;

// Exported for tests: verify Abel summation identity sum_{n<=N} a_n f(n) = A(N) f(N) - int_1^N A(t) f'(t) dt.
export function abelCheck(a, f) {
  const N = a.length; // 1-indexed via a[n - 1]
  let lhs = 0, partial = 0, integral = 0;
  for (let n = 1; n <= N; n++) {
    lhs += a[n - 1] * f(n);
    partial += a[n - 1];
    if (n < N) integral += partial * (f(n + 1) - f(n));
  }
  const rhs = partial * f(N) - integral;
  return { lhs, rhs, diff: Math.abs(lhs - rhs) };
}

// Staircase A(t) = psi(t) vs smooth weight f(t): visualising partial summation
// sum a_n f(n) = A(X) f(X) - int_1^X A(t) f'(t) dt.
const W = 270, H = 150;
const steps = [
  [1, 0], [2, 0.69], [3, 1.79], [4, 2.48], [5, 4.09], [7, 6.04], [8, 6.73], [9, 7.83], [11, 10.23], [13, 12.8],
];
const toX = (t) => ((t - 1) / 13) * W;
const toY = (v) => H - (v / 14) * H;
const stair = [];
for (let i = 0; i < steps.length; i++) {
  const [t, v] = steps[i];
  const prevV = i === 0 ? 0 : steps[i - 1][1];
  if (i > 0) stair.push([toX(t), toY(prevV)]);
  stair.push([toX(t), toY(v)]);
}
stair.push([toX(14), toY(steps[steps.length - 1][1])]);
const diag = [[toX(1), toY(1)], [toX(14), toY(14)]];
const vonKochFig = svg('-26 -14 322 198', 'The Chebyshev staircase psi(x) jumping by log p at each prime power against the smooth line y = x: partial summation converts the discrete sum over primes into an integral of psi(t) minus t',
  rect(toX(1), toY(12.8), toX(14) - toX(1), H - toY(12.8), 'f-strip'),
  path(`M0 ${H}H${W}M0 ${H}V4`, 'f-axis'),
  line(diag, 'f-alt'),
  line(stair, 'f-curve'),
  text(toX(10.5), toY(12.2), 'y = x', 'f-pt'),
  text(toX(11.6), toY(8.2), 'ψ(x)', 'f-sm f-acc'),
  text(W - 8, H + 16, 'x', 'f-pt'),
  text(toX(5), H + 16, '5', 'f-pt'),
  text(toX(11), H + 16, '11', 'f-pt'));

export default {
  id: 'vonkoch',
  field: 'Number theory',
  title: 'Partial summation: ψ(x), π(x) and zero-free regions',
  attribution: 'Niels Henrik Abel, 1826 (summation by parts); Helge von Koch, 1901',
  statement: r`If $\psi(x) = x + O(x^\theta \log^2 x)$ for some $\theta \in [\frac12, 1)$, then (1) $\zeta(s)$ has no zeros with $\operatorname{Re} s \gt \theta$, and (2) $\pi(x) = \operatorname{Li}(x) + O(x^\theta \log x)$ — so RH ($\theta = \frac12$) yields $\pi(x) = \operatorname{Li}(x) + O(\sqrt x\,\log x)$.`,
  figure: {
    svgs: [vonKochFig],
    caption: r`The staircase $\psi(x) = \sum_{n \le x}\Lambda(n)$ hugs the line $y = x$. Partial summation turns any bound on the gap $E(x) = \psi(x) - x$ directly into both a zero-free half-plane for $\zeta(s)$ and a bound on $\pi(x) - \operatorname{Li}(x)$.`,
  },
  prereqs: ['calculus', 'complex', 'logarithm', 'series'],
  requiresTheorems: ['vonmangoldt'],
  intro: r`Step 4 of the Riemann Hypothesis roadmap states von Koch's equivalence: $\psi(x) = x + O(\sqrt x\,\log^2 x)$ rules out zeros with $\operatorname{Re} s \gt \frac12$ and implies $\pi(x) = \operatorname{Li}(x) + O(\sqrt x\,\log x)$. Both deductions run on a single elementary tool — **Abel's summation by parts**, the discrete twin of integration by parts.`,
  steps: [
    {
      title: 'Abel summation turns a sum into an integral',
      claim: r`For any sequence $a_1, a_2, \dots$ with partial sums $A(x) = \sum_{n \le x} a_n$ and any continuously differentiable function $f$ on $[1, X]$,
$$\sum_{n \le X} a_n f(n) = A(X)\,f(X) - \int_1^X A(t)\,f'(t)\,dt.$$`,
      why: r`Write $a_n = A(n) - A(n - 1)$ and rearrange the telescoping sum: each difference $f(n + 1) - f(n)$ equals $\int_n^{n+1} f'(t)\,dt$, and $A(t) = A(n)$ is constant on $[n, n + 1)$.`,
      detail: r`Let $N = \lfloor X \rfloor$ and set $A(0) = 0$. Telescoping gives
$$\sum_{n=1}^N \big(A(n) - A(n - 1)\big) f(n) = A(N) f(N) - \sum_{n=1}^{N-1} A(n)\big(f(n + 1) - f(n)\big).$$
Since $A(t) = A(n)$ on $[n, n + 1)$, the Fundamental Theorem of Calculus rewrites each term as
$$A(n)\big(f(n + 1) - f(n)\big) = \int_n^{n+1} A(t)\,f'(t)\,dt.$$
Finally, $A(X) = A(N)$, and $A(X)f(X) - A(N)f(N) = \int_N^X A(t) f'(t)\,dt$, combining with the sum over $n = 1, \dots, N - 1$ to give the integral over the whole interval $[1, X]$.`,
      concepts: ['calculus', 'series'],
    },
    {
      title: 'Express −ζ′/ζ as a Mellin integral of ψ(x)',
      claim: r`For every complex $s$ with $\operatorname{Re} s \gt 1$,
$$-\frac{\zeta'(s)}{\zeta(s)} = \sum_{n=1}^\infty \Lambda(n)\,n^{-s} = s\int_1^\infty \psi(x)\,x^{-s-1}\,dx.$$`,
      why: r`Apply Step 1 with $a_n = \Lambda(n)$ (so $A(x) = \psi(x)$) and $f(t) = t^{-s}$ (so $f'(t) = -s t^{-s-1}$). By Chebyshev's bound $\psi(X) = O(X)$, the boundary term $\psi(X) X^{-s} = O(X^{1 - \operatorname{Re} s}) \to 0$ as $X \to \infty$ whenever $\operatorname{Re} s \gt 1$.`,
      detail: r`From Step 1 on $[1, X]$:
$$\sum_{n \le X} \Lambda(n)\,n^{-s} = \psi(X)\,X^{-s} + s\int_1^X \psi(t)\,t^{-s-1}\,dt.$$
Since $\operatorname{Re} s \gt 1$ and $|\psi(X) X^{-s}| = \psi(X) X^{-\operatorname{Re} s} \le C X^{1 - \operatorname{Re} s} \to 0$ as $X \to \infty$, letting $X \to \infty$ gives the exact identity. The left side equals $-\zeta'(s)/\zeta(s)$ by the von Mangoldt proof.`,
      concepts: ['calculus', 'complex', 'series'],
    },
    {
      title: 'A bound on ψ(x) − x pushes zero-free regions left',
      claim: r`If $\psi(x) = x + E(x)$ with $E(x) = O(x^\theta \log^2 x)$ ($\theta \in [\frac12, 1)$), then $-\frac{\zeta'(s)}{\zeta(s)} - \frac{s}{s - 1} = s\int_1^\infty E(x)\,x^{-s-1}\,dx$ is analytic for all $\operatorname{Re} s \gt \theta$, so $\zeta(s)$ has **no zeros** with $\operatorname{Re} s \gt \theta$.`,
      why: r`Substitute $\psi(x) = x + E(x)$ into Step 2. The main term gives $s\int_1^\infty x^{-s}\,dx = \frac{s}{s-1}$ (which cancels the pole of $-\zeta'/\zeta$ at $s = 1$). The remainder integral has integrand $O(x^{\theta - \operatorname{Re} s - 1}\log^2 x)$, which converges absolutely and uniformly on every half-plane $\operatorname{Re} s \ge \theta + \delta$.`,
      detail: r`Check the convergence for $\operatorname{Re} s \ge \theta + \delta$ ($\delta \gt 0$): since $\log^2 x \le C_\delta x^{\delta/2}$,
$$\left|E(x)\,x^{-s-1}\right| \le C'\,x^{\theta + \delta/2 - (\theta + \delta) - 1} = C'\,x^{-1 - \delta/2},$$
which is integrable on $[1, \infty)$. Therefore $s\int_1^\infty E(x) x^{-s-1}\,dx$ defines an analytic function on the entire half-plane $\operatorname{Re} s \gt \theta$.

By uniqueness of analytic continuation, this extends $-\frac{\zeta'(s)}{\zeta(s)} - \frac{s}{s - 1}$ analytically to $\operatorname{Re} s \gt \theta$. Because $-\zeta'/\zeta$ has a simple pole at every zero $\rho$ of $\zeta$, there can be **no zeros** of $\zeta$ with $\operatorname{Re}\rho \gt \theta$. Taking $\theta = \frac12$ proves the converse half of von Koch's theorem: $\psi(x) = x + O(\sqrt x\,\log^2 x) \implies$ RH!`,
      concepts: ['complex', 'calculus', 'logarithm'],
      check: {
        prompt: r`Why does analyticity of $-\frac{\zeta'(s)}{\zeta(s)} - \frac{s}{s-1}$ on $\operatorname{Re} s \gt \theta$ rule out zeros of $\zeta(s)$ there?`,
        options: [
          r`Every zero $\rho$ of $\zeta$ creates a pole of $-\zeta'/\zeta$, which cannot exist where the function is analytic`,
          r`Because $\frac{s}{s-1}$ cancels every zero of $\zeta$`,
          r`Because the integral equals zero for $\operatorname{Re} s \gt \theta$`,
        ],
        answer: 0,
        explain: r`If $\zeta(s) = (s - \rho)^m h(s)$ with $h(\rho) \ne 0$, then $-\zeta'/\zeta(s) = -\frac{m}{s - \rho} - \frac{h'}{h}$ has a pole of residue $-m$ at $\rho$. No analytic function has a pole.`,
      },
    },
    {
      title: 'Strip higher prime powers: ϑ(x) = ψ(x) + O(√x)',
      claim: r`Let $\vartheta(x) = \sum_{p \le x} \log p$ (counting primes only, without $p^2, p^3, \dots$). Then $0 \le \psi(x) - \vartheta(x) = O(\sqrt x)$.`,
      why: r`By definition, $\psi(x) = \sum_{p^k \le x}\log p = \vartheta(x) + \vartheta(x^{1/2}) + \vartheta(x^{1/3}) + \cdots$, stopping once $2^k \gt x$. By Chebyshev's upper bound $\vartheta(y) \le C y$, the square term is $O(\sqrt x)$ and the remaining $\le \log_2 x$ terms are each $O(x^{1/3})$, giving $O(x^{1/3}\log x) = O(\sqrt x)$.`,
      detail: r`Check the decomposition: a prime power $p^k \le x$ is the same as $p \le x^{1/k}$, contributing $\log p$ to $\psi(x)$. Grouping by $k \ge 1$:
$$\psi(x) - \vartheta(x) = \vartheta(x^{1/2}) + \sum_{3 \le k \le \log_2 x} \vartheta(x^{1/k}).$$
Using $\vartheta(y) \le C y$ (from Chebyshev's proof):
$$\psi(x) - \vartheta(x) \le C\sqrt x + C\,(\log_2 x)\,x^{1/3} = O(\sqrt x).$$
So replacing $\psi(x)$ by $\vartheta(x)$ changes the error by at most $O(\sqrt x)$, far smaller than $\sqrt x\,\log^2 x$.`,
      concepts: ['primes', 'logarithm'],
    },
    {
      title: 'Convert ϑ(x) into π(x) = Li(x) + O(x^θ log x)',
      claim: r`Applying Abel summation to $\vartheta(x)$ with $f(t) = \frac{1}{\log t}$ gives
$$\pi(x) = \frac{\vartheta(x)}{\log x} + \int_2^x \frac{\vartheta(t)}{t\log^2 t}\,dt.$$
Plugging in $\vartheta(t) = t + O(t^\theta \log^2 t)$ yields $\pi(x) = \operatorname{Li}(x) + O(x^\theta \log x)$. $\qquad\blacksquare$`,
      why: r`Each prime $p \le x$ contributes $\log p \cdot \frac{1}{\log p} = 1$ to $\sum_{p \le x} (\log p)\frac{1}{\log p} = \pi(x)$. Splitting $\vartheta(t) = t + R(t)$, the main term $t$ integrates by parts to $\operatorname{Li}(x) + O(1)$, while the error term divides by $\log x$ — dropping one power of $\log x$!`,
      detail: r`Check both pieces explicitly, writing $\vartheta(t) = t + R(t)$ with $|R(t)| \le C t^\theta \log^2 t$:
1. **Main term** (integrate $\frac{d}{dt}\big(\frac{t}{\log t}\big) = \frac{1}{\log t} - \frac{1}{\log^2 t}$ from $2$ to $x$):
$$\frac{x}{\log x} + \int_2^x \frac{dt}{\log^2 t} = \frac{2}{\log 2} + \int_2^x \frac{dt}{\log t} = \operatorname{Li}(x) + \frac{2}{\log 2}.$$
2. **Error term:**
$$\left|\frac{R(x)}{\log x}\right| \le C x^\theta \log x, \qquad \left|\int_2^x \frac{R(t)}{t\log^2 t}\,dt\right| \le C\int_2^x t^{\theta - 1}\,dt \le \frac{C}{\theta}\,x^\theta.$$

Adding them gives $\pi(x) = \operatorname{Li}(x) + O(x^\theta \log x)$. At $\theta = \frac12$ (RH), $\psi(x) = x + O(\sqrt x\,\log^2 x)$ turns straight into von Koch's $\pi(x) = \operatorname{Li}(x) + O(\sqrt x\,\log x)$!`,
      concepts: ['calculus', 'logarithm'],
      check: {
        prompt: r`Why does $\pi(x) - \operatorname{Li}(x)$ have error $O(\sqrt x\,\log x)$ — one power of $\log x$ **smaller** than $\psi(x) - x = O(\sqrt x\,\log^2 x)$?`,
        options: [
          r`Because $\psi(x)$ weights each prime by $\log p$, so converting back to $\pi(x)$ divides by $\log x$`,
          r`Because $\operatorname{Li}(x)$ cancels the $\log^2 x$ term`,
          r`Because $\vartheta(x)$ drops the prime squares`,
        ],
        answer: 0,
        explain: r`Dividing $R(x) = O(\sqrt x\,\log^2 x)$ by $\log x$ in $\frac{\vartheta(x)}{\log x}$ cancels one factor of $\log x$, leaving $O(\sqrt x\,\log x)$.`,
      },
    },
  ],
  takeaway: r`One elementary identity — Abel summation — turns a bound on $\psi(x) - x$ into both a zero-free half-plane for $\zeta(s)$ and the matching error term for $\pi(x) - \operatorname{Li}(x)$.`,
};
