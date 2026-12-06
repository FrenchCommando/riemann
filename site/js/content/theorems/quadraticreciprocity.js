import { svg, rect, path, text, dot } from '../figures.js';

const r = String.raw;

// Exported for tests: Eisenstein lattice counts and Legendre symbols for odd primes p != q.
export function eisensteinCounts(p, q) {
  let below = 0, above = 0;
  for (let x = 1; x <= (p - 1) / 2; x++) below += Math.floor((q * x) / p);
  for (let y = 1; y <= (q - 1) / 2; y++) above += Math.floor((p * y) / q);
  const total = ((p - 1) / 2) * ((q - 1) / 2);
  const modPow = (base, exp, mod) => {
    let res = 1, b = ((base % mod) + mod) % mod, e = exp;
    while (e > 0) {
      if (e & 1) res = (res * b) % mod;
      b = (b * b) % mod;
      e >>= 1;
    }
    return res === 1 ? 1 : -1;
  };
  return {
    below,
    above,
    total,
    legendreQP: modPow(q, (p - 1) / 2, p),
    legendrePQ: modPow(p, (q - 1) / 2, q),
  };
}

// Eisenstein's rectangle for p = 7, q = 11: interior lattice points (1..3) x (1..5),
// split cleanly by the diagonal y = (11/7) x into 6 below and 9 above.
const P = 7, Q = 11;
const SX = 52, SY = 34;
const OX = 46, OY = 220;
const W = (P / 2) * SX, H = (Q / 2) * SY;
const pts = [];
for (let x = 1; x <= (P - 1) / 2; x++) {
  for (let y = 1; y <= (Q - 1) / 2; y++) {
    const isBelow = P * y < Q * x;
    pts.push(dot(OX + x * SX, OY - y * SY, isBelow ? 'f-dot2' : 'f-dot', 4.2));
  }
}
const rectFig = svg('0 0 280 258', 'Eisenstein rectangle for p = 7 and q = 11: fifteen integer lattice points strictly inside the half-p by half-q rectangle, split by the diagonal y = (11/7)x into six points below and nine points above, with no lattice points on the diagonal',
  rect(OX, OY - H, W, H, 'f-tri'),
  path(`M${OX} ${OY}H${OX + W + 24}M${OX} ${OY}V${OY - H - 18}`, 'f-axis'),
  path(`M${OX} ${OY}L${(OX + W).toFixed(1)} ${(OY - H).toFixed(1)}`, 'f-curve'),
  ...pts,
  text((OX + W).toFixed(1), OY + 18, 'p/2 = 3.5', 'f-pt'),
  text(OX - 8, (OY - H).toFixed(1), 'q/2', 'f-pt f-end'),
  text(OX + W - 32, OY - 26, 'below: 6', 'f-sm f-acc'),
  text(OX + 52, OY - H + 26, 'above: 9', 'f-sm'));

export default {
  id: 'quadraticreciprocity',
  field: 'Number theory',
  title: 'Quadratic reciprocity',
  attribution: 'Conjectured by Euler and Legendre; proved by Carl Friedrich Gauss, 1796; lattice-point proof by Gotthold Eisenstein, 1844',
  statement: r`For any two distinct odd primes $p$ and $q$,
$$\left(\frac{p}{q}\right)\left(\frac{q}{p}\right) = (-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}.$$
So $p$ is a square mod $q$ exactly when $q$ is a square mod $p$, except when $p \equiv q \equiv 3 \pmod 4$, in which case the answers are opposite.`,
  figure: {
    svgs: [rectFig],
    caption: r`Eisenstein's rectangle for $p = 7, q = 11$: the diagonal $y = \frac{q}{p}x$ misses every interior lattice point and splits the $\frac{p-1}{2}\cdot\frac{q-1}{2} = 15$ points into $6$ below ($\sum\lfloor 11x/7\rfloor$) and $9$ above ($\sum\lfloor 7y/11\rfloor$).`,
  },
  prereqs: ['qr', 'modular', 'primes', 'parity'],
  requiresTheorems: ['fermat'],
  intro: r`Step 1 of the Langlands roadmap cites quadratic reciprocity as the first reciprocity law: a question about squares **mod $p$** turns into a congruence **mod $5$**. Gauss called it the "golden theorem" and gave eight proofs. Eisenstein's 1844 version turns the entire theorem into counting integer dots on either side of a rectangle's diagonal.`,
  steps: [
    {
      title: "Euler's criterion",
      claim: r`For an odd prime $p$ and an integer $a$ not divisible by $p$, $\displaystyle a^{(p-1)/2} \equiv \left(\frac{a}{p}\right) \pmod p$.`,
      why: r`By Fermat's Little Theorem, $\big(a^{(p-1)/2} - 1\big)\big(a^{(p-1)/2} + 1\big) = a^{p-1} - 1 \equiv 0 \pmod p$, so $a^{(p-1)/2} \equiv \pm 1$. Every nonzero square $x^2$ satisfies $(x^2)^{(p-1)/2} = x^{p-1} \equiv 1$, giving $\frac{p-1}{2}$ roots of $t^{(p-1)/2} - 1$; since that polynomial has degree $\frac{p-1}{2}$, every non-square must give $-1$.`,
      detail: r`Check the root count: the nonzero residues $1, \dots, p - 1$ pair up as $x$ and $p - x$ with the same square $x^2 \equiv (p - x)^2 \pmod p$. No third residue can share that square (since $y^2 \equiv x^2$ means $p \mid (y - x)(y + x)$), so there are **exactly** $\frac{p-1}{2}$ nonzero squares mod $p$.

Each square is a root of the degree-$\frac{p-1}{2}$ polynomial $t^{(p-1)/2} - 1$ over the field $\mathbb{F}_p$. A polynomial of degree $d$ over a field has at most $d$ roots, so **no** non-square can give $+1$; every non-square gives $-1$.`,
      concepts: ['qr', 'modular', 'polynomials'],
    },
    {
      title: "Gauss's lemma",
      claim: r`Reduce the multiples $a, 2a, \dots, \frac{p-1}{2}a$ modulo $p$ into the symmetric range $\big(-\frac p2, \frac p2\big)$. If $\mu$ of them are negative, then $\left(\frac{a}{p}\right) = (-1)^\mu$.`,
      why: r`The $\frac{p-1}{2}$ reduced residues have distinct absolute values in $\{1, \dots, \frac{p-1}{2}\}$, so their product is $(-1)^\mu \big(\frac{p-1}{2}\big)!$. On the other hand their product mod $p$ is $a^{(p-1)/2}\big(\frac{p-1}{2}\big)!$. Cancelling $\big(\frac{p-1}{2}\big)!$ and applying Step 1 gives $\left(\frac{a}{p}\right) = (-1)^\mu$.`,
      detail: r`Why no two multiples $ja$ and $ka$ ($1 \le j \lt k \le \frac{p-1}{2}$) can have the same absolute value mod $p$:
- If $ka \equiv ja \pmod p$, then $p \mid (k - j)a$, impossible since $p \nmid a$ and $1 \le k - j \lt p$.
- If $ka \equiv -ja \pmod p$, then $p \mid (k + j)a$, also impossible since $1 \lt k + j \le p - 1 \lt p$.

So the absolute values of the $\frac{p-1}{2}$ symmetric residues are a permutation of $1, 2, \dots, \frac{p-1}{2}$. Multiplying them all:
$$a \cdot 2a \cdots \tfrac{p-1}{2}a \equiv (-1)^\mu \cdot 1 \cdot 2 \cdots \tfrac{p-1}{2} \pmod p.$$
Since $p \nmid \big(\frac{p-1}{2}\big)!$, cancel it to get $a^{(p-1)/2} \equiv (-1)^\mu \pmod p$.`,
      concepts: ['qr', 'modular'],
      check: {
        prompt: r`With $p = 7$ and $a = 5$, the multiples $5, 10, 15$ reduce into $(-3.5, 3.5)$ as $-2, 3, 1$. What does Gauss's lemma say about $\left(\frac{5}{7}\right)$?`,
        options: [r`$-1$, because $\mu = 1$ residue ($-2$) is negative`, r`$+1$, because two residues are positive`, r`$-1$, because $5 \equiv 1 \pmod 4$`],
        answer: 0,
        explain: r`Only one of $\{-2, 3, 1\}$ is negative, so $\mu = 1$ and $\left(\frac{5}{7}\right) = (-1)^1 = -1$. Indeed the squares mod $7$ are $1, 2, 4$, not $5$.`,
      },
    },
    {
      title: 'Turn μ into a sum of floors',
      claim: r`When $a$ is **odd** and $p \nmid a$, $\displaystyle \mu \equiv \sum_{k=1}^{(p-1)/2} \left\lfloor \frac{ka}{p} \right\rfloor \pmod 2$.`,
      why: r`Divide each $ka$ by $p$: $ka = q_k p + r_k$ with $q_k = \lfloor ka/p \rfloor$. Split the remainders into small ones $u_i \lt p/2$ and large ones $v_j \gt p/2$ (there are $\mu$ large ones). Comparing the sum of $ka$ with the sum of absolute values $\{u_i\} \cup \{p - v_j\}$ yields $(a - 1)\sum k = p\big(\sum q_k - \mu\big) + 2\sum v_j$, which mod $2$ gives $\sum q_k \equiv \mu$.`,
      detail: r`Write out both sums explicitly, letting $S = \sum_{k=1}^{(p-1)/2} k$:
1. Summing $ka = q_k p + r_k$ over $k = 1, \dots, \frac{p-1}{2}$ gives
$$a S = p\sum_{k=1}^{(p-1)/2} q_k + \sum u_i + \sum v_j.$$
2. By Step 2, the $\frac{p-1}{2}$ numbers $\{u_i\} \cup \{p - v_j\}$ are a permutation of $\{1, \dots, \frac{p-1}{2}\}$, so
$$S = \sum u_i + \sum (p - v_j) = \mu p + \sum u_i - \sum v_j.$$

Subtract the second equation from the first (the $\sum u_i$ cancels):
$$(a - 1) S = p\left(\sum_{k=1}^{(p-1)/2} q_k - \mu\right) + 2\sum v_j.$$
Because $a$ is **odd**, $a - 1$ is even; $2\sum v_j$ is even; and $p$ is odd. Therefore $\sum q_k - \mu$ must be even.`,
      concepts: ['parity', 'divisibility'],
      check: {
        prompt: r`Where does the proof use that $a$ is odd?`,
        options: [
          r`To make $(a - 1)\sum k$ even so it vanishes modulo $2$`,
          r`So that $\lfloor ka/p \rfloor$ is always odd`,
          r`So that $a$ has no inverse mod $p$`,
        ],
        answer: 0,
        explain: r`In $(a - 1)S = p(\sum q_k - \mu) + 2\sum v_j$, odd $a$ forces $a - 1$ to be even, leaving $0 \equiv \sum q_k - \mu \pmod 2$. (For $a = 2$, the even case is a separate supplement!)`,
      },
    },
    {
      title: "Eisenstein's rectangle",
      claim: r`For distinct odd primes $p, q$, $\displaystyle \sum_{x=1}^{(p-1)/2}\left\lfloor \frac{qx}{p} \right\rfloor + \sum_{y=1}^{(q-1)/2}\left\lfloor \frac{py}{q} \right\rfloor = \frac{p-1}{2}\cdot\frac{q-1}{2}$.`,
      why: r`Count integer lattice points $(x, y)$ with $1 \le x \le \frac{p-1}{2}$ and $1 \le y \le \frac{q-1}{2}$. There are $\frac{p-1}{2}\cdot\frac{q-1}{2}$ points in all, none can sit on the diagonal $y = \frac{q}{p}x$, and the two floor sums count the points strictly below and strictly above that diagonal.`,
      detail: r`Check all three claims:
- **No lattice point lies on the diagonal.** If $y = \frac{q}{p}x$, then $py = qx$, so $p \mid qx$. Since $p$ and $q$ are distinct primes, $p \mid x$ — impossible because $1 \le x \le \frac{p-1}{2} \lt p$.
- **Points below the diagonal** ($y \lt \frac{q}{p}x$): for each integer $x \in \{1, \dots, \frac{p-1}{2}\}$, the integers $y \ge 1$ with $y \lt \frac{qx}{p}$ are $1, 2, \dots, \lfloor qx/p \rfloor$, since $\frac{qx}{p}$ is never an integer (and $\lfloor qx/p \rfloor \lt q/2$, so every such $y$ stays inside the rectangle).
- **Points above the diagonal** ($x \lt \frac{p}{q}y$): by symmetry, for each $y \in \{1, \dots, \frac{q-1}{2}\}$ there are $\lfloor py/q \rfloor$ such integers $x$.

Every point in the rectangle is either below or above the diagonal, so the two sums add up to the full count $\frac{p-1}{2}\cdot\frac{q-1}{2}$.`,
      concepts: ['primes', 'divisibility'],
      check: {
        prompt: r`Why can no interior lattice point $(x, y)$ lie on the diagonal $py = qx$?`,
        options: [
          r`Because $p \mid qx$ would force $p \mid x$, impossible for $1 \le x \le \frac{p-1}{2}$`,
          r`Because $p$ and $q$ are both odd`,
          r`Because $\frac{q}{p}$ is irrational`,
        ],
        answer: 0,
        explain: r`Distinct primes have $\gcd(p, q) = 1$, so $p \mid qx$ forces $p \mid x$, which cannot happen below $p/2$.`,
      },
    },
    {
      title: 'Reciprocity — and squares mod p for q = 5',
      claim: r`Combining Steps 2, 3 and 4 gives $\displaystyle \left(\frac{q}{p}\right)\left(\frac{p}{q}\right) = (-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}$. $\qquad\blacksquare$`,
      why: r`By Steps 2 and 3 applied first to $(q, p)$ and then to $(p, q)$, $\left(\frac{q}{p}\right) = (-1)^{\sum \lfloor qx/p \rfloor}$ and $\left(\frac{p}{q}\right) = (-1)^{\sum \lfloor py/q \rfloor}$. Multiplying adds the exponents, and Step 4 evaluates that sum as $\frac{p-1}{2}\cdot\frac{q-1}{2}$.`,
      detail: r`Check when the sign $(-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}$ is $+1$ or $-1$:
- If either $p \equiv 1 \pmod 4$ or $q \equiv 1 \pmod 4$, at least one of $\frac{p-1}{2}, \frac{q-1}{2}$ is even, so the product is even and $\left(\frac{p}{q}\right) = \left(\frac{q}{p}\right)$.
- If both $p \equiv q \equiv 3 \pmod 4$, both halves are odd, so $\left(\frac{p}{q}\right) = -\left(\frac{q}{p}\right)$.

**Back to Step 1 of the Langlands roadmap:** take $q = 5$. Since $5 \equiv 1 \pmod 4$, $\left(\frac{5}{p}\right) = \left(\frac{p}{5}\right)$ for every odd prime $p \ne 5$. The nonzero squares mod $5$ are $1^2 = 1$ and $2^2 = 4 \equiv -1$, so $x^2 \equiv 5 \pmod p$ has a solution if and only if $p \equiv \pm 1 \pmod 5$.`,
      concepts: ['qr', 'parity'],
    },
  ],
  takeaway: r`Gauss's lemma turns Legendre symbols into floor sums, and Eisenstein's rectangle splits $\frac{p-1}{2}\cdot\frac{q-1}{2}$ lattice points across one diagonal into those exact two sums.`,
};
