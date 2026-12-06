import { svg, rect, path, text, arrowLine } from '../figures.js';

const r = String.raw;

// Progression diagram: Black-Scholes -> BVDM (2 divs, 0D) -> BCH (3 divs, 1D) -> COS / PDE (exact + American).
const box = (x, y, w, h, cls, t1, t2, t3) =>
  rect(x, y, w, h, cls)
  + text(x + w / 2, y + 20, t1, 'f-sm f-v')
  + text(x + w / 2, y + 38, t2, 'f-pt')
  + text(x + w / 2, y + 54, t3, 'f-pt');

const ladderFig = svg('0 0 400 206', 'Four-stage progression for pricing options with cash dividends: top-left Black-Scholes for zero cash dividends leads to top-right Bos-Vandermark with 2 endpoint dividends and zero integrals; down to bottom-right Baker-Campbell-Hausdorff with 3 dividends and one 1D integral; and bottom-left COS Fourier recursion and PDE grids for exact multi-dividend and American pricing',
  box(12, 14, 166, 68, 'f-sq', '1. Black–Scholes', 'heat kernel (0 cash)', 'exact for prop. divs'),
  arrowLine(178, 48, 218, 48, 'f-curve', 6),
  box(220, 14, 168, 68, 'f-tri', '2. Bos–Vandermark', '2 divs: (0, V)', 'matches B, [A, B] · 0D'),
  arrowLine(304, 82, 304, 118, 'f-curve', 6),
  box(220, 120, 168, 72, 'f-tri', '3. BCH 3-dividend', '3 divs: (0, τV, V)', 'matches ad³ · 1D int'),
  arrowLine(220, 156, 180, 156, 'f-curve', 6),
  box(12, 120, 166, 72, 'f-sq', '4. COS / PDE / LV', 'every ex-date exact', 'American + smile'));

export default {
  id: 'dividends',
  kind: 'roadmap',
  field: 'Frontiers',
  title: 'Option pricing with discrete dividends',
  attribution: 'Black & Scholes 1973; Bos & Vandermark 2002; Buehler 2010; Henry-Labordère & Louzir 2022',
  statement: r`Fixed cash dividends $S \mapsto S - D_i$ do not commute with Black–Scholes diffusion. Tracing the lineage from Black–Scholes to Bos–Vandermark (2 dividends), Baker–Campbell–Hausdorff (3 dividends), and beyond (affine policies, spectral COS recursion, and local/stochastic volatility) shows how quant finance tames non-commuting cash flows.`,
  figure: {
    svgs: [ladderFig],
    caption: r`The discrete-dividend ladder: each step buys higher operator precision (and richer contract features) at a deliberate computational cost, from closed-form 0D formulas to 1D BCH integrals to exact backward recursion.`,
  },
  prereqs: ['calculus', 'cauchyschwarz', 'fourier'],
  requiresTheorems: ['cashdividends'],
  tagline: r`From Black–Scholes to Lie brackets: why fixed cash dividends break lognormality, and how far approximations go.`,
  status: 'Active quant research; BCH & Fourier methods',
  intro: r`This path starts at the heat equation, derives the Black–Scholes formula, improves it with Bos–Vandermark's 2-dividend split, and sharpens it with Baker–Campbell–Hausdorff's 3-dividend reduction. This roadmap puts that lineage together — and answers the natural next question: **what comes after BCH?**`,
  steps: [
    {
      title: 'Why fixed cash dividends break Black–Scholes',
      claim: r`Proportional dividends commute with Black–Scholes diffusion $A = \frac12 F^2 \partial_{FF}$, leaving lognormality intact. Fixed cash dividends $B = -\partial_S$ satisfy $[A, B] = S\partial_S^2 \ne 0$, so pricing across $n$ ex-dates becomes an $n$-dimensional problem.`,
      cited: r`Black & Scholes, 1973; Merton, 1973; Haug, Haug & Lewis, 2003 (review of discrete-dividend pitfalls)`,
      why: r`Each cash drop bends the lognormal distribution: a shifted lognormal $S_1 - D_1$ is no longer lognormal, and multiplying it by a second lognormal step $M_2$ produces a sum of correlated lognormals with no elementary density. Worse, a literal fixed cash drop can even push $S$ below zero if the stock crashes before the ex-date.`,
      detail: r`Two separate issues collide in practice:
1. **Analytical intractability:** even for European options under constant $\sigma$, $n$ discrete cash drops yield an $n$-fold convolution integral.
2. **Modelling realism (negative spot):** a real company cuts or caps its dividend if $S \lt D$. Pure cash models ($S^+ = S^- - D$) work well when dividends are small compared to spot, while realistic long-dated models use capped or affine dividend policies (Step 4).`,
      concepts: ['calculus', 'fourier'],
      subpaths: ['blackscholes'],
    },
    {
      title: 'Two endpoints: Bos–Vandermark (2002)',
      claim: r`Splitting each cash dividend $D_i$ at variance fraction $u_i = v_i / V$ into $d_0 = \sum D_i(1 - u_i)$ off spot and $d_1 = \sum D_i u_i$ onto strike matches the exact forward and the first Lie bracket $[A, B]$ in a single Black–Scholes evaluation.`,
      cited: r`Bos & Vandermark, "Finessing fixed dividends", Risk Magazine (2002)`,
      why: r`In BCH terms, Bos–Vandermark is the exact order-1 truncation in variance time: it matches $B$ ($m_0$) and $[A, B]$ ($m_1$), keeps prices continuous across every ex-dividend date, and costs zero numerical integration.`,
      detail: r`Why Bos–Vandermark became the desk workhorse:
- It improves dramatically on both the escrowed model ($u_i \equiv 0$, too little vol) and the strike-shift model ($u_i \equiv 1$, too much vol).
- It is fast enough for real-time Greeks and implied-vol inversion.
- Its blind spot is exact and visible: with only two endpoints ($0$ and $1$), it misses the second-order brackets $[A, [A, B]]$ ($m_2$) and $[B, [A, B]]$ ($q$), so errors grow with maturity, volatility, and mid-life dividend size.`,
      concepts: ['calculus', 'series'],
      subpaths: ['bvdm'],
    },
    {
      title: 'Three dividends via Baker–Campbell–Hausdorff (2022)',
      claim: r`Adding one interior dividend at $\tau V$ ($\tau = \frac{m_2 - m_3}{m_1 - m_2}$) matches all linear-in-$D$ BCH brackets through $\operatorname{ad}_A^3(B)$ with guaranteed nonnegative weights $(d_0, d_m, d_1)$ — collapsing $n$ dividends into one 1D Gaussian integral of Black–Scholes.`,
      cited: r`Henry-Labordère & Louzir, "Black–Scholes Formula with Affine Dividends", SSRN (2022)`,
      why: r`With start ($0$), middle ($\tau$), and end ($1$) dividends, the post-$\tau$ diffusion leg is still closed-form Black–Scholes, so you pay only a single 1D Gauss–Hermite quadrature regardless of whether $n = 4$ or $n = 40$, while cutting Bos–Vandermark's error by roughly an order of magnitude.`,
      detail: r`Notice why the 3-dividend BCH reduction is a sweet spot:
- Going from 2 dividends (BVDM) to 3 dividends (BCH) jumps from 0D to a 1D integral (typically 20–40 Gauss–Hermite nodes: microseconds) and eliminates the dominant $O(DV^2)$ and $O(DV^3)$ errors while slashing the $O(D^2 V)$ error.
- Going to **4** dividends would require a 2D integral — at which point exact backward recursion across every ex-date (Step 5) already becomes competitive or better!`,
      concepts: ['cauchyschwarz', 'calculus'],
      subpaths: ['cashdividends'],
      check: {
        prompt: r`Why do practitioners usually stop at **3** effective dividends (start, middle, end) rather than 4 or 5 in a BCH reduction?`,
        options: [
          r`3 dividends (1 interior) need only a fast 1D integral; adding a 2nd interior dividend forces a 2D integral, where exact backward methods already win`,
          r`Because BCH only works for up to 3 dividends`,
          r`Because stocks never pay more than 3 dividends`,
        ],
        answer: 0,
        explain: r`Endpoint dividends shift $S_0$ and $K$ for free; each interior dividend adds one integration dimension. One interior dividend (1D) is the sweet spot before switching to backward recursion.`,
      },
    },
    {
      title: 'What comes after BCH: affine dividends and higher-order moment matching',
      claim: r`Two refinements push analytic approximations further: replacing fixed cash with **affine or capped dividends** ($S^+ = c_i S^- - d_i$ or $D(S) = \min(D, \alpha S)$) to prevent negative spot, and matching **shifted-lognormal** or **piecewise-lognormal** cumulants directly.`,
      cited: r`Buehler, "Volatility and Dividends" (2007/2010); Le Floc'h, "Exact and approximate pricing of European options with discrete dividends" (2019–2023); Henry-Labordère & Louzir (2022)`,
      why: r`In Henry-Labordère & Louzir (2022), the BCH operator framework itself applies to **affine** dividends $S^+ = c_i S^- - d_i$ (interpolating smoothly between cash and proportional), keeping the same 3-dividend 1D integral. Alternatively, shifted-lognormal and piecewise-lognormal approximations (Etore–Gobet, Gocsei–Seibel, Le Floc'h) match exact higher moments of $S_T$ — including the exact $O(D^2 V)$ term — directly in closed form or 1D quadrature.`,
      detail: r`How the analytic contenders compare after Bos–Vandermark:
- **Affine BCH (Henry-Labordère & Louzir, 2022):** generalizes $(d_0, d_m, d_1)$ to affine jumps $S \mapsto c S - d$, matching BCH brackets to second order in variance and dividends in one 1D integral.
- **Shifted / piecewise lognormal & higher moments (Le Floc'h, 2019–2023):** matches the exact second and third moments of $S_T$ (like the exact $\mathbb{E}[S_T^2]$ from the BVDM proof!) using a shifted lognormal or volatility adjustment — competitive with BCH on European vanillas, and still 0D (closed form!).
- **Buehler's dividend policy (2007/2010):** models dividends as $D_i(S) = \min(D_i, \alpha_i S)$ (pure cash above a floor, proportional below), eliminating negative stock prices and ensuring arbitrage-free implied vol surfaces across ex-dates.`,
      concepts: ['series', 'calculus'],
    },
    {
      title: 'When approximations stop being enough: exact COS recursion and American exercise',
      claim: r`For **machine-precision** multi-dividend pricing or **American** options (where early exercise clusters right before each ex-dividend date), backward recursion — via **Fourier-cosine (COS)** expansion or **interpolated PDE/lattice** grids — beats any few-dividend reduction.`,
      cited: r`Vellekoop & Nieuwenhuis, Int. J. Theor. Appl. Fin. (2006); Fang & Oosterlee, SIAM J. Sci. Comput. (2008); Ruijter & Oosterlee (2012)`,
      why: r`Collapsing $n$ ex-dates into 3 destroys the intermediate ex-dividend dates where an American call holder must decide whether to exercise early to capture $D_i$. Backward recursion steps from $t_{i+1}$ back to $t_i^+$ via the analytical transition kernel (or COS Fourier coefficients), applies the exact cash jump $S \mapsto S - D_i$, and takes $\max(\text{hold}, S - K)$ right at $t_i^-$!`,
      detail: r`Why **COS (Fourier-cosine)** is often the gold standard after BCH:
- Between two ex-dates $t_i$ and $t_{i+1}$, the transition density in log-price is smooth (Gaussian in Black–Scholes, or known via characteristic function in Heston/Lévy models!), so its cosine expansion converges **exponentially** in the number of terms $N$ ($N \approx 64\text{–}128$ hits $10^{-10}$ accuracy).
- At each ex-date $t_i$, one matrix-vector product (or FFT) handles the exact cash shift $S \mapsto S - D_i$ and the exact American early-exercise boundary $V(S, t_i^-) = \max\big(V(S - D_i, t_i^+),\, S - K\big)$.
- **Cost:** $O(n N^2)$ (or $O(n N \log N)$ with FFT), linear in the number of dividends $n$ — far slower than 0D BVDM, slightly slower than 1D BCH, but **exact** for arbitrary $n$, exact for American options, and extensible to jump-diffusion and stochastic-vol models!`,
      concepts: ['fourier'],
      subpaths: ['cos'],
      check: {
        prompt: r`Why can't a 3-dividend BCH reduction price an **American** call with 12 quarterly dividends accurately?`,
        options: [
          r`Early exercise of an American call happens right before individual ex-dividend dates; merging 12 ex-dates into 3 loses the true early-exercise opportunities`,
          r`Because American options never pay dividends`,
          r`Because BCH only works for put options`,
        ],
        answer: 0,
        explain: r`An American call is only ever exercised early right before an ex-dividend date (to capture a dividend larger than remaining time value + interest on strike). You have to preserve every actual ex-date to check $\max(V_{\text{hold}}, S - K)$.`,
      },
    },
    {
      title: 'The real frontier: discrete dividends with local and stochastic volatility',
      claim: r`In real equity markets, constant-vol Black–Scholes is only step one: cash dividends bend the implied-volatility smile across ex-dates, so modern desks couple discrete dividend policies with **local volatility** (Dupire) and **stochastic volatility** (Bergomi/Heston).`,
      cited: r`Buehler, "Volatility and Dividends" (2010); Bergomi, Stochastic Volatility Modeling (2016)`,
      why: r`Because a fixed cash dividend acts like leverage (the stock's volatility increases as $S$ drops toward the PV of future dividends), even a flat-vol Black–Scholes model with cash dividends generates a downward-sloping implied-vol skew — and mis-modelling the dividend policy creates fake calendar arbitrage across ex-dates.`,
      detail: r`So the full hierarchy in practice is:
1. **Black–Scholes (1973):** exact baseline for zero or proportional dividends.
2. **Bos–Vandermark (2002):** instant 0D closed-form workhorse (exact to $O(DV)$).
3. **BCH 3-dividend reduction (2022) & moment-matching (Le Floc'h):** fast 1D European pricing (exact to high order in $V$ and affine dividends).
4. **COS / PDE backward recursion (Vellekoop–Nieuwenhuis, Fang–Oosterlee):** exact multi-dividend and American pricing.
5. **Local / stochastic vol with dividend policies (Buehler, Bergomi):** production smile-consistent pricing across ex-dates.`,
      concepts: ['calculus'],
    },
  ],
  takeaway: r`Black–Scholes gives the heat-kernel baseline; Bos–Vandermark matches $[A, B]$ with 2 endpoint dividends; BCH matches $\operatorname{ad}_A^3(B)$ with 3 dividends in one 1D integral; and beyond that lie affine policies, exact COS/PDE recursion for American exercise, and smile-consistent local/stochastic volatility.`,
  sources: [
    { label: 'F. Black & M. Scholes, The Pricing of Options and Corporate Liabilities, J. Political Economy (1973)', url: 'https://www.jstor.org/stable/1831029' },
    { label: 'M. Bos & S. Vandermark, Finessing fixed dividends, Risk Magazine (2002)', url: 'https://www.risk.net/derivatives/equity-derivatives/1530392/finessing-fixed-dividends' },
    { label: 'H. Buehler, Volatility and Dividends: Volatility Modelling with Cash Dividends and Simple Credit Risk (SSRN)', url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=1141877' },
    { label: 'P. Henry-Labordère & R. Louzir, Black–Scholes Formula with Affine Dividends (SSRN, 2022)', url: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4139137' },
    { label: 'F. Fang & C. W. Oosterlee, A Novel Pricing Method for European Options Based on Fourier-Cosine Series Expansions, SIAM J. Sci. Comput. (2008)', url: 'https://epubs.siam.org/doi/10.1137/080718061' },
    { label: 'M. Vellekoop & H. Nieuwenhuis, Efficient Pricing of Derivatives on Assets with Discrete Dividends, Applied Math. Finance (2006)', url: 'https://doi.org/10.1080/13504860500396045' },
  ],
};
