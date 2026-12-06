import { svg, path, text, dot, rect } from '../figures.js';

const r = String.raw;

// Exported for tests: McKay tuple counts for a finite group given as a multiplication table.
export function mckayOrbits(mul, p) {
  const n = mul.length;
  const inv = new Array(n);
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) if (mul[a][b] === 0) inv[a] = b;
  }
  const seen = new Set();
  let fixed = 0, full = 0;
  const tuple = new Array(p);
  const walk = (depth, prod) => {
    if (depth === p - 1) {
      tuple[p - 1] = inv[prod];
      const key = tuple.join(',');
      if (seen.has(key)) return;
      const orbit = new Set();
      for (let shift = 0; shift < p; shift++) {
        const rot = [];
        for (let i = 0; i < p; i++) rot.push(tuple[(i + shift) % p]);
        const rk = rot.join(',');
        orbit.add(rk);
        seen.add(rk);
      }
      if (orbit.size === 1) fixed++;
      else if (orbit.size === p) full++;
      else throw new Error(`unexpected orbit size ${orbit.size}`);
      return;
    }
    for (let g = 0; g < n; g++) {
      tuple[depth] = g;
      walk(depth + 1, mul[prod][g]);
    }
  };
  walk(0, 0);
  return { total: n ** (p - 1), fixed, full };
}

// Diagram of McKay's cyclic-shift orbits for G = S_3, p = 3:
// |S| = 6^2 = 36 splits into 3 fixed triples (size 1) and 11 rotating cycles (size 3).
const tri = (cx, cy, rad) => {
  const pts = [0, 1, 2].map((k) => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / 3;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  });
  return path(`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}L${pts[1][0].toFixed(1)} ${pts[1][1].toFixed(1)}L${pts[2][0].toFixed(1)} ${pts[2][1].toFixed(1)}Z`, 'f-line')
    + pts.map(([x, y]) => dot(x, y, 'f-dot', 3.5)).join('');
};
const cauchyFig = svg('0 0 360 214', 'McKay cyclic shift orbits for S3 and p = 3: on the left, three fixed triples of size 1 where g cubed equals the identity, highlighted; on the right, eleven rotating cycles of size 3, totalling 36 triples',
  rect(14, 14, 126, 186, 'f-tri'),
  text(77, 36, 'size 1 (g³ = e)', 'f-sm f-acc'),
  dot(77, 70, 'f-dot2', 5), text(77, 90, '(e, e, e)', 'f-pt'),
  dot(77, 118, 'f-dot2', 5), text(77, 138, '(r, r, r)', 'f-pt'),
  dot(77, 164, 'f-dot2', 5), text(77, 184, '(r², r², r²)', 'f-pt'),
  rect(158, 14, 188, 186, 'f-sq'),
  text(252, 36, '11 orbits of size 3', 'f-sm'),
  tri(198, 86, 18), tri(252, 86, 18), tri(306, 86, 18),
  tri(225, 142, 18), tri(279, 142, 18),
  text(252, 182, '36 = 3 + 11·3  ⇒  3 | k', 'f-pt'));

export default {
  id: 'cauchy',
  field: 'Algebra',
  title: "Cauchy's theorem on groups",
  attribution: 'Augustin-Louis Cauchy, 1845; one-page counting proof by James McKay, 1959',
  statement: r`If $G$ is a finite group and a prime $p$ divides $|G|$, then $G$ contains an element of order $p$.`,
  figure: {
    svgs: [cauchyFig],
    caption: r`McKay's proof for $G = S_3$ ($|G| = 6$) and $p = 3$: the $6^2 = 36$ triples $(g_1, g_2, g_3)$ with $g_1 g_2 g_3 = e$ split under cyclic shifts into $3$ fixed triples (giving elements with $g^3 = e$) and $11$ orbits of size $3$.`,
  },
  prereqs: ['groups', 'primes', 'modular', 'partitions'],
  requiresTheorems: ['lagrange'],
  intro: r`Lagrange's theorem says the order of every element divides $|G|$. The full converse is false (for instance $A_4$ has order $12$ and no element of order $6$), but for **prime** divisors it always holds. Step 5 of the Galois roadmap uses Cauchy's theorem to find a $5$-cycle inside the Galois group of $x^5 - 4x + 2$. In 1959 James McKay reduced the proof to five lines of counting.`,
  steps: [
    {
      title: 'Count p-tuples that multiply to the identity',
      claim: r`Let $S = \{(g_1, g_2, \dots, g_p) \in G^p : g_1 g_2 \cdots g_p = e\}$. Then $|S| = |G|^{p-1}$, which is divisible by $p$.`,
      why: r`Choose the first $p - 1$ entries $g_1, \dots, g_{p-1} \in G$ completely freely ($|G|^{p-1}$ choices). Then the final entry is uniquely forced to be $g_p = (g_1 \cdots g_{p-1})^{-1}$. Since $p \mid |G|$ and $p - 1 \ge 1$, $p$ divides $|G|^{p-1}$.`,
      detail: r`Check uniqueness of $g_p$: in any group, $g_1 \cdots g_{p-1} g_p = e$ multiplies on the left by $(g_1 \cdots g_{p-1})^{-1}$ to give $g_p = (g_1 \cdots g_{p-1})^{-1}$, and conversely this choice always works.

Notice we do not assume $G$ is abelian: every step of this proof works for non-abelian groups like $S_5$ just as well.`,
      concepts: ['groups', 'primes'],
    },
    {
      title: 'Cyclic shifts stay inside S',
      claim: r`Rotating a tuple one slot left, $\sigma(g_1, g_2, \dots, g_p) = (g_2, \dots, g_p, g_1)$, maps $S$ to $S$.`,
      why: r`If $g_1 g_2 \cdots g_p = e$, conjugate by $g_1$: multiply on the left by $g_1^{-1}$ and on the right by $g_1$ to get $g_2 \cdots g_p g_1 = g_1^{-1} e g_1 = e$.`,
      detail: r`Even when $G$ is non-abelian, $ab = e$ implies $ba = e$ (because $b = a^{-1}$, and left inverses equal right inverses). Here $a = g_1$ and $b = g_2 \cdots g_p$, so $g_1 (g_2 \cdots g_p) = e$ immediately yields $(g_2 \cdots g_p) g_1 = e$.

Applying $\sigma$ again shifts by two slots, and after $p$ shifts every entry is back where it started: $\sigma^p(x) = x$ for every $x \in S$.`,
      concepts: ['groups'],
      check: {
        prompt: r`Why does $g_1 g_2 \cdots g_p = e$ imply $g_2 \cdots g_p g_1 = e$ even if $G$ is not abelian?`,
        options: [
          r`Multiplying on the left by $g_1^{-1}$ and on the right by $g_1$ gives $g_1^{-1} e g_1 = e$`,
          r`Because every product equal to $e$ commutes term by term`,
          r`Because $p$ is prime`,
        ],
        answer: 0,
        explain: r`You don't swap arbitrary factors — you only move the first factor to the end by conjugating $e$ by $g_1$.`,
      },
    },
    {
      title: 'Every cyclic-shift orbit has size 1 or p',
      claim: r`Partition $S$ into orbits $\{x, \sigma(x), \sigma^2(x), \dots\}$ under cyclic shifts. Because $p$ is prime, every orbit has size $1$ or $p$.`,
      why: r`The cyclic group $\langle \sigma \rangle$ has order $p$, and by division with remainder the smallest $d \ge 1$ with $\sigma^d(x) = x$ divides $p$. Since $p$ is prime, $d$ can only be $1$ or $p$.`,
      detail: r`Check why $d \mid p$: write $p = qd + r$ with $0 \le r \lt d$. Then
$$x = \sigma^p(x) = \sigma^{qd + r}(x) = \sigma^r\big((\sigma^d)^q(x)\big) = \sigma^r(x).$$
Since $d$ is the **least** positive integer with $\sigma^d(x) = x$ and $0 \le r \lt d$, we must have $r = 0$, so $d \mid p$. The only positive divisors of a prime $p$ are $1$ and $p$.

The distinct elements in the orbit of $x$ are $x, \sigma(x), \dots, \sigma^{d-1}(x)$, so its size is $d \in \{1, p\}$, and two orbits that meet are equal — giving a partition of $S$.`,
      concepts: ['partitions', 'primes', 'divisibility'],
    },
    {
      title: 'Fixed tuples are solutions to g^p = e',
      claim: r`A tuple $x = (g_1, \dots, g_p) \in S$ has orbit size $1$ if and only if $g_1 = g_2 = \dots = g_p = g$ for some $g \in G$ with $g^p = e$.`,
      why: r`Orbit size $1$ means $\sigma(x) = x$, i.e. $(g_2, \dots, g_p, g_1) = (g_1, \dots, g_p)$, which equates every entry to the next: $g_1 = g_2 = \dots = g_p$. Membership in $S$ then says $g^p = e$.`,
      detail: r`Conversely, any constant tuple $(g, g, \dots, g)$ with $g^p = e$ lies in $S$ and is clearly unchanged by $\sigma$.

So the number $k$ of size-$1$ orbits is **literally** the number of solutions in $G$ to $g^p = e$. One solution is always present: the identity $g = e$, giving $(e, e, \dots, e)$, so $k \ge 1$.`,
      concepts: ['groups'],
    },
    {
      title: 'Count mod p to find an element of order p',
      claim: r`If there are $k$ fixed tuples and $m$ orbits of size $p$, then $|G|^{p-1} = k + pm$, so $p \mid k$. Since $k \ge 1$, we get $k \ge p \ge 2$: some $g \ne e$ satisfies $g^p = e$, and its order is $p$. $\qquad\blacksquare$`,
      why: r`Step 1 gave $p \mid |S| = k + pm$, so $p \mid k$. Because $(e, \dots, e)$ is fixed, $k \ge 1$, and the smallest positive multiple of $p$ is $p \ge 2$. Any other fixed tuple $(g, \dots, g)$ has $g \ne e$ and $g^p = e$; since $p$ is prime, the order of $g$ divides $p$ and exceeds $1$, so it equals $p$.`,
      detail: r`Check the final deduction: let $d$ be the order of $g$. Since $g^p = e$, $d \mid p$. Since $g \ne e$, $d \gt 1$. Because $p$ is prime, $d = p$.

**Where this fails for composite divisors:** if $p$ is composite, orbits can have intermediate sizes dividing $p$ (like size $2$ or $3$ when $p = 6$), so $|S| \equiv k \pmod p$ breaks down — and indeed $A_4$ has order $12$ with no element of order $6$.

**In Step 5 of the Galois roadmap:** $x^5 - 4x + 2$ is irreducible of degree $5$, so $5$ divides the order of its Galois group $G \subseteq S_5$. Cauchy's theorem hands us an element of order $5$ in $G$ — which in $S_5$ must be a $5$-cycle!`,
      concepts: ['modular', 'groups', 'primes'],
      check: {
        prompt: r`Why does McKay's argument prove $k \ge 2$ instead of stopping at $k = 0$?`,
        options: [
          r`Because $(e, e, \dots, e)$ is always a fixed tuple, so $k \ge 1$, and $p \mid k$ forces $k \ge p \ge 2$`,
          r`Because every group has at least two identity elements`,
          r`Because $m$ is always zero`,
        ],
        answer: 0,
        explain: r`Divisibility $p \mid k$ alone would allow $k = 0$. The trivial solution $(e, \dots, e)$ rules out $k = 0$, forcing at least $p - 1$ non-identity solutions.`,
      },
    },
  ],
  takeaway: r`Count $p$-tuples multiplying to $e$ and partition them by cyclic shift: every non-constant orbit has size $p$, so $p$ divides the number of solutions to $g^p = e$, forcing a non-identity element of order $p$.`,
};
