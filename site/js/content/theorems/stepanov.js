import { svg, rect, path, text } from '../figures.js';

const r = String.raw;

// Exact Stepanov parameters for an elliptic curve y^2 = f(x) (deg f = 3) over F_p, p >= 19.
// Exported so tests verify unknowns > equations and the resulting sqrt(p) bound directly.
export function stepanovParams(p) {
  const m = Math.floor(Math.sqrt(p));
  const A = Math.floor((p - 4) / 2); // (p - 5) / 2 for odd p, so 2A + 3 = p - 2 < p
  const J = Math.floor(m / 2) + 3;
  const unknowns = 2 * A * J;
  const equations = m * (A + J + m - 2);
  const maxDeg = (J - 1) * p + (A - 1) + (3 * (p - 1)) / 2;
  return { p, m, A, J, unknowns, equations, maxDeg, sBound: maxDeg / m };
}

// Diagram of the balancing act: cost of multiplicity m vs degree / m, meeting at m = sqrt(p).
const W = 280, H = 160;
const pts = [];
for (let i = 18; i <= 260; i += 4) {
  const t = i / 100; // t = m / sqrt(p), from 0.18 to 2.6
  const y = 0.5 * (t + 1 / t); // normalized error, minimum 1 at t = 1
  if (y <= 3.1) pts.push([i, H - (y / 3.2) * H]);
}
const stepanovFig = svg('-24 -12 320 202', 'Graph of the error bound versus vanishing order m: the curve drops like p over m on the left, rises like m on the right, and hits its minimum at m equals square root of p',
  path(`M0 ${H}H${W}M0 ${H}V0`, 'f-axis'),
  path(`M100 ${H}V${(H - (1 / 3.2) * H).toFixed(1)}`, 'f-alt'),
  `<path d="M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}" class="f-curve"/>`,
  `<circle cx="100" cy="${(H - (1 / 3.2) * H).toFixed(1)}" r="4" class="f-dot2"/>`,
  rect(146, 18, 128, 42, 'f-tri'),
  text(210, 35, 'm · |S| ≤ deg P', 'f-sm'),
  text(210, 51, 'divide by m ≈ √p', 'f-pt'),
  text(100, H + 16, 'm = √p', 'f-sm f-acc'),
  text(W - 8, H + 16, 'm', 'f-pt'),
  text(42, 24, '∝ p/m', 'f-pt'),
  text(220, 96, '∝ m', 'f-pt'));

export default {
  id: 'stepanov',
  field: 'Algebra',
  title: r`Stepanov's method: $\sqrt{p}$ bounds from vanishing multiplicity`,
  attribution: 'Sergei Stepanov, 1969; simplified by Enrico Bombieri, 1973',
  statement: r`For an elliptic curve $y^2 = f(x)$ ($\deg f = 3$, square-free) over $\mathbb{F}_p$ ($p \ge 25$ prime), the number of $x \in \mathbb{F}_p$ for which $f(x)$ is a nonzero square satisfies $|S| \lt \frac{p}{2} + 5\sqrt{p}$, and hence $|\#E(\mathbb{F}_p) - (p + 1)| \lt 10\sqrt{p} + 6$.`,
  figure: {
    svgs: [stepanovFig],
    caption: r`Why the $\sqrt p$ exponent appears: forcing an auxiliary polynomial to vanish to order $m$ at every point of $S$ gives an error of size $p/m + m$, minimised at $m \approx \sqrt p$.`,
  },
  prereqs: ['fields', 'polynomials', 'linsys', 'calculus'],
  requiresTheorems: ['fermat'],
  intro: r`Hasse's bound $|p + 1 - \#E(\mathbb{F}_p)| \le 2\sqrt p$ is the Riemann Hypothesis for an elliptic curve over $\mathbb{F}_p$. For decades it needed algebraic geometry; then Stepanov found a completely elementary proof using an auxiliary polynomial that vanishes to high order $m$ at every point of the curve. That exact idea — dividing by a multiplicity $m \approx \sqrt p$ — is the ancestor of Stage 2 of the 2026 RH proof.`,
  steps: [
    {
      title: 'Build a polynomial tailored to the squares',
      claim: r`Let $S = \{x \in \mathbb{F}_p : f(x)^{(p-1)/2} = 1\}$. We search for a nonzero polynomial $\displaystyle P(x) = \sum_{j=0}^{J-1} \Big(a_j(x) + b_j(x)\, f(x)^{(p-1)/2}\Big) x^{jp}$ with $\deg a_j, \deg b_j \lt A$, where $2A + 3 \lt p$.`,
      why: r`By Euler's criterion (from Fermat's Little Theorem), $f(x)^{(p-1)/2} = 1$ when $f(x)$ is a nonzero square, $-1$ when it is a non-square, and $0$ at roots of $f$. Every $x \in S$ also satisfies $x^p = x$, so $P(x)$ collapses to a low-degree polynomial on $S$.`,
      detail: r`Each $x \in S$ gives two solutions $(x, \pm y)$ to $y^2 = f(x)$; each root of $f$ (at most $3$) gives one; adding the point at infinity gives $\#E(\mathbb{F}_p) \le 1 + 2|S| + 3 = 2|S| + 4$.

The ansatz $P(x)$ has $2AJ$ unknown coefficients in $\mathbb{F}_p$ (each of the $J$ polynomials $a_j$ and $b_j$ has $A$ coefficients). Because $x^{jp}$ jumps degrees by $p$ at each step, $P(x)$ has a large degree (roughly $Jp$), yet on $S$ we have $x^{jp} = x^j$ and $f(x)^{(p-1)/2} = 1$, collapsing $P(x)$ to degree $\lt A + J$.`,
      concepts: ['fields', 'polynomials'],
    },
    {
      title: 'Nonzero coefficients force P ≢ 0',
      claim: r`If $2A + 3 \lt p$ and not all $a_j, b_j$ are zero, then $P(x)$ is not the zero polynomial in $\mathbb{F}_p[x]$.`,
      why: r`Write $P = U + f^{(p-1)/2} V$. If $P \equiv 0$, squaring and multiplying by $f$ gives $f U^2 = f^p V^2$. Because $2A + 3 \lt p$, the degree of the left side mod $p$ is odd while the degree of the right side mod $p$ is even: impossible.`,
      detail: r`Check the degrees carefully. Set $U(x) = \sum_{j=0}^{J-1} a_j(x) x^{jp}$ and $V(x) = \sum_{j=0}^{J-1} b_j(x) x^{jp}$. Since $\deg a_j \lt A \lt p$, the degree blocks $[jp, jp + A - 1]$ never overlap! So $U \equiv 0$ only if every $a_j \equiv 0$, and if $U \not\equiv 0$ then $\deg U = j_0 p + r_0$ with $0 \le r_0 \lt A$.

Suppose $U + f^{(p-1)/2} V \equiv 0$ with $U, V$ not both zero (so in fact both nonzero). Squaring gives $U^2 = f^{p-1} V^2$, hence
$$f(x)\, U(x)^2 = f(x)^p\, V(x)^2.$$
Compare the degrees of both sides:
- Left: $\deg(f U^2) = 3 + 2j_0 p + 2r_0$, with remainder $3 + 2r_0 \lt 2A + 3 \lt p$ (**odd**).
- Right: $\deg(f^p V^2) = 3p + 2j_1 p + 2r_1$, with remainder $2r_1 \lt 2A \lt p$ (**even**).

Two equal polynomials must have the same degree, hence the same remainder mod $p$ — impossible, since an odd integer cannot equal an even one.`,
      concepts: ['polynomials', 'parity', 'contradiction'],
      check: {
        prompt: r`Why did we need $\deg f = 3$ (odd) and $2A + 3 \lt p$ to prove $P \not\equiv 0$?`,
        options: [
          r`So that $\deg(f U^2) \bmod p$ is $3 + 2r_0$ (odd) while $\deg(f^p V^2) \bmod p$ is $2r_1$ (even), with no wrap-around mod $p$`,
          r`So that $f(x)$ has three roots in $\mathbb{F}_p$`,
          r`So that $P(x)$ has degree less than $p$`,
        ],
        answer: 0,
        explain: r`Keeping $2A + 3 \lt p$ prevents $3 + 2r_0$ or $2r_1$ from overflowing $p$, so the remainders mod $p$ stay strictly odd vs. even.`,
      },
    },
    {
      title: 'Differentiate P: Frobenius powers act as constants',
      claim: r`For every $k$ with $0 \le k \lt m \lt p$, $\displaystyle f(x)^k P^{(k)}(x) = \sum_{j=0}^{J-1} \Big(a_{j,k}(x) + b_{j,k}(x)\, f(x)^{(p-1)/2}\Big) x^{jp}$, where $\deg a_{j,k}, \deg b_{j,k} \lt A + 2k$.`,
      why: r`In characteristic $p$, $\frac{d}{dx}(x^{jp}) = jp\,x^{jp-1} = 0$, so every $x^{jp}$ passes straight through differentiation as a constant! And $\frac{d}{dx}\big(f^{(p-1)/2}\big) = -\frac12 f^{-1} f' \cdot f^{(p-1)/2}$, multiplying by $f$ at each step adds at most $\deg f - 1 = 2$ to the polynomial degrees.`,
      detail: r`Since $k \lt m \lt p$, $k! \not\equiv 0 \pmod p$, so a polynomial vanishes to order at least $m$ at $x_0$ if and only if $P(x_0) = P'(x_0) = \dots = P^{(m-1)}(x_0) = 0$.

Check the derivative of $b(x) f(x)^{(p-1)/2}$: since $\frac{p-1}{2} \equiv -\frac12 \pmod p$,
$$\frac{d}{dx}\Big(b f^{(p-1)/2}\Big) = f^{-1}\Big(f b' - \tfrac12 f' b\Big) f^{(p-1)/2}.$$
By induction on $k$, $\frac{d^k}{dx^k}\big(b f^{(p-1)/2}\big) = f^{-k} g_k f^{(p-1)/2}$ where $g_0 = b$ and
$$g_{k+1} = f g_k' - \big(k + \tfrac12\big) f' g_k.$$
Each step increases the degree bound by at most $\deg f - 1 = 2$, so $\deg b_{j,k} \lt A + 2k$ (and $a_{j,k} = f^k a_j^{(k)}$ also has degree $\lt A + 2k$).`,
      concepts: ['calculus', 'polynomials', 'fields'],
      check: {
        prompt: r`Why does $\frac{d}{dx}(x^{jp})$ vanish in $\mathbb{F}_p[x]$?`,
        options: [
          r`Because the power rule brings down $jp$, which is $0$ modulo $p$`,
          r`Because $x^p = x$ as polynomials`,
          r`Because $j = 0$`,
        ],
        answer: 0,
        explain: r`In characteristic $p$, any multiple of $p$ is $0$, so $(x^{jp})' = jp x^{jp-1} = 0$. ($x^p = x$ holds for values in $\mathbb{F}_p$, not as a polynomial identity!)`,
      },
    },
    {
      title: 'Force order-m vanishing by solving a linear system',
      claim: r`For $x \in S$, $P^{(k)}(x) = 0$ whenever the collapsed polynomial $Q_k(x) = \sum_{j=0}^{J-1}(a_{j,k}(x) + b_{j,k}(x)) x^j$ is identically zero. Making $Q_k \equiv 0$ for all $0 \le k \lt m$ imposes at most $m(A + J + m - 2)$ linear equations on $2AJ$ unknowns.`,
      why: r`At any $x \in S$, $x^{jp} = x^j$, $f(x)^{(p-1)/2} = 1$, and $f(x)^k \ne 0$, so $f(x)^k P^{(k)}(x)$ equals $Q_k(x)$. The degree of $Q_k$ is less than $A + 2k + J - 1$, so summing the number of coefficients over $k = 0, \dots, m - 1$ gives $m(A + J - 1) + m(m - 1) = m(A + J + m - 2)$.`,
      detail: r`Each coefficient of $Q_k(x)$ is a homogeneous linear combination of the $2AJ$ unknown coefficients of $a_j, b_j$. Summing the coefficient counts over $k = 0, 1, \dots, m - 1$:
$$\sum_{k=0}^{m-1} (A + J - 1 + 2k) = m(A + J - 1) + 2\cdot\frac{m(m-1)}{2} = m(A + J + m - 2).$$
If $2AJ \gt m(A + J + m - 2)$, a homogeneous linear system with more unknowns than equations always has a **nonzero** solution.

Pick $m = \lfloor\sqrt p\rfloor$, $A = \frac{p - 5}{2}$ (so $2A + 3 = p - 2 \lt p$), and $J = \lfloor m/2\rfloor + 3$. Then $2J - m \ge 5$, so for every prime $p \ge 19$:
$$2AJ - mA = A(2J - m) \ge \tfrac52(p - 5) \gt \tfrac32 p + \sqrt p \ge m(J + m - 2).$$
Thus a nonzero solution — and hence a nonzero polynomial $P(x)$ vanishing to order $\ge m$ at every $x \in S$ — is guaranteed to exist.`,
      concepts: ['linsys', 'polynomials'],
    },
    {
      title: 'Divide by m to land on √p',
      claim: r`Counting roots with multiplicity gives $m\,|S| \le \deg P \lt \frac{m}{2}p + 4p$, so $|S| \lt \frac{p}{2} + 5\sqrt p$ for all $p \ge 25$, and hence $|\#E(\mathbb{F}_p) - (p + 1)| \lt 10\sqrt p + 6$. $\qquad\blacksquare$`,
      why: r`A nonzero polynomial has at most $\deg P$ roots counted with multiplicity, and every $x \in S$ is a root of order at least $m$. Dividing $\deg P \le (J - 1)p + (A - 1) + \frac{3(p-1)}{2}$ by $m = \lfloor\sqrt p\rfloor$ turns $\frac{m}{2}p$ into $\frac{p}{2}$ and $4p$ into $O(\sqrt p)$.`,
      detail: r`Plug in $J \le \frac{m}{2} + 3$ and $A = \frac{p - 5}{2}$:
$$\deg P \le (J - 1)p + (A - 1) + \tfrac32(p - 1) \le \left(\tfrac{m}{2} + 2\right)p + \tfrac{p - 7}{2} + \tfrac{3p - 3}{2} = \tfrac{m}{2}p + 4p - 5 \lt \tfrac{m}{2}p + 4p.$$
Since $P \not\equiv 0$ vanishes to order $\ge m$ at every $x \in S$,
$$|S| \le \frac{\deg P}{m} \lt \frac{p}{2} + \frac{4p}{m}.$$
For $p \ge 25$, $m = \lfloor\sqrt p\rfloor \ge \frac45\sqrt p$, so $\frac{4p}{m} \le 5\sqrt p$, giving $|S| \lt \frac{p}{2} + 5\sqrt p$ and $\#E(\mathbb{F}_p) \le 2|S| + 4 \lt p + 4 + 10\sqrt p$.

**The lower bound is free:** pick any non-square $c \in \mathbb{F}_p^\times$ and apply the exact same proof to $y^2 = c f(x)$! Its square set $S'$ is the non-square set of $f$, so $|S'| \lt \frac{p}{2} + 5\sqrt p$, and since $|S| + |S'| \ge p - 3$, we get $|S| \gt \frac{p}{2} - 5\sqrt p - 3$ as well, so $\#E(\mathbb{F}_p) \ge 2|S| + 1 \gt p - 10\sqrt p - 5$. Together: $|\#E(\mathbb{F}_p) - (p + 1)| \lt 10\sqrt p + 6$.

**The bridge to the 2026 RH proof:** notice the two ingredients that made this work over $\mathbb{F}_p$: Frobenius ($x^p = x$, with $(x^p)' = 0$) and derivative vanishing order $m$. Over $\mathbb{Z}$ neither exists — which is why Stage 2 of the 2026 proof replaces $m$-fold vanishing with a chain of $m$ iterated theta lifts.`,
      concepts: ['polynomials'],
      check: {
        prompt: r`How do we get the **lower** bound on $\#E(\mathbb{F}_p)$ from the same proof?`,
        options: [
          r`Replace $f(x)$ by $c f(x)$ for a non-square $c$, which turns non-squares of $f$ into squares and upper-bounds them instead`,
          r`Take the negative of $P(x)$`,
          r`Increase $m$ to $p$`,
        ],
        answer: 0,
        explain: r`Multiplying by a non-square $c$ swaps squares and non-squares, so an upper bound on $|S'|$ is immediately a lower bound on $|S| = p - (\text{roots of } f) - |S'|$.`,
      },
    },
  ],
  takeaway: r`Forcing an auxiliary polynomial to vanish to order $m \approx \sqrt p$ at every point of a curve over $\mathbb{F}_p$ proves the $\sqrt p$ Weil bound with nothing beyond linear algebra and derivatives. Replacing that $m$-fold vanishing over $\mathbb{Z}$ is the heart of the 2026 RH proof.`,
};
