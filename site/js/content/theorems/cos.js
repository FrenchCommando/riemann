import { svg, path, text, dot, line } from '../figures.js';

const r = String.raw;

// Exported for tests: Fang-Oosterlee COS formula for a zero-rate Black-Scholes call C(F, K, v).
export function cosCall(F, K, v, N = 64) {
  const x = Math.log(F / K);
  const c1 = x - 0.5 * v, sd = Math.sqrt(v);
  const a = c1 - 10 * sd, b = c1 + 10 * sd;
  const L = b - a;
  let sum = 0;
  for (let k = 0; k < N; k++) {
    const w = (k * Math.PI) / L;
    const c0 = Math.cos(w * (0 - a)), s0 = Math.sin(w * (0 - a));
    const cb = Math.cos(w * (b - a)), sb = Math.sin(w * (b - a));
    const chi = (Math.exp(b) * (cb + w * sb) - (c0 + w * s0)) / (1 + w * w);
    const psi = k === 0 ? b : (sb - s0) / w;
    const Vk = ((2 * K) / L) * (chi - psi);
    const phase = w * (x - a - 0.5 * v);
    const Ak = Math.exp(-0.5 * v * w * w) * Math.cos(phase);
    sum += (k === 0 ? 0.5 : 1) * Ak * Vk;
  }
  return sum;
}

// Log10 pricing error of COS vs N (F = 100, K = 105, v = 0.16), computed live against N = 128.
const ref = cosCall(100, 105, 0.16, 128);
const W = 270, H = 155;
const toX = (n) => ((n - 12) / 52) * W;
const toY = (logErr) => (Math.min(0, Math.max(-15, logErr)) / -15) * H; // 0 at top, -15 at bottom
const pts = [];
const marks = [16, 24, 32, 48];
const markDots = [];
for (let n = 14; n <= 56; n += 2) {
  const err = Math.abs(cosCall(100, 105, 0.16, n) - ref);
  const le = err > 1e-16 ? Math.log10(err) : -15;
  pts.push([toX(n), toY(le)]);
  if (marks.includes(n)) markDots.push([n, le]);
}
const cosFig = svg('-36 -18 330 202', 'Log-scale error of the Fang-Oosterlee COS method versus number of cosine terms N from 16 to 56: the error drops super-exponentially from 1 at N = 16 to 10^-5 at N = 32 and 10^-12 at N = 48, hitting machine precision by N = 64',
  path(`M0 ${H}H${W}M0 0V${H}`, 'f-axis'),
  ...[0, -5, -10, -15].map((e) => path(`M0 ${toY(e).toFixed(1)}H${W}`, 'f-ghost') + text(-8, toY(e) + 4, `10^${e}`.replace('^0', '⁰').replace('^-5', '⁻⁵').replace('^-10', '⁻¹⁰').replace('^-15', '⁻¹⁵'), 'f-pt f-end')),
  line(pts, 'f-curve'),
  ...markDots.map(([n, le]) => dot(toX(n), toY(le), 'f-dot2', 4)),
  text(toX(16), H + 16, '16', 'f-pt'),
  text(toX(32), H + 16, '32', 'f-pt'),
  text(toX(48), H + 16, '48', 'f-sm f-acc'),
  text(W - 4, H + 16, 'N', 'f-pt'),
  text(toX(44), toY(-2.6), 'exp(−c N²) decay', 'f-sm f-acc'),
  text(toX(44), toY(-12.2) + 8, '10⁻¹² at N=48', 'f-pt f-end'));

export default {
  id: 'cos',
  field: 'Analysis',
  title: 'The COS method: Fourier-cosine option pricing',
  attribution: 'Fang Fang & Cornelis W. Oosterlee, SIAM J. Sci. Comput. (2008); Ruijter & Oosterlee (2012)',
  statement: r`Expanding the transition density $f(y \mid x)$ in a Fourier-cosine series on $[a, b]$ expresses its coefficients directly from the **characteristic function** $\varphi(\omega)$, giving
$$C(F, K) \approx \sum_{k=0}^{N-1}{}' \operatorname{Re}\!\left\{\varphi\!\left(\tfrac{k\pi}{b - a}\right) e^{i k\pi\frac{x - a}{b - a}}\right\} V_k,$$
with elementary payoff weights $V_k$, exponential convergence in $N$, and an exact backward recursion across every cash dividend and American early-exercise date.`,
  figure: {
    svgs: [cosFig],
    caption: r`Measured error of the COS call price ($F = 100, K = 105, v = 0.16$) as the number of cosine terms $N$ grows: $N = 32$ hits $2\times 10^{-5}$, $N = 48$ hits $1.5\times 10^{-12}$, and $N = 64$ hits full 64-bit machine precision.`,
  },
  prereqs: ['fourier', 'complex', 'calculus'],
  requiresTheorems: ['blackscholes'],
  intro: r`Bos–Vandermark and BCH compress cash dividends into 2 or 3 effective drops — fast for European vanillas, but unable to handle arbitrary schedules to machine precision or American early exercise at each ex-dividend date. Fang and Oosterlee's **COS method** uses a Fourier-cosine series on $[a, b]$ to read the transition density straight off its characteristic function, converging exponentially and stepping backward cleanly through every ex-date.`,
  steps: [
    {
      title: 'Truncate the pricing integral to a finite interval [a, b]',
      claim: r`In log-moneyness $x = \log(F/K)$ and $y = \log(S_T/K)$, the discounted European call price is
$$C(F, K) = \int_{-\infty}^\infty K(e^y - 1)^+ f(y \mid x)\,dy \approx \int_a^b K(e^y - 1)^+ f(y \mid x)\,dy,$$
with truncation error below $10^{-15}$ once $[a, b]$ covers roughly $\pm 10$ standard deviations.`,
      why: r`The transition density $f(y \mid x)$ decays rapidly in both tails (as $e^{-y^2/(2v)}$ in Black–Scholes, and exponentially in Heston or Lévy models). Cutting the integral off at $a, b = c_1 \pm 10\sqrt{c_2}$ (using the mean $c_1$ and variance $c_2$ of $y$) drops a tail smaller than floating-point roundoff.`,
      detail: r`Notice why truncating to $[a, b]$ is the essential first move: on $(-\infty, \infty)$ a Fourier transform is a continuous integral, whereas on a finite interval $[a, b]$ a function expands into a **discrete** cosine series with integer frequencies $k = 0, 1, 2, \dots$.

For Black–Scholes with variance $v = \sigma^2 T$, $y \sim \mathcal{N}(x - \frac12 v,\, v)$, so $c_1 = x - \frac12 v$ and $c_2 = v$. Choosing $a = c_1 - 10\sqrt v$ and $b = c_1 + 10\sqrt v$ makes $f(y \mid x)$ smaller than $e^{-50} \approx 2\times 10^{-22}$ outside $[a, b]$.`,
      concepts: ['calculus', 'fourier'],
    },
    {
      title: 'Read the cosine coefficients straight from the characteristic function',
      claim: r`Expand $f(y \mid x) = \sum_{k=0}^\infty{}' A_k(x)\cos\!\big(\omega_k(y - a)\big)$ on $[a, b]$, where $\omega_k = \frac{k\pi}{b - a}$ and $\sum{}'$ halves $k = 0$. Extending the coefficient integral from $[a, b]$ back to $(-\infty, \infty)$ gives
$$A_k(x) \approx \frac{2}{b - a}\,\operatorname{Re}\!\left\{\varphi(\omega_k)\,e^{i\omega_k(x - a)}\right\}, \qquad \varphi(\omega) := \mathbb{E}\big[e^{i\omega(y - x)}\big].$$`,
      why: r`The cosine coefficient is $A_k(x) = \frac{2}{b - a}\int_a^b f(y \mid x)\cos(\omega_k(y - a))\,dy$. Writing $\cos\theta = \operatorname{Re}(e^{i\theta})$ and extending the limits back to $\pm\infty$ (losing only the same negligible tail!) turns the integral into the characteristic function $\int_{-\infty}^\infty e^{i\omega_k y} f(y \mid x)\,dy = e^{i\omega_k x}\varphi(\omega_k)$.`,
      detail: r`Check the exact algebra:
$$A_k(x) = \frac{2}{b - a}\,\operatorname{Re}\!\left\{\int_a^b e^{i\omega_k(y - a)} f(y \mid x)\,dy\right\} \approx \frac{2}{b - a}\,\operatorname{Re}\!\left\{e^{-i\omega_k a}\int_{-\infty}^\infty e^{i\omega_k y} f(y \mid x)\,dy\right\}.$$
For any Lévy or constant-coefficient process, the increment $y - x$ is independent of $x$, so $\mathbb{E}[e^{i\omega_k y} \mid x] = e^{i\omega_k x}\varphi(\omega_k)$.

**Why this is huge:** even for stochastic-volatility (Heston) or jump models where $f(y \mid x)$ has **no** closed-form formula, $\varphi(\omega)$ is completely explicit! For Black–Scholes, $\varphi(\omega) = \exp\!\big(-i\omega\frac{v}{2} - \frac12\omega^2 v\big)$.`,
      concepts: ['fourier', 'complex'],
      check: {
        prompt: r`Why does Fang–Oosterlee replace $\int_a^b f(y\mid x)\cos(\omega_k(y - a))\,dy$ with $\int_{-\infty}^\infty$?`,
        options: [
          r`The tail outside $[a, b]$ is negligible, and the full-line integral equals the known characteristic function $\varphi(\omega_k)$`,
          r`Because $\cos(\omega_k(y - a))$ vanishes outside $[a, b]$`,
          r`Because $f(y \mid x)$ is periodic`,
        ],
        answer: 0,
        explain: r`On $[a, b]$ you would need the unknown density $f$ to integrate; extending to $(-\infty, \infty)$ incurs $< 10^{-15}$ tail error and turns the integral straight into $\varphi(\omega_k)$.`,
      },
    },
    {
      title: 'Integrate the payoff into elementary weights V_k',
      claim: r`Substituting the $N$-term cosine series into Step 1 and swapping sum and integral gives
$$C(F, K) \approx \sum_{k=0}^{N-1}{}' \operatorname{Re}\!\left\{\varphi(\omega_k)\,e^{i\omega_k(x - a)}\right\} V_k, \qquad V_k = \frac{2K}{b - a}\big(\chi_k(0, b) - \psi_k(0, b)\big),$$
where $\chi_k(c, d) = \int_c^d e^y\cos(\omega_k(y - a))\,dy$ and $\psi_k(c, d) = \int_c^d \cos(\omega_k(y - a))\,dy$ are closed-form.`,
      why: r`Since $(e^y - 1)^+$ vanishes for $y \lt 0$ and equals $e^y - 1$ for $y \in [0, b]$, integrating each cosine basis function against $K(e^y - 1)^+$ reduces to two freshman-calculus antiderivatives, independent of $x$ and of the pricing model.`,
      detail: r`Write out both elementary integrals (using $\omega_k = \frac{k\pi}{b - a}$):
- **Exponential–cosine integral** (integrate by parts twice):
$$\chi_k(c, d) = \frac{1}{1 + \omega_k^2}\Big[e^y\big(\cos(\omega_k(y - a)) + \omega_k\sin(\omega_k(y - a))\big)\Big]_c^d.$$
- **Pure cosine integral:**
$$\psi_k(c, d) = \begin{cases} d - c & (k = 0), \\ \dfrac{\sin(\omega_k(d - a)) - \sin(\omega_k(c - a))}{\omega_k} & (k \ge 1). \end{cases}$$

Notice the separation of concerns: $\varphi(\omega_k)$ depends **only on the model** (Black–Scholes, Heston, CGMY), $e^{i\omega_k(x - a)}$ depends **only on the strike/spot**, and $V_k$ depends **only on the payoff**! You can price an entire strip of strikes in a single matrix-vector multiply.`,
      concepts: ['calculus', 'fourier'],
    },
    {
      title: 'Why convergence is exponential in N',
      claim: r`Because the payoff $(e^y - 1)^+$ is integrated **analytically** into $V_k$, the series truncation error $\sum_{k \ge N} A_k V_k$ is governed by the smoothness of the transition density $f$ — decaying like $\exp(-c N^2)$ in Black–Scholes.`,
      why: r`If you expanded the kinked payoff $(e^y - 1)^+$ in cosines, its corner at $y = 0$ would force slow $O(1/k^2)$ decay. Instead, COS expands the **smooth** density $f$ and integrates the corner exactly inside $V_k$: the tail $|\varphi(\omega_k)| = \exp\!\big(-\frac{v\pi^2}{2(b-a)^2} k^2\big)$ crushes the remainder to machine precision by $N \approx 48\text{–}64$.`,
      detail: r`Check the numbers from the figure above ($F = 100, K = 105, v = 0.16$):
- At $N = 16$: error $\approx 0.96$.
- At $N = 24$: error $\approx 9.1\times 10^{-3}$.
- At $N = 32$: error $\approx 2.2\times 10^{-5}$.
- At $N = 48$: error $\approx 1.5\times 10^{-12}$.
- At $N = 64$: error $= 0$ in 64-bit IEEE floating point!

Because $f(y \mid x)$ is $C^\infty$ and vanishes with all its derivatives at $a$ and $b$, its even periodic extension across $a$ and $b$ has no jump or kink at the endpoints either — avoiding the Gibbs phenomenon completely.`,
      concepts: ['fourier', 'series'],
      check: {
        prompt: r`Why doesn't the sharp kink of the call payoff $(e^y - 1)^+$ at $y = 0$ slow the COS method down to $O(1/N^2)$?`,
        options: [
          r`The kinked payoff is integrated analytically into $V_k$, while the truncated cosine series expands the smooth transition density $f(y \mid x)$`,
          r`Because COS smooths the payoff by rounding it`,
          r`Because $V_k = 0$ for all $k \ge 32$`,
        ],
        answer: 0,
        explain: r`The series truncation drops terms $k \ge N$ of $A_k V_k$, and $A_k \propto |\varphi(\omega_k)|$ decays exponentially because the density $f$ is smooth.`,
      },
    },
    {
      title: 'Backward recursion across cash dividends and American early exercise',
      claim: r`With discrete cash dividends $D_1, \dots, D_n$ at $t_1 \lt \dots \lt t_n \lt T$, step backward from $t_{m+1}$ to $t_m^+$ by one COS propagation, apply the exact cash jump and optional American early exercise at $t_m$:
$$V(x, t_m^-) = \max\!\Big(C\big(\log(e^x - D_m/K),\, t_m^+\big),\; K(e^x - 1)\Big),$$
and project back onto the $N$ cosine modes $V_k(t_m)$ to continue to $t_{m-1}$. $\qquad\blacksquare$`,
      why: r`Between consecutive ex-dividend dates $t_m^+$ and $t_{m+1}^-$, the process has **no** cash jumps, so the single-step COS formula propagates the $N$ cosine coefficients $V_k(t_{m+1})$ into the exact continuation surface $C(x, t_m^+)$. At $t_m$, shifting $x \mapsto \log(e^x - D_m/K)$ handles the exact cash drop — and checking $\max(\text{hold}, \text{exercise})$ handles American early exercise right where it occurs.`,
      detail: r`Look at how the recursion works in practice (Fang–Oosterlee 2009; Ruijter–Oosterlee 2012):
1. **Terminal step ($t = T$):** start with the analytic payoff coefficients $V_k(T)$ from Step 3.
2. **Diffusion leg ($t_{m+1}^- \to t_m^+$):** evaluate the continuation value $C(x, t_m^+) = \sum'_{k} \operatorname{Re}\{\varphi_{\Delta t_m}(\omega_k) e^{i\omega_k(x-a)}\} V_k(t_{m+1})$ — pure characteristic-function propagation, zero PDE grid instability!
3. **Ex-dividend jump + early exercise ($t_m^+ \to t_m^-$):** shift spot by $-D_m$ (for European options, take $C(\log(e^x - D_m/K), t_m^+)$; for American calls, find the early-exercise root $x_m^*$ where continuation equals intrinsic $K(e^x - 1)$ and split the cosine projection at $x_m^*$, or project via DCT/Gauss–Legendre!).
4. **Repeat back to $t = 0$:** total cost is $O(n N^2)$ (or $O(n N \log N)$ with FFT), exact for **every** ex-dividend date and extensible straight to Heston or Lévy models simply by swapping $\varphi(\omega)$!`,
      concepts: ['fourier', 'calculus'],
    },
  ],
  takeaway: r`By expanding the smooth transition density in cosines on $[a, b]$ and integrating the kinked payoff analytically, the COS method reads option prices directly from the characteristic function with exponential convergence — and steps backward cleanly across every cash dividend and American early-exercise date.`,
};
