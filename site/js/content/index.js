// Course catalogue. Order = default suggested order (ties in recommendations)
// and the order fields appear on the home page. A theorem may only require
// theorems listed before it.
import pythagoras from './theorems/pythagoras.js';
import sqrt2 from './theorems/sqrt2.js';
import euclid from './theorems/euclid.js';
import fta from './theorems/fta.js';
import cantor from './theorems/cantor.js';
import cantorpower from './theorems/cantorpower.js';
import halting from './theorems/halting.js';
import eirrational from './theorems/eirrational.js';
import fermat from './theorems/fermat.js';
import lagrange from './theorems/lagrange.js';
import cauchy from './theorems/cauchy.js';
import eisenstein from './theorems/eisenstein.js';
import quadraticreciprocity from './theorems/quadraticreciprocity.js';
import primes3mod4 from './theorems/primes3mod4.js';
import euler from './theorems/euler.js';
import chebyshev from './theorems/chebyshev.js';
import triples from './theorems/triples.js';
import flt4 from './theorems/flt4.js';
import vonmangoldt from './theorems/vonmangoldt.js';
import vonkoch from './theorems/vonkoch.js';
import landau from './theorems/landau.js';
import fourthpowers from './theorems/fourthpowers.js';
import stepanov from './theorems/stepanov.js';
import gaussianprimes from './theorems/gaussianprimes.js';
import flt3 from './theorems/flt3.js';
import theta from './theorems/theta.js';
import mertens from './theorems/mertens.js';
import heat from './theorems/heat.js';
import burgers from './theorems/burgers.js';
import blackscholes from './theorems/blackscholes.js';
import bvdm from './theorems/bvdm.js';
import cos from './theorems/cos.js';
import cashdividends from './theorems/cashdividends.js';
import energy from './theorems/energy.js';
import vorticity2d from './theorems/vorticity2d.js';
import stretching3d from './theorems/stretching3d.js';
import flt from './theorems/flt.js';
import langlands from './theorems/langlands.js';
import rh from './theorems/rh.js';
import navierstokes from './theorems/navierstokes.js';
import dividends from './theorems/dividends.js';
import finitefields from './theorems/finitefields.js';
import cyclicunits from './theorems/cyclicunits.js';
import frobenius from './theorems/frobenius.js';
import reedsolomon from './theorems/reedsolomon.js';
import galois from './theorems/galois.js';
import besicovitch from './theorems/besicovitch.js';
import cordoba from './theorems/cordoba.js';
import hairbrush from './theorems/hairbrush.js';
import dvir from './theorems/dvir.js';
import kakeya from './theorems/kakeya.js';
import bertrand from './theorems/bertrand.js';
import dirichlet from './theorems/dirichlet.js';
import pnt from './theorems/pnt.js';
import eulerformula from './theorems/eulerformula.js';
import fivecolour from './theorems/fivecolour.js';
import fourcolour from './theorems/fourcolour.js';
import eulerchar from './theorems/eulerchar.js';
import descartes from './theorems/descartes.js';
import fundamentalgroup from './theorems/fundamentalgroup.js';
import poincare from './theorems/poincare.js';

export { concepts, conceptById } from './concepts.js';
// Roadmaps (kind: 'roadmap') come last: they map a proof too long to walk
// through, proving what fits and citing the rest.
export const theorems = [
  pythagoras, sqrt2, euclid, fta, cantor, cantorpower, halting, eulerformula, fivecolour, eulerchar, descartes, fundamentalgroup,
  eirrational, fermat, lagrange, cauchy, eisenstein, finitefields, cyclicunits, frobenius, reedsolomon, dvir,
  primes3mod4, quadraticreciprocity, euler, dirichlet, chebyshev, bertrand,
  triples, flt4, vonmangoldt, vonkoch, landau, fourthpowers, stepanov, gaussianprimes, flt3, theta, mertens, pnt, heat, burgers, blackscholes, bvdm, cos, cashdividends, energy, vorticity2d, stretching3d, besicovitch, cordoba, hairbrush,
  flt, langlands, rh, navierstokes, galois, kakeya, fourcolour, poincare, dividends,
];
export const theoremById = Object.fromEntries(theorems.map((t) => [t.id, t]));
// Short names for the map on the home page (plain text, no math).
export const labels = {
  pythagoras: 'Pythagoras', sqrt2: '√2', euclid: 'Primes never end', fta: 'Factoring',
  cantor: 'Diagonal', cantorpower: 'Power set', halting: 'Halting', eirrational: 'e',
  fermat: "Fermat's little", lagrange: 'Lagrange', cauchy: 'Cauchy', eisenstein: 'Eisenstein',
  primes3mod4: '3 mod 4', quadraticreciprocity: 'Reciprocity', euler: 'Σ 1/p',
  chebyshev: 'Chebyshev', triples: 'Triples', flt4: 'n = 4', flt3: 'n = 3',
  vonmangoldt: 'ζ′/ζ', vonkoch: 'ψ → π', landau: 'Landau', fourthpowers: 'j⁴ criterion', stepanov: 'Stepanov', gaussianprimes: 'ℤ[i] primes', theta: 'Theta & ξ', mertens: 'ζ(1+it) ≠ 0',
  heat: 'Heat', burgers: 'Burgers', blackscholes: 'Black–Scholes', bvdm: 'BVDM', cos: 'COS method', cashdividends: 'Dividends BCH', energy: 'Energy', vorticity2d: '2D vortices', stretching3d: '3D stretching',
  flt: 'Fermat', langlands: 'Langlands', rh: 'Riemann', navierstokes: 'Navier–Stokes', dividends: 'Dividends',
  finitefields: 'GF(256)', cyclicunits: 'Primitive', frobenius: 'Frobenius', reedsolomon: 'QR codes',
  galois: 'Galois', besicovitch: 'Needle', cordoba: 'Plane Kakeya', hairbrush: 'Hairbrush', dvir: 'Dvir', kakeya: 'Kakeya',
  bertrand: 'Bertrand', dirichlet: 'Dirichlet', pnt: 'PNT', eulerformula: 'V − E + F', fivecolour: '5 colours', fourcolour: 'Four colours',
  eulerchar: 'χ = 2 − 2g', descartes: 'Descartes', fundamentalgroup: 'π₁(circle)', poincare: 'Poincaré',
};

// Destinations: the roadmaps. Every other proof is a building block on the way
// to one of them, or a detour.
export const goals = theorems.filter((t) => t.kind === 'roadmap');
export const fields = [...new Set(theorems.map((t) => t.field))];
