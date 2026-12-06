import { svg, path, text, dot } from '../figures.js';

const r = String.raw;

// Exported for tests: Eisenstein integer arithmetic in Z[omega], omega = (-1 + i*sqrt(3))/2.
export const eNorm = (a, b) => a * a - a * b + b * b;
export const eMul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c - b * d];
export function eDivRem([a, b], [c, d]) {
  // (a + b*w)/(c + d*w) = (a + b*w)*(c + d*w^2)/N(c + d*w) = (a + b*w)*(c - d - d*w)/N
  const n = eNorm(c, d);
  const [num0, num1] = eMul([a, b], [c - d, -d]);
  const q0 = Math.round(num0 / n), q1 = Math.round(num1 / n);
  const [p0, p1] = eMul([q0, q1], [c, d]);
  return { q: [q0, q1], r: [a - p0, b - p1] };
}
// Check lambda^4 | (alpha^3 - s) where lambda = 1 - omega and lambda^4 = 9 * omega^2 (norm 81).
// Note: 9 = -omega^2 * lambda^4? Wait: lambda^2 = -3*omega => lambda^4 = 9*omega^2, so lambda^4 | z iff 9 | z!
export function cubeModLambda4(a, b) {
  const [a2, b2] = eMul([a, b], [a, b]);
  const [a3, b3] = eMul([a2, b2], [a, b]);
  // Check if a3 - 1 and b3 are both divisible by 9, or a3 + 1 and b3 are both divisible by 9.
  if ((a3 - 1) % 9 === 0 && b3 % 9 === 0) return 1;
  if ((a3 + 1) % 9 === 0 && b3 % 9 === 0) return -1;
  return 0;
}

// Triangular lattice Z[omega]: 6 units on the unit circle, prime lambda = 1 - omega at norm 3.
const S = 38;
const SQ3 = Math.sqrt(3) / 2;
const toXY = (a, b) => [(a - 0.5 * b) * S, -(b * SQ3) * S];
const dots = [];
for (let a = -3; a <= 3; a++) {
  for (let b = -3; b <= 3; b++) {
    const [x, y] = toXY(a, b);
    if (Math.abs(x) > 112 || Math.abs(y) > 105) continue;
    const n = eNorm(a, b);
    const cls = (a === 1 && b === -1) ? 'f-d0' : n === 1 ? 'f-dot2' : 'f-dot';
    dots.push(dot(x, y, cls, (a === 1 && b === -1) ? 5 : n === 1 ? 4 : 2.3));
  }
}
const [wx, wy] = toXY(0, 1);
const [lx, ly] = toXY(1, -1);
const eisLat = svg('-126 -142 252 260', 'The triangular Eisenstein integer lattice Z[omega] in the complex plane: a unit circle passing through the six units plus or minus 1, plus or minus omega, plus or minus omega squared, and a dashed circle of radius root 3 hitting the prime lambda = 1 minus omega',
  path('M-116 0H116M0 -110V110', 'f-axis'),
  `<circle cx="0" cy="0" r="${S}" class="f-curve" fill="none"/>`,
  `<circle cx="0" cy="0" r="${(Math.sqrt(3) * S).toFixed(1)}" class="f-ghost"/>`,
  ...dots,
  text(S + 8, -8, '1', 'f-pt f-start'),
  text(wx - 8, wy - 8, 'ω', 'f-sm f-acc f-end'),
  text(lx + 8, ly + 4, 'λ = 1 − ω', 'f-pt f-start'),
  text(-114, -124, '6 units (N = 1)', 'f-pt f-start'),
  text(14, -124, 'N(λ) = 3', 'f-pt f-start'));

export default {
  id: 'flt3',
  field: 'Number theory',
  title: "Fermat's Last Theorem for n = 3",
  attribution: 'Leonhard Euler, 1770 (gap in unique factorisation filled by Gauss and Eisenstein)',
  statement: r`There are no nonzero integers $x, y, z$ with $x^3 + y^3 = z^3$. More generally, $\alpha^3 + \beta^3 + u\gamma^3 = 0$ has no nonzero solutions in the Eisenstein integers $\mathbb{Z}[\omega]$ for any unit $u$.`,
  figure: {
    svgs: [eisLat],
    caption: r`The triangular lattice $\mathbb{Z}[\omega]$ ($\omega = e^{2\pi i/3}$). Six units sit on the circle $N = 1$, and the prime $\lambda = 1 - \omega$ sits at norm $3$ with $\lambda^2 = -3\omega$: the exact lever that powers Euler's infinite descent.`,
  },
  prereqs: ['primes', 'complex', 'modular', 'divisibility', 'induction'],
  requiresTheorems: ['flt4', 'gaussianprimes'],
  intro: r`Step 1 of the Fermat roadmap notes that $n = 4$ (Fermat) and $n = 3$ (Euler) leave only primes $p \ge 5$. Like the Gaussian integers $\mathbb{Z}[i]$, the triangular lattice $\mathbb{Z}[\omega]$ ($\omega = e^{2\pi i/3}$) has unique factorisation — and unlike $p = 23$, here factoring $\alpha^3 + \beta^3 = (\alpha + \beta)(\alpha + \omega\beta)(\alpha + \omega^2\beta)$ actually finishes the proof by infinite descent!`,
  steps: [
    {
      title: 'The Eisenstein integers Z[ω] have unique factorisation',
      claim: r`Let $\omega = \frac{-1 + i\sqrt 3}{2}$ ($\omega^2 + \omega + 1 = 0$, $\omega^3 = 1$). On $\mathbb{Z}[\omega] = \{a + b\omega : a, b \in \mathbb{Z}\}$, the norm $N(a + b\omega) = |a + b\omega|^2 = a^2 - ab + b^2$ is multiplicative, the units are $\pm 1, \pm\omega, \pm\omega^2$, and Euclidean division leaves remainder $N(r) \le \frac34 N(\beta)$.`,
      why: r`Given $\alpha, \beta \in \mathbb{Z}[\omega]$ with $\beta \ne 0$, write $\alpha/\beta = x + y\omega$ ($x, y \in \mathbb{R}$) and round $x, y$ to the nearest integers $m, n$. Setting $q = m + n\omega$ and $r = \alpha - q\beta$ gives $|x - m| \le \frac12$ and $|y - n| \le \frac12$, so $N(\alpha/\beta - q) \le \frac14 + \frac14 + \frac14 = \frac34 \lt 1$.`,
      detail: r`Check the norm inequality carefully: let $\delta_1 = x - m$ and $\delta_2 = y - n$, with $|\delta_1|, |\delta_2| \le \frac12$. Then
$$N(\alpha/\beta - q) = \delta_1^2 - \delta_1\delta_2 + \delta_2^2 \le |\delta_1|^2 + |\delta_1||\delta_2| + |\delta_2|^2 \le \tfrac14 + \tfrac14 + \tfrac14 = \tfrac34 \lt 1.$$
Multiply by $N(\beta)$: $N(r) \le \frac34 N(\beta) \lt N(\beta)$. Just as in $\mathbb{Z}[i]$ (the Gaussian primes proof), strict descent in norm gives Euclid's algorithm, Bézout's identity, Euclid's lemma, and **unique factorisation** up to the six units $\pm 1, \pm\omega, \pm\omega^2$.`,
      concepts: ['complex', 'divisibility', 'gcd'],
    },
    {
      title: 'The prime λ = 1 − ω and cubes mod λ⁴',
      claim: r`Let $\lambda = 1 - \omega$. Then $N(\lambda) = 3$ (so $\lambda$ is prime), $3 = -\omega^2\lambda^2$, and every $\alpha \in \mathbb{Z}[\omega]$ not divisible by $\lambda$ satisfies $\alpha^3 \equiv \pm 1 \pmod{\lambda^4}$ (equivalently, $\pmod 9$).`,
      why: r`Since $N(\lambda) = 3$, there are three residue classes mod $\lambda$: $0, 1, -1$. If $\alpha = 1 + \lambda k$, factoring $\alpha^3 - 1 = (\alpha - 1)(\alpha - \omega)(\alpha - \omega^2) = \lambda^3 k(k + 1)(k + 1 + \omega)$ puts three consecutive classes mod $\lambda$ in the product, so one more factor of $\lambda$ divides it.`,
      detail: r`Check each identity directly:
- $\lambda^2 = (1 - \omega)^2 = 1 - 2\omega + \omega^2 = -3\omega$ (using $1 + \omega^2 = -\omega$), so $3 = -\omega^2\lambda^2$ and $\lambda^4 = 9\omega^2$ (hence divisibility by $\lambda^4$ is the same as divisibility by $9$).
- Every $a + b\omega = (a + b) - b\lambda \equiv a + b \pmod{\lambda}$, so $\alpha \equiv 0, 1,$ or $-1 \pmod{\lambda}$.
- If $\alpha = 1 + \lambda k$, compute the three factors of $\alpha^3 - 1$:
  - $\alpha - 1 = \lambda k$,
  - $\alpha - \omega = (1 - \omega) + \lambda k = \lambda(k + 1)$,
  - $\alpha - \omega^2 = (1 - \omega)(1 + \omega) + \lambda k = \lambda(k + 1 + \omega)$.
- Since $\omega \equiv 1 \pmod{\lambda}$, we have $k + 1 + \omega \equiv k + 2 \equiv k - 1 \pmod{\lambda}$. So $k, k + 1, k + 1 + \omega$ hit all three classes mod $\lambda$, forcing $\lambda$ to divide one of them: $\lambda^4 \mid (\alpha^3 - 1)$.

For $\alpha \equiv -1 \pmod{\lambda}$, apply the same check to $-\alpha$ to get $\alpha^3 \equiv -1 \pmod{\lambda^4}$.`,
      concepts: ['modular', 'primes'],
      check: {
        prompt: r`Why is divisibility by $\lambda^4$ in $\mathbb{Z}[\omega]$ the same as divisibility by $9$?`,
        options: [
          r`Because $\lambda^2 = -3\omega$, so $\lambda^4 = 9\omega^2$, which is a unit times $9$`,
          r`Because $\lambda = 3$`,
          r`Because $N(\lambda) = 9$`,
        ],
        answer: 0,
        explain: r`$\omega^2$ is a unit (norm $1$), so $\lambda^4 = 9\omega^2$ and $9$ generate the exact same ideal in $\mathbb{Z}[\omega]$.`,
      },
    },
    {
      title: 'λ must divide one term — in fact λ² must',
      claim: r`Suppose $\alpha^3 + \beta^3 + u\gamma^3 = 0$ with $\alpha, \beta, \gamma \in \mathbb{Z}[\omega]$ nonzero, pairwise coprime, and $u$ a unit. Then $\lambda$ divides one of them (say $\gamma = \lambda^k\gamma_0$ with $\lambda \nmid \gamma_0$), and in fact $k \ge 2$.`,
      why: r`If $\lambda \nmid \alpha\beta\gamma$, Step 2 gives $\pm 1 \pm 1 \pm u \equiv 0 \pmod{\lambda^3}$. Any sum $c + u'$ with $c \in \{0, \pm 2\}$ and $|u'| = 1$ is nonzero with norm $\le 9 \lt 27 = N(\lambda^3)$, impossible. Hence $\lambda$ divides one variable, say $\gamma$. Then $\alpha^3 + \beta^3 \equiv 0 \pmod{\lambda}$ forces opposite signs in Step 2, so $\lambda^4 \mid (\alpha^3 + \beta^3) = -u\lambda^{3k}\gamma_0^3$, giving $3k \ge 4$ and thus $k \ge 2$.`,
      detail: r`Check the mod-$\lambda^3$ impossibility when $\lambda \nmid \alpha\beta\gamma$:
By Step 2, $\alpha^3 + \beta^3 + u\gamma^3 \equiv c + u' \pmod{\lambda^3}$ with $c \in \{-2, 0, 2\}$ and $u' = \pm u$ a unit ($|u'| = 1$).
- If $c = 0$: $\lambda^3 \mid u'$, impossible since $N(u') = 1 \lt 27 = N(\lambda^3)$.
- If $c = \pm 2$: $|c + u'| \le |c| + |u'| = 3$, so $N(c + u') \le 9 \lt 27 = N(\lambda^3)$, while $|c + u'| \ge |c| - |u'| = 1 \gt 0$. No nonzero element of norm $\le 9$ can be divisible by $\lambda^3$!

So $\lambda$ divides one of $\alpha, \beta, \gamma$ (only one, by pairwise coprimality). Relabelling (and dividing by $u$ if $\lambda \mid \alpha$ or $\beta$), we may put $\lambda \mid \gamma$: write $\gamma = \lambda^k \gamma_0$ with $k \ge 1$ and $\lambda \nmid \gamma_0$. Now $\alpha^3, \beta^3 \equiv \pm 1 \pmod{\lambda^4}$; since $\lambda \mid (\alpha^3 + \beta^3)$, they cannot both be $+1$ or both $-1$ ($\pm 2 \not\equiv 0 \pmod{\lambda}$), so they cancel mod $\lambda^4$! Thus $\lambda^4 \mid \lambda^{3k}$, forcing $3k \ge 4$, i.e. $k \ge 2$.`,
      concepts: ['modular', 'contradiction', 'complex'],
    },
    {
      title: 'Factor α³ + β³ and extract cubes',
      claim: r`Take a solution with minimal $k \ge 2$. Factoring $-u\lambda^{3k}\gamma_0^3 = (\alpha + \beta)(\alpha + \omega\beta)(\alpha + \omega^2\beta)$ forces (after multiplying $\beta$ by a power of $\omega$ if needed)
$$\alpha + \beta = u_1\lambda^{3k-2}\xi^3, \qquad \alpha + \omega\beta = u_2\lambda\eta^3, \qquad \alpha + \omega^2\beta = u_3\lambda\zeta^3,$$
with units $u_i$ and pairwise coprime $\xi, \eta, \zeta$ not divisible by $\lambda$.`,
      why: r`All three factors agree mod $\lambda$, so $\lambda$ divides all three. Any two factors differ by a unit times $\lambda\beta$ (which $\lambda^2$ does not divide), so at most one factor is divisible by $\lambda^2$, and no other prime can divide two factors (or it would divide both $\lambda\beta$ and $\lambda\alpha$). Unique factorisation makes the coprime quotients units times cubes.`,
      detail: r`Verify the pairwise gcds carefully:
- Difference: $(\alpha + \beta) - (\alpha + \omega\beta) = (1 - \omega)\beta = \lambda\beta$, and the other two differences are $\omega\lambda\beta$ and $\omega^2\lambda\beta$.
- Also $\omega(\alpha + \beta) - (\alpha + \omega\beta) = (\omega - 1)\alpha = -\lambda\alpha$.
- Any prime $\pi \ne \lambda$ dividing two factors therefore divides both $\alpha$ and $\beta$, contradicting $\gcd(\alpha, \beta) = 1$.
- Likewise $\lambda^2$ cannot divide two factors (or it would divide their difference $\lambda\beta$, contradicting $\lambda \nmid \beta$).

Since the product of the three factors is divisible by $\lambda^{3k}$ ($3k \ge 6$), two of them are divisible by $\lambda$ exactly once, and the third is divisible by $\lambda^{3k-2}$. Multiplying $\beta$ by $\omega$ or $\omega^2$ leaves $\beta^3$ unchanged and permutes the three factors, so we may put $\lambda^{3k-2}$ on $\alpha + \beta$. Now $\frac{\alpha + \beta}{\lambda^{3k-2}}$, $\frac{\alpha + \omega\beta}{\lambda}$, $\frac{\alpha + \omega^2\beta}{\lambda}$ are pairwise coprime and multiply to $-u\gamma_0^3$, so by unique factorisation in $\mathbb{Z}[\omega]$ each is a unit times a cube!`,
      concepts: ['primes', 'gcd'],
      check: {
        prompt: r`Why can $\lambda^2$ divide at most one of $\alpha + \beta$, $\alpha + \omega\beta$, and $\alpha + \omega^2\beta$?`,
        options: [
          r`The difference of any two factors is a unit times $\lambda\beta$, and $\lambda \nmid \beta$`,
          r`Because $\lambda^2 = 3$ is not a cube`,
          r`Because $\alpha + \beta$ is always a unit`,
        ],
        answer: 0,
        explain: r`If $\lambda^2$ divided two of the factors, it would divide their difference $\pm\omega^j \lambda\beta$, forcing $\lambda \mid \beta$ — contradicting coprimality with $\gamma$.`,
      },
    },
    {
      title: 'Infinite descent lowers k to k − 1',
      claim: r`Using $(\alpha + \beta) + \omega(\alpha + \omega\beta) + \omega^2(\alpha + \omega^2\beta) = 0$ produces a new solution $\eta^3 + \zeta^3 + w(\lambda^{k-1}\xi)^3 = 0$ with exponent $k - 1 \lt k$ — contradiction! $\qquad\blacksquare$`,
      why: r`Substitute Step 4 into the linear identity and divide by $\lambda$: $u_1\lambda^{3k-3}\xi^3 + \omega u_2\eta^3 + \omega^2 u_3\zeta^3 = 0$. Dividing by $\omega u_2$ gives $\eta^3 + v\zeta^3 + w(\lambda^{k-1}\xi)^3 = 0$. Because $k \ge 2$, $\lambda^3 \mid \lambda^{3(k-1)}$, so $\eta^3 + v\zeta^3 \equiv 0 \pmod{\lambda^3}$, which forces $v = \pm 1$. Absorbing the sign into $\zeta$ completes the descent!`,
      detail: r`Check the identity:
$$(\alpha + \beta) + \omega(\alpha + \omega\beta) + \omega^2(\alpha + \omega^2\beta) = (1 + \omega + \omega^2)\alpha + (1 + \omega^2 + \omega)\beta = 0.$$
Plugging in Step 4 and dividing by $\lambda \cdot \omega u_2$ gives
$$\eta^3 + v\zeta^3 + w\big(\lambda^{k-1}\xi\big)^3 = 0,$$
where $v = \omega u_3 / u_2$ and $w = u_1 / (\omega u_2)$ are units.

Why $v = \pm 1$: since $k \ge 2$, we have $3(k - 1) \ge 3$, so $\eta^3 + v\zeta^3 \equiv 0 \pmod{\lambda^3}$. By Step 2, $\eta^3 \equiv \pm 1$ and $\zeta^3 \equiv \pm 1 \pmod{\lambda^3}$, so $v \equiv \pm 1 \pmod{\lambda^3}$. For the four non-real units $v \in \{\pm\omega, \pm\omega^2\}$, $|v \mp 1|$ is $1$ or $\sqrt 3$ (norm $1$ or $3$, never $0$ and never divisible by $N(\lambda^3) = 27$). Thus $v = \pm 1$.

Replacing $\zeta$ by $-\zeta$ if $v = -1$ yields $\eta^3 + \zeta^3 + w(\lambda^{k-1}\xi)^3 = 0$, a nonzero pairwise-coprime solution with $\lambda$-exponent $k - 1 \lt k$ — contradicting minimality! Hence no solution exists in $\mathbb{Z}[\omega]$, and in particular $x^3 + y^3 = z^3$ has no nonzero integer solution.

(Notice why strengthening the theorem to include the arbitrary unit $u$ was essential: the descent naturally produces a new unit $w$ in front of the $\lambda$-term!)`,
      concepts: ['induction', 'contradiction', 'modular'],
    },
  ],
  takeaway: r`In $\mathbb{Z}[\omega]$, unique factorisation splits $\alpha^3 + \beta^3$ into three almost-coprime cubes, and $\alpha^3 \equiv \pm 1 \pmod{\lambda^4}$ drives an infinite descent on the power of $\lambda = 1 - \omega$.`,
};
