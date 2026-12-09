import { svg, path, text, poly } from '../figures.js';

const r = String.raw;

// A cube corner flattened: three squares meet with 90° of the full turn missing.
const corner = svg('0 0 340 200', 'Three squares meeting at a corner of a cube, laid flat around a point: together they cover 270 degrees, leaving a 90 degree gap, the angle defect at that corner. Beside it: 8 corners times 90 degrees equals 720 degrees, two full turns',
  poly('120,100 120,30 190,30 190,100', 'f-sq'),
  poly('120,100 190,100 190,170 120,170', 'f-sq'),
  poly('120,100 120,170 50,170 50,100', 'f-sq'),
  path('M120 100L50 100M120 100L120 30', 'f-alt'),
  path('M120 72A28 28 0 0 0 92 100', 'f-c2'),
  text(96, 78, '90°', 'f-sm f-acc'),
  text(80, 55, 'gap', 'f-pt'),
  text(275, 80, '8 corners × 90°', 'f-sm'),
  text(275, 104, '= 720° = 4π', 'f-sm f-v'));

export default {
  id: 'descartes',
  field: 'Geometry',
  title: r`Descartes' theorem: the total angle defect is $4\pi$`,
  attribution: 'René Descartes, c. 1630 (published 1860); the polyhedral Gauss–Bonnet theorem',
  statement: r`At each vertex of a polyhedral surface, the **angle defect** is $2\pi$ minus the sum of the face angles meeting there. The defects add up to $2\pi\chi$. For any convex polyhedron, and any polyhedral surface without handles, that is $4\pi$, two full turns.`,
  figure: {
    svgs: [corner],
    caption: r`At a corner of a cube three right angles meet, $270°$ out of $360°$: the defect is $90° = \frac\pi2$. The cube has $8$ corners, and $8 \cdot \frac\pi2 = 4\pi$.`,
  },
  prereqs: ['surfaces', 'graphs'],
  requiresTheorems: ['eulerchar'],
  intro: r`A flat sheet has no corners: around any point the angles add up to $2\pi$. To close up a surface into a ball you need corners where less than $2\pi$ meets, and Descartes noticed that the total shortfall is always the same, $4\pi$, however the polyhedron looks. This is the first theorem linking **curvature** (the defects) to **topology** ($\chi$), the link that Ricci flow exploits to prove the Poincaré conjecture.`,
  steps: [
    {
      title: 'Examples',
      claim: r`Cube: $8$ corners of defect $\frac\pi2$. Tetrahedron: $4$ corners of defect $\pi$. Icosahedron: $12$ corners of defect $\frac\pi3$. Each total is $4\pi$.`,
      why: r`Cube: three right angles, $2\pi - \frac{3\pi}2 = \frac\pi2$. Tetrahedron: three angles of $\frac\pi3$, $2\pi - \pi = \pi$. Icosahedron: five angles of $\frac\pi3$, $2\pi - \frac{5\pi}3 = \frac\pi3$.`,
      detail: r`The defect measures how sharp a corner is: a flat vertex has defect $0$, a spike has defect close to $2\pi$. The theorem says that sharpening some corners must flatten others: the total is fixed.

Slice one corner off a cube: the corner of defect $\frac\pi2$ is replaced by three new corners around a small triangle. Their defects depend on the angle of the cut, but by the theorem they always add up to $\frac\pi2$, the defect they replaced.`,
      concepts: ['surfaces'],
      check: {
        prompt: r`A regular octahedron has $4$ equilateral triangles at each of its $6$ vertices. What is the defect at a vertex?`,
        options: [r`$\frac{2\pi}{3}$`, r`$\frac\pi3$`, r`$\pi$`],
        answer: 0,
        explain: r`$2\pi - 4\cdot\frac\pi3 = \frac{2\pi}3$, and $6 \cdot \frac{2\pi}3 = 4\pi$.`,
      },
    },
    {
      title: 'Count the angles face by face',
      claim: r`The sum of all face angles, over all faces, is $\pi(2E - 2F)$.`,
      why: r`A flat polygon with $n$ sides has angle sum $(n - 2)\pi$. Summing over faces gives $\pi\sum_f n_f - 2\pi F$, and $\sum_f n_f = 2E$ since every edge borders exactly two faces.`,
      detail: r`The angle sum of an $n$-gon: cut it into $n - 2$ triangles from one corner (for convex polygons; the formula holds for all simple polygons), each with angle sum $\pi$.

Counting edge–face incidences: each face of $n$ sides has $n$ edges, and each edge is shared by two faces on a closed surface. So $\sum_f n_f = 2E$.`,
      concepts: ['graphs'],
    },
    {
      title: 'Count them vertex by vertex',
      claim: r`$\displaystyle\sum_v \delta_v = 2\pi\chi$, where $\delta_v$ is the defect at $v$. For surfaces without handles, $\chi = 2$ and the total is $4\pi$. $\blacksquare$`,
      why: r`The same angles, grouped by vertex instead of by face: $\sum_v(2\pi - \text{angles at } v) = 2\pi V - \pi(2E - 2F) = 2\pi(V - E + F)$.`,
      detail: r`Two ways of adding up the same set of angles. Grouping by face uses only that faces are flat polygons; grouping by vertex gives the defects. Euler's formula connects them.

For a torus-shaped polyhedron, like a picture frame, $\chi = 0$, so the defects add to $0$: the outer corners have positive defect and the inner ones, where more than $2\pi$ meets, negative. Saddle points are negatively curved.`,
      concepts: ['surfaces'],
      check: {
        prompt: r`A polyhedral surface with $2$ handles has total angle defect...`,
        options: [r`$-4\pi$`, r`$0$`, r`$4\pi$`],
        answer: 0,
        explain: r`$\chi = 2 - 2\cdot 2 = -2$, so the total is $2\pi \cdot (-2) = -4\pi$. More handles force more saddle-shaped, negatively curved vertices.`,
      },
    },
    {
      title: 'Smooth surfaces: Gauss–Bonnet',
      claim: r`For a smooth closed surface with Gaussian curvature $K$, $\displaystyle\int K\,dA = 2\pi\chi$.`,
      cited: r`Gauss, Theorema Egregium 1827; Bonnet 1848`,
      why: r`Approximate the surface by polyhedra with smaller and smaller faces. The defect at a vertex becomes $K$ times the area around it, so the sum of defects becomes the integral of $K$.`,
      detail: r`For a sphere of radius $R$, $K = \frac{1}{R^2}$ everywhere and the area is $4\pi R^2$: $\int K\,dA = 4\pi = 2\pi \cdot 2$, whatever the radius. Dent the sphere and the curvature moves around, but the total stays $4\pi$.

**Uniformisation** goes further: every closed surface can be given a metric of **constant** curvature, positive if $\chi \gt 0$ (the round sphere), zero if $\chi = 0$ (the flat torus), negative if $\chi \lt 0$ (hyperbolic surfaces). Gauss–Bonnet fixes the sign.`,
      concepts: ['surfaces', 'calculus'],
    },
    {
      title: 'Toward Ricci flow',
      claim: r`Let the metric evolve by $\partial_t g = -2K g$ (Ricci flow in two dimensions): curvature spreads out like heat, and every closed surface flows, after rescaling, to one of constant curvature.`,
      cited: r`Hamilton 1988; Chow 1991`,
      why: r`Under this flow the curvature satisfies a heat-type equation $\partial_t K = \Delta K + 2K^2$ (with $\Delta$ the Laplacian of the evolving metric): the diffusion term smooths out bumps, and Gauss–Bonnet keeps $\int K\,dA$ fixed at $2\pi\chi$ while it does.`,
      detail: r`This is the 2-dimensional prototype of the Poincaré proof: deform a lumpy geometry by a heat equation until it becomes as symmetric as possible, then read off the topology. In 3 dimensions the same idea, with the Ricci curvature in place of $K$, runs into singularities, and handling them was Perelman's achievement.`,
      concepts: ['calculus'],
      subpaths: ['heat'],
    },
  ],
  takeaway: r`Adding up the angles of a polyhedron by faces and by vertices, then comparing with Euler's formula, shows the total curvature is $2\pi\chi$: geometry can move curvature around but can't change the total.`,
};
