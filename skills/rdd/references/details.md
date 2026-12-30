# RDD lookup details

Heavy reference content the SKILL.md points into. Current as of 2026-10-09.

## Package index (versions from CRAN; suite home rdpackages.github.io)

This index is the one place the skill pins versions. scripts/rdd_template.R points here and ran
under rdrobust 4.1.1, rddensity 3.0, rdlocrand 3.0, and rdpower 3.0 on 2026-10-08. The run did
not load rdmulti, since its section 8 is commented out.

| Package | CRAN version | Role | Traps |
|---|---|---|---|
| rdrobust | 4.1.1 (2026-10-07) | rdrobust, rdbwselect, rdplot | `stdvars` default flipped to TRUE in 4.1.x (was FALSE), so state the version when comparing against a 4.0.0 run (on one simulated sample the estimate and h matched to 8 digits under both settings); ginv.tol now 1e-15; 4.1.1 adds a plot.rdrobust method. Since 4.0.0: `all=` removed from rdrobust(), now summary(fit, all=TRUE); `data=` accepts bare column names and covs= a one-sided formula; cluster= needs vce="cr1/2/3" (with few clusters, vce="cr3" under the family's small-G rule in ../../causal-design/references/shared-rules.md, with vce="cr2" as the cross-check); masspoints="adjust" default. `fit$bws` is a 2 x 2 matrix (rows h, b; columns left, right), so index it by name. Passing h without b sets b = h |
| rddensity | 3.0 (2026-05-21) | density + built-in binomial table, rdplotdensity | argument is camelCase `massPoints`; vce="jackknife" is the default; binomial via bino/binoW/binoNW; imports lpdensity (>= 2.2), so R needs no separate install where Stata does |
| rdlocrand | 3.0 (2026-10-04) | rdwinselect, rdrandinf, rdsensitivity, rdrbounds | rdwinselect needs covariates; level=0.15 default is the loose balance threshold by design; 3.0 adds vce="HC1"/"HC2"/"HC3" (HC3 default, used when p > 0) and rdrandinf(firststage=), and deprecates obsstep; rdrandinf's fuzzy= is list(treatment, "ar" or "tsls"), with "ar" the default |
| rdpower | 3.0 (2026-05-17) | rdpower, rdsampsi, rdmde | `rdpow` is the Stata name only; data = cbind(Y, X) |
| rdmulti | 2.0.0 (2026-05-17) | rdmc, rdms, rdmcplot | C is an observation-level cutoff vector |
| binsreg | 2.2 (2026-08-21) | binsreg, binsregselect, binstest: the general binscatter tool (Cattaneo, Crump, Farrell, Feng 2024) | no cutoff argument, so fit each side with subset= or by=; bins are quantile-spaced by default (binspos="qs"); rdplot with its IMSE-optimal bins stays the default RD figure |
| RDHonest | 1.0.2 (2026-09-15) | RDHonest (sharp and fuzzy honest intervals), RDHonestBME (discrete scores), RDSmoothnessBound | M is the bound on the second derivative; RDSmoothnessBound() estimates a lower bound on it, and RDHonest() uses a rule-of-thumb M when M is omitted (MROT, confirmed in the 1.0.2 CRAN source). The canon's critique aims at these data-driven routes. RDHonestBME implements Kolesar-Rothe 2018 for a discrete score: sharp RD, uniform kernel, bounded misspecification error class |
| rdhte | 0.2.0 (2026-05-26) | rdhte: conditional (subgroup) RD effects | fully interacted local linear RD with robust bias-corrected inference for heterogeneity and group-difference tests (Calonico, Cattaneo, Farrell, Palomba, Titiunik) |
| rd2d | 1.0.0 (2026-05-28) | rd2d: boundary (geographic) RD | estimation and uniform inference along a two-dimensional boundary (Cattaneo, Titiunik, Yu) |
| rddisttest | not on CRAN; GitHub brighamfrandsen/rddisttest, 0.1.0 | rddisttest(RV, C, K = 0): Frandsen's (2017) manipulation test for a discrete score | last pushed July 2020; source read 2026-12-30, not run by us; K bounds the curvature of the score's distribution |

A footnote in Cunningham, The Mixtape, online ch. 6 (section and footnote number
unconfirmed) sends R users to cran.r-project.org/web/packages/rdd, which is the old orphaned
`rdd` package and not rddensity. Do not use `rdd` or any other pre-rdpackages
implementation. The chapter's other R loads (fixest for the hand-bandwidth OLS, haven for .dta)
are not RD tools and stay out of this index; lpdensity stays out too, since R users get it as an
rddensity dependency and never call it directly.

Replication repos: github.com/rdpackages-replication/{CKT_2023_SIM, CIT_2024_CUP, CIT_2020_CUP}.
rdrr.io serves stale 2023 builds of these packages; never verify signatures there. The fuzzy
output reports no F statistic; first-stage strength comes from its own sharp RD at fixed
bandwidths (z squared ~ F for one instrument), or a manual kernel-weighted regression, which is
our addition and should be labeled as such.

## Falsification checklist with per-check conventions

| Check | Convention | Failure means |
|---|---|---|
| Qualitative manipulation account | written before estimation | design suspect regardless of tests |
| Density test (rddensity, RBC) | own bandwidth; show the plot | sorting (strategic or administrative); explain it, report manipulation-robust bounds (Gerard, Rokkanen, Rothe 2020; R code at github.com/francoisgerard/rdbounds, not on CRAN), or walk away |
| Binomial count test | small windows; constant assignment probability must be sensible, so keep the window narrow (a trending density fails it mechanically) | same as density; works for discrete scores |
| Discrete-score manipulation test (Frandsen 2017) | discrete scores; asks whether the count at the cutoff is about one third of the total count at the cutoff and its two neighboring values (Abadie et al. 2026, p. 19, footnote 9) | same as density; also run it by subgroup. In their union-election example, elections under Republican boards give p = 0.004 (McCrary) and 0.034 (Frandsen), while all elections pooled give 0.421 and 0.477 (Table 2, p. 21) |
| Raw histogram for heaping | finest granularity of the score, before any formal test | excess mass at round values from rounding or coarse measurement; the density test can pass anyway, so run the donut regardless (Almond et al. 2010; Barreca et al. 2011, 2016) |
| Measurement error in the score | ask how the score is recorded (rounded spend, self-reported age, noisy tenure) | Dong and Kolesar (2023): ignoring the error still identifies the effect for units whose observed score equals the cutoff, if the observed score classifies treatment correctly and shifts outcome means smoothly; a donut may be needed. If the observed score misclassifies treatment, this skill treats the design as fuzzy in the observed score (our judgment) |
| Covariate / placebo-outcome balance | fresh MSE-optimal bandwidth PER covariate; RBC p-values; equivalence-test variant to claim balance affirmatively | invalid if the covariate plausibly drives the outcome, and the verdict is to walk away rather than to adjust |
| Placebo cutoffs | one side of the true cutoff at a time, so treatment effects do not contaminate the placebo | unexplained jump undermines continuity |
| Donut hole | drop cutoff-adjacent observations, KEEP the original bandwidth | effect rides on the most manipulable observations; the surviving estimate is a different parameter, local to a wider neighborhood, and the write-up describes it as one. Abadie et al. (2026) widen the bandwidth by the donut radius instead (p. 26; Table 3 note, p. 22). They note that a donut assumes manipulation sits in a narrow, known range (p. 25) |
| Bandwidth sensitivity | instability at or below chosen h is the warning; failure far above is expected | curvature or manipulation, not a license to cherry-pick |
| Take-up plot (fuzzy) | before estimation | off-cutoff jumps = soft rule = likely fatal |

## Window selection mechanics (local randomization)

Nested Fisherian balance tests on predetermined covariates: start from the smallest window with
about 10 observations per side, enlarge stepwise, stop before balance rejects. Threshold
deliberately loose (p < 0.15 or 0.10) with no multiplicity correction, because over-rejection
only shrinks the window (conservative in the right direction). Use the omnibus or minimum
p-value across covariates. Expect the window to be much narrower than the continuity bandwidth;
a local-randomization null next to a significant continuity estimate can be power, not
contradiction (ART: 121 vs 2,593 observations).

## Discrete scores

Roughly 30 or fewer distinct values: treat as discrete. Local randomization applies as-is; RD
plots need no binning (plot mass-point means); continuity methods extrapolate from the nearest
mass points and their effective N is the number of mass points. For honest continuity-based
inference in that case, RDHonestBME() implements Kolesar-Rothe 2018 (sharp RD only, uniform
kernel). A fuzzy design with a discrete score goes to local randomization or to Noack and Rothe
(2024). Marketing norm, not exception: weeks of tenure, order counts, months
since signup, integer spend tiers.

## Polynomial order: the Mixtape numbers

The underfitting example behind SKILL.md's polynomial-order rule: the Mixtape's cubic
simulation with a true zero effect makes it vivid (online ch. 6 sec. 6.3, Table 6.1):
-176,368.30 from a linear fit and 61,866.33 from a quadratic against 1.14 from the cubic.
How h_MSE grows with p: in the Mixtape's Table 6.8 (online ch. 6 sec. 6.6) the left bandwidth
goes 0.020, 0.033, 0.038 and the effective N 13,794, 16,774, 17,545 as the fit goes from no
polynomial term to BAC to BAC and BAC-squared.

## Extrapolation menu (claims away from the cutoff need one of these)

Multi-cutoff variation; pre-period outcomes; conditional ignorability on covariates
(Angrist-Rokkanen); derivative-based local extrapolation (Dong-Lewbel). Absent one, the
methods paragraph says the estimate is local to the cutoff, full stop.

Conditional ignorability has a test (Abadie et al. 2026, pp. 46-50). Regress the outcome on the
score and the pretreatment covariates by OLS, separately on each side, within a stated distance of
the cutoff (20 score units in their example). The score slopes should be zero. In their example the
test fails for 7th graders (math slope 0.022, SE 0.004, below the cutoff). For 9th graders, no slope
differs significantly from zero (Table 6, p. 50). If the test fails, make no claim away from the cutoff on
this route.

## Subgroup effects

Interact the score controls with the covariate whenever treatment is interacted with it. In
Abadie et al. (2026, Table 1, p. 17), the Black-White gap in the effect at cutoff 31 is 9,315
(SE 4,181) with full interactions and 2,538 (SE 570) when only treatment is interacted. The second
estimate looks more precise and is biased. rdhte fits the full interaction.

## Several cutoffs or scores

Several cutoffs on one score: stack the samples inside each bandwidth, give each cutoff its own
score controls, and cluster on the unit when units repeat. Report one pooled instrument beside one
instrument per cutoff (Abadie et al. 2026, pp. 30-32). In their example for Black
applicants, one instrument per cutoff gives 9,037 (SE 2,163) and a single pooled instrument gives
9,391 (2,385). The single-cutoff estimates are 5,525 (2,754) and 15,530 (4,416) (Table 1, p. 17).

Several scores: the local propensity score is the limiting probability of qualifying for a unit
near the boundary. Keep units whose local propensity score is strictly between 0 and 1. Control
for the local propensity score with a dummy for each of its values. Add a local quadratic at each
cutoff, applied only inside that cutoff's bandwidth, so a score with two cutoffs gets two (Abadie
et al. 2026, pp. 36-38; theory in Abdulkadiroglu et al. 2022). The alternative is a single distance-to-boundary
score (p. 41). We found no package for the local propensity score, so it is a hand-built 2SLS. A
marketing case is a tier that requires both a spend level and a visit count.

## Differenced RD

The proposal in Abadie et al. (2026, pp. 24-25) for a manipulated score with panel data: run the
RD on the change in the outcome from before to after treatment. The assumption is that
changes in the untreated outcome are continuous at the cutoff, which holds if the manipulation bias
is stable over time. It cannot be tested directly (p. 24). The partial check
is that pre-period changes are smooth at the cutoff.

In their union-election example (Table 3, p. 22), the ordinary RD finds a false effect of 0.107
(SE 0.036) on log payroll before the election. The differenced RD gives -0.007 (0.017) before the
election and -0.120 (0.027) after it. That is one application. The skill's verdict after a failed
manipulation test is still bounds or walk away, and a paper that uses this route names it as a
different design and defends that continuity assumption in text.

## Power and MDE

Ex-post power from observed effects is unreliable. For nulls that matter, report minimum
detectable effects (rdpower: rdmde() for the MDE; rdpow is the Stata name). For ex-ante
design (choosing which threshold experiment to run), rdsampsi gives the required N near the
cutoff.

## Canonical cases and what each teaches

The long form of the recognition table in SKILL.md. Cunningham, The Mixtape, online ch. 6 works
four of the six: Card-Dobkin-Maestas (sec. 6.5), Hansen (sec. 6.6), Almond and Barreca
(sec. 6.4), and Lee-Moretti-Butler (sec. 6.4). Hoekstra gets the take-up point in sec. 6.7, and
Black gets one historical sentence in sec. 6.1. Bib keys (Crossref-verified and merged into
causal.bib 2026-08-26) follow each venue in parentheses.

- Card, Dobkin, and Maestas 2008 (AER 98(5); `card2008impact`), Medicare at 65. The
  compound-treatment discipline. Retirement also happens at 65, so the authors brought in a
  third dataset on the same running variable (the pooled March CPS 1996-2004, pp. 2247-2248)
  and showed employment does not jump there. That is the move when the confounder you need to
  rule out is absent from your own data.
- Hansen 2015 (AER 105(4); `hansen2015punishment`), the 0.08 BAC threshold for a DUI charge
  in Washington State. The end-to-end workflow: histogram, density test, covariate balance as
  both table and figure, linear and quadratic outcome plots, then rdrobust. The score is
  measured by the arresting agency with a breathalyzer, which is what makes it resistant to
  manipulation.
- Almond, Doyle, Kowalski, and Williams 2010 (QJE 125(2); `almond2010estimating`) with Barreca,
  Guldi, Lindo, and Waddell 2011 (QJE 126(4); `barreca2011saving`, the donut-hole re-estimate)
  and Barreca, Lindo, and Waddell 2016 (Economic Inquiry 54(1); `barreca2016heaping`, the
  heaping methodology), the 1500-gram very-low-birth-weight cutoff. The one published RD the
  chapter overturns. The density test found no sorting, heaping at round gram values biased the
  estimate anyway, and the donut cut the one-year mortality effect by about half while dropping
  2 percent of the sample.
- Lee, Moretti, and Butler 2004 (QJE 119(3); `lee2004voters`), US House Democratic vote share
  at 50 percent. The covariate-balance exhibit: predetermined district characteristics as bin
  means across the cutoff, one panel each.
- Hoekstra 2009 (REStat 91(4); `hoekstra2009effect`), flagship-university admission test
  score. The take-up plot as the gate before estimation. He shows the jump in the probability
  of attending before he shows anything about earnings (Figure 1, enrollment, before Figure 2,
  log earnings; pp. 720-721).
- Black 1999 (QJE 114(2); `black1999schools`), school-district zoning boundaries. The origin
  of the spatial RD, and the precedent behind the DMA-border translation below, which
  otherwise cites nobody.

## Marketing translations (from the medical guide, adapted)

- Fuzzy algorithmic triggers: churn-score retention offers, lead-score outreach, credit
  approvals, fraud review. Human overrides make these fuzzy; the ITT-vs-complier distinction
  and in-bandwidth F carry over directly.
- Sharp tenure/calendar rules: trial expiry, promotional-rate rolloffs at month 12, student
  discounts, anniversary-based status expiry. Discrete running variables, so the
  local-randomization branch leads.
- Threshold designs with self-influenced scores: spend-based loyalty tiers, follower-count
  monetization bars. Manipulation is live (customers time purchases); density, binomial, and
  donut tests carry more weight here than in medicine.
- Compound treatment at one threshold: a spend value that switches on free shipping, a status
  badge, and a lifecycle email is three treatments at one cutoff, and the RD identifies the
  bundle. Enumerate what fires at that value before writing the design down, then either name
  the one you claim and defend it or report the bundle as the estimand.
- Multi-cutoff: tiered programs (silver/gold/platinum). Geographic RD: DMA advertising borders.
- Bunching at price breaks is adjacent but distinct; bunching identification needs parametric
  assumptions and is out of scope here.
