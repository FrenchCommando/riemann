import { svg, path, text, dot, rect, arrowLine } from '../figures.js';

const r = String.raw;

// The torus as a square with opposite sides glued, cut into a 3 x 3 grid.
// After gluing: 9 vertices, 18 edges, 9 faces.
const S = 150, x0 = 40, y0 = 30, k = 3, step = S / k;
const gridLines = Array.from({ length: k - 1 }, (_, i) => {
  const t = step * (i + 1);
  return path(`M${x0 + t} ${y0}V${y0 + S}M${x0} ${y0 + t}H${x0 + S}`, 'f-line');
});
const torusGrid = svg('0 0 340 215', 'A square cut into a 3 by 3 grid of small squares. Its top and bottom edges carry matching single arrows and its left and right edges matching double arrows, meaning they are glued: the result is a torus with 9 vertices, 18 edges and 9 faces',
  rect(x0, y0, S, S, 'f-sq'),
  ...gridLines,
  arrowLine(x0 + 60, y0, x0 + 90, y0, 'f-vec'), arrowLine(x0 + 60, y0 + S, x0 + 90, y0 + S, 'f-vec'),
  arrowLine(x0, y0 + 100, x0, y0 + 58, 'f-vec'), arrowLine(x0, y0 + 100, x0, y0 + 74, 'f-vec'),
  arrowLine(x0 + S, y0 + 100, x0 + S, y0 + 58, 'f-vec'), arrowLine(x0 + S, y0 + 100, x0 + S, y0 + 74, 'f-vec'),
  ...Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => dot(x0 + step * j, y0 + step * i, 'f-dot2', 3.5))).flat(),
  text(265, 70, 'V = 9', 'f-sm'), text(265, 94, 'E = 18', 'f-sm'), text(265, 118, 'F = 9', 'f-sm'),
  text(265, 150, 'χ = 0', 'f-sm f-v'),
  text(x0 + S / 2, y0 + S + 26, 'glue top to bottom, left to right', 'f-pt'));

export default {
  id: 'eulerchar',
  field: 'Combinatorics',
  title: r`The Euler characteristic of a surface: $\chi = 2 - 2g$`,
  attribution: 'Simon Lhuilier, 1813 (polyhedra with holes); in modern form, Poincaré, 1895',
  statement: r`Cut a closed orientable surface into polygons, with $V$ vertices, $E$ edges and $F$ faces. Then $\chi = V - E + F$ does not depend on how it was cut, and for the surface with $g$ handles, $\chi = 2 - 2g$. In particular surfaces with different numbers of handles can't be deformed into each other.`,
  figure: {
    svgs: [torusGrid],
    caption: r`The torus, glued from a square. Cut into a $3 \times 3$ grid, the gluing identifies the right column of vertices with the left and the bottom row with the top, leaving $9$ vertices; $18$ edges; $9$ squares. $9 - 18 + 9 = 0$.`,
  },
  prereqs: ['surfaces', 'graphs'],
  requiresTheorems: ['eulerformula'],
  intro: r`Euler's formula says $V - E + F = 2$ for any network drawn on a sphere. On a torus the same count gives $0$, and every handle you add lowers it by $2$. So this number sees the *shape* of the surface, not the drawing on it: the first **topological invariant**, and the first tool for telling spaces apart, which is what the Poincaré conjecture is ultimately about.`,
  steps: [
    {
      title: 'χ ignores how you cut',
      claim: r`Subdividing a cut, by adding a vertex in the middle of an edge or an edge across a face, doesn't change $V - E + F$.`,
      why: r`A new vertex on an edge splits it in two: $V$ and $E$ each go up by $1$. A new edge across a face, between two of its vertices, splits it in two: $E$ and $F$ each go up by $1$. Either way, $V - E + F$ is unchanged.`,
      detail: r`Adding a vertex inside a face and joining it to one corner also keeps $\chi$: $+1$ vertex, $+1$ edge, same faces.

Any two cuttings of the same surface into polygons can be laid over each other; after nudging them so the edges cross at finitely many points, the overlay is a common subdivision of both, reachable from each by these moves. So both give the same $\chi$. (The nudging is a real step for surfaces, where it's known to work; its analogue in higher dimensions famously fails, which is one reason topologists moved to other invariants.)`,
      concepts: ['surfaces', 'graphs'],
      check: {
        prompt: r`Draw a diagonal across every face of a cube's surface. What happens to $V - E + F$?`,
        options: [
          r`Nothing: each diagonal adds $1$ edge and $1$ face`,
          r`It goes up by $6$`,
          r`It goes down by $6$`,
        ],
        answer: 0,
        explain: r`$8 - 18 + 12 = 2$, same as $8 - 12 + 6$.`,
      },
    },
    {
      title: 'Sphere and torus',
      claim: r`$\chi(\text{sphere}) = 2$ and $\chi(\text{torus}) = 0$.`,
      figure: {
        svgs: [torusGrid],
        caption: r`After gluing, the $16$ grid points of the square become $9$ vertices: the right column is the left one, the bottom row is the top one.`,
      },
      why: r`For the sphere, take a cube: $8 - 12 + 6 = 2$, as in Euler's formula. For the torus, cut the square in the figure into a $3 \times 3$ grid and glue: $V = 9$, $E = 18$, $F = 9$.`,
      detail: r`Counting the torus carefully: the square grid has $4 \times 4 = 16$ points, but gluing left to right merges $4$ pairs and top to bottom merges $3$ more, leaving $9$. Edges: $24$ in the grid, minus $3$ glued on the sides and $3$ on top and bottom, leaving $18$. Faces: the $9$ small squares.

Why a $3 \times 3$ grid instead of the single square? The single square, glued, has $1$ vertex, $2$ edges and $1$ face, which also gives $0$, but its edges are loops, and it's easier to trust a count where every face is a genuine polygon.`,
      concepts: ['surfaces'],
    },
    {
      title: 'Adding a handle costs 2',
      claim: r`If two surfaces $A$ and $B$ are joined by cutting a disc out of each and gluing along the two circles (the **connected sum** $A \# B$), then $\chi(A \# B) = \chi(A) + \chi(B) - 2$.`,
      why: r`Cut each so that the removed disc is one face, an $n$-gon in both. Removing the discs loses $2$ faces. Gluing matches the two boundary $n$-gons, so $n$ vertices and $n$ edges that were counted twice are now counted once: $-n + n = 0$. Net change: $-2$.`,
      detail: r`A surface with $g$ handles is a connected sum of $g$ tori (and the sphere is the case $g = 0$). By induction:
$$\chi(\Sigma_g) = \underbrace{0 + 0 + \cdots + 0}_{g} - 2(g - 1) = 2 - 2g.$$
So: sphere $2$, torus $0$, two-holed torus $-2$, and so on. $\blacksquare$

The same count works for polyhedra with holes, which is how Lhuilier first noticed it in 1813: a picture frame made of $16$ rectangular faces has $V - E + F = 16 - 32 + 16 = 0$.`,
      concepts: ['surfaces', 'induction'],
      check: {
        prompt: r`What is $\chi$ for a surface with $3$ handles?`,
        options: [r`$-4$`, r`$-6$`, r`$0$`],
        answer: 0,
        explain: r`$2 - 2 \cdot 3 = -4$. Each handle after the first is one more connected sum with a torus, costing $2$.`,
      },
    },
    {
      title: 'What χ can and can\'t tell',
      claim: r`Since $\chi$ doesn't depend on the cutting, homeomorphic surfaces have the same $\chi$. So the sphere, the torus and the two-holed torus are all different. Conversely, two closed orientable surfaces with the same $\chi$ are homeomorphic.`,
      cited: r`Classification of surfaces: Möbius 1863, Jordan 1866; rigorous by Dehn and Heegaard 1907, with Radó's triangulation theorem 1925`,
      why: r`A homeomorphism carries a cutting of one surface to a cutting of the other, with the same $V$, $E$ and $F$. The converse is the classification theorem: every closed orientable surface is a sphere with $g$ handles, for some $g$, and $\chi$ recovers $g$.`,
      detail: r`So in two dimensions, one number decides everything. In particular, the only closed surface on which every loop can be shrunk to a point is the sphere: on a surface with a handle, a loop around the handle can't be shrunk (the fundamental group proof makes this precise for the torus).

Poincaré asked whether three dimensions work the same way. There $\chi$ is always $0$ for closed 3-manifolds, useless for telling them apart, so he invented new invariants: homology, and then the fundamental group. His question about the second is the Poincaré conjecture.`,
      concepts: ['surfaces'],
    },
  ],
  takeaway: r`Subdividing never changes $V - E + F$, and each handle lowers it by $2$; so $\chi = 2 - 2g$ is a property of the surface itself, and in two dimensions it determines the surface.`,
};
