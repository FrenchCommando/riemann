import { svg, path, text, dot, line } from '../figures.js';

const r = String.raw;

// Exported for tests: inviscid Burgers blow-up time and exact Cole-Hopf solution check.
export const burgersBlowup = (minSlope) => -1 / minSlope;
export function coleHopfResidual(x, t, nu) {
  // phi(x, t) = 2 + exp(-nu * t) * cos(x) solves phi_t = nu * phi_xx.
  const e = Math.exp(-nu * t);
  const c = Math.cos(x), s = Math.sin(x);
  const phi = 2 + e * c;
  const px = -e * s, pxx = -e * c, pxxx = e * s;
  const pt = -nu * e * c, pxt = nu * e * s;
  const u = (-2 * nu * px) / phi;
  const ux = (-2 * nu * (pxx * phi - px * px)) / (phi * phi);
  const ut = (-2 * nu * (pxt * phi - px * pt)) / (phi * phi);
  const num2 = pxxx * phi * phi - 3 * pxx * px * phi + 2 * px * px * px;
  const uxx = (-2 * nu * num2) / (phi * phi * phi);
  return ut + u * ux - nu * uxx;
}

// Characteristic lines X(t) = x0 + u0(x0) * t for u0(x) = -sin(x):
// steepest negative slope is u0'(0) = -1, so characteristics focus and cross at T* = 1.
const W = 280, H = 165;
const toX = (x) => ((x + Math.PI) / (2 * Math.PI)) * W;
const toY = (t) => H - (t / 1.35) * H;
const chars = [];
for (let i = -9; i <= 9; i++) {
  const x0 = (i * Math.PI) / 9;
  const u0 = -Math.sin(x0);
  const x1 = x0 + u0 * 1.28;
  chars.push(path(`M${toX(x0).toFixed(1)} ${toY(0).toFixed(1)}L${toX(x1).toFixed(1)} ${toY(1.28).toFixed(1)}`, 'f-vec'));
}
const tStarY = toY(1);
const burgersFig = svg('-26 -24 366 218', 'Characteristic lines X(t) = x0 minus t sin(x0) for inviscid Burgers equation: lines starting near zero converge and cross at t = 1, forming a vertical shock wave',
  path(`M0 ${H}H${W}M${W / 2} ${H}V4`, 'f-axis'),
  ...chars,
  path(`M0 ${tStarY.toFixed(1)}H${W}`, 'f-alt'),
  dot(W / 2, tStarY, 'f-dot2', 4.5),
  text(W + 6, tStarY + 4, 'T* = 1', 'f-sm f-acc f-start'),
  text(W / 2, H + 16, 'x = 0', 'f-pt'),
  text(0, H + 16, '−π', 'f-pt'),
  text(W, H + 16, 'π', 'f-pt'),
  text(W / 2, -6, 'shock', 'f-pt'));

export default {
  id: 'burgers',
  field: 'Analysis',
  title: "Burgers' equation: shock blow-up vs viscosity",
  attribution: 'Johannes Burgers, 1948; Eberhard Hopf, 1950; Julian Cole, 1951',
  statement: r`For the inviscid Burgers equation $u_t + u u_x = 0$, any smooth initial data $u_0$ with $\min_x u_0'(x) \lt 0$ breaks down in exact finite time $T^* = -1 / \min_x u_0'(x)$. Adding viscosity $\nu \gt 0$, $u_t + u u_x = \nu u_{xx}$ transforms via Cole–Hopf ($u = -2\nu \phi_x / \phi$) into the heat equation $\phi_t = \nu \phi_{xx}$, so solutions stay smooth forever.`,
  figure: {
    svgs: [burgersFig],
    caption: r`Characteristics $X(t) = x_0 - t\sin x_0$ for $u_0(x) = -\sin x$. Faster fluid on the left catches slower fluid on the right, focusing into a shock at $T^* = -1/\min u_0' = 1$.`,
  },
  prereqs: ['calculus', 'fourier'],
  requiresTheorems: ['heat'],
  intro: r`Step 4 of the Navier–Stokes roadmap contrasts inviscid blow-up (Euler, $\nu = 0$) with viscous smoothing ($\nu \gt 0$). In one dimension, **Burgers' equation** $u_t + u u_x = \nu u_{xx}$ is the exact toy model of that battle — keeping Navier–Stokes's nonlinear advection $u u_x$ and viscous diffusion $\nu u_{xx}$ while dropping pressure. Here we can solve **both** sides completely by hand.`,
  steps: [
    {
      title: 'Inviscid Burgers: velocity stays constant along characteristics',
      claim: r`For a smooth solution of $u_t + u u_x = 0$, define a particle path $X(t)$ by $X'(t) = u(X(t), t)$ with $X(0) = x_0$. Then $u(X(t), t) = u_0(x_0)$ is constant, so $X(t) = x_0 + u_0(x_0)\,t$ is a straight line.`,
      why: r`Differentiate $u(X(t), t)$ by the chain rule: $\frac{d}{dt} u(X(t), t) = u_t + X'(t) u_x = u_t + u u_x = 0$. Since $u$ does not change along the path, the speed $X'(t) = u_0(x_0)$ is constant, integrating immediately to $X(t) = x_0 + u_0(x_0) t$.`,
      detail: r`Physically, each fluid parcel simply coasts at its initial velocity $u_0(x_0)$ with no forces and no friction.

Notice the geometric danger immediately: if $x_1 \lt x_2$ starts with $u_0(x_1) \gt u_0(x_2)$, the faster parcel behind travels to the right faster than the slower parcel ahead. Two straight lines with different slopes must eventually cross — and at the crossing, $u$ would have to take two different values at the same point!`,
      concepts: ['calculus'],
    },
    {
      title: 'The slope obeys a Riccati ODE and blows up at T*',
      claim: r`Along the characteristic $X(t) = x_0 + u_0(x_0)\,t$, the spatial slope $w(t) = u_x(X(t), t)$ satisfies $w' = -w^2$, giving
$$w(t) = \frac{u_0'(x_0)}{1 + t\,u_0'(x_0)}.$$
Hence $|u_x|$ blows up to $\infty$ at exact time $T^* = -\dfrac{1}{\min_x u_0'(x)}$.`,
      why: r`Differentiate $u_t + u u_x = 0$ with respect to $x$: $u_{xt} + u u_{xx} + u_x^2 = 0$, which says $\frac{d}{dt} u_x(X(t), t) = -u_x^2$. Separating variables in $w' = -w^2$ gives $\frac{1}{w(t)} - \frac{1}{w(0)} = t$, whose denominator vanishes first where $u_0'(x_0)$ is most negative.`,
      detail: r`Check the derivative along the characteristic directly:
$$\frac{d}{dt} u_x(X(t), t) = u_{xt} + X'(t) u_{xx} = u_{xt} + u u_{xx} = -(u_x)^2.$$
Separate variables: $-\frac{dw}{w^2} = dt \implies \frac{1}{w(t)} = \frac{1}{u_0'(x_0)} + t$, so
$$u_x(X(t), t) = \frac{u_0'(x_0)}{1 + t\,u_0'(x_0)}.$$
For any non-constant periodic smooth profile $u_0$, the average of $u_0'$ is $0$, so $\min_x u_0'(x) \lt 0$ is unavoidable. At $T^* = -1/\min u_0'$, the slope becomes vertical ($u_x \to -\infty$): a **shock** forms in finite time — the exact same Riccati blow-up $y' = y^2$ that appeared in 3D vortex stretching!`,
      concepts: ['calculus'],
      check: {
        prompt: r`For $u_0(x) = -2\sin x$, at what time $T^*$ does inviscid Burgers first blow up?`,
        options: [r`$T^* = \frac12$`, r`$T^* = 2$`, r`$T^* = 1$`],
        answer: 0,
        explain: r`$u_0'(x) = -2\cos x$ has minimum $-2$ at $x = 0$, so $T^* = -1/(-2) = \frac12$. Steeper initial negative slopes blow up sooner.`,
      },
    },
    {
      title: 'Turn on viscosity: introduce the potential ψ',
      claim: r`For viscous Burgers $u_t + u u_x = \nu u_{xx}$ ($\nu \gt 0$) with periodic mean-zero data, write $u = \psi_x$. Integrating once in $x$ gives $\psi_t + \frac12 \psi_x^2 = \nu \psi_{xx}$.`,
      why: r`Rewrite $u u_x$ as $\big(\frac12 u^2\big)_x$. Substituting $u = \psi_x$ puts every term inside an $x$-derivative: $\big(\psi_t + \frac12\psi_x^2 - \nu\psi_{xx}\big)_x = 0$. Absorbing the $x$-independent integration constant $C(t)$ into $\psi$ gives $\psi_t + \frac12\psi_x^2 = \nu\psi_{xx}$.`,
      detail: r`Check explicitly: set $\psi(x, t) = \int_0^x u(y, t)\,dy + g(t)$ where $g'(t) = \nu u_x(0, t) - \frac12 u(0, t)^2$. Then $\psi_x = u$, and
$$\frac{\partial}{\partial x}\left(\psi_t + \frac12 \psi_x^2 - \nu \psi_{xx}\right) = u_t + u u_x - \nu u_{xx} = 0.$$
Since the bracket vanishes at $x = 0$ by our choice of $g'(t)$, it vanishes identically for all $x$ and $t$.`,
      concepts: ['calculus'],
    },
    {
      title: 'The Cole–Hopf transform linearises the equation',
      claim: r`Set $\psi = -2\nu \log \phi$ (equivalently $u = -2\nu \frac{\phi_x}{\phi}$ with $\phi \gt 0$). Then $\psi_t + \frac12\psi_x^2 = \nu\psi_{xx}$ becomes the **heat equation** $\phi_t = \nu\phi_{xx}$.`,
      why: r`Differentiating $-2\nu\log\phi$ twice gives $\psi_{xx} = -2\nu\frac{\phi_{xx}}{\phi} + 2\nu\frac{\phi_x^2}{\phi^2}$. Meanwhile $\frac12\psi_x^2 = 2\nu^2\frac{\phi_x^2}{\phi^2}$, which matches the nonlinear term in $\nu\psi_{xx}$ **with the exact same constant $2\nu^2$** — so the two nonlinear terms cancel identically!`,
      detail: r`Compute every term of $\psi_t + \frac12\psi_x^2 - \nu\psi_{xx} = 0$:
- $\psi_t = -2\nu \dfrac{\phi_t}{\phi}$,
- $\psi_x = -2\nu \dfrac{\phi_x}{\phi} \implies \dfrac12\psi_x^2 = 2\nu^2 \dfrac{\phi_x^2}{\phi^2}$,
- $\psi_{xx} = -2\nu \dfrac{\phi_{xx}\phi - \phi_x^2}{\phi^2} \implies \nu\psi_{xx} = -2\nu^2 \dfrac{\phi_{xx}}{\phi} + 2\nu^2 \dfrac{\phi_x^2}{\phi^2}$.

Subtract $\nu\psi_{xx}$ from $\psi_t + \frac12\psi_x^2$: the $\pm 2\nu^2 \frac{\phi_x^2}{\phi^2}$ terms cancel out to zero, leaving
$$-2\nu\frac{\phi_t}{\phi} + 2\nu^2\frac{\phi_{xx}}{\phi} = 0 \quad\Longleftrightarrow\quad \phi_t = \nu\phi_{xx}.$$
The magic constant $-2\nu$ was chosen precisely so that $\frac12(-2\nu)^2 = \nu \cdot 2\nu$.`,
      concepts: ['calculus', 'logarithm'],
      check: {
        prompt: r`Why is the factor $-2\nu$ in $\psi = -2\nu\log\phi$ unique?`,
        options: [
          r`For $\psi = c\log\phi$, cancelling $\frac12\psi_x^2 = \frac{c^2}{2}(\phi_x/\phi)^2$ against $-\nu c(\phi_x/\phi)^2$ forces $\frac{c^2}{2} = -\nu c$, i.e. $c = -2\nu$`,
          r`Because $\nu$ must equal $\frac12$`,
          r`So that $\phi$ is always negative`,
        ],
        answer: 0,
        explain: r`Any other constant $c \ne 0$ leaves a nonzero $(\frac{c^2}{2} + \nu c)(\phi_x/\phi)^2$ term; $c = -2\nu$ kills it completely.`,
      },
    },
    {
      title: 'Viscosity wins globally — and why 3D Navier–Stokes resists',
      claim: r`From smooth periodic mean-zero $u_0$, $\phi_0(x) = \exp\!\big(-\frac{1}{2\nu}\int_0^x u_0(y)\,dy\big)$ is smooth and strictly positive, so the heat equation keeps $\phi(x, t) \gt 0$ and smooth for all $t \gt 0$. Thus $u = -2\nu\phi_x/\phi$ stays smooth forever! $\qquad\blacksquare$`,
      why: r`By the heat-equation proof, $\phi(x, t)$ is instantly $C^\infty$ for all $t \gt 0$. Because heat averages initial values with a positive Gaussian kernel, $\phi(x, t) \ge \min \phi_0 \gt 0$ everywhere — so the denominator $\phi$ never hits zero, and $u = -2\nu\phi_x/\phi$ never blows up.`,
      detail: r`Check positivity of $\phi(x, t)$: in the heat equation, a positive initial temperature $\phi_0(x) \ge m \gt 0$ can never cool below $m$ (at an interior minimum, $\phi_x = 0$ and $\phi_{xx} \ge 0$, so $\phi_t = \nu\phi_{xx} \ge 0$). Since $\phi$ is smooth and bounded away from $0$, the quotient $u = -2\nu\phi_x/\phi$ is smooth for every $t \gt 0$ — no matter how tiny $\nu \gt 0$ is!

**Why 3D Navier–Stokes is so much harder:**
- In 1D Burgers, the nonlinearity $u u_x = (\frac12 u^2)_x$ is a pure gradient, allowing the potential $\psi$ and the Cole–Hopf linearisation.
- In 3D incompressible Navier–Stokes, $\nabla\cdot u = 0$ introduces the nonlocal pressure $\nabla p$ and **vortex stretching** $(\omega\cdot\nabla)u$, which is not a gradient — no Cole–Hopf transform exists, and whether viscosity always beats stretching (or fails under forcing) is the Millennium problem.`,
      concepts: ['calculus', 'fourier'],
    },
  ],
  takeaway: r`Inviscid Burgers develops a shock at $T^* = -1/\min u_0'$ via $w' = -w^2$; add any viscosity $\nu \gt 0$ and Cole–Hopf turns it into the heat equation, smoothing every solution forever.`,
};
