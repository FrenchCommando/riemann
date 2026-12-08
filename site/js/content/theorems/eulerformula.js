import { svg, path, text, dot } from '../figures.js';

const r = String.raw;

// The cube as a plane graph: a square inside a square, corners joined.
const outer = [[30, 30], [190, 30], [190, 190], [30, 190]];
const inner = [[80, 80], [140, 80], [140, 140], [80, 140]];
const ring = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L') + 'Z';
const cube = svg('0 0 340 220', 'The cube drawn as a plane graph: a small square inside a large square with corresponding corners joined. It has 8 vertices, 12 edges and 6 faces counting the outer one, and 8 minus 12 plus 6 equals 2',
  path(ring(outer), 'f-line'), path(ring(inner), 'f-line'),
  ...outer.map(([x, y], i) => path(`M${x} ${y}L${inner[i][0]} ${inner[i][1]}`, 'f-line')),
  ...[...outer, ...inner].map(([x, y]) => dot(x, y, 'f-dot2', 4.5)),
  text(110, 114, 'F', 'f-sm f-acc'), text(110, 56, 'F', 'f-sm f-acc'), text(110, 170, 'F', 'f-sm f-acc'),
  text(55, 114, 'F', 'f-sm f-acc'), text(165, 114, 'F', 'f-sm f-acc'), text(110, 14, 'outer face F', 'f-sm f-acc'),
  text(270, 80, 'V = 8', 'f-sm'), text(270, 104, 'E = 12', 'f-sm'), text(270, 128, 'F = 6', 'f-sm'),
  text(270, 160, '8 − 12 + 6 = 2', 'f-sm f-v'));

export default {
  id: 'eulerformula',
  field: 'Combinatorics',
  title: r`Euler's formula: $V - E + F = 2$`,
  attribution: 'Leonhard Euler, 1752 (for polyhedra); this proof by induction on edges',
  statement: r`A connected graph drawn in the plane without crossings, with $V$ vertices, $E$ edges and $F$ faces (counting the outer one), has $V - E + F = 2$. Consequently a planar graph with $V \ge 3$ vertices and no loops or multiple edges has $E \le 3V - 6$, and has a vertex of degree at most $5$.`,
  figure: {
    svgs: [cube],
    caption: r`The cube as a plane graph. Its faces are the five regions inside the big square and the outer one: $8 - 12 + 6 = 2$.`,
  },
  prereqs: ['graphs', 'induction'],
  requiresTheorems: [],
  intro: r`Count the corners, edges and faces of any polyhedron: tetrahedron $4 - 6 + 4$, cube $8 - 12 + 6$, icosahedron $12 - 30 + 20$. Always $2$. The same count works for any network drawn on paper without crossings, and its consequence, that such a network always has a vertex with few neighbours, is the starting point of every attack on the four colour problem.`,
  steps: [
    {
      title: 'Trees',
      claim: r`If the connected plane graph has no cycle (a **tree**), then $E = V - 1$ and $F = 1$, so $V - E + F = 2$.`,
      why: r`A tree with at least two vertices has a **leaf**, a vertex of degree $1$: walk along edges without going back; with no cycles you never revisit a vertex, so the walk must stop, at a leaf. Removing a leaf and its edge leaves a smaller tree, so by induction $E = V - 1$. A drawing with no cycle encloses nothing, so the only face is the outer one.`,
      detail: r`Induction on $V$: a single vertex has $E = 0 = V - 1$. For $V \ge 2$, delete a leaf and its edge: the rest is still connected and acyclic, with $V - 1$ vertices and $E - 1$ edges, so $E - 1 = (V - 1) - 1$.

To see the walk must stop: there are finitely many vertices, and if the walk came back to a vertex it had already visited without retracing an edge, the stretch in between would be a cycle.`,
      concepts: ['induction', 'graphs'],
      check: {
        prompt: r`A tree has $10$ vertices. How many edges and faces does it have?`,
        options: [r`$9$ edges, $1$ face`, r`$10$ edges, $2$ faces`, r`$9$ edges, $0$ faces`],
        answer: 0,
        explain: r`$E = V - 1 = 9$, and the outer face is always there: $10 - 9 + 1 = 2$.`,
      },
    },
    {
      title: 'Removing an edge of a cycle',
      claim: r`If the graph has a cycle, deleting one edge $e$ of that cycle keeps it connected, lowers $E$ by $1$ and lowers $F$ by $1$. So $V - E + F$ doesn't change, and by induction on $E$ it is $2$.`,
      why: r`The rest of the cycle still connects the two ends of $e$, so the graph stays connected. A cycle drawn in the plane is a closed curve, which separates the plane into an inside and an outside (the Jordan curve theorem), so the two sides of $e$ lie in different faces. Deleting $e$ merges them into one.`,
      detail: r`Induction on $E$ for connected plane graphs. If there's no cycle, it's a tree and the previous step applies. If there is a cycle, delete an edge of it: the result is connected with $E - 1$ edges and $F - 1$ faces, so by induction $V - (E - 1) + (F - 1) = 2$, which is the same as $V - E + F = 2$.

On the cube: deleting one inner edge merges the middle square with a side region, giving $8 - 11 + 5 = 2$. Keep deleting cycle edges until a tree remains: $8 - 7 + 1 = 2$.

The Jordan curve theorem is "obvious" but its proof isn't short; for drawings made of straight segments (polygons), there's an elementary proof by counting crossings with a ray.`,
      concepts: ['graphs'],
    },
    {
      title: 'Planar graphs have few edges',
      claim: r`If a planar graph has $V \ge 3$ vertices and no loops or multiple edges, then $E \le 3V - 6$.`,
      why: r`Every face is bounded by at least $3$ edges (with no loops or double edges, a face can't be bounded by just $1$ or $2$), and every edge borders at most $2$ faces. Counting edge–face incidences, $3F \le 2E$. Substitute $F = 2 - V + E$: $3(2 - V + E) \le 2E$, so $E \le 3V - 6$.`,
      detail: r`It's enough to prove it for connected graphs; otherwise add edges joining components, which only increases $E$.

Equality $E = 3V - 6$ holds exactly when every face is a triangle: a **triangulation**. The icosahedron has $V = 12$ and $E = 30 = 3 \cdot 12 - 6$.

Consequence: $K_5$, five vertices all joined to each other, has $E = 10 \gt 3 \cdot 5 - 6 = 9$, so it can't be drawn without a crossing. Five countries can't all border each other.`,
      concepts: ['graphs'],
      check: {
        prompt: r`Can a planar graph with $6$ vertices have $13$ edges?`,
        options: [
          r`No: at most $3 \cdot 6 - 6 = 12$`,
          r`Yes: $13 \lt \binom62 = 15$`,
          r`Only if it has a loop`,
        ],
        answer: 0,
        explain: r`$E \le 3V - 6 = 12$. The complete graph $K_6$ has $15$ edges, far too many to draw flat.`,
      },
    },
    {
      title: 'A vertex of small degree',
      claim: r`Every planar graph (no loops or multiple edges) has a vertex of degree at most $5$. $\blacksquare$`,
      why: r`The degrees add up to $2E \le 6V - 12 \lt 6V$. So their average is less than $6$, and some vertex has degree at most $5$.`,
      detail: r`For $V \le 2$ it's immediate. This is the one structural fact about planar graphs that colouring proofs use: there is always a vertex with few neighbours to remove first.

In a triangulation the sharper identity $\sum_v (6 - \deg v) = 6V - 2E = 12$ holds exactly. Vertices of degree less than $6$ carry positive "charge", and the total charge is always $12$: in the icosahedron, all $12$ vertices have degree $5$, each with charge $1$. This bookkeeping, called **discharging**, is how the four colour theorem was finally proved.`,
      concepts: ['graphs'],
      check: {
        prompt: r`In a triangulation, $\sum_v(6 - \deg v) = 12$. What does this say about a triangulation with no vertex of degree less than $5$?`,
        options: [
          r`It has at least $12$ vertices of degree exactly $5$`,
          r`It is impossible`,
          r`All its vertices have degree $6$`,
        ],
        answer: 0,
        explain: r`Vertices of degree $6$ or more contribute $0$ or less, so the positive total $12$ must come from degree-$5$ vertices, $1$ each. The icosahedron has exactly $12$.`,
      },
    },
  ],
  takeaway: r`Deleting an edge of a cycle removes one edge and one face, so $V - E + F$ never changes; for planar graphs it forces $E \le 3V - 6$ and a vertex of degree at most $5$.`,
};
