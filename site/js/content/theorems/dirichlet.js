import { svg, rect, path, text } from '../figures.js';

const r = String.raw;

// Primes up to x in the classes 1 and 3 mod 4, as shares of the odd primes up to x:
// both tend to one half (Chebyshev's bias keeps 3 mod 4 slightly ahead).
export const counts = [[100, 11, 13], [1000, 80, 87], [10000, 609, 619], [100000, 4783, 4808], [1000000, 39175, 39322]];
const B = 170, H = 140;
const race = svg('0 0 340 215', 'Paired bars for x = 100, 1000, 10000, 100000 and one million: the share of odd primes up to x that are 1 mod 4 and 3 mod 4. All bars are close to a dashed line at one half; 3 mod 4 is always slightly ahead',
  ...counts.flatMap(([, a, b], i) => {
    const x = 30 + i * 62, t = a + b;
    return [rect(x, B - H * a / t, 22, H * a / t, 'f-bar'), rect(x + 24, B - H * b / t, 22, H * b / t, 'f-bar2')];
  }),
  path(`M22 ${B - H / 2}H330`, 'f-alt'),
  path(`M22 ${B}H330`, 'f-axis'),
  ...counts.map(([x], i) => text(53 + i * 62, B + 16, x === 1000000 ? '10⁶' : `10${'⁰¹²³⁴⁵'[Math.log10(x)]}`, 'f-pt')),
  text(176, B + 36, 'x', 'f-pt'),
  text(40, 18, '1 mod 4', 'f-sm f-start'), rect(22, 9, 12, 12, 'f-bar'),
  text(130, 18, '3 mod 4', 'f-sm f-start'), rect(112, 9, 12, 12, 'f-bar2'),
  text(300, B - H / 2 - 8, '½', 'f-sm f-acc'));

export default {
  id: 'dirichlet',
  field: 'Number theory',
  title: r`Dirichlet's theorem: primes in every progression`,
  attribution: 'Peter Gustav Lejeune Dirichlet, 1837; the modulus-4 case in full',
  statement: r`Infinitely many primes are $\equiv 1 \pmod 4$, and infinitely many are $\equiv 3 \pmod 4$; in fact $\sum_{p \equiv 1\,(4)} \frac1p$ and $\sum_{p \equiv 3\,(4)} \frac1p$ both diverge. More generally, if $\gcd(a, q) = 1$ there are infinitely many primes $p \equiv a \pmod q$.`,
  figure: {
    svgs: [race],
    caption: r`Among the odd primes up to $x$, the share $\equiv 1$ and the share $\equiv 3 \pmod 4$. Both tend to $\frac12$: up to $10^6$ the counts are $39175$ and $39322$. That limit is the Prime Number Theorem in progressions; this proof shows the weaker fact that each class gets infinitely many.`,
  },
  prereqs: ['modular', 'series', 'logarithm', 'groups'],
  requiresTheorems: ['euler', 'primes3mod4'],
  intro: r`Euclid-style tricks prove infinitely many primes $\equiv 3 \pmod 4$ (an earlier proof here), and with more work $\equiv 1 \pmod 4$, but each progression needs its own trick and most have none. Dirichlet found one method for all of them: run Euler's proof that $\sum 1/p$ diverges, but weight each prime by a **character**, so that the sums over the different classes can be separated. It's the first use of $L$-functions, the objects the Riemann Hypothesis and the Langlands program are about.`,
  steps: [
    {
      title: 'A character that sorts the primes',
      claim: r`Let $\chi(n) = 0$ for even $n$, $1$ for $n \equiv 1$ and $-1$ for $n \equiv 3 \pmod 4$. Then $\chi(mn) = \chi(m)\chi(n)$ for all $m, n$, and for odd primes $p$: $\ \mathbf 1_{p \equiv 1} = \frac{1 + \chi(p)}{2}$, $\ \mathbf 1_{p \equiv 3} = \frac{1 - \chi(p)}{2}$.`,
      why: r`Multiplicativity: if either is even, both sides are $0$; otherwise $\chi$ records whether a number is $\equiv 3$, and a product is $\equiv 3$ exactly when one factor is: $1\cdot 1 = 1$, $1\cdot 3 = 3$, $3 \cdot 3 = 9 \equiv 1$. That is the multiplication table of $\{1, -1\}$.`,
      detail: r`So $\chi$ is a homomorphism from the group $(\mathbb{Z}/4)^\times = \{1, 3\}$ to $\{\pm1\}$, extended by $0$ to the even numbers: a **Dirichlet character** mod $4$. The other one is the trivial character $\chi_0$, which is $1$ on odd numbers.

To count primes $\equiv 1$, sum $\frac{1 + \chi(p)}{2}$ over odd primes: it is $1$ on the class you want and $0$ on the other. So it suffices to understand two sums, $\sum_p p^{-s}$ and $\sum_p \chi(p)\,p^{-s}$.`,
      concepts: ['modular', 'groups'],
      check: {
        prompt: r`What is $\chi(15)$?`,
        options: [r`$-1$`, r`$1$`, r`$0$`],
        answer: 0,
        explain: r`$15 \equiv 3 \pmod 4$, so $\chi(15) = -1$. Check multiplicativity: $\chi(3)\chi(5) = (-1)(1) = -1$.`,
      },
    },
    {
      title: 'Two Euler products',
      claim: r`For real $s \gt 1$: $\ \zeta(s) = \displaystyle\prod_p \frac{1}{1 - p^{-s}}\ $ and $\ L(s, \chi) = \displaystyle\sum_{n \ge 1}\frac{\chi(n)}{n^s} = \prod_p \frac{1}{1 - \chi(p)p^{-s}}$.`,
      why: r`Same proof as Euler's: expand each factor as a geometric series $\sum_k \chi(p)^k p^{-ks} = \sum_k \chi(p^k) p^{-ks}$, multiply out, and use unique factorisation. Multiplicativity of $\chi$ is what lets $\chi(p_1^{k_1}\cdots p_r^{k_r})$ split into $\prod \chi(p_i)^{k_i}$.`,
      detail: r`Absolute convergence for $s \gt 1$ (since $|\chi(n)| \le 1$ and $\sum n^{-s}$ converges) justifies rearranging.

Written out:
$$L(s, \chi) = 1 - \frac{1}{3^s} + \frac{1}{5^s} - \frac{1}{7^s} + \frac{1}{9^s} - \cdots = \frac{1}{1 + 3^{-s}}\cdot\frac{1}{1 - 5^{-s}}\cdot\frac{1}{1 + 7^{-s}}\cdots$$
The prime $2$ contributes the factor $\frac{1}{1 - 0} = 1$.`,
      concepts: ['series', 'primes'],
    },
    {
      title: 'Taking logarithms',
      claim: r`As $s \to 1^+$: $\ \log\zeta(s) = \displaystyle\sum_p \frac{1}{p^s} + O(1)\ $ and $\ \log L(s, \chi) = \displaystyle\sum_p \frac{\chi(p)}{p^s} + O(1)$, with the $O(1)$ terms bounded by $1$.`,
      why: r`$-\log(1 - z) = z + \frac{z^2}{2} + \frac{z^3}{3} + \cdots$ for $|z| \lt 1$. Taking $z = \chi(p)p^{-s}$ and summing over $p$, the first terms give the prime sum, and the rest are at most $\sum_p \sum_{k \ge 2} p^{-k} = \sum_p \frac{1}{p(p-1)} \le \sum_{n \ge 2}\frac{1}{n(n-1)} = 1$.`,
      detail: r`The log of a product is the sum of the logs; with $z_p = \chi(p)p^{-s}$,
$$\log L(s,\chi) = \sum_p -\log(1 - z_p) = \sum_p z_p + \sum_p \Big(\frac{z_p^2}{2} + \frac{z_p^3}{3} + \cdots\Big).$$
Each tail is at most $\sum_{k\ge2} p^{-k} = \frac{1}{p^2}\cdot\frac{1}{1 - 1/p} = \frac{1}{p(p-1)}$ in absolute value, and the telescoping sum $\sum_{n \ge 2}\big(\frac1{n-1} - \frac1n\big) = 1$ bounds the total.

(Here $L(s, \chi) \gt 0$, as the next step shows, so the real logarithm makes sense.)`,
      concepts: ['logarithm', 'series'],
    },
    {
      title: 'The key fact: L(1, χ) is not zero',
      claim: r`For every $s \ge 1$: $\ \frac23 \le L(s, \chi) \le 1$. In particular $\log L(s, \chi)$ stays bounded as $s \to 1^+$, and $L(1, \chi) = 1 - \frac13 + \frac15 - \cdots = \frac{\pi}{4}$.`,
      why: r`$L(s, \chi)$ is an alternating series with decreasing terms. Group it as $(1 - 3^{-s}) + (5^{-s} - 7^{-s}) + \cdots$, all brackets positive, so it's at least $1 - 3^{-s} \ge \frac23$; and as $1 - (3^{-s} - 5^{-s}) - \cdots$, so it's at most $1$.`,
      detail: r`This is where the whole proof lives. Compare $\zeta(s)$: its log blows up as $s \to 1^+$ because of the pole, which is how Euler got $\sum 1/p = \infty$. For $\chi$ the signs make $L(s, \chi)$ converge to a **finite, nonzero** number, so $\log L(s,\chi)$ stays bounded.

The value $\frac\pi4$ is Leibniz's series, from $\arctan 1 = \int_0^1 \frac{dt}{1+t^2}$ expanded as a geometric series. Only "nonzero" matters here, and the bound $\frac23$ already gives it.

Had $L(1, \chi)$ been $0$, $\log L$ would tend to $-\infty$ and could cancel $\log\zeta$, and the argument would say nothing about one of the classes.`,
      concepts: ['series'],
      check: {
        prompt: r`Why does $\sum_p \chi(p)p^{-s}$ stay bounded as $s \to 1^+$, while $\sum_p p^{-s}$ does not?`,
        options: [
          r`It equals $\log L(s, \chi) + O(1)$, and $L(s, \chi)$ stays between $\frac23$ and $1$; while $\zeta(s) \to \infty$`,
          r`Because there are fewer primes $\equiv 3 \pmod 4$`,
          r`Because $\chi(p) = 0$ for most primes`,
        ],
        answer: 0,
        explain: r`The difference is entirely in the $L$-values: $\zeta$ has a pole at $1$, $L(s,\chi)$ has a finite nonzero value. As the figure shows, the two classes are about equally large, so no class is "smaller".`,
      },
    },
    {
      title: 'Separating the classes',
      claim: r`As $s \to 1^+$, $\ \displaystyle\sum_{p \equiv 1\,(4)} \frac{1}{p^s} = \frac12\log\zeta(s) + O(1) \to \infty$, and likewise for $p \equiv 3$. So both classes contain infinitely many primes, and $\sum 1/p$ over either diverges. $\blacksquare$`,
      why: r`Sum $\frac{1 + \chi(p)}{2}p^{-s}$ over odd primes: it's $\frac12\big(\sum_p p^{-s} - 2^{-s}\big) + \frac12\sum_p\chi(p)p^{-s} = \frac12\log\zeta(s) + O(1)$ by the last two steps. And $\zeta(s) \ge \sum_{n \le N} n^{-s} \to \sum_{n \le N}\frac1n$, which is as large as you like.`,
      detail: r`For the class $3$, use $\frac{1 - \chi(p)}{2}$ instead: the $\chi$ term enters with a minus sign, but it is still $O(1)$.

If there were only finitely many primes $\equiv 1 \pmod 4$, the left side would be a finite sum, bounded as $s \to 1^+$. It isn't. And since $\sum_{p\equiv1} p^{-s} \le \sum_{p\equiv1} p^{-1}$, the full series $\sum_{p \equiv 1} \frac1p$ diverges too.

So each class carries "half" of Euler's divergence. That is a first glimpse of equidistribution: in the limit each class gets half of the primes, as the figure suggests.`,
      concepts: ['logarithm'],
      check: {
        prompt: r`What exactly does the factor $\frac12$ in front of $\log\zeta(s)$ come from?`,
        options: [
          r`From $\mathbf{1}_{p\equiv 1} = \frac{1 + \chi(p)}{2}$: two classes, two characters`,
          r`From $L(1, \chi) = \frac\pi4$`,
          r`From removing the prime $2$`,
        ],
        answer: 0,
        explain: r`Mod $q$ there are $\varphi(q)$ classes and $\varphi(q)$ characters, and the factor becomes $\frac{1}{\varphi(q)}$: each class gets an equal share of the divergence.`,
      },
    },
    {
      title: 'Every modulus',
      claim: r`For any $q$, the characters of $(\mathbb{Z}/q)^\times$ separate the classes: $\mathbf 1_{n \equiv a} = \frac{1}{\varphi(q)}\sum_\chi \overline{\chi(a)}\chi(n)$. The same argument gives infinitely many primes $\equiv a \pmod q$, **provided** $L(1, \chi) \ne 0$ for every non-trivial character $\chi$.`,
      cited: r`Dirichlet 1837 (via the class number formula for real $\chi$); elementary proofs of $L(1,\chi) \ne 0$ by Mertens 1897 and Monsky 1993`,
      why: r`Summing over primes: $\sum_{p \equiv a} p^{-s} = \frac{1}{\varphi(q)}\big(\log\zeta(s) + \sum_{\chi \ne \chi_0}\overline{\chi(a)}\log L(s, \chi)\big) + O(1)$. If each $L(1, \chi)$ is finite and nonzero, only $\log\zeta$ blows up.`,
      detail: r`The hard part is $L(1, \chi) \ne 0$, and it splits in two:
- **Complex $\chi$** ($\chi \ne \bar\chi$): the product $\prod_\chi L(s, \chi)$ over all characters mod $q$ is a Dirichlet series with nonnegative coefficients, so it is at least $1$ for $s \gt 1$. A zero of $L(s, \chi)$ at $1$ would come with a zero of $L(s, \bar\chi)$, and two zeros beat the single pole of $\zeta$, sending the product to $0$. The same idea as Mertens' trick for $\zeta(1 + it) \ne 0$.
- **Real $\chi$** ($\chi = \bar\chi$, values $\pm1$): only one zero against one pole, so that argument fails. Dirichlet used his class number formula: $L(1, \chi)$ is a positive multiple of the class number of a quadratic field, which is at least $1$.

For $q = 4$ the only non-trivial character is real, and the alternating series did the job directly.`,
      concepts: ['groups', 'complex'],
      subpaths: ['mertens'],
    },
    {
      title: 'Equal shares, and the Riemann Hypothesis',
      claim: r`Each class gets the same share: $\pi(x; q, a) \sim \dfrac{1}{\varphi(q)}\cdot\dfrac{x}{\log x}$. How fast this kicks in is controlled by the zeros of the $L(s, \chi)$, and GRH would make the error about $\sqrt x$.`,
      cited: r`de la Vallée Poussin 1896 (Prime Number Theorem in progressions)`,
      why: r`The PNT proof goes through with $\zeta$ replaced by each $L(s, \chi)$: no zeros on $\operatorname{Re} s = 1$, then a Tauberian argument. Each zero of each $L(s, \chi)$ adds a wave to the count in each class, weighted by $\overline{\chi(a)}$.`,
      detail: r`This is exactly the toolkit of the 2026 proof of the Riemann Hypothesis: its prime sum runs over $n \equiv 1 \pmod Q$, detected by all the characters mod $Q$, and the Prime Number Theorem in progressions computes its expected value. The twists by a quadratic character $\chi_d$ are what bring in the primes that stay inert in $\mathbb{Q}(\sqrt{-d})$, the analogues of the primes $\equiv 3 \pmod 4$ here.

The slight lead of $3 \bmod 4$ in the figure is **Chebyshev's bias**: it holds for most $x$ but not all ($1 \bmod 4$ first leads at $x = 26861$), and Rubinstein and Sarnak (1994) quantified it, assuming GRH.`,
      concepts: ['primes', 'complex'],
    },
  ],
  takeaway: r`Weight Euler's prime sum by a character: the trivial one diverges, the others stay bounded because $L(1, \chi) \ne 0$, so every class inherits its share of the divergence.`,
};
