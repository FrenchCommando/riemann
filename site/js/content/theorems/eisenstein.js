import { svg, rect, path, text } from '../figures.js';

const r = String.raw;

// Exported for tests: find a prime p satisfying Eisenstein's criterion for coeffs [a_0, ..., a_n].
export function eisensteinPrime(coeffs) {
  const lead = Math.abs(coeffs[coeffs.length - 1]);
  const c0 = Math.abs(coeffs[0]);
  if (lead === 0 || c0 === 0) return null;
  let rem = c0;
  for (let p = 2; p * p <= rem; p++) {
    if (rem % p !== 0) continue;
    while (rem % p === 0) rem /= p;
    if (lead % p !== 0 && c0 % (p * p) !== 0 && coeffs.slice(0, -1).every((c) => c % p === 0)) return p;
  }
  if (rem > 1 && lead % rem !== 0 && c0 % (rem * rem) !== 0 && coeffs.slice(0, -1).every((c) => c % rem === 0)) return rem;
  return null;
}

// Coefficient divisibility diagram for x^5 - 4x + 2 at p = 2.
const terms = [
  { term: 'x⁵', coef: '1', note: '2 ∤ 1', cls: 'f-tri' },
  { term: 'x⁴', coef: '0', note: '2 | 0', cls: 'f-sq' },
  { term: 'x³', coef: '0', note: '2 | 0', cls: 'f-sq' },
  { term: 'x²', coef: '0', note: '2 | 0', cls: 'f-sq' },
  { term: 'x', coef: '−4', note: '2 | −4', cls: 'f-sq' },
  { term: '1', coef: '2', note: '2 | 2, 4 ∤ 2', cls: 'f-d0' },
];
const CW = 56, GAP = 4, X0 = 14;
const eisFig = svg('0 0 384 195', 'Eisenstein criterion for x to the fifth minus 4x plus 2 with prime p = 2: leading coefficient 1 is not divisible by 2, all lower coefficients 0, 0, 0, -4, 2 are divisible by 2, and the constant term 2 is not divisible by 4, so mod 2 the polynomial collapses to x to the fifth',
  ...terms.map((t, i) => {
    const x = X0 + i * (CW + GAP);
    return rect(x, 28, CW, 62, t.cls)
      + text(x + CW / 2, 18, t.term, 'f-pt')
      + text(x + CW / 2, 62, t.coef, 'f-sm f-v')
      + text(x + CW / 2, 108, t.note, 'f-pt');
  }),
  path('M192 122V146', 'f-axis'),
  text(192, 166, 'mod 2:  f(x) ≡ x⁵  (only factors: xʳ · xˢ)', 'f-sm f-acc'),
  text(192, 184, '⇒  2 | b₀ and 2 | c₀  ⇒  4 | a₀  (contradiction!)', 'f-pt'));

export default {
  id: 'eisenstein',
  field: 'Algebra',
  title: "Eisenstein's irreducibility criterion",
  attribution: 'Theodor Schönemann, 1846; Gotthold Eisenstein, 1850; Gauss, 1801 (Gauss lemma)',
  statement: r`Let $f(x) = a_n x^n + \dots + a_1 x + a_0 \in \mathbb{Z}[x]$. If a prime $p$ divides $a_0, a_1, \dots, a_{n-1}$, does not divide $a_n$, and $p^2 \nmid a_0$, then $f(x)$ is **irreducible** over $\mathbb{Q}$ (it cannot factor into two polynomials of positive degree).`,
  figure: {
    svgs: [eisFig],
    caption: r`Testing $x^5 - 4x + 2$ with $p = 2$: every coefficient except the leading $1$ is even, and the constant term $2$ is not divisible by $4$. Reducing mod $2$ forces any putative factorisation to split $x^5$ into $x^r \cdot x^s$, making both constant terms even.`,
  },
  prereqs: ['polynomials', 'primes', 'modular', 'contradiction'],
  requiresTheorems: ['fta'],
  intro: r`Step 5 of the Galois roadmap starts by declaring that $x^5 - 4x + 2$ is irreducible over $\mathbb{Q}$, citing Eisenstein's criterion. Proving that criterion takes two clean ideas: Gauss's lemma moves any rational factorisation into the integers, and reducing modulo $p$ collapses $f(x)$ to a single power $a_n x^n$.`,
  steps: [
    {
      title: "Gauss's lemma: primitive times primitive is primitive",
      claim: r`Call a nonzero integer polynomial **primitive** if the gcd of its coefficients is $1$. The product of two primitive polynomials in $\mathbb{Z}[x]$ is primitive.`,
      why: r`Suppose $g(x) = \sum b_i x^i$ and $h(x) = \sum c_j x^j$ are primitive, yet a prime $q$ divides every coefficient of $gh$. Let $r$ be the smallest index with $q \nmid b_r$, and $s$ the smallest with $q \nmid c_s$. In the coefficient of $x^{r+s}$ in $gh$, every term except $b_r c_s$ is divisible by $q$, forcing $q \mid b_r c_s$: impossible.`,
      detail: r`Write out the coefficient $d_{r+s}$ of $x^{r+s}$ in $g(x)h(x)$:
$$d_{r+s} = b_r c_s + \sum_{i \lt r} b_i c_{r+s-i} + \sum_{j \lt s} b_{r+s-j} c_j.$$
Check the two sums:
- In the first sum, $i \lt r$, so by minimality of $r$ we have $q \mid b_i$.
- In the second sum, $j \lt s$, so by minimality of $s$ we have $q \mid c_j$.

Therefore $d_{r+s} \equiv b_r c_s \pmod q$. If $q \mid d_{r+s}$, then $q \mid b_r c_s$, so by Euclid's lemma (from the Fundamental Theorem of Arithmetic) $q \mid b_r$ or $q \mid c_s$ — contradicting our choice of $r$ and $s$.`,
      concepts: ['polynomials', 'primes', 'contradiction'],
    },
    {
      title: 'Factoring over ℚ implies factoring over ℤ',
      claim: r`If $f \in \mathbb{Z}[x]$ factors in $\mathbb{Q}[x]$ into two polynomials of positive degree, then $f = gh$ for some $g, h \in \mathbb{Z}[x]$ of the same degrees.`,
      why: r`Clear denominators and factor out coefficient gcds from the rational factors: $G = \frac{u_1}{v_1} g$ and $H = \frac{u_2}{v_2} h$ with $g, h \in \mathbb{Z}[x]$ primitive. Then $v_1 v_2 f = u_1 u_2 g h$. By Step 1, $gh$ is primitive, so taking the coefficient gcd of both sides gives $v_1 v_2 c(f) = |u_1 u_2|$, making $\frac{u_1 u_2}{v_1 v_2} = \pm c(f)$ an integer.`,
      detail: r`Let $c(f) \ge 1$ be the **content** (gcd of the coefficients) of $f \in \mathbb{Z}[x]$. For any nonzero integer $m$, $c(mf) = |m|\,c(f)$, and $c(gh) = 1$ since $gh$ is primitive by Step 1.

From $v_1 v_2 f = u_1 u_2 g h$ (an equality in $\mathbb{Z}[x]$), take the content of both sides:
$$v_1 v_2 c(f) = |u_1 u_2| \cdot c(gh) = |u_1 u_2|.$$
Hence $\frac{u_1 u_2}{v_1 v_2} = \pm c(f) \in \mathbb{Z}$, and substituting back gives
$$f = \big(\pm c(f)\,g\big) h \in \mathbb{Z}[x],$$
with $\deg(\pm c(f)\,g) = \deg G \ge 1$ and $\deg h = \deg H \ge 1$.`,
      concepts: ['polynomials', 'gcd'],
      check: {
        prompt: r`Why do we need Gauss's lemma before reducing $f = GH$ modulo $p$?`,
        options: [
          r`A factorisation in $\mathbb{Q}[x]$ can have fractions with $p$ in the denominator; Gauss's lemma guarantees an integer factorisation in $\mathbb{Z}[x]$`,
          r`Because polynomials in $\mathbb{Q}[x]$ cannot have roots`,
          r`Because $f(x)$ might not have integer coefficients`,
        ],
        answer: 0,
        explain: r`You cannot reduce a fraction like $\frac{1}{p}$ modulo $p$. Gauss's lemma ensures that if $f$ factors at all over $\mathbb{Q}$, it already factors in $\mathbb{Z}[x]$ with no denominators.`,
      },
    },
    {
      title: 'Reduce the factorisation modulo p',
      claim: r`Suppose for contradiction that $f = gh$ in $\mathbb{Z}[x]$ with $\deg g = r \ge 1$ and $\deg h = s \ge 1$ ($r + s = n$). Reducing coefficients modulo $p$ gives $\bar a_n x^n = \bar g(x)\,\bar h(x)$ in $\mathbb{F}_p[x]$.`,
      why: r`Since $p \mid a_0, \dots, a_{n-1}$, every term of $f$ except the leading one vanishes mod $p$, leaving $\bar f(x) = \bar a_n x^n$. Because $p \nmid a_n$, $\bar a_n \ne 0$ in $\mathbb{F}_p$.`,
      detail: r`Write $g(x) = b_r x^r + \dots + b_0$ and $h(x) = c_s x^s + \dots + c_0$. Comparing leading coefficients of $f = gh$ gives $a_n = b_r c_s$.

Since $p \nmid a_n$, neither $b_r$ nor $c_s$ is divisible by $p$, so $\bar b_r \ne 0$ and $\bar c_s \ne 0$ in $\mathbb{F}_p$. Thus neither factor loses degree when reduced mod $p$: $\deg \bar g = r \ge 1$ and $\deg \bar h = s \ge 1$.`,
      concepts: ['modular', 'polynomials'],
    },
    {
      title: 'Both reduced factors must be pure powers of x',
      claim: r`In $\mathbb{F}_p[x]$, $\bar g(x) = \bar b_r x^r$ and $\bar h(x) = \bar c_s x^s$. In particular, $p \mid b_0$ and $p \mid c_0$.`,
      why: r`Over a field $\mathbb{F}_p$, polynomials factor uniquely into irreducibles (by polynomial division and Euclid's algorithm, just like $\mathbb{Z}$). Since $\bar g(x)\,\bar h(x) = \bar a_n x^n$ and $x$ is irreducible, every irreducible factor of $\bar g$ or $\bar h$ must be $x$ itself.`,
      detail: r`You can even verify this without invoking full unique factorisation in $\mathbb{F}_p[x]$! Write $\bar g(x) = x^k u(x)$ with $u(0) \ne 0$ and $\bar h(x) = x^\ell v(x)$ with $v(0) \ne 0$. Then
$$\bar a_n x^n = x^{k+\ell} u(x) v(x).$$
Cancel $x^{k+\ell}$: if $k + \ell \lt n$, then $x$ divides $u(x) v(x)$, so setting $x = 0$ gives $u(0)v(0) = 0$ in the field $\mathbb{F}_p$ — impossible since a field has no zero divisors!

Hence $k + \ell = n = r + s$. Since $k \le r$ and $\ell \le s$, we must have $k = r$ and $\ell = s$, so $\bar g(x) = \bar b_r x^r$ and $\bar h(x) = \bar c_s x^s$. Because $r, s \ge 1$, both constant terms vanish mod $p$: $p \mid b_0$ and $p \mid c_0$.`,
      concepts: ['fields', 'polynomials'],
      check: {
        prompt: r`Why is $\mathbb{F}_p$ being a field essential in Step 4?`,
        options: [
          r`With no zero divisors, $u(0)v(0) = 0$ forces $u(0) = 0$ or $v(0) = 0$, pinning $\bar g$ and $\bar h$ to pure powers of $x$`,
          r`Because $x^n$ has $n$ distinct roots in $\mathbb{F}_p$`,
          r`Because $p$ must be greater than $n$`,
        ],
        answer: 0,
        explain: r`In a ring with zero divisors (like $\mathbb{Z}/4$), $(2x + 1)(2x + 1) = 4x^2 + 4x + 1 = 1$, breaking degree counting and unique factorisation. Over the field $\mathbb{F}_p$, $u(0)v(0) = 0$ is impossible when both are nonzero.`,
      },
    },
    {
      title: 'Contradiction from p² ∤ a₀, and our quintic',
      claim: r`Since $a_0 = b_0 c_0$ with $p \mid b_0$ and $p \mid c_0$, we get $p^2 \mid a_0$, contradicting the hypothesis. Hence $f$ is irreducible over $\mathbb{Q}$. $\qquad\blacksquare$`,
      why: r`Multiplying two multiples of $p$ produces a multiple of $p^2$. The hypothesis $p^2 \nmid a_0$ forbids that, so no factorisation into lower-degree polynomials can exist.`,
      detail: r`**Back to Step 5 of the Galois roadmap:** apply the criterion to $f(x) = x^5 - 4x + 2$ with $p = 2$:
- Leading coefficient $a_5 = 1$: $2 \nmid 1$. ✓
- Lower coefficients $a_4 = a_3 = a_2 = 0$, $a_1 = -4$, $a_0 = 2$: all divisible by $2$. ✓
- Constant term $a_0 = 2$: $2^2 = 4 \nmid 2$. ✓

Therefore $x^5 - 4x + 2$ is irreducible over $\mathbb{Q}$. That means its Galois group acts transitively on its five roots, so $5$ divides the group's order — handing the baton to Cauchy's theorem for the $5$-cycle!

**Bonus classic:** for any prime $p$, the cyclotomic polynomial $\Phi_p(x) = 1 + x + \dots + x^{p-1} = \frac{x^p - 1}{x - 1}$ is irreducible by shifting $x \mapsto y + 1$: $\Phi_p(y + 1) = \frac{(y + 1)^p - 1}{y} = y^{p-1} + \binom{p}{p-1} y^{p-2} + \dots + \binom{p}{1}$, which is Eisenstein at $p$!`,
      concepts: ['primes', 'contradiction'],
    },
  ],
  takeaway: r`Gauss's lemma moves rational factors into $\mathbb{Z}[x]$; reducing mod $p$ collapses $f$ to $\bar a_n x^n$, forcing $p$ into both constant terms and contradicting $p^2 \nmid a_0$.`,
};
