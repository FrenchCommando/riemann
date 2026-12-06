import { svg, poly, path, text, dot } from '../figures.js';

const r = String.raw;

// Exported for tests: Kakeya dimension bounds in R^n from bush ((n+1)/2) and Wolff hairbrush ((n+2)/2).
export const bushDim = (n) => (n + 1) / 2;
export const hairbrushDim = (n) => (n + 2) / 2;

// Book-of-planes diagram: a vertical stem line with five pages fanning around it,
// each page carrying bristles (a 2D Córdoba problem) that stay disjoint away from the spine.
const OX = 170, OY = 152;
const page = (dx, dy, cls) => poly(`${OX},${OY - 96} ${OX + dx},${OY - 96 + dy} ${OX + dx},${OY + 20 + dy} ${OX},${OY + 20}`, cls);
const bristle = (dx, dy, t0, t1) => {
  const x0 = OX, y0 = OY - 96 + t0 * 116;
  const x1 = OX + dx * 0.92, y1 = OY - 96 + t1 * 116 + dy * 0.92;
  return path(`M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`, 'f-tube');
};
const pages = [
  [-125, -24, 'f-tri'],
  [-105, 22, 'f-sq'],
  [125, -24, 'f-tri'],
  [105, 22, 'f-sq'],
  [40, 44, 'f-tri'],
];
const hairbrushFig = svg('-20 0 380 234', 'A book of five thin planes fanning out around one vertical stem tube: each page holds bristles crossing the stem and reduces to a planar Cordoba problem, while different pages are disjoint away from the stem',
  ...pages.map(([dx, dy, cls]) => page(dx, dy, cls)),
  bristle(-125, -24, 0.25, 0.72), bristle(-125, -24, 0.7, 0.22),
  bristle(-105, 22, 0.3, 0.8), bristle(-105, 22, 0.75, 0.35),
  bristle(125, -24, 0.2, 0.68), bristle(125, -24, 0.72, 0.26),
  bristle(105, 22, 0.32, 0.82), bristle(105, 22, 0.76, 0.32),
  bristle(40, 44, 0.35, 0.82),
  path(`M${OX} ${OY - 110}V${OY + 36}`, 'f-curve'),
  dot(OX, OY - 40, 'f-dot2', 3.5),
  text(OX, 26, 'stem T₀', 'f-sm f-acc'),
  text(76, 216, 'each page: 2D Córdoba', 'f-pt'),
  text(264, 216, 'disjoint away from T₀', 'f-pt'));

export default {
  id: 'hairbrush',
  field: 'Analysis',
  title: "Wolff's hairbrush: dimension 5/2 in 3D",
  attribution: 'Jean Bourgain, 1991 (bush); Thomas Wolff, Rev. Mat. Iberoam. 11 (1995)',
  statement: r`For every $\varepsilon \gt 0$, the $\delta$-neighbourhood of a Kakeya set in $\mathbb{R}^3$ has volume at least $c_\varepsilon\,\delta^{1/2 + \varepsilon}$ — so its Minkowski dimension is at least $\frac52$ (and in $\mathbb{R}^n$, at least $\frac{n+2}{2}$).`,
  figure: {
    svgs: [hairbrushFig],
    caption: r`Fanning thin pages around one stem tube $T_0$: away from the stem, the pages are disjoint, and inside each page Córdoba's 2D $L^2$ argument bounds the bristles' union.`,
  },
  prereqs: ['dimension', 'cauchyschwarz', 'area'],
  requiresTheorems: ['cordoba'],
  intro: r`In the plane, Córdoba's $L^2$ overlap argument gives the full dimension $2$. In $\mathbb{R}^3$ it stops at $2$, and Bourgain's bush argument also stops at $2$ ($\frac{n+1}{2}$ in $\mathbb{R}^n$). In 1995 Thomas Wolff noticed that instead of counting tubes through a single **point**, you should count tubes crossing a single **tube** (a hairbrush): slicing space around that stem turns 3D back into a book of 2D Córdoba problems and jumps straight to dimension $\frac52$.`,
  steps: [
    {
      title: 'Warm-up: the bush gives dimension 2 in ℝ³',
      claim: r`Take $N \asymp \delta^{-2}$ $\delta$-tubes $T_1, \dots, T_N$ in $\delta$-separated directions on $S^2$, with union $U$. Since $\sum |T_i| \asymp 1$, some point $x_0 \in U$ lies in at least $\mu \asymp |U|^{-1}$ tubes, giving $|U| \gtrsim \delta$ (Minkowski dimension $\ge 2$).`,
      why: r`A $\delta \times \delta \times 1$ tube has volume $\asymp \delta^2$, so total tube volume is $N\delta^2 \asymp 1$, and average multiplicity on $U$ is $\mu = \frac{1}{|U|}\int_U f \asymp |U|^{-1}$. Pick $x_0$ with $f(x_0) \ge \mu$. Outside $B(x_0, \frac14)$, tubes through $x_0$ in $\delta$-separated directions separate by $\gtrsim \delta$ and become essentially disjoint.`,
      detail: r`Check the volume of the bush through $x_0$:
- At least $\mu$ tubes pass through $x_0$.
- Each tube has length $1$, so at least half of its length (volume $\gtrsim \delta^2$) lies outside $B(x_0, \frac14)$.
- Because their directions are $\delta$-separated, at distance $r \ge \frac14$ from $x_0$ their centrelines are $\gtrsim \delta$ apart, so at most $O(1)$ tubes overlap at any point outside $B(x_0, \frac14)$.

Summing their disjoint outer halves gives $|U| \gtrsim \mu \delta^2 \asymp \frac{\delta^2}{|U|}$, hence $|U|^2 \gtrsim \delta^2$, i.e. $|U| \gtrsim \delta$. In $\mathbb{R}^n$ the same 3-line argument gives $|U| \gtrsim \delta^{(n-1)/2}$, i.e. dimension $\ge \frac{n+1}{2}$.`,
      concepts: ['dimension', 'area'],
    },
    {
      title: 'The hairbrush volume lemma: slice into pages around a stem',
      claim: r`If $M$ $\delta$-tubes in $\delta$-separated directions all cross a stem tube $T_0$ at angle $\ge \theta_0$, and each carries a subset $E_j \subset T_j$ with $|E_j| \ge \lambda |T_j|$, then their union has volume
$$\left|\bigcup_{j=1}^M E_j\right| \gtrsim \frac{\lambda^2\,\theta_0\,M\,\delta^2}{\log(1/\delta)}.$$`,
      why: r`Treat the line $\ell_0$ of the stem $T_0$ as the spine of a book and slice space around $\ell_0$ into thin pages of angular width $\delta$. Away from the spine, the pages are disjoint (each has thickness $\gtrsim \theta_0\delta$ where the bristles sit), and inside each page Córdoba's 2D $L^2$ overlap argument bounds the area covered by its bristles.`,
      detail: r`Make the slicing explicit:
1. For each bristle $T_j$ (at angle $\ge \theta_0$ with $\ell_0$), discard the inner $\frac{\lambda\theta_0}{8}$-cylinder around $\ell_0$. A bristle of length $1$ crosses that cylinder in length at most $\frac{\lambda}{4}$, leaving a subset $E_j' \subset E_j$ of volume at least $\frac34\lambda |T_j|$ at perpendicular distance $\ge \frac{\lambda\theta_0}{8}$ from $\ell_0$.
2. Partition the azimuthal angle around $\ell_0$ into thin wedges $W_1, \dots, W_P$ of angular width $\frac{\delta}{\lambda\theta_0}$ (so at perpendicular distance $\gtrsim \lambda\theta_0$, each bristle stays inside $O(1)$ disjoint wedges of thickness $\sim \delta$).
3. Inside a single wedge $W_s$ holding $m_s$ bristles, their directions lie in a thin strip of $S^2$ and are $\delta$-separated in polar angle. Applying **Córdoba's 2D Cauchy–Schwarz bound** to $\sum 1_{E_j'}$ gives 2D area $\gtrsim \frac{(\lambda m_s \delta)^2}{m_s \delta\log(1/\delta)} = \frac{\lambda^2 m_s \delta}{\log(1/\delta)}$, and multiplying by thickness $\delta$ (accounting for the $\theta_0$-dependent wedge overlap) gives 3D volume $\gtrsim \frac{\lambda^2 \theta_0 m_s \delta^2}{\log(1/\delta)}$.

Summing over all disjoint wedges ($\sum m_s \ge M$) gives $\left|\bigcup E_j\right| \gtrsim \frac{\lambda^2 \theta_0 M \delta^2}{\log(1/\delta)}$.`,
      concepts: ['cauchyschwarz', 'dimension'],
      check: {
        prompt: r`Why does slicing around the stem $T_0$ let us sum the volumes of the different pages?`,
        options: [
          r`Away from the stem, pages at different azimuthal angles are disjoint, so their 3D volumes add up`,
          r`Because bristles in different pages are parallel`,
          r`Because every page contains the same number of bristles`,
        ],
        answer: 0,
        explain: r`Pages of a book only meet along the spine; once you step away from the stem $T_0$, different pages occupy disjoint regions of $\mathbb{R}^3$.`,
      },
    },
    {
      title: 'Why large-angle crossings immediately give 5/2',
      claim: r`Suppose a stem $T_0$ receives overlap $\gtrsim \frac{\lambda^2 \delta^2}{|U|}$ from tubes crossing $T_0$ at angles $\ge \theta_0$ (with $\theta_0$ a fixed constant). Then $|U| \gtrsim \frac{\lambda^2\,\theta_0\,\delta^{1/2}}{\sqrt{\log(1/\delta)}}$.`,
      why: r`Each bristle crossing $T_0$ at angle $\ge \theta_0$ overlaps $T_0$ in volume at most $C\frac{\delta^3}{\theta_0}$. Dividing the total overlap by $\frac{\delta^3}{\theta_0}$ forces at least $M \gtrsim \frac{\lambda^2 \theta_0}{\delta |U|}$ distinct bristles! Plugging $M$ into Step 2 gives $|U| \gtrsim \frac{\lambda^4 \theta_0^2 \delta}{|U|\log(1/\delta)}$, and taking square roots yields $|U| \gtrsim \frac{\lambda^2 \theta_0 \delta^{1/2}}{\sqrt{\log(1/\delta)}}$.`,
      detail: r`Watch the exponents lock into place:
1. Total overlap of the $\ge \theta_0$-bristles with $T_0$: $\ge c\,\frac{\lambda^2 \delta^2}{|U|}$.
2. Single-bristle overlap: two $\delta$-tubes in $\mathbb{R}^3$ at angle $\theta \ge \theta_0$ intersect in a skewed prism of cross-section $\delta \times \delta$ and length $\frac{\delta}{\sin\theta} \lesssim \frac{\delta}{\theta_0}$, volume $\lesssim \frac{\delta^3}{\theta_0}$.
3. Therefore the number of bristles is
$$M \gtrsim \frac{\lambda^2 \delta^2 / |U|}{\delta^3 / \theta_0} = \frac{\lambda^2 \theta_0}{\delta\,|U|}.$$
4. Step 2 converts those $M$ bristles into volume:
$$|U| \gtrsim \frac{\lambda^2 \theta_0\, M \delta^2}{\log(1/\delta)} \gtrsim \frac{\lambda^4 \theta_0^2\,\delta}{|U|\,\log(1/\delta)}.$$
Multiply by $|U|$ and take the square root:
$$|U| \gtrsim \frac{\lambda^2\,\theta_0\,\delta^{1/2}}{\sqrt{\log(1/\delta)}}.$$
When $\lambda = 1$ and $\theta_0$ is a constant, that is $|U| \gtrsim \delta^{1/2}/\sqrt{\log(1/\delta)}$, which is **Minkowski dimension $\frac52$**!`,
      concepts: ['dimension', 'area'],
    },
    {
      title: 'Split directions into caps to handle small angles',
      claim: r`Fix a large constant integer $m$ and divide the unit square of directions $[0,1]^2$ into $m^2$ caps $C_a$ of side $1/m$. Call $U_a^* = \{x \in U : f_a(x) \ge \frac{1}{18} f(x)\}$ the points where cap $C_a$ carries at least $\frac{1}{18}$ of the local multiplicity. Then every point $x$ belongs to at most $18$ sets $U_a^*$.`,
      why: r`Because $\sum_{a=1}^{m^2} f_a(x) = f(x)$, at most $18$ terms can simultaneously be $\ge \frac{1}{18} f(x)$. Now split each $E_i$ into the **nearby-heavy** part (points in $\bigcup_{b \sim a(i)} U_b^*$, where $b$ is $a(i)$ or one of its $8$ neighbouring caps) and the **separated-heavy** part (everything else).`,
      detail: r`Check what happens at any **separated-heavy** point $x \in E_i$ (meaning $x \notin \bigcup_{b \sim a(i)} U_b^*$):
- Either $x \in U_c^*$ for some non-neighbouring cap $c \not\sim a(i)$: then cap $C_c$ alone supplies at least $\frac{1}{18} f(x)$ tubes through $x$, all at angle $\ge \frac{1}{m}$ from $T_i$.
- Or $x \notin \bigcup_b U_b^*$: then every cap has $f_b(x) \lt \frac{1}{18} f(x)$, so the $9$ neighbouring caps around $a(i)$ carry less than $\frac{9}{18} f(x) = \frac12 f(x)$ — leaving at least $\frac12 f(x)$ tubes through $x$ at angle $\ge \frac1m$ from $T_i$!

Either way, at every separated-heavy point $x \in E_i$, at least $\frac{1}{18} f(x)$ tubes through $x$ meet $T_i$ at angle $\ge \theta_0 = \frac1m$!

Meanwhile, for the nearby-heavy points, each $x$ lies in at most $18$ sets $U_b^*$, and each $U_b^*$ neighbours at most $9$ caps $a$, so $\sum_{a=1}^{m^2} \big|\bigcup_{b \sim a} U_b^*\big| \le 9 \cdot 18\,|U| = 162\,|U|$.`,
      concepts: ['dimension', 'cauchyschwarz'],
      check: {
        prompt: r`Why can a point $x \in U$ belong to at most $18$ of the heavy-cap sets $U_a^* = \{f_a(x) \ge \frac{1}{18} f(x)\}$?`,
        options: [
          r`The multiplicities $f_a(x)$ from all caps sum to $f(x)$, so at most $18$ of them can be $\ge \frac{1}{18} f(x)$`,
          r`Because there are only $18$ caps in total`,
          r`Because tubes from different caps are disjoint`,
        ],
        answer: 0,
        explain: r`If $19$ caps each contributed $\ge \frac{1}{18} f(x)$, their sum would exceed $f(x)$, impossible.`,
      },
    },
    {
      title: 'Induction on scales closes dimension 5/2',
      claim: r`For every $\varepsilon \gt 0$, there is $c_\varepsilon \gt 0$ such that every $\lambda$-dense Kakeya family at scale $\delta$ satisfies $|U| \ge c_\varepsilon\,\lambda^2\,\delta^{1/2 + \varepsilon}$. Setting $\lambda = 1$ gives Minkowski dimension $\ge \frac52$. $\qquad\blacksquare$`,
      why: r`Fix $m$ large (depending only on $\varepsilon$) and induct downwards on $\delta$ (base case $\delta \ge \frac{1}{4m}$ is trivial). If separated-heavy points carry half the tube volume, Cauchy–Schwarz gives a stem $T_0$ satisfying Step 3 with $\theta_0 = \frac1m$, proving $|U| \ge c_\varepsilon\lambda^2\delta^{1/2+\varepsilon}$ directly. If nearby-heavy points carry half, rescaling each good cap transversely by $m$ turns width $\delta$ into $m\delta$, and summing the induction hypothesis over $\ge \frac14 m^2$ caps beats the overlap factor $162$.`,
      detail: r`Check both cases of the induction step cleanly:
- **Case B (Separated-heavy carries $\ge \frac12$ of $\sum |E_i|$):** let $\tilde f$ count separated-heavy pairs. Then $\int \tilde f \ge \frac12\lambda$, so by Cauchy–Schwarz $\sum_i \int_{\tilde E_i} f \ge \int \tilde f^2 \ge \frac{\lambda^2}{4|U|}$. Averaging picks a stem $T_0$ with $\int_{\tilde E_0} f \ge \frac{\lambda^2\delta^2}{4|U|}$, and by Step 4 at least $\frac{1}{18}$ of that comes from tubes at angle $\ge \frac1m$. Step 3 then gives $|U| \gtrsim \frac{\lambda^2\delta^{1/2}}{m\sqrt{\log(1/\delta)}} \ge c_\varepsilon\lambda^2\delta^{1/2+\varepsilon}$ once $c_\varepsilon$ is chosen small enough relative to $m$.
- **Case A (Nearby-heavy carries $\ge \frac12$ of $\sum |E_i|$):** at least $\frac14 m^2$ caps $C_a$ keep density $\ge \frac{\lambda}{4}$ on their nearby-heavy pieces. Rescaling each cap transversely by $m$ maps $[0, 1/m]^2 \to [0, 1]^2$, multiplies volume by $m^2$, and changes width $\delta \to m\delta$. By the induction hypothesis at scale $m\delta$, each good cap covers volume at least $\frac{1}{m^2}\cdot c_\varepsilon (\lambda/4)^2 (m\delta)^{1/2 + \varepsilon}$. Summing over $\ge \frac14 m^2$ caps and using Step 4's overlap bound $162$:
$$162\,|U| \ge \frac{m^2}{4}\cdot\frac{1}{m^2}\,c_\varepsilon\,\frac{\lambda^2}{16}\,m^{1/2 + \varepsilon}\delta^{1/2 + \varepsilon} = \frac{m^{1/2 + \varepsilon}}{64}\,c_\varepsilon\lambda^2\delta^{1/2 + \varepsilon}.$$
Choosing $m$ so that $m^{1/2} \ge 162 \cdot 64 = 10368$ closes the induction with **no loss in $c_\varepsilon$**!

In $\mathbb{R}^n$, the same hairbrush slices space around $T_0$ into 2D pages of thickness $\delta^{n-2}$, giving $|U| \ge c_\varepsilon \delta^{(n-2)/2 + \varepsilon}$ and Minkowski dimension $\ge n - \frac{n-2}{2} = \frac{n+2}{2}$.`,
      concepts: ['dimension', 'induction'],
    },
  ],
  takeaway: r`Slicing a 3D hairbrush into pages around one stem turns 3D overlap into a book of 2D Córdoba problems, jumping from the bush bound $2$ to Wolff's $\frac52$ — the record for twenty-five years.`,
};
