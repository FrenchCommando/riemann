import { svg, path, text, dot } from '../figures.js';

const r = String.raw;

// Gaussian integer lattice Z[i] from -3 to 3, showing circle N = 3 (no lattice points: 3 is inert)
// and circle N = 5 (8 lattice points: 5 = (2+i)(2-i) splits).
const S = 32; // units per 1
const R3 = (Math.sqrt(3) * S).toFixed(1);
const R5 = (Math.sqrt(5) * S).toFixed(1);
const gridDots = [];
for (let a = -3; a <= 3; a++) {
  for (let b = -3; b <= 3; b++) {
    const n = a * a + b * b;
    const cls = n === 5 ? 'f-dot2' : 'f-dot';
    gridDots.push(dot(a * S, -b * S, cls, n === 5 ? 4 : 2.3));
  }
}
const gaussFig = svg('-125 -120 250 240', 'The Gaussian integer lattice Z[i] in the complex plane. A dashed circle of radius root 3 passes through no lattice points, showing 3 stays inert. A circle of radius root 5 hits eight lattice points including 2 plus i and 2 minus i, showing 5 splits',
  path(`M-112 0H112M0 -112V112`, 'f-axis'),
  `<circle cx="0" cy="0" r="${R3}" class="f-ghost"/>`,
  `<circle cx="0" cy="0" r="${R5}" class="f-curve" fill="none"/>`,
  ...gridDots,
  text(2 * S + 8, -S - 4, '2 + i', 'f-pt f-start'),
  text(2 * S + 8, S + 10, '2 − i', 'f-pt f-start'),
  text(-96, -86, 'N = 5 (splits)', 'f-pt f-start'),
  text(-96, -70, 'N = 3 (inert)', 'f-pt f-start'));

// Exported for tests: verify inert vs split classification for small primes.
export function splitSquare(p) {
  for (let a = 1; a * a < p; a++) {
    const b = Math.round(Math.sqrt(p - a * a));
    if (a * a + b * b === p) return [a, b];
  }
  return null;
}

export default {
  id: 'gaussianprimes',
  field: 'Number theory',
  title: r`Inert and split primes in $\mathbb{Z}[i]$`,
  attribution: 'Pierre de Fermat, 1640; Leonhard Euler, 1749; Carl Friedrich Gauss, 1832',
  statement: r`In the Gaussian integers $\mathbb{Z}[i] = \{a + bi : a, b \in \mathbb{Z}\}$, an odd prime $p$ stays prime (**inert**) if $p \equiv 3 \pmod 4$, and factors as $p = (a + bi)(a - bi) = a^2 + b^2$ (**splits**) if $p \equiv 1 \pmod 4$.`,
  figure: {
    svgs: [gaussFig],
    caption: r`Norm circles in $\mathbb{Z}[i]$: $a^2 + b^2 = 3$ misses every lattice point ($3$ is inert), while $a^2 + b^2 = 5$ hits $2 \pm i$ ($5 = (2+i)(2-i)$ splits).`,
  },
  prereqs: ['primes', 'modular', 'complex'],
  requiresTheorems: ['fermat', 'primes3mod4'],
  intro: r`When you enlarge the integers to an imaginary quadratic ring like $\mathbb{Z}[i]$, ordinary primes divide into two behaviours: half of them factor into two conjugate primes (**split**) and half refuse to factor at all (**inert**). Proving this cleanly gives Fermat's two-squares theorem and makes the "inert primes" of Stage 1 and Stage 2 of the 2026 RH proof concrete.`,
  steps: [
    {
      title: 'The norm turns factoring into sums of squares',
      claim: r`The norm $N(a + bi) = a^2 + b^2 = |a + bi|^2$ is multiplicative: $N(\alpha\beta) = N(\alpha)N(\beta)$. The units (invertible elements) of $\mathbb{Z}[i]$ are exactly $\pm 1, \pm i$, the elements of norm $1$.`,
      why: r`Complex modulus is multiplicative ($|\alpha\beta| = |\alpha||\beta|$), so squaring gives $N(\alpha\beta) = N(\alpha)N(\beta)$. If $\alpha\beta = 1$ then $N(\alpha)N(\beta) = 1$ in positive integers, forcing $N(\alpha) = 1$, i.e. $a^2 + b^2 = 1$.`,
      detail: r`Check multiplicativity directly: for $\alpha = a + bi$ and $\beta = c + di$,
$$N(\alpha\beta) = (ac - bd)^2 + (ad + bc)^2 = (a^2 + b^2)(c^2 + d^2) = N(\alpha)N(\beta).$$
The integer solutions to $a^2 + b^2 = 1$ are $(a, b) = (\pm 1, 0)$ and $(0, \pm 1)$, giving the four units $1, -1, i, -i$.

If an ordinary prime $p$ factors nontrivially in $\mathbb{Z}[i]$ as $p = \alpha\beta$ (neither a unit), then $p^2 = N(p) = N(\alpha)N(\beta)$ with $N(\alpha), N(\beta) \gt 1$, which forces $N(\alpha) = N(\beta) = p$, i.e. $p = a^2 + b^2$.`,
      concepts: ['complex', 'primes'],
    },
    {
      title: 'Division with remainder gives unique factorisation',
      claim: r`For any $\alpha, \beta \in \mathbb{Z}[i]$ with $\beta \ne 0$, there exist $q, r \in \mathbb{Z}[i]$ with $\alpha = q\beta + r$ and $N(r) \le \frac12 N(\beta) \lt N(\beta)$. Hence $\mathbb{Z}[i]$ has unique factorisation into Gaussian primes.`,
      why: r`Compute $\alpha/\beta = x + yi \in \mathbb{C}$ and round $x$ and $y$ to the nearest integers $m, n$; set $q = m + ni$ and $r = \alpha - q\beta$. Since $|x - m| \le \frac12$ and $|y - n| \le \frac12$, we have $|\alpha/\beta - q|^2 \le \frac14 + \frac14 = \frac12$, so $N(r) = N(\alpha/\beta - q)N(\beta) \le \frac12 N(\beta)$.`,
      detail: r`Because $N(r)$ drops strictly at every step, Euclid's algorithm terminates in finitely many steps and produces $\gcd(\alpha, \beta)$ as a $\mathbb{Z}[i]$-linear combination $u\alpha + v\beta$ (Bézout's identity).

From Bézout's identity, Euclid's lemma follows exactly as in $\mathbb{Z}$: if an irreducible $\pi \in \mathbb{Z}[i]$ divides $\alpha\beta$, then $\pi$ divides $\alpha$ or $\pi$ divides $\beta$. Therefore every nonzero non-unit in $\mathbb{Z}[i]$ factors uniquely into Gaussian primes (up to order and multiplying by units $\pm 1, \pm i$).`,
      concepts: ['complex', 'divisibility', 'gcd'],
      check: {
        prompt: r`Why is the worst-case distance from any complex number $x + yi$ to the nearest lattice point in $\mathbb{Z}[i]$ equal to $\frac{1}{\sqrt 2}$?`,
        options: [
          r`Rounding both $x$ and $y$ leaves errors of at most $\frac12$ in each coordinate, and $\sqrt{(1/2)^2 + (1/2)^2} = \frac{1}{\sqrt 2}$`,
          r`Because every square in the grid has area $\frac12$`,
          r`Because $N(i) = \frac12$`,
        ],
        answer: 0,
        explain: r`The farthest point from all four corners of a unit square is its centre, at distance $\sqrt{1/4 + 1/4} = 1/\sqrt 2 \lt 1$. Squaring gives $N(r) \le \frac12 N(\beta) \lt N(\beta)$.`,
      },
    },
    {
      title: 'Primes p ≡ 3 (mod 4) stay inert',
      claim: r`Every prime $p \equiv 3 \pmod 4$ is irreducible (prime) in $\mathbb{Z}[i]$.`,
      why: r`A nontrivial factorisation $p = \alpha\beta$ would force $N(\alpha) = a^2 + b^2 = p$. Every integer square is $0$ or $1 \pmod 4$, so $a^2 + b^2$ can only be $0, 1$, or $2 \pmod 4$ — never $3$.`,
      detail: r`Check all four residue classes mod $4$: $0^2 \equiv 0$, $1^2 \equiv 1$, $2^2 \equiv 0$, $3^2 \equiv 1 \pmod 4$. Adding two squares therefore gives
$$a^2 + b^2 \in \{0 + 0,\; 0 + 1,\; 1 + 1\} = \{0, 1, 2\} \pmod 4.$$
So $p = a^2 + b^2$ has no solution when $p \equiv 3 \pmod 4$. By step 1, $p$ admits no nontrivial factorisation in $\mathbb{Z}[i]$: it stays **inert**.`,
      concepts: ['modular', 'contradiction'],
    },
    {
      title: 'Primes p ≡ 1 (mod 4) split into two conjugate primes',
      claim: r`If $p \equiv 1 \pmod 4$, then $-1$ is a square mod $p$, so $p$ divides $(x + i)(x - i)$ in $\mathbb{Z}[i]$ without dividing either factor. Hence $p = (a + bi)(a - bi) = a^2 + b^2$ splits. $\qquad\blacksquare$`,
      why: r`Pairing each $k \in \{2, \dots, p - 2\}$ with its inverse $k^{-1} \bmod p$ gives Wilson's theorem $(p - 1)! \equiv -1 \pmod p$. For $p = 4m + 1$, pairing $k$ with $p - k \equiv -k$ turns $(p - 1)!$ into $(-1)^{2m}((2m)!)^2 = ((2m)!)^2$, so $x = (2m)!$ satisfies $x^2 \equiv -1 \pmod p$.`,
      detail: r`Check Wilson's theorem: the only elements of $\{1, \dots, p - 1\}$ equal to their own inverse mod $p$ satisfy $k^2 \equiv 1 \pmod p$, i.e. $k = 1$ and $k = p - 1 \equiv -1$. Every other element pairs with its distinct inverse, multiplying to $1$, so $(p - 1)! \equiv -1 \pmod p$.

Now write $p = 4m + 1$. Group the $4m$ factors into $2m$ pairs $(k, p - k)$ for $k = 1, \dots, 2m$:
$$(p - 1)! = \prod_{k=1}^{2m} k(p - k) \equiv \prod_{k=1}^{2m} (-k^2) = (-1)^{2m}\big((2m)!\big)^2 = \big((2m)!\big)^2 \pmod p.$$
Setting $x = (2m)!$, we get $p \mid (x^2 + 1) = (x + i)(x - i)$ in $\mathbb{Z}[i]$. Yet $p$ cannot divide $x \pm i$ in $\mathbb{Z}[i]$ (since $(x \pm i)/p = \frac{x}{p} \pm \frac{1}{p}i \notin \mathbb{Z}[i]$).

By Euclid's lemma (step 2), $p$ is **not** prime in $\mathbb{Z}[i]$! So $p = \alpha\beta$ nontrivially, giving $p = N(\alpha) = a^2 + b^2 = (a + bi)(a - bi)$ with $a + bi$ and $a - bi$ Gaussian primes (since their norm $p$ is prime in $\mathbb{Z}$). Example: $p = 13$ ($m = 3$): $x = 6! = 720 \equiv 5 \pmod{13}$, $5^2 + 1 = 26 = 2 \cdot 13$, and $13 = (3 + 2i)(3 - 2i)$.`,
      concepts: ['modular', 'primes', 'complex'],
      check: {
        prompt: r`Why doesn't $p$ divide $x + i$ in $\mathbb{Z}[i]$ even though $p \mid (x + i)(x - i)$?`,
        options: [
          r`Dividing $x + i$ by $p$ gives imaginary part $\frac{1}{p}$, which is not an integer`,
          r`Because $x$ is not divisible by $p$`,
          r`Because $x + i$ is a unit`,
        ],
        answer: 0,
        explain: r`An element $a + bi$ is divisible by $p$ in $\mathbb{Z}[i]$ iff $p \mid a$ and $p \mid b$. Here $b = 1$, which no prime $p$ divides.`,
      },
    },
    {
      title: 'Why inert primes matter for the 2026 RH proof',
      claim: r`In any imaginary quadratic field $K = \mathbb{Q}(\sqrt{-D})$, roughly half the primes split and half stay **inert**; on the inert primes, complex multiplication forces exact divisibility in modular forms and theta lifts.`,
      why: r`In $\mathbb{Z}[i]$ ($D = 1$), the inert primes are $p \equiv 3 \pmod 4$. For an elliptic curve with complex multiplication by $\mathbb{Z}[i]$ (such as $y^2 = x^3 - x$ from the Fermat roadmap), $a_p = 0$ at every inert prime $p \equiv 3 \pmod 4$.`,
      detail: r`Look back at the Fermat roadmap: for $E: y^2 = x^3 - x$, we noted in passing that $a_p = 0$ for every prime $p \equiv 3 \pmod 4$. That is no coincidence — $E$ has **complex multiplication (CM)** by $\mathbb{Z}[i]$ (the map $(x, y) \mapsto (-x, iy)$ acts as multiplication by $i$), and at every inert prime $p$, the Frobenius trace vanishes.

In the 2026 Alpöge–Claude proof of RH:
- **Stage 1** reduces RH to a one-sided bound on a smoothed sum over primes inert in an imaginary quadratic field.
- **Stage 2** uses iterated theta lifts of CM modular forms, where complex multiplication forces prescribed divisibility by powers of those inert primes — the arithmetic leverage behind the Main Inequality (M).`,
      concepts: ['primes', 'curves'],
    },
  ],
  takeaway: r`Euclidean division in $\mathbb{Z}[i]$ gives unique factorisation, which immediately separates odd primes into inert ($p \equiv 3 \pmod 4$) and split ($p \equiv 1 \pmod 4$, $p = a^2 + b^2$). That split-vs-inert dichotomy is the arithmetic lever of CM forms and the 2026 RH proof.`,
};
