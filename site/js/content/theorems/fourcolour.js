import { svg, path, text, dot } from '../figures.js';

const r = String.raw;

// The wheel with 5 spokes: the rim is an odd cycle, so it needs 3 colours,
// and the hub touches all of them, so it needs a 4th.
const C = [110, 105], R = 75, f = (x) => +x.toFixed(1);
const rim = [0, 1, 2, 3, 4].map((i) => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / 5;
  return [f(C[0] + R * Math.cos(a)), f(C[1] + R * Math.sin(a))];
});
export const rimCls = ['f-d0', 'f-d1', 'f-d0', 'f-d1', 'f-d2'];
const wheel = svg('0 0 340 200', 'A wheel: a hub joined to five vertices on a rim, which are joined in a cycle. The rim alternates two colours but, having five vertices, needs a third; the hub touches all three and takes a fourth colour',
  ...rim.map(([x, y]) => path(`M${C[0]} ${C[1]}L${x} ${y}`, 'f-line')),
  ...rim.map(([x, y], i) => path(`M${x} ${y}L${rim[(i + 1) % 5][0]} ${rim[(i + 1) % 5][1]}`, 'f-line')),
  ...rim.map(([x, y], i) => dot(x, y, rimCls[i], 10)),
  dot(C[0], C[1], 'f-d3', 10),
  text(270, 70, 'odd rim:', 'f-sm'), text(270, 90, '3 colours', 'f-sm'),
  text(270, 125, 'hub sees all 3:', 'f-sm'), text(270, 145, 'a 4th', 'f-sm f-acc'));

export default {
  id: 'fourcolour',
  kind: 'roadmap',
  field: 'Frontiers',
  title: 'The four colour theorem',
  attribution: 'Posed by Francis Guthrie, 1852; proved by Appel and Haken, 1976; formally verified by Gonthier and Werner, 2005',
  statement: r`Every planar graph can be properly coloured with $4$ colours. Equivalently, the countries of any map in the plane can be coloured with $4$ colours so that countries sharing a border differ.`,
  figure: {
    svgs: [wheel],
    caption: r`Four can be necessary: in a wheel with five spokes the rim, an odd cycle, needs three colours, and the hub is next to all of them. The theorem says four is always enough.`,
  },
  prereqs: ['graphs', 'induction', 'contradiction'],
  requiresTheorems: ['fivecolour'],
  tagline: r`Four colours suffice for any map. The first major theorem proved by computer, and the first such proof checked line by line by machine.`,
  status: 'Proved 1976; machine-checked 2005',
  intro: r`Euler's formula gave a vertex of degree at most $5$, and Kempe chains turned that into the five colour theorem. Getting to four took another 86 years and a new kind of proof: an argument that splits into about 1,500 cases, each checked by computer. This roadmap proves the parts that fit (why a minimal counterexample is a triangulation with all degrees at least $5$, and a complete small example of the "discharging" method) and cites the computer-checked core. It is also the story of how mathematicians came to trust proofs no person can check, which leads to the machine-checked proofs of 2026.`,
  steps: [
    {
      title: 'The problem',
      claim: r`In 1852 Francis Guthrie noticed that four colours were enough for the counties of England and asked whether four always suffice. Turning each country into a vertex and each shared border into an edge, the question is whether every planar graph is $4$-colourable.`,
      cited: r`De Morgan's letter to Hamilton, 23 Oct 1852; Cayley 1879`,
      why: r`A map gives a planar graph: put a capital in each country and join neighbours' capitals by a road crossing their shared border. Conversely, every planar graph arises this way. Countries touching at a single point don't count as neighbours.`,
      detail: r`Four is needed sometimes: the wheel in the figure, or simply four countries each touching the other three. And five can never be forced to share a border all at once, since $K_5$ is not planar, but that alone doesn't prove four colours suffice: the difficulty is global, not about any one cluster of countries.

Heawood's five colour theorem (the previous proof) is the best that Kempe's 1879 argument actually gives.`,
      concepts: ['graphs'],
      subpaths: ['eulerformula'],
    },
    {
      title: 'A minimal counterexample',
      claim: r`If the theorem were false, a counterexample with the fewest vertices would be a **triangulation** (every face a triangle) with every vertex of degree at least $5$.`,
      why: r`Adding edges only makes colouring harder, so we can add edges until every face is a triangle. A vertex of degree at most $3$ leaves a colour free after colouring the rest; one of degree $4$ is handled by the Kempe chain argument from the five colour proof, word for word with four colours. So no vertex has degree below $5$, and by Euler's formula some vertex has degree exactly $5$.`,
      detail: r`Why minimality is the right frame: if $G$ is a smallest counterexample, every smaller planar graph is $4$-colourable. So any piece of $G$ we can remove, colour the rest, and put back would give a colouring of $G$, a contradiction. A configuration that can always be put back this way is called **reducible**, and the vertex of degree $\le 4$ is the first example.

The goal becomes: find a list of configurations such that (1) **every** triangulation with minimum degree $5$ contains one of them (the list is **unavoidable**), and (2) **each** of them is reducible. Then no minimal counterexample exists.`,
      concepts: ['graphs', 'contradiction'],
      subpaths: ['fivecolour'],
      check: {
        prompt: r`Why is it safe to add edges to a counterexample?`,
        options: [
          r`A colouring of the bigger graph is also a colouring of the smaller one, so if the smaller isn't $4$-colourable, neither is the bigger`,
          r`Adding edges reduces the number of colours needed`,
          r`Triangulations are always $4$-colourable`,
        ],
        answer: 0,
        explain: r`Extra edges only add constraints. Adding edges can't make a graph easier to colour, so we may assume the counterexample is as full as a planar graph can be: a triangulation, with $E = 3V - 6$.`,
      },
    },
    {
      title: 'Discharging: an unavoidable set, proved',
      claim: r`Every triangulation with minimum degree $5$ has a vertex of degree $5$ adjacent to a vertex of degree $5$ or $6$.`,
      cited: r`Wernicke 1904; the method of discharging is Heesch's`,
      why: r`Give each vertex the **charge** $6 - \deg v$. By Euler's formula, in a triangulation the total is $6V - 2E = 12$. Suppose no degree-$5$ vertex has a neighbour of degree $5$ or $6$. Let each degree-$5$ vertex send $\frac15$ to each neighbour. Then every vertex ends with charge $\le 0$, so the total would be $\le 0$, not $12$.`,
      detail: r`Check the final charges, assuming no $5$–$5$ or $5$–$6$ edge:
- **Degree 5:** starts at $1$, sends $5 \times \frac15$: ends at $0$.
- **Degree 6:** starts at $0$, receives nothing (no degree-$5$ neighbour): $0$.
- **Degree $d \ge 7$:** starts at $6 - d \le -1$. Its neighbours form a cycle around it (it's a triangulation), and no two degree-$5$ vertices are adjacent, so at most $\lfloor d/2 \rfloor$ of them have degree $5$. It ends with at most $6 - d + \frac{d}{10} \lt 0$.

So charge $12$ can't exist, and the configuration "two adjacent vertices of degrees $5$ and $5$, or $5$ and $6$" is unavoidable.

This list is unavoidable but its members are **not** reducible, so it doesn't prove the theorem. The real proofs use cleverer discharging rules to force bigger configurations, big enough to be reducible.`,
      concepts: ['graphs'],
      check: {
        prompt: r`Where does the total charge $12$ come from?`,
        options: [
          r`$\sum(6 - \deg v) = 6V - 2E$, and a triangulation has $E = 3V - 6$`,
          r`There are always $12$ vertices`,
          r`From the four colours, $4 \times 3$`,
        ],
        answer: 0,
        explain: r`Degrees add to $2E$, and Euler's formula with all faces triangles gives $E = 3V - 6$, so $6V - 2(3V - 6) = 12$. Any planar triangulation, of any size.`,
      },
    },
    {
      title: 'Reducibility',
      claim: r`A configuration is **reducible** if, for every colouring of the ring of vertices around it that extends to the rest of the graph, Kempe chain swaps outside can adjust the ring so the colouring extends inside too. Birkhoff introduced the idea and showed a minimal counterexample is an internally $6$-connected triangulation.`,
      cited: r`Birkhoff, The reducibility of maps, Amer. J. Math. 35 (1913); Franklin 1922`,
      why: r`A configuration is surrounded by a ring of $k$ vertices. Remove the inside, colour the rest (smaller, so possible), and look at how the ring got coloured. There are many possible ring colourings, and for each one either it extends inside directly, or some Kempe chain swap turns it into one that does.`,
      detail: r`Checking reducibility is finite but large: the number of colourings of a ring of $k$ vertices grows exponentially in $k$, and for each one there are the ways Kempe chains could connect the ring vertices outside. For the ring sizes the proofs need, that is far beyond hand calculation, but it is mechanical, which is exactly what a computer is good at.

Using Birkhoff's ideas, Franklin proved in 1922 that maps with at most $25$ countries are $4$-colourable.`,
      concepts: ['graphs'],
    },
    {
      title: 'Appel and Haken, 1976',
      claim: r`Kenneth Appel and Wolfgang Haken found an unavoidable set of reducible configurations, about $1{,}500$ of them, using more than $300$ discharging rules, and checked reducibility by computer in over a thousand hours of machine time.`,
      cited: r`Appel–Haken, Every planar map is four colorable, Illinois J. Math. 21 (1977), Part I (Discharging) and Part II (Reducibility, with Koch); book version, Contemporary Math. 98 (1989)`,
      why: r`Heesch had developed both ingredients, reducibility and discharging, and was the first to use discharging on the problem. Appel and Haken made the discharging rules force only configurations whose reducibility a computer could confirm, and the computer checked each one.`,
      detail: r`The proof was announced in June 1976. Its reception was mixed: the discharging part ran to hundreds of pages, much of it on microfiche, to be checked by hand, and the reducibility part could only be checked by running a program. For the first time a major theorem rested on a computation no person could verify, and the philosophical debate about whether that counts as proof went on for years. (Sources differ slightly on the size of the revised set: $1{,}476$ or $1{,}482$.)`,
      concepts: ['graphs'],
    },
    {
      title: 'A cleaner proof, then a formal one',
      claim: r`In 1996 Robertson, Sanders, Seymour and Thomas gave a new proof with $633$ configurations and $32$ discharging rules, and a quadratic-time $4$-colouring algorithm. In 2005 Georges Gonthier and Benjamin Werner formalised the whole proof, including the computations, in the Coq proof assistant.`,
      cited: r`Robertson–Sanders–Seymour–Thomas, Electron. Res. Announc. AMS 2 (1996) and J. Combin. Theory Ser. B 70 (1997); Gonthier, Formal proof — the four-color theorem, Notices AMS 55 (2008)`,
      why: r`In a formal proof every step, from the axioms to the case checking, is verified by a small trusted program (the proof assistant's kernel). The question "do we trust the computer's reducibility checks?" becomes "do we trust a few thousand lines of kernel?", and that kernel is shared with every other proof formalised in the same system.`,
      detail: r`The Robertson–Sanders–Seymour–Thomas proof is still computer-assisted, but with far fewer configurations and rules, and its programs and data are public, so independent re-checking became routine. Gonthier's formalisation removed the last gap: the definition of "planar map" and the colouring statement are themselves written in the formal language, and the proof is checked down to the logic.

That is the template the 2026 proofs of the Riemann Hypothesis and the Navier–Stokes blow-up follow, in Lean instead of Coq: the claim of correctness rests on a machine check, while the human understanding catches up.`,
      concepts: ['graphs'],
      check: {
        prompt: r`What did the 2005 formalisation add to the 1996 proof?`,
        options: [
          r`Every step, including the definitions of planarity and colouring and all the case checks, verified by a small trusted proof checker`,
          r`A proof that needs no computer`,
          r`A smaller unavoidable set`,
        ],
        answer: 0,
        explain: r`The configurations and rules are those of the 1996 proof. What changed is the trust: instead of trusting the programs and the hand-checked parts separately, one checks everything in a system with a small kernel. A computer-free proof is still unknown.`,
      },
    },
  ],
  takeaway: r`Euler's formula fixes the total charge at $12$, so some configuration from a finite list must appear; show each is reducible with Kempe chains, and a minimal counterexample can't exist. It took $633$ configurations and a computer, and since 2005 a machine-checked proof.`,
  sources: [
    { label: 'Four color theorem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Four_color_theorem' },
    { label: 'Robin Thomas, The four colour theorem (summary of the Robertson–Sanders–Seymour–Thomas proof)', url: 'https://thomas.math.gatech.edu/FC/fourcolor.html' },
    { label: 'Georges Gonthier, Formal proof — the four-color theorem, Notices of the AMS 55 (2008), PDF', url: 'https://www.ams.org/notices/200811/tx081101382p.pdf' },
    { label: 'Five color theorem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Five_color_theorem' },
  ],
};
