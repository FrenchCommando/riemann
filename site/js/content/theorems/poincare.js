import { svg, path, text, arrowLine } from '../figures.js';

const r = String.raw;

// A dumbbell-shaped sphere under Ricci flow: the neck pinches; surgery cuts it
// and caps the two ends, leaving two round-ish spheres.
const dumbbell = (x, neck) => `M${x} 90C${x} 40 ${x + 70} 40 ${x + 80} ${90 - neck}C${x + 90} ${90 - neck} ${x + 100} ${90 - neck} ${x + 110} ${90 - neck}C${x + 120} 40 ${x + 190} 40 ${x + 190} 90C${x + 190} 140 ${x + 120} 140 ${x + 110} ${90 + neck}C${x + 100} ${90 + neck} ${x + 90} ${90 + neck} ${x + 80} ${90 + neck}C${x + 70} 140 ${x} 140 ${x} 90Z`;
const surgery = svg('0 0 420 300', 'Top: a dumbbell-shaped surface, two round lobes joined by a thin neck, labelled Ricci flow: the neck pinches. Bottom: after surgery the neck is cut and each end capped off, leaving two separate round spheres',
  path(dumbbell(20, 14), 'f-sq'),
  text(115, 28, 'the neck pinches', 'f-sm f-acc'),
  arrowLine(115, 150, 115, 190, 'f-vec'),
  text(128, 175, 'surgery: cut and cap', 'f-pt f-start'),
  path('M20 250C20 200 100 200 104 250C100 300 20 300 20 250Z', 'f-sq'),
  path('M126 250C130 200 210 200 210 250C210 300 130 300 126 250Z', 'f-sq'),
  text(330, 90, 'flow on', 'f-sm'), text(330, 112, 'until extinct', 'f-sm'),
  text(330, 250, 'pieces: round,', 'f-sm'), text(330, 272, 'then gone', 'f-sm'));

export default {
  id: 'poincare',
  kind: 'roadmap',
  field: 'Frontiers',
  title: 'The Poincaré conjecture',
  attribution: 'Henri Poincaré, 1904; proved by Grigori Perelman, 2002–2003, completing Richard Hamilton\'s Ricci flow programme',
  statement: r`Every closed 3-dimensional manifold in which every loop can be shrunk to a point is homeomorphic to the 3-sphere $S^3$.`,
  figure: {
    svgs: [surgery],
    caption: r`Ricci flow smooths a geometry like heat smooths temperature, but thin necks can pinch off. Perelman's surgery cuts each pinching neck, caps the ends, and restarts the flow. On a simply connected manifold, everything eventually becomes round and disappears, which forces the manifold to have been a 3-sphere.`,
  },
  prereqs: ['homotopy', 'surfaces', 'calculus'],
  requiresTheorems: ['descartes', 'fundamentalgroup', 'heat'],
  tagline: r`Is a space without holes a sphere? Loops, curvature and Ricci flow.`,
  status: 'Proved 2003; Lean formalisations 2026',
  intro: r`The proofs on the way here gave the two invariants that tell surfaces apart (the Euler characteristic and the fundamental group), the bridge from curvature to topology (Descartes and Gauss–Bonnet), and the heat equation, which turns out to drive the whole proof. This roadmap covers Poincaré's question, why it was settled in every dimension except his own, Thurston's geometric picture of 3-manifolds, Hamilton's Ricci flow and Perelman's completion of it, the long verification, and the 2026 formalisations in Lean. It is the only Millennium Prize problem whose solution Clay has recognised.`,
  steps: [
    {
      title: 'The question',
      claim: r`Poincaré first claimed (1900) that a closed 3-manifold with the **homology** of $S^3$ is $S^3$, then found a counterexample himself (1904): the Poincaré homology sphere, whose fundamental group has $120$ elements. He asked instead whether trivial **fundamental group** suffices.`,
      cited: r`Poincaré, second and fifth supplements to Analysis Situs, 1900 and 1904`,
      why: r`Homology counts holes in a way that loses information; the fundamental group remembers how loops combine. The homology sphere has loops that can't be shrunk, though every loop becomes shrinkable "on average" in a sense homology can't distinguish.`,
      detail: r`A **closed 3-manifold** is a finite, boundaryless space that looks like ordinary 3-dimensional space near each point: the 3-sphere $S^3$ (the points at distance $1$ from the origin in $\mathbb{R}^4$), the 3-torus (a cube with opposite faces glued), and many more. We live, locally, in one.

The homology sphere can be built by gluing opposite faces of a solid dodecahedron with a twist of $\frac{1}{10}$ of a turn. Its fundamental group is the binary icosahedral group, of order $120$: a finite group, but not the trivial one.`,
      concepts: ['homotopy'],
      subpaths: ['fundamentalgroup'],
    },
    {
      title: 'Dimension 2, and the higher dimensions first',
      claim: r`For surfaces the answer is yes: a closed simply connected surface is a sphere. In dimensions $n \ge 5$, a closed manifold that is homotopy equivalent to $S^n$ is homeomorphic to it (Smale, 1961), and in dimension $4$ too (Freedman, 1982). Dimension 3 was left.`,
      cited: r`Classification of surfaces; Smale 1961; Freedman 1982`,
      why: r`Surfaces are classified by $\chi$, and every surface other than the sphere has a non-shrinkable loop. In high dimensions there is room to untangle: two discs in a 5-manifold or higher can be pulled apart (the Whitney trick), which is what Smale's h-cobordism theorem uses. Dimensions 3 and 4 are too cramped for that, and too big for the 2-dimensional classification.`,
      detail: r`The "generalised" conjecture asks about manifolds with the same homotopy type as $S^n$. In dimension $3$ that is the same as being closed and simply connected.

Freedman's theorem is topological: in dimension $4$, whether a smooth homotopy 4-sphere must be smoothly $S^4$ (the **smooth 4-dimensional Poincaré conjecture**) is still open, and thought to be very difficult.`,
      concepts: ['surfaces', 'homotopy'],
      subpaths: ['eulerchar'],
    },
    {
      title: 'Thurston\'s geometrisation',
      claim: r`Thurston conjectured (1982) that every closed 3-manifold can be cut along spheres and tori into pieces, each carrying one of eight uniform geometries. This contains the Poincaré conjecture as a special case.`,
      cited: r`Thurston, Bull. AMS 1982`,
      why: r`It is the 3-dimensional version of uniformisation (every surface carries a geometry of constant curvature, as in the Descartes proof). A simply connected closed 3-manifold can't be cut further and its geometry must be the round one, spherical; a spherical manifold is $S^3/\Gamma$ with $\Gamma = \pi_1$, so trivial $\pi_1$ means it is $S^3$.`,
      detail: r`The eight geometries include the three of constant curvature (spherical, flat, hyperbolic) and five others built from them, such as $S^2 \times \mathbb{R}$. Thurston proved the conjecture for a large class of manifolds (Haken manifolds), which earned him a Fields Medal, and it made hyperbolic geometry the dominant tool of 3-manifold topology.`,
      concepts: ['surfaces'],
      subpaths: ['descartes'],
    },
    {
      title: 'Hamilton\'s Ricci flow',
      claim: r`Hamilton (1982) introduced the Ricci flow $\partial_t g = -2\operatorname{Ric}(g)$, which evolves a Riemannian metric $g$ by its Ricci curvature, and proved that a closed 3-manifold with positive Ricci curvature flows to a round metric, so it is a quotient of $S^3$.`,
      cited: r`Hamilton, Three-manifolds with positive Ricci curvature, J. Differential Geom. 17 (1982)`,
      why: r`In suitable coordinates $\operatorname{Ric}(g) \approx -\frac12\Delta g$ plus lower-order terms, so the Ricci flow is a nonlinear **heat equation** for the metric: curvature diffuses, bumps flatten, and the geometry tends to become uniform, as in the 2-dimensional flow from the Descartes proof.`,
      detail: r`The flow shrinks positively curved directions and expands negatively curved ones. A round sphere shrinks homothetically to a point; a round cylinder's cross-section shrinks while its length stays.

The problem is **singularities**: a dumbbell-shaped sphere, two lobes joined by a thin neck, develops a neckpinch, where the neck shrinks to a point in finite time while the lobes are still large, as in the figure. Hamilton's programme was to understand all such singularities, cut them out by surgery, and continue the flow. In 3D he got far, but some kinds of singularity could not be ruled out.`,
      concepts: ['calculus'],
      subpaths: ['heat'],
      check: {
        prompt: r`Why is Ricci flow described as a heat equation for geometry?`,
        options: [
          r`Up to lower-order terms, $-2\operatorname{Ric}(g)$ acts like the Laplacian of $g$, so curvature spreads out and evens out like temperature`,
          r`Because it describes how manifolds heat up`,
          r`Because it is linear`,
        ],
        answer: 0,
        explain: r`It is nonlinear, which is exactly why singularities can form; but its leading part is diffusion, which is why it smooths out irregularities first.`,
      },
    },
    {
      title: 'Perelman: surgery and extinction',
      claim: r`In three preprints (November 2002 – July 2003) Perelman proved that the flow does not collapse at small scales, classified the regions of high curvature (they look like necks or caps), constructed Ricci flow with surgery, and showed that on a simply connected manifold the flow becomes extinct in finite time.`,
      cited: r`Perelman, arXiv math/0211159, math/0303109, math/0307245; finite extinction also Colding–Minicozzi 2005`,
      why: r`Once every high-curvature region is a recognisable neck or cap, surgery cuts necks and caps them with round balls, in a controlled way, and the flow continues. If the manifold eventually disappears entirely, then it was assembled from pieces each of which was a round sphere quotient or $S^2 \times S^1$ before vanishing; trivial $\pi_1$ leaves only $S^3$.`,
      detail: r`The key new tools, from the first preprint:
- An **entropy** functional, monotone along the flow, which shows the flow can't collapse: at every scale where curvature is bounded, the volume of balls stays comparable to Euclidean (**no local collapsing**).
- **Canonical neighbourhoods**: near any point of very large curvature, after rescaling, the flow looks like a model solution, a round neck $S^2 \times \mathbb{R}$, a cap, or a round sphere quotient.

The third preprint shows that for simply connected (more generally, with suitable $\pi_1$) manifolds, a min-max quantity built from minimal surfaces strictly decreases at a definite rate, so the flow with surgery must end. Following the surgery history backwards reconstructs the manifold as a connected sum, which here is $S^3$. Perelman's second preprint also sketches the full geometrisation conjecture.`,
      concepts: ['calculus', 'homotopy'],
      check: {
        prompt: r`Why does finite-time extinction prove the conjecture?`,
        options: [
          r`Undoing the surgeries shows the manifold is a connected sum of round sphere quotients and copies of $S^2 \times S^1$; trivial $\pi_1$ rules out everything except $S^3$`,
          r`Because a manifold that disappears had volume zero`,
          r`Because Ricci flow preserves the fundamental group exactly`,
        ],
        answer: 0,
        explain: r`Each surgery is a known, reversible topological operation, and the pieces that vanish are recognisable. A nontrivial piece would contribute to $\pi_1$, so a simply connected manifold is built from 3-spheres only, which glue to $S^3$.`,
      },
    },
    {
      title: 'Verification, medals and prizes',
      claim: r`Three teams wrote out the details: Kleiner and Lott (posted 2006, published 2008), Cao and Zhu (2006) and Morgan and Tian (2006, book 2007). Perelman declined the 2006 Fields Medal, and in 2010 declined the first Clay Millennium Prize, saying Hamilton's contribution had been equal to his own.`,
      cited: r`Kleiner–Lott, Geom. Topol. 2008; Cao–Zhu, Asian J. Math. 2006; Morgan–Tian, Clay Math. Monographs 2007; ICM 2006; Clay Mathematics Institute 2010`,
      why: r`Perelman's preprints were very condensed and never submitted to a journal. The community's checking took about three years, and by 2006 the experts agreed the argument was complete.`,
      detail: r`The Poincaré conjecture is the only Millennium problem Clay has formally recognised as solved. Its acceptance followed exactly the route Clay's rules describe: public circulation, expert scrutiny, and complete expositions published in refereed venues, then a waiting period. That is the process the 2026 claims on the Riemann Hypothesis and Navier–Stokes are only beginning.`,
      concepts: [],
    },
    {
      title: 'Status, December 2026: formalised in Lean',
      claim: r`In autumn 2026 two independent groups posted Lean 4 formalisations of the Hamilton–Perelman proof of the 3-dimensional Poincaré conjecture, both written with heavy AI assistance, and one of them also of geometrisation. As of early December they are preprints, not yet reviewed.`,
      cited: r`Qin–Liao–Khaitan–Chow, arXiv:2609.33842 (27 Sep 2026); Zhang et al., arXiv:2610.08329 (6 Oct 2026); Liao et al., arXiv:2610.13897 (9 Oct 2026)`,
      why: r`Unlike the 2026 claims elsewhere on this site, the theorem itself is not in doubt: these formalisations check a proof that was accepted twenty years ago. What they test is whether AI-assisted formalisation can handle a proof of this size and kind (Ricci flow, surgery, extinction) down to the axioms.`,
      detail: r`What each preprint says:
- **Qin, Liao, Khaitan, Chow** formalise the smooth 3-dimensional conjecture along the route of Ricci flow with surgery and finite extinction, and with Moise's smoothing theorem the topological one. Their axiom check finds only Lean's three standard axioms and no placeholders, and they note that the mathematical interpretation of the formal statements still requires review.
- **Zhang and eight coauthors** describe an AI-assisted formalisation following Morgan–Tian, organised around a blueprint and about $90$ milestone statements written by mathematicians, since no one could review every line the agents produced; the development is about $2.8$ million lines of Lean, also checked with the independent Nanoda kernel.
- **Liao and nine coauthors** formalise the Hamilton–Perelman proof of Thurston's geometrisation conjecture.

As with the other status entries: this is taken from the preprints listed below, written with Claude (which two of the groups list among their tools), and it may change.`,
      concepts: [],
      check: {
        prompt: r`How do the 2026 Lean formalisations differ from the 2026 Lean proof of the Riemann Hypothesis?`,
        options: [
          r`They formalise a proof the community already accepted; the RH proof is new mathematics whose human understanding is still catching up`,
          r`They use a different logic`,
          r`They don't use AI`,
        ],
        answer: 0,
        explain: r`For Poincaré the formalisation is a check on a known proof (and a test of the tools). For RH the formal proof came first, and the human-readable account is being written afterwards.`,
      },
    },
  ],
  takeaway: r`Let the geometry flow by its curvature like heat; cut out the necks that pinch; on a manifold where every loop shrinks, the flow ends with nothing left, and the pieces it passed through could only have been a 3-sphere.`,
  sources: [
    { label: 'Poincaré conjecture (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Poincar%C3%A9_conjecture' },
    { label: 'Grigori Perelman, The entropy formula for the Ricci flow and its geometric applications, arXiv math/0211159', url: 'https://arxiv.org/abs/math/0211159' },
    { label: 'Grigori Perelman, Ricci flow with surgery on three-manifolds, arXiv math/0303109', url: 'https://arxiv.org/abs/math/0303109' },
    { label: 'Grigori Perelman, Finite extinction time for the solutions to the Ricci flow on certain three-manifolds, arXiv math/0307245', url: 'https://arxiv.org/abs/math/0307245' },
    { label: 'Qin, Liao, Khaitan and Chow, A Lean formalization of the Hamilton–Perelman proof of the three-dimensional Poincaré conjecture, arXiv:2609.33842', url: 'https://arxiv.org/abs/2609.33842' },
    { label: 'Zhang et al., An AI-assisted formalization of the Poincaré conjecture, arXiv:2610.08329', url: 'https://arxiv.org/abs/2610.08329' },
    { label: 'Liao et al., A Lean formalization of the Hamilton–Perelman proof of Thurston\'s geometrization conjecture, arXiv:2610.13897', url: 'https://arxiv.org/abs/2610.13897' },
    { label: 'Millennium Prize Problems (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Millennium_Prize_Problems' },
  ],
};
