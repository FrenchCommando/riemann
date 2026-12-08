import { svg, path, text, dot } from '../figures.js';

const r = String.raw;

// Vertex v of degree 5, neighbours v1..v5 in five different colours. A 1-3 Kempe
// chain runs from v1 round to v3; with v it closes a loop that separates v2 from v4.
const cls = ['f-d0', 'f-d1', 'f-d2', 'f-d3', 'f-sq'];
const C = [150, 115], Rv = 62;
const nb = [0, 1, 2, 3, 4].map((i) => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / 5;
  return [C[0] + Rv * Math.cos(a), C[1] + Rv * Math.sin(a)];
});
const f = (x) => +x.toFixed(1);
// The chain: a cubic Bézier from v1 to v3, with two intermediate chain vertices on it.
const P = [nb[0], [275, -25], [335, 165], nb[2]];
const bez = (t) => [0, 1].map((k) => (1 - t) ** 3 * P[0][k] + 3 * (1 - t) ** 2 * t * P[1][k] + 3 * (1 - t) * t ** 2 * P[2][k] + t ** 3 * P[3][k]);
const kempe = svg('0 0 300 230', 'A vertex v in the centre with five neighbours v1 to v5 around it, each in a different colour, 1 to 5. A dashed chain of vertices alternating colours 1 and 3 runs around the outside from v1 to v3. Together with v it forms a closed loop with v2 inside and v4 outside',
  path(`M${f(nb[0][0])} ${f(nb[0][1])}C 275 -25, 335 165, ${f(nb[2][0])} ${f(nb[2][1])}`, 'f-c0', 'stroke-dasharray="6 4"'),
  ...nb.map(([x, y]) => path(`M${C[0]} ${C[1]}L${f(x)} ${f(y)}`, 'f-line')),
  ...nb.map(([x, y], i) => path(`M${f(x)} ${f(y)}L${f(nb[(i + 1) % 5][0])} ${f(nb[(i + 1) % 5][1])}`, 'f-line')),
  dot(C[0], C[1], 'f-dot', 8),
  ...nb.map(([x, y], i) => dot(f(x), f(y), cls[i], 9)),
  text(C[0], C[1] + 26, 'v', 'f-sm'),
  ...nb.map(([x, y], i) => text(f(C[0] + (Rv + 34) * (x - C[0]) / Rv), f(C[1] + (Rv + 26) * (y - C[1]) / Rv + 4), `v${i + 1}: ${i + 1}`, 'f-pt')),
  dot(f(bez(1 / 3)[0]), f(bez(1 / 3)[1]), 'f-d2', 6), dot(f(bez(2 / 3)[0]), f(bez(2 / 3)[1]), 'f-d0', 6),
  text(262, 30, '1–3 chain', 'f-sm f-acc'));

export default {
  id: 'fivecolour',
  field: 'Combinatorics',
  title: 'The five colour theorem',
  attribution: 'Percy Heawood, 1890, repairing Alfred Kempe\'s 1879 argument',
  statement: r`The vertices of every planar graph can be coloured with $5$ colours so that the two ends of every edge get different colours. Equivalently, every map in the plane can be coloured with $5$ colours so that countries sharing a border differ.`,
  figure: {
    svgs: [kempe],
    caption: r`The hard case: $v$ has five neighbours in five colours. If a chain of colours $1$ and $3$ joins $v_1$ to $v_3$, it closes a loop through $v$ that traps $v_2$ inside, so no $2$–$4$ chain can reach $v_4$ outside.`,
  },
  prereqs: ['graphs', 'induction', 'contradiction'],
  requiresTheorems: ['eulerformula'],
  intro: r`In 1879 Alfred Kempe published a proof that four colours always suffice for a map. It was accepted for eleven years, until Percy Heawood found a configuration where it fails. Heawood salvaged what the argument does prove: five colours suffice. The proof introduced **Kempe chains**, which reappear in every proof of the four colour theorem since.`,
  steps: [
    {
      title: 'Six colours: remove a small vertex',
      claim: r`Every planar graph can be coloured with $6$ colours.`,
      why: r`Induction on the number of vertices. By Euler's formula there is a vertex $v$ of degree at most $5$. Colour $G - v$ with $6$ colours by induction (it's still planar). $v$ has at most $5$ neighbours, so one of the $6$ colours is free for it.`,
      detail: r`Deleting a vertex from a planar drawing leaves a planar drawing, so the induction hypothesis applies. The base case, one vertex, needs one colour.

This "remove a vertex of small degree, colour the rest, put it back" scheme is the whole strategy. The difficulty with fewer colours is the case where the neighbours of $v$ already use them all.`,
      concepts: ['induction', 'graphs'],
      subpaths: ['eulerformula'],
    },
    {
      title: 'Five colours: the only hard case',
      claim: r`For five colours, the same induction works unless $v$ has degree exactly $5$ and its five neighbours $v_1, \dots, v_5$ (in clockwise order around $v$) have five different colours.`,
      why: r`If $v$ has degree at most $4$, or two of its neighbours share a colour, then at most $4$ colours appear among the neighbours and a fifth is free for $v$.`,
      detail: r`So assume we have coloured $G - v$ with colours $1, \dots, 5$ and $v_i$ has colour $i$. We need to **recolour** part of $G - v$, keeping it a proper colouring, so that some colour disappears from around $v$.

Changing the colour of one neighbour alone usually breaks something further away. Kempe's idea is to recolour a whole connected piece at once.`,
      concepts: ['graphs'],
    },
    {
      title: 'Kempe chains',
      claim: r`For two colours $a, b$, the **$a$–$b$ Kempe chain** of a vertex is the set of vertices reachable from it through vertices coloured $a$ or $b$. Swapping $a \leftrightarrow b$ on one Kempe chain gives another proper colouring.`,
      why: r`Inside the chain, edges join an $a$ to a $b$; after swapping they join a $b$ to an $a$, still fine. An edge leaving the chain goes to a vertex that isn't coloured $a$ or $b$ (otherwise it would be in the chain), so it's unaffected by the swap.`,
      detail: r`Take the $1$–$3$ chain containing $v_1$. If $v_3$ is **not** in it, swap $1 \leftrightarrow 3$ on that chain: $v_1$ becomes $3$, $v_3$ stays $3$, and colour $1$ no longer appears among $v$'s neighbours. Give $v$ colour $1$. Done.

So the only remaining case is: $v_1$ and $v_3$ are joined by a path whose vertices alternate between colours $1$ and $3$.`,
      concepts: ['graphs'],
      check: {
        prompt: r`After swapping colours $1$ and $3$ on the $1$–$3$ chain of $v_1$, why can't a vertex just outside the chain now clash with its neighbour inside?`,
        options: [
          r`A vertex outside the chain but adjacent to it can't have colour $1$ or $3$, or it would be in the chain`,
          r`Because the chain is a tree`,
          r`It can clash; the swap needs to be checked by hand`,
        ],
        answer: 0,
        explain: r`The chain is the whole connected component of the $\{1, 3\}$-coloured part, so its outside neighbours have colours $2$, $4$ or $5$, and the swap only changes $1$s and $3$s.`,
      },
    },
    {
      title: 'Planarity blocks the second chain',
      claim: r`If a $1$–$3$ chain joins $v_1$ to $v_3$, then the $2$–$4$ chain of $v_2$ does not contain $v_4$. Swapping $2 \leftrightarrow 4$ on it frees colour $2$ for $v$. $\blacksquare$`,
      figure: {
        svgs: [kempe],
        caption: r`The $1$–$3$ path from $v_1$ to $v_3$, plus the edges $v v_1$ and $v v_3$, is a closed curve. $v_2$ is on one side and $v_4$ on the other.`,
      },
      why: r`The path from $v_1$ to $v_3$ plus $v$ forms a cycle, a closed curve in the plane. Since the neighbours sit around $v$ in the order $v_1, v_2, v_3, v_4, v_5$, the vertices $v_2$ and $v_4$ are on opposite sides of it. A $2$–$4$ chain from $v_2$ to $v_4$ would have to cross the curve, which in a plane graph means sharing a vertex with it. But the curve's vertices are coloured $1$, $3$ (and $v$ is uncoloured), never $2$ or $4$.`,
      detail: r`So the $2$–$4$ chain of $v_2$ doesn't reach $v_4$, and swapping $2 \leftrightarrow 4$ on it makes $v_2$ colour $4$ while $v_4$ keeps $4$. Colour $2$ is free, and $v$ takes it.

This is the only place planarity is used beyond "a vertex of degree $\le 5$", through the Jordan curve theorem again. In a non-planar graph, chains can cross freely; indeed $K_6$ needs $6$ colours.`,
      concepts: ['graphs', 'contradiction'],
    },
    {
      title: "Why Kempe's four colour proof fails",
      claim: r`With $4$ colours the same argument handles a vertex of degree at most $4$, but not degree $5$. Kempe's argument for degree $5$ made two chain swaps at once, and Heawood showed in 1890 that the second swap can undo the first.`,
      cited: r`Kempe 1879; Heawood 1890`,
      why: r`Degree $4$ works exactly like degree $5$ above. At degree $5$ with $4$ colours, some colour appears twice among the neighbours, say $v_2$ and $v_5$ are both colour $2$ (with $v_1, v_3, v_4$ coloured $1, 3, 4$). When $1$–$3$ and $1$–$4$ chains block the easy swaps, Kempe removed colour $2$ by swapping on two chains at once: the $2$–$4$ chain of $v_2$ and the $2$–$3$ chain of $v_5$. Those chains can touch each other, so after the first swap the second chain is no longer what it was.`,
      detail: r`Kempe's error stood for eleven years. Heawood's paper both gave a map where the double swap fails and proved the five colour theorem from what was left.

What survived: a minimal counterexample to the four colour conjecture has no vertex of degree $\le 4$, and every attempt since has been about showing it can't have degree-$5$ vertices in any arrangement either. That needs many configurations, not one, which is where computers came in.`,
      concepts: ['graphs'],
      check: {
        prompt: r`Which part of the five colour proof breaks if you try it with four colours at a degree-$5$ vertex?`,
        options: [
          r`With $5$ neighbours and $4$ colours, two neighbours share a colour, and freeing a colour needs two chain swaps that can interfere`,
          r`Euler's formula fails`,
          r`Kempe chain swaps stop being proper colourings`,
        ],
        answer: 0,
        explain: r`A single swap is always safe, and a single swap is all the five colour proof needs. The four colour case needs two, and the second chain can pass through vertices the first swap changed.`,
      },
    },
  ],
  takeaway: r`Remove a vertex of degree at most $5$, colour the rest, and if its neighbours use all five colours, swap colours along a Kempe chain; planarity guarantees one of two chains is free to swap.`,
};
