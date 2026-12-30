# RDD canon

Current as of 2026-10-09. The user picked these sources. BibTeX keys point into
../../causal-design/references/causal.bib. Refresh: litreview on the method since the date
above, results proposed as flagged addenda.

## Cattaneo and Titiunik (2022)

Annual Review of Economics 14: 821-851. Key: `cattaneo2022rdd`.

- Role: the survey of record; the two-framework spine and the consensus defaults.
- Settles: an RD needs a score, a known cutoff, and an ex-ante verifiable rule; precise
  manipulation is the central threat; conventional CIs at the MSE-optimal bandwidth cover about
  80 percent, robust bias correction restores coverage at the same bandwidth; ad hoc bandwidths
  are discouraged outright; global polynomials are visualization only (Gelman-Imbens); fuzzy RD
  is local IV with a complier estimand; covariates are precision-only; discrete scores route to
  local randomization, with mass points as the effective sample size; density test (CJM) plus
  exact binomial count as complements (the discrete-score routing is superseded 2026-12-30 by the
  five-value rule in details.md); extrapolation needs added assumptions; ex-post power is
  unreliable, report MDEs.
- Binds when: any RD analysis; framework choice; every prohibition above.
- Implement: the rdpackages suite (rdrobust, rddensity, rdlocrand, rdpower, rdmulti);
  RDHonest is the rival school's package.
- Quote: bandwidths chosen "in an arbitrary manner" are discouraged; global polynomials "not
  recommended for analysis beyond visualization"; the 95-to-80 percent coverage fact.

## Cattaneo, Keele, and Titiunik (2023)

Statistics in Medicine 42(24): 4484-4513. Key: `cattaneo2023guide`.

- Role: the applied workflow companion, adapted here from medicine to marketing; the failure
  anatomy.
- Settles: the ordered empirical workflow (qualitative account, plots, both frameworks,
  falsification, fuzzy diagnostics) with exact code in R/Stata/Python; the roughly-30-distinct-
  values discreteness rule (superseded 2026-12-30); window-selection mechanics (10 per side minimum,
  loose p < 0.15 threshold, no multiplicity correction); first stage tested inside the bandwidth,
  never full-sample (F 698 valid vs F 1.51 failed); fuzzy-ratio balance; per-check bandwidth
  conventions (fresh per covariate for balance, original for donut, superseded 2026-12-30, one-sided
  placebo cutoffs); the two red flags (off-cutoff take-up jumps, smallest-window imbalance in a
  covariate that affects the outcome) and the refusal to estimate when a design fails.
- Binds when: executing any RD; every fuzzy design; deciding whether to walk away.
- Implement: the R workflow block (adapted in scripts/rdd_template.R, which departs from it on the
  estimator and the donut); replication
  at rdpackages.github.io.
- Quote: "a weak IV test that uses all observations is likely to overstate the strength of the
  instrument"; the failed application "does not pass basic RD validation/diagnostic tests, and
  the evidence does not support an RD analysis."

## Abadie, Angrist, Frandsen, and Pischke (2026)

NBER Working Paper 36203, "Doing Regression Discontinuity Designs". Key: `abadie2026doing`. Added
2026-12-30. Version read: the December 2026 working paper, a draft chapter for a Princeton
University Press book. It has not been peer-reviewed.

- Role: the current how-to guide by leading econometricians. Where it conflicts with an older rule
  here, its rule wins unless the published evidence against it is overwhelming.
- Settles: the default estimate is a local quadratic at the linear-fit bandwidth (p. 8, footnote 4,
  p. 10); the score controls must be interacted whenever treatment is (pp. 13-16, appendix
  pp. 52-54); a discrete score gets a manipulation test built for discrete scores (p. 19); heaping
  is usually less serious than manipulation (p. 23); a differenced RD can follow a manipulation
  failure (pp. 24-25); a donut widens the bandwidth by its radius (p. 26); a discrete score is shown
  with several polynomial orders (pp. 27-29); stacked cutoffs each get their own controls
  (pp. 30-31); several scores are handled with a local propensity score (pp. 32-42);
  covariate-based extrapolation comes with a test (pp. 46-50).
- Binds when: any RD analysis.
- Conditions the skill adds, from the evidence check of 2026-12-30: the differenced RD runs only
  under the listed conditions; heaped units are compared with the others before heaping is
  dismissed; the discrete-score practice needs at least five distinct values per side inside the
  bandwidth. Details and sources are in details.md.
- Two departures the skill keeps: the triangular kernel and rddensity, where the paper's applications
  use a uniform kernel and the McCrary test.
- One claim not carried over: page 8 says that the quadratic gives narrower intervals. At the
  linear-fit bandwidth they are longer (Calonico, Cattaneo, and Titiunik 2014, Table I; Calonico,
  Cattaneo, and Farrell 2020, Table 2).
- Evidence: worked reanalyses, cited theory, and one short derivation in the appendix. It has no
  simulations.
- Implement: no package or code ships with it. Calls are in scripts/rdd_template.R and
  references/details.md.

## Named dispute the skill carries

Robust bias-corrected inference (this canon) vs honest uniform-in-bias inference (Armstrong-Kolesar;
Imbens-Wager; package RDHonest). The canon's critique: a data-driven smoothness constant destroys
the uniformity, and a manual one is hand-picking the bandwidth by another name. RDHonest's
data-driven routes are RDSmoothnessBound() and the rule-of-thumb M used when M is omitted. Default
RBC, as the local quadratic at the linear-fit bandwidth; offer RDHonest alongside on request with
the M choice defended in text. The honest school's fuzzy method is Noack and Rothe 2024 (below).
Presented as live, not settled.

## Primary papers cited through the canon

Resolver-verified entries in causal.bib (see the RDD block there for keys and PREPRINT flags):
Calonico-Cattaneo-Titiunik 2014 (robust bias correction); Hahn-Todd-van der Klaauw 2001
(continuity identification); Cattaneo-Frandsen-Titiunik 2015 (local randomization);
Cattaneo-Jansson-Ma 2020 (density test); McCrary 2008 (manipulation test); Lee 2008 (close
elections); Gelman-Imbens 2019 (against global polynomials); Calonico-Cattaneo-Farrell 2020
(CE-optimal bandwidths); Calonico-Cattaneo-Farrell-Titiunik 2019 (covariates);
Cattaneo-Titiunik-Vazquez-Bare 2017 (inference comparison, binomial test) and 2019 (power);
Card-Lee-Pei-Weber 2015 (kink); Imbens-Wager 2019 and Armstrong-Kolesar (honest school);
Kolesar-Rothe 2018 (discrete scores, and the prohibition on clustering standard errors by the
running variable); Pei-Lee-Card-Weber (polynomial order);
Cattaneo-Idrobo-Titiunik Foundations and Extensions volumes; Ludwig-Miller 2007 (placebo-outcome
exemplar); Calonico-Cattaneo-Titiunik 2015 (RD plots); Hartman (equivalence testing).

Added 2026-08-26 from the Mixtape ch. 6 pass. BibTeX is Crossref-verified and merged into
causal.bib: Imbens-Kalyanaraman 2012 (`imbens2012optimal`, the origin of the data-driven
MSE-optimal bandwidth rule this skill enforces); Lee-Card 2008
(`lee2008specification`, specification error with a discrete running variable, and the origin of
the clustering-on-the-score practice Kolesar-Rothe overturned); Calonico-Cattaneo-Farrell-Titiunik
2017 (`calonico2017rdrobust`, the rdrobust software paper a methods section cites for the
implementation).

Added 2026-10-09 from the tier-2 audit pass, each read at its abstract page (Crossref or arXiv):
- Noack and Rothe 2024 (`noack2024bias`), Econometrica 92(3): 687-711. Bias-aware confidence
  sets for fuzzy RD, built like Anderson-Rubin sets. Binds for a weak in-bandwidth first stage, a
  discrete score, or a donut. Caveat: not on CRAN as of 2026-10-09; the authors' FRD package
  is a Windows binary on Noack's site, not checked by us.
- Gerard, Rokkanen, and Rothe 2020 (`gerard2020bounds`), Quantitative Economics 11(3):
  839-870. Sharp bounds when the score is manipulated, with the extent of manipulation inferred
  from the data. Binds after a failed or borderline density test. Code:
  github.com/francoisgerard/rdbounds.
- Dong and Kolesar 2023 (`dong2023measurement`), Journal of Applied Econometrics 38(5):
  735-750. Ignoring error in the score still gives the effect for units whose observed score
  equals the cutoff, if the observed score classifies treatment correctly and shifts outcome
  means smoothly, possibly after donut trimming. Binds for rounded or noisily recorded scores.
- Hsu and Shen 2024 (`hsu2024dynamic`), Quantitative Economics 15(4): 1035-1064. Dynamic RD,
  where units face repeated RD events. Binds for repeated tier evaluations.
- Calonico, Cattaneo, Farrell, Palomba, and Titiunik 2025 (`calonico2025heterogeneity`), arXiv
  2503.13696, package rdhte (CRAN 0.2.0). Subgroup RD effects with robust bias-corrected
  inference. Caveat: the paper is a preprint.
- Cattaneo, Titiunik, and Yu 2025 (`cattaneo2025boundary`), arXiv 2505.05670, package rd2d
  (CRAN 1.0.0). Location-based estimation and uniform inference along a boundary. Caveat: the
  paper is a preprint.
- Ghosh, Imbens, and Wager 2025 (`ghosh2025plrd`), arXiv 2503.09907. The PLRD estimator and a
  simulation critique of common RD intervals. Cited in SKILL.md's dispute section only. In v3
  (2026-08-26), rdrobust's RBC intervals undercover in some calibrated designs and at
  n = 500 (Tables 1 and 3).

Added 2026-12-30 through Abadie et al. (2026). Bib records are from Crossref, and we have not read
these three papers:
- Frandsen 2017 (`frandsen2017party`): the manipulation test for a discrete score.
- Angrist and Rokkanen 2015 (`angrist2015wanna`): effects away from the cutoff under conditional
  ignorability of the score.
- Abdulkadiroglu, Angrist, Narita, and Pathak 2022 (`abdulkadiroglu2022breaking`): the theory
  behind the local propensity score.

Added 2026-12-30 from the check of evidence against Abadie et al. (2026). None of these overturns a
recommendation:
- Hyytinen, Merilainen, Saarimaa, Toivanen, and Tukiainen 2018 (`hyytinen2018when`): RD estimates
  against an experimental benchmark. Supports the quadratic at the linear-fit bandwidth.
- Noack and Rothe 2023 (`noack2023donut`), arXiv 2308.14464, version 2: the MSE-optimal bandwidth
  rises with the donut radius. Preprint.
- Almond, Doyle, Kowalski, and Williams 2011 (`almond2011reply`): the reply on heaping at 1,500 g.
- Grembi, Nannicini, and Troiano 2016 (`grembi2016fiscal`): the difference-in-discontinuities
  design, for a second policy at the same cutoff.
- Butts 2023 (`butts2023geographic`): an RD on the first difference identifies the effect under
  sorting that is constant over time, for geographic borders.
- Picchetti, Pinto, and Shinoki 2024 (`picchetti2024difference`), arXiv 2405.18531: tests of equal
  pre-period jumps. Preprint.
- Leventer and Nevo 2024 (`leventer2024correcting`), arXiv 2408.05847: composition bias when the
  score changes over time. Preprint.

The recognition table's canonical cases and their keys are in details.md, section "Canonical
cases and what each teaches".
