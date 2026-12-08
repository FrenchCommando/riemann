import { svg, rect, path, text, dot } from '../figures.js';

const r = String.raw;

// 30 choose 15 = 2^4 * 3^2 * 5 * 17 * 19 * 23 * 29. Primes up to 30 on a line:
// filled if they divide it, hollow if not. (10, 15] is the zone that never
// appears, (15, 30] the zone that always does.
const n = 15, X = (k) => 12 + k * 10.5;
const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
// Exported for tests: the primes dividing 30 choose 15, and the chain of step 1.
export const divides = new Set([2, 3, 5, 17, 19, 23, 29]);
export const chain = [2, 3, 5, 7, 13, 23, 43, 83, 163, 317, 631];
const numberLine = svg('0 0 340 120', 'Number line from 0 to 30 marking the primes. Those dividing 30 choose 15 are filled: 2, 3, 5 and every prime from 17 to 29. The primes 7, 11 and 13 are hollow. The band from 10 to 15 is shaded as the zone where primes never divide it, and the band from 15 to 30 as the zone where they always do',
  rect(X(2 * n / 3), 30, X(n) - X(2 * n / 3), 50, 'f-tri'),
  rect(X(n), 30, X(2 * n) - X(n), 50, 'f-strip'),
  path(`M${X(0)} 55H${X(30) + 6}`, 'f-axis'),
  ...primes.map((p) => dot(X(p), 55, divides.has(p) ? 'f-dot2' : 'f-dot', 4)),
  ...primes.map((p) => text(X(p), 72, String(p), 'f-pt')),
  text(X(0), 72, '0', 'f-pt'),
  text((X(2 * n / 3) + X(n)) / 2, 22, 'never', 'f-sm'),
  text((X(n) + X(2 * n)) / 2, 22, 'always, once', 'f-sm'),
  text(X(4), 22, 'small primes', 'f-sm'), text(X(4), 98, 'powers ≤ 30', 'f-pt'),
  text(X(10), 98, '2n/3', 'f-pt f-acc'), text(X(15), 98, 'n', 'f-pt f-acc'), text(X(30), 98, '2n', 'f-pt f-acc'));

export default {
  id: 'bertrand',
  field: 'Number theory',
  title: r`Bertrand's postulate: a prime between $n$ and $2n$`,
  attribution: 'Conjectured by Joseph Bertrand, 1845; proved by Chebyshev, 1852; this proof is Erdős\'s, 1932',
  statement: r`For every integer $n \ge 1$ there is a prime $p$ with $n \lt p \le 2n$.`,
  figure: {
    svgs: [numberLine],
    caption: r`$\binom{30}{15} = 155117520 = 2^4 \cdot 3^2 \cdot 5 \cdot 17 \cdot 19 \cdot 23 \cdot 29$. Every prime in $(15, 30]$ divides it exactly once, no prime in $(10, 15]$ divides it, and the small primes appear to powers at most $30$. The proof shows that if the right-hand band were empty, the number would be too small.`,
  },
  prereqs: ['binomial', 'legendre', 'logarithm', 'induction'],
  requiresTheorems: ['chebyshev'],
  intro: r`Chebyshev's bound says there are about $x/\log x$ primes up to $x$, but on its own it doesn't stop them from bunching up, leaving long empty stretches. Bertrand's postulate says the gaps can never be that long: you can always find a prime before doubling. At 19, Erdős found a proof built from the same number as Chebyshev's, $\binom{2n}{n}$, by looking at *which* primes divide it.`,
  steps: [
    {
      title: 'Small n: a chain of primes',
      claim: r`The statement holds for every $n \lt 631$.`,
      why: r`In the chain $2, 3, 5, 7, 13, 23, 43, 83, 163, 317, 631$ each prime is less than twice the one before. For $n \lt 631$, let $q$ be the first prime of the chain above $n$; the one before it, $q'$, is $\le n$, so $n \lt q \lt 2q' \le 2n$.`,
      detail: r`Check the chain: $3 \lt 4$, $5 \lt 6$, $7 \lt 10$, $13 \lt 14$, $23 \lt 26$, $43 \lt 46$, $83 \lt 86$, $163 \lt 166$, $317 \lt 326$, $631 \lt 634$, and each of the eleven numbers is prime.

Example, $n = 100$: the first chain prime above $100$ is $163$, and the one before is $83 \le 100$, so $100 \lt 163 \lt 166 \le 200$. (There are 21 primes in $(100, 200]$; the chain just guarantees one.)

The general argument below works from $n = 468$ on, so the two ranges overlap.`,
      concepts: ['primes'],
    },
    {
      title: 'The product of the primes up to x is at most 4^x',
      claim: r`For every real $x \ge 1$, $\ \displaystyle\prod_{p \le x} p \le 4^{x-1}$.`,
      why: r`Induction. For odd $x = 2m + 1$, every prime $p$ with $m + 2 \le p \le 2m + 1$ divides $\binom{2m+1}{m} = \frac{(2m+1)!}{m!\,(m+1)!}$: it divides the numerator and not the denominator. And $\binom{2m+1}{m} \le 4^m$, because it and its equal twin $\binom{2m+1}{m+1}$ are two of the terms summing to $2^{2m+1}$.`,
      detail: r`It suffices to prove it for integers $x = q$. If $q \gt 2$ is even, $q$ isn't prime, so the product is the one for $q - 1$, at most $4^{q-2}$. If $q = 2m + 1$ is odd:
$$\prod_{p \le 2m+1} p = \prod_{p \le m+1} p \,\cdot \prod_{m+1 \lt p \le 2m+1} p \le 4^{m} \cdot \binom{2m+1}{m} \le 4^m \cdot 4^m = 4^{2m},$$
using the induction hypothesis for $m + 1$. The base case is $\prod_{p \le 2} p = 2 \le 4$.

So $\sum_{p \le x} \log p \lt x \log 4$: the primes up to $x$ have total "weight" at most a constant times $x$. Chebyshev's lower bound went the other way; this is his upper bound.`,
      concepts: ['binomial', 'induction'],
      check: {
        prompt: r`Why does a prime $p$ with $m + 2 \le p \le 2m + 1$ divide $\binom{2m+1}{m}$?`,
        options: [
          r`It divides $(2m+1)!$, but every factor of $m!\,(m+1)!$ is less than $p$`,
          r`Every prime divides every binomial coefficient`,
          r`Because $p$ is odd`,
        ],
        answer: 0,
        explain: r`$p$ is one of the factors $1, \dots, 2m+1$ of the numerator, while the factors in the denominator are all at most $m + 1 \lt p$, so by Euclid's lemma $p$ doesn't divide the denominator.`,
      },
    },
    {
      title: 'Three kinds of prime in the binomial coefficient',
      claim: r`For $n \ge 3$, in $\binom{2n}{n}$: (a) a prime power $p^v$ dividing it exactly has $p^v \le 2n$; (b) primes $p \gt \sqrt{2n}$ appear at most once; (c) primes with $\frac{2n}{3} \lt p \le n$ don't appear at all.`,
      figure: {
        svgs: [numberLine],
        caption: r`The case $n = 15$: no prime in $(10, 15]$ divides $\binom{30}{15}$. The prime $7$ doesn't either, which (b) allows: once is the maximum, not the rule.`,
      },
      why: r`(a) is the Legendre computation from Chebyshev's proof. (b) follows from (a): $p^2 \gt 2n$. For (c), $p^2 \gt \frac{4n^2}{9} \ge 2n$ when $n \ge 5$, so only the first term of Legendre's formula counts, and it is $\lfloor 2n/p \rfloor - 2\lfloor n/p\rfloor = 2 - 2 = 0$, since $1 \le n/p \lt \frac32$ and $2 \le 2n/p \lt 3$.`,
      detail: r`The multiplicity of $p$ in $\binom{2n}n$ is $\sum_{j \ge 1}\big(\lfloor 2n/p^j\rfloor - 2\lfloor n/p^j\rfloor\big)$, each term $0$ or $1$, and zero once $p^j \gt 2n$.

For (c): a prime in $(\frac{2n}3, n]$ appears twice in the numerator $(2n)! = 1 \cdots p \cdots 2p \cdots (2n)$, as $p$ and $2p$, and twice in the denominator $n!\,n!$, once in each $n!$. They cancel. For $n = 3, 4$ the range $(\frac{2n}{3}, n]$ holds the single prime $3$, and $\binom{6}{3} = 20$ and $\binom{8}{4} = 70$ aren't multiples of $3$.

This is the new ingredient compared with Chebyshev: the binomial coefficient has a gap in its prime factors, just below $n$.`,
      concepts: ['legendre'],
      check: {
        prompt: r`Does $13$ divide $\binom{40}{20}$?`,
        options: [
          r`Yes: $13$ and $26$ are in $40!$`,
          r`No: $13$ is in $(\frac{40}{3}, 20]$, so it appears twice above and twice below`,
          r`Yes, because $13 \lt 20$`,
        ],
        answer: 1,
        explain: r`$\lfloor 40/13 \rfloor - 2\lfloor 20/13\rfloor = 3 - 2 = 1$. So $13$ does divide it, once: $40!$ has $13$, $26$ and $39$. The range in (c) is $(\frac{2n}{3}, n] = (13.3, 20]$, and $13$ is just outside it. (Primes in it, like $17$ and $19$, give $2 - 2 = 0$.)`,
      },
    },
    {
      title: 'If no prime is in (n, 2n], the number is too small',
      claim: r`If there were no prime in $(n, 2n]$, then $\ \displaystyle\frac{4^n}{2n} \le \binom{2n}n \le (2n)^{1 + \sqrt{2n}}\cdot 4^{2n/3}$.`,
      why: r`With $(n, 2n]$ empty and $(\frac{2n}3, n]$ excluded by (c), every prime factor is at most $\frac{2n}{3}$. Those $\le \sqrt{2n}$, at most $\sqrt{2n}$ of them, each contribute at most $2n$ by (a). The others appear once by (b), and their product is at most $\prod_{p \le 2n/3} p \le 4^{2n/3}$.`,
      detail: r`The lower bound: $4^n = (1+1)^{2n}$ is a sum of $2n + 1$ binomial coefficients. Group the two end terms, $1 + 1 = 2$, into one; now there are $2n$ terms, each at most the middle one $\binom{2n}{n}$, so $\binom{2n}{n} \ge \frac{4^n}{2n}$.

The upper bound, prime by prime:
- $p \le \sqrt{2n}$: at most $\sqrt{2n}$ primes, each prime power $\le 2n$, so at most $(2n)^{\sqrt{2n}}$ in total.
- $\sqrt{2n} \lt p \le \frac{2n}{3}$: each at most once, product at most $4^{2n/3}$ by the previous lemma.
- $\frac{2n}{3} \lt p \le n$: none, by (c).
- $n \lt p \le 2n$: none, by assumption.

So $\binom{2n}{n} \le (2n)^{\sqrt{2n}} \cdot 4^{2n/3}$, and the extra factor $2n$ in the claim only weakens it, to make the next step's algebra cleaner.`,
      concepts: ['binomial', 'primes'],
    },
    {
      title: 'Exponential beats polynomial',
      claim: r`The inequality $4^{n/3} \le (2n)^{1 + \sqrt{2n}}$ fails for every $n \ge 468$. So for those $n$ a prime in $(n, 2n]$ exists, and with the chain of small primes, it exists for all $n \ge 1$. $\blacksquare$`,
      why: r`Rearranging the last step gives $4^{n/3} \le (2n)^{1+\sqrt{2n}}$. Take logs: $\frac{n}{3}\log 4 \le (1 + \sqrt{2n})\log(2n)$. The left grows like $n$, the right like $\sqrt n\log n$, so it fails for large $n$; checking the two sides numerically, the last $n$ where it holds is $467$.`,
      detail: r`At $n = 468$: left side $\frac{468}{3}\log 4 \approx 216.3$, right side $(1 + \sqrt{936})\log 936 \approx 31.6 \times 6.84 \approx 216.2$. Just barely. At $n = 1000$ it's $462$ against $350$, and the gap only widens: the left side is linear in $n$, the right side is $\sqrt n$ times a logarithm.

To make the "only widens" rigorous without a computer, set $f(n) = \frac{n}{3}\log 4 - (1 + \sqrt{2n})\log 2n$ and check $f'(n) \gt 0$ for $n \ge 468$; or follow *Proofs from THE BOOK*, which uses $a + 1 \lt 2^a$ to finish with pen and paper from $n = 4000$ and extends the chain of primes to $4001$.

So between $n$ and $2n$ there is always a prime, and in fact many: the same method, pushed, shows there are at least about $\frac{n}{3\log 2n}$ of them for large $n$.`,
      concepts: ['logarithm'],
      check: {
        prompt: r`Which part of the argument fails if you try to prove "a prime between $n$ and $1.1n$" the same way?`,
        options: [
          r`The excluded band $(\frac{2n}{3}, n]$ and the bound $4^{2n/3}$ come from the factor $2$ in $\binom{2n}{n}$; with $1.1$ the leftover primes still have product about $4^n$`,
          r`Primes between $n$ and $1.1n$ don't exist`,
          r`Legendre's formula only works for $\binom{2n}{n}$`,
        ],
        answer: 0,
        explain: r`The proof wins by comparing $4^{n}$ to $4^{2n/3}$, a saving of a third in the exponent, which beats the $(2n)^{\sqrt{2n}}$ loss. Shorter intervals need the Prime Number Theorem: it gives a prime between $n$ and $(1 + \varepsilon)n$ for every $\varepsilon \gt 0$ once $n$ is large.`,
      },
    },
    {
      title: 'Where this leads',
      claim: r`Primes in $(n, n + h]$ for much shorter $h$: the Prime Number Theorem gives $h = \varepsilon n$; Baker, Harman and Pintz (2001) proved $h = n^{0.525}$; the Riemann Hypothesis gives $h = C\sqrt n\log n$; Legendre's conjecture (a prime between consecutive squares, $h \approx 2\sqrt n$) is still open.`,
      cited: r`Hadamard and de la Vallée Poussin 1896; Cramér 1920; Baker–Harman–Pintz 2001`,
      why: r`Each shortening needs finer control of the error in $\pi(x)$ than counting factors of one binomial coefficient can give, which is where $\zeta$ and its zeros come in.`,
      detail: r`The method lives on, though. "A number divisible by many primes, but not too large, bounds a sum over those primes from above" is what Rubinstein's outline of the 2026 proof of the Riemann Hypothesis calls **Chebyshev's principle**, citing exactly Erdős's binomial argument. There the integer $\binom{2n}{n}$ is replaced by a determinant of algebraic numbers built from theta functions, whose divisibility by certain primes is forced by complex multiplication.`,
      concepts: ['primes'],
    },
  ],
  takeaway: r`$\binom{2n}{n}$ is at least $4^n/2n$, yet no prime in $(\frac{2n}{3}, n]$ divides it; without primes in $(n, 2n]$ too, what remains can't be that big.`,
};
