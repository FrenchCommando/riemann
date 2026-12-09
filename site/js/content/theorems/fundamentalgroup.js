import { svg, path, text, dot, line, arrowLine } from '../figures.js';

const r = String.raw;

// The real line drawn as a helix over the circle: p(x) = (cos 2πx, sin 2πx) projects
// each turn of the helix once around the circle. Two and a half turns are shown.
const cx = 130, R = 70, tilt = 0.32, rise = 46, top = 30, turns = 2.5;
const helixPt = (x) => [cx + R * Math.cos(2 * Math.PI * x), top + rise * x + R * tilt * Math.sin(2 * Math.PI * x)];
const helix = Array.from({ length: 151 }, (_, i) => helixPt((turns * i) / 150));
const circleY = top + rise * turns + 50;
const circle = Array.from({ length: 73 }, (_, i) => {
  const a = (2 * Math.PI * i) / 72;
  return [cx + R * Math.cos(a), circleY + R * tilt * Math.sin(a)];
});
const covering = svg('0 0 340 260', 'The real line drawn as a helix winding two and a half times above a circle. Points 0, 1 and 2 on the helix sit directly above the same point of the circle. An arrow labelled p points down from the helix to the circle',
  line(helix, 'f-c0'),
  line(circle, 'f-curve', true),
  ...[0, 1, 2].map((x) => dot(...helixPt(x), 'f-dot2', 4)),
  ...[0, 1, 2].map((x) => text(helixPt(x)[0] + 14, helixPt(x)[1] + 4, String(x), 'f-pt f-start')),
  dot(cx + R, circleY, 'f-dot2', 4),
  text(cx + R + 14, circleY + 4, '1', 'f-pt f-start'),
  arrowLine(270, 110, 270, circleY - 10, 'f-vec'),
  text(284, 160, 'p', 'f-sm f-start'),
  text(270, 60, 'ℝ', 'f-sm'), text(30, circleY + 4, 'S¹', 'f-sm'));

export default {
  id: 'fundamentalgroup',
  field: 'Geometry',
  title: r`The circle is not simply connected: $\pi_1(S^1) = \mathbb{Z}$`,
  attribution: 'Henri Poincaré, 1895 (the fundamental group); this proof by lifting to the real line',
  statement: r`Every loop in the circle has a **winding number** $n \in \mathbb{Z}$; two loops can be deformed into each other exactly when their winding numbers agree; and following one loop then another adds the winding numbers. So $\pi_1(S^1) \cong \mathbb{Z}$. In contrast, every loop on the sphere $S^2$ can be shrunk to a point.`,
  figure: {
    svgs: [covering],
    caption: r`The map $p(x) = (\cos 2\pi x, \sin 2\pi x)$ wraps the real line around the circle, once per unit. A loop in the circle lifts to a path in the line, and where that path ends, an integer, counts the turns.`,
  },
  prereqs: ['homotopy', 'functions'],
  requiresTheorems: ['eulerchar'],
  intro: r`The Euler characteristic tells surfaces apart, but in three dimensions it is always zero. Poincaré's replacement was to study **loops**: which ones can be shrunk to a point, and how the others combine. This gives a group, $\pi_1$, and the Poincaré conjecture says it is the only thing that can distinguish a 3-manifold from the 3-sphere. The first computation, and the model for all others, is the circle.`,
  steps: [
    {
      title: 'Paths lift to the line',
      claim: r`For every path $\gamma : [0,1] \to S^1$ and every $x_0$ with $p(x_0) = \gamma(0)$, there is exactly one continuous $\tilde\gamma : [0,1] \to \mathbb{R}$ with $\tilde\gamma(0) = x_0$ and $p \circ \tilde\gamma = \gamma$.`,
      why: r`On any arc of the circle shorter than a half-turn, $p$ has continuous inverses, one per sheet of the helix. By uniform continuity, cut $[0, 1]$ into pieces on which $\gamma$ stays inside such an arc. Lift piece by piece, choosing on each piece the inverse that continues where the last one ended.`,
      detail: r`**Existence:** $\gamma$ is uniformly continuous, so there is $N$ with $|\gamma(s) - \gamma(s')| \lt 1$ whenever $|s - s'| \le \frac1N$ (the circle has radius $1$). On each $[\frac{k}{N}, \frac{k+1}{N}]$ the path then stays within distance $1$ of $\gamma(\frac kN)$, so inside the open half-circle centred there, over which $p^{-1}$ is a disjoint union of intervals each mapped homeomorphically onto it.

**Uniqueness:** two lifts with the same start differ by a continuous function $\tilde\gamma_1 - \tilde\gamma_2$ that only takes integer values (since $p$ of both is the same). A continuous integer-valued function on an interval is constant, here $0$.`,
      concepts: ['functions', 'homotopy'],
    },
    {
      title: 'The winding number',
      claim: r`For a loop $\gamma$ at the point $1 = p(0)$, lift it starting at $0$. The end point $\tilde\gamma(1)$ is an integer: the **winding number** $w(\gamma)$.`,
      why: r`$p(\tilde\gamma(1)) = \gamma(1) = 1$, and the points of $\mathbb{R}$ that $p$ sends to $1$ are exactly the integers.`,
      detail: r`Examples: the loop $\gamma_n(s) = (\cos 2\pi ns, \sin 2\pi ns)$, going $n$ times around, lifts to $\tilde\gamma_n(s) = ns$, ending at $n$. The constant loop lifts to the constant path at $0$: winding number $0$. A loop that goes halfway round and comes back lifts to a path out to $\frac12$ and back: $0$ again.`,
      concepts: ['homotopy'],
      check: {
        prompt: r`A loop goes twice around counterclockwise, then once clockwise. Its lift from $0$ ends at...`,
        options: [r`$1$`, r`$3$`, r`$-1$`],
        answer: 0,
        explain: r`The lift climbs to $2$, then comes down by $1$. Concatenating loops adds winding numbers, $2 + (-1)$.`,
      },
    },
    {
      title: 'Deforming a loop doesn\'t change its winding number',
      claim: r`If $\gamma_0$ and $\gamma_1$ are homotopic loops, then $w(\gamma_0) = w(\gamma_1)$.`,
      why: r`A homotopy $H(s, t)$ lifts, by the same cutting argument on the square $[0,1]^2$, to a continuous $\tilde H(s, t)$ with $\tilde H(0, t) = 0$. The end point $t \mapsto \tilde H(1, t)$ is then continuous and integer-valued, hence constant.`,
      detail: r`The square is compact, so $H$ is uniformly continuous on it; cut it into small squares that each land in a half-circle, and lift them one at a time in rows, each agreeing with its already-lifted neighbours (uniqueness on the shared edges makes them fit).

For each fixed $t$, $s \mapsto \tilde H(s, t)$ is the lift of the loop $H(\cdot, t)$, so $\tilde H(1, t) = w(H(\cdot, t))$. Continuous and integer-valued on $[0, 1]$: constant. So $w(\gamma_0) = w(\gamma_1)$.`,
      concepts: ['homotopy'],
      check: {
        prompt: r`What is the key property used twice in this proof?`,
        options: [
          r`A continuous function on an interval that takes only integer values is constant`,
          r`Every loop is homotopic to a constant loop`,
          r`The circle has length $2\pi$`,
        ],
        answer: 0,
        explain: r`It gives uniqueness of lifts, and it shows the end point of the lift can't jump as the loop is deformed. Topology turns into the discreteness of $\mathbb{Z}$.`,
      },
    },
    {
      title: 'π₁(S¹) = ℤ',
      claim: r`The winding number $w : \pi_1(S^1) \to \mathbb{Z}$ is a group isomorphism. $\blacksquare$`,
      why: r`It's well defined (previous step), adds under concatenation (lift the second loop starting where the first lift ended), hits every $n$ (the loop $\gamma_n$), and is injective: if $w(\gamma) = 0$, the lift $\tilde\gamma$ is a loop in $\mathbb{R}$, and the straight-line homotopy $(1 - t)\tilde\gamma$ shrinks it to $0$; applying $p$ shrinks $\gamma$ to the constant loop.`,
      detail: r`So the loops in a circle are classified by one integer, and the circle is **not** simply connected: $\gamma_1$ can't be shrunk.

The same lifting, with $\mathbb{R}^2 \to$ torus, $(x, y) \mapsto$ (angle $2\pi x$, angle $2\pi y$), gives $\pi_1(\text{torus}) = \mathbb{Z}^2$: a loop is classified by how many times it goes around each of the two circles. So the torus isn't simply connected either, unlike the sphere.`,
      concepts: ['groups', 'homotopy'],
    },
    {
      title: 'A payoff: no retraction, so a fixed point',
      claim: r`There is no continuous map from the closed disc $D$ onto its boundary circle that fixes every boundary point. Consequently every continuous $f : D \to D$ has a fixed point (Brouwer, in dimension 2).`,
      why: r`If $\rho : D \to S^1$ fixed the boundary, the boundary loop $\gamma_1$, which shrinks to a point inside $D$ by $H(s, t) = (1 - t)\gamma_1(s)$, would shrink inside $S^1$ via $\rho \circ H$. But $w(\gamma_1) = 1 \ne 0$.`,
      detail: r`For Brouwer: if $f(x) \ne x$ for all $x$, follow the ray from $f(x)$ through $x$ until it hits the boundary, and call that point $\rho(x)$. This is continuous and fixes boundary points, which is impossible.

Stir a cup of coffee (without splashing): some point of the surface ends where it started.`,
      concepts: ['homotopy', 'functions'],
    },
    {
      title: 'The sphere is simply connected',
      claim: r`Every loop on the sphere $S^2$ can be shrunk to a point: $\pi_1(S^2) = 1$. More generally $\pi_1(S^n) = 1$ for $n \ge 2$.`,
      why: r`First deform the loop to a piecewise-smooth one, which misses some point $N$ of the sphere (a smooth curve has area zero). The sphere minus a point is the plane, by stereographic projection from $N$, and in the plane the straight-line homotopy shrinks any loop.`,
      detail: r`The first step is needed because a continuous loop can fill the whole sphere (Peano's space-filling curves). Fix it by approximating: by uniform continuity, pick points $\gamma(\frac kN)$ so close together that $\gamma$ stays within a quarter turn of them, join consecutive ones by short great-circle arcs, and slide each $\gamma(s)$ to its approximation along the shortest great-circle arc between them. That is a homotopy, and the new loop, made of finitely many arcs, misses most points.

So $\pi_1$ tells the sphere from the torus. Poincaré asked: in dimension 3, is the 3-sphere the **only** closed manifold with trivial $\pi_1$? In dimension 2 the answer is yes: by the classification of surfaces and the computation above, a closed surface with a handle has a loop that can't be shrunk.`,
      concepts: ['homotopy'],
      check: {
        prompt: r`Why does the straight-line contraction of a loop on the sphere need the loop to miss a point first?`,
        options: [
          r`Stereographic projection turns the sphere minus one point into the plane; the whole sphere is not a plane`,
          r`Because loops on the sphere have winding number`,
          r`It doesn't; every loop already misses a point`,
        ],
        answer: 0,
        explain: r`A space-filling loop meets every point, so it has to be simplified first. After that, the sphere minus the missed point is the plane, where every loop shrinks.`,
      },
    },
  ],
  takeaway: r`Lift loops from the circle to the line; the end point is an integer that can't change under continuous deformation, so it classifies loops. The circle has a hole $\pi_1$ can see; the sphere has none.`,
};
