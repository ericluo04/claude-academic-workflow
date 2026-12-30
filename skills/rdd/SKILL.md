---
name: rdd
description: Design, estimate, validate, and write up a regression discontinuity analysis, in both the continuity and local-randomization frameworks, with the full falsification battery and a refusal rule for designs that fail validation. TRIGGER on "regression discontinuity", "RDD", "running variable", "score cutoff", "rdrobust", "bandwidth selection", "McCrary test", "density test", "fuzzy RD", "regression kink", "local randomization", "donut", "geographic RD", "boundary discontinuity", "multiple cutoffs", "heaping", "rddensity", "rdlocrand", "RDHonest", or any setting where treatment switches at a known score threshold (loyalty tiers, spend thresholds, ranking cutoffs, algorithmic triggers, eligibility scores, age or tenure rules).
---

# Regression discontinuity

An opinionated RD workflow grounded in a read canon (references/canon.md): the Cattaneo-Titiunik
Annual Review of Economics survey and its applied companion, the Cattaneo-Keele-Titiunik guide,
which includes a real failed design this skill uses as its refusal template. A third source, the
Abadie-Angrist-Frandsen-Pischke chapter (NBER w36203, added 2026-12-30), sets the default estimator
and covers subgroup interactions, manipulation tests for discrete scores, designs with several
cutoffs or scores, and extrapolation. Deliverable: the recommendation with its citation, the R
estimation and diagnostics code, and a methods paragraph. The skill stops at the four stop points in
../causal-design/references/shared-rules.md (section "Stop points") and puts each choice to the user.

Current as of 2026-10-09; refresh per shared-rules (../causal-design/references/shared-rules.md,
section "Refresh path").
Nothing enters the canon without the user's approval.

## Design shapes and the case that anchors each

Each canonical case is a precedent a methods section can cite; details.md says what each teaches.

| Design shape | Canonical case | Marketing analogue | What kills it |
|---|---|---|---|
| Age or tenure eligibility rule | Card, Dobkin, Maestas 2008 | trial expiry, anniversary status rolloff | something else switches at the same threshold |
| Agency-measured score, sharp | Hansen 2015 | churn-score retention offers | reps or managers override the rule off-cutoff |
| Heaped or rounded score | Almond et al. 2010; Barreca et al. 2011, 2016 | spend thresholds recorded in whole dollars | excess mass at round values that the density test misses |
| Share crossing a fixed bar | Lee, Moretti, Butler 2004 | seller badge above an on-time-delivery rate | predetermined covariates already jump in the smallest window |
| Admission cutoff, fuzzy first stage | Hoekstra 2009 | lead-score outreach with rep discretion | a first stage too weak to carry the ratio |
| Boundary or geographic RD | Black 1999 | DMA advertising borders | the border sorts households, or ads spill across it |

## The design gate: is this an RD at all?

An RD requires a score, a known cutoff, and a treatment rule that existed ex ante and is
verifiable. Before any estimation, write the qualitative account: who computes the score, was
the cutoff public, can agents precisely control their score near it. Precise manipulation is the
most important threat. Lab-measured or third-party-computed scores resist it; self-influenced
scores (customer spend near a tier threshold, follower counts near a monetization bar) invite
exactly the sorting the density test detects, so the falsification battery carries more weight
in marketing settings than in the medical originals.

One more gate question, and the one sharp designs skip: list every rule, benefit, message, and
flag that changes at this exact threshold, and say which of them is the treatment. Medicare
starts at 65 and so does retirement, so Card, Dobkin, and Maestas (2008) went to a third dataset
on the same running variable (the pooled March CPS 1996-2004, pp. 2247-2248) and showed
employment does not jump. When
the confounder is not in your data, find a dataset on the same score where it is.

State the no-interference assumption: one unit's side of the cutoff does not change another
unit's outcome. A seller badge or a loyalty tier can shift the competitors and peers sitting
just below the cutoff. When that is plausible, the estimate mixes the direct effect with a
spillover onto the comparison group, and the price is that the RD no longer identifies the
direct effect alone. Name the channel in the write-up. Spillover designs belong to the
field-experiment skill's interference material.

Two red flags come from the failed Oncotype-DX application in Cattaneo-Keele-Titiunik (2023).
The guide read the take-up jumps at scores 24 and 25 as evidence the guideline was not followed.
It rejected the design on the weak first stage (F = 1.51) and on imbalance in the smallest
windows. Treating the first flag as disqualifying on its own is this skill's judgment. Off-cutoff
jumps mean the official cutoff is not the rule that assigns treatment.

1. Treatment take-up jumps at score values away from the official cutoff (the rule was soft:
   reps contact leads below the threshold, managers grant status matches early). Plot take-up
   against the score before anything else.
2. Covariate imbalance already in the smallest window around the cutoff: disqualifying when
   the imbalanced covariate plausibly drives the outcome (the balance battery's standard,
   below), otherwise a serious flag that demands an explanation before proceeding.

When a design fails, say so and decline to report an effect; the guide's own verdict on its
failed application ("the evidence does not support an RD analysis") is the template. Route the
question back to causal-design for another identification strategy.

## Triage: two frameworks, and which one leads

Sharp vs fuzzy is a fact of the institution, not a choice: sharp when the rule binds
mechanically (a trial expires, a discount ends at an anniversary), fuzzy whenever anyone can
cross their assignment (overrides, opt-ins). Under fuzziness always report both ITT effects (on
take-up and on the outcome) alongside the fuzzy ratio.

Continuity vs local randomization is decided by the score:

- Continuous score, many observations near the cutoff: continuity framework with local
  polynomials leads; local randomization is the robustness complement.
- Discrete score (values repeat, so rdrobust reports mass points): count the distinct values on each
  side inside the bandwidth. With at least five per side, the continuity framework leads: plot the
  mean at every score value, report the default estimate, and show linear, quadratic, and cubic fits
  at the same bandwidth beside it (Abadie et al. 2026, pp. 27-29). With fewer than five, or very few
  observations near the cutoff, local randomization leads, with RDHonest beside it. The number five
  is this skill's judgment (references/details.md, section "Discrete scores"). Discrete running
  variables (weeks of tenure, order counts, months since signup) are the norm in marketing data,
  which makes this branch more common than the econ literature suggests.
- Local randomization needs a stronger and different assumption (potential outcomes unrelated
  to the score inside the window), which must be argued. The two are not nested: local
  randomization stays valid for discrete scores where continuity methods may fail
  (Cattaneo-Keele-Titiunik 2023, sec. 2.3).

When both frameworks apply, run both; agreement is a robustness result, and the local
randomization CIs covering the continuity point estimate counts as consistency. Expect the
window to be far narrower than the bandwidth (in the guide's HIV application, 121 patients vs
2,593), so a local-randomization null alongside a significant continuity estimate can be a power
difference, not a contradiction.

## The consensus recipe (continuity framework)

Local quadratic regression at the bandwidth that is MSE-optimal for the local linear fit, with a
triangular kernel. The order and the bandwidth are those Abadie, Angrist, Frandsen, and Pischke
(2026, p. 8 and footnote 4, p. 10) recommend, adopted here on 2026-12-30. The triangular kernel is
kept from Cattaneo and Titiunik (2022); the paper's applications use a uniform kernel and it says the
choice rarely matters (p. 9). Report the point estimate and interval from the Conventional row of
that p = 2 fit. That row is valid because the linear-fit bandwidth is narrower than the quadratic's
own MSE-optimal bandwidth, which keeps the bias small against the standard error. So pass h
explicitly: rdrobust(p = 2) alone selects its own bandwidth. For a fuzzy design, see below. Report
the local linear estimate with rdrobust's robust interval as the first robustness row.

This is robust bias correction in its simplest form. In a sharp design it equals the Robust row of
the p = 1 fit when the bias bandwidth b equals h (Calonico, Cattaneo, and Titiunik 2014, Remark
7). It differs from rdrobust's default Robust row, which selects its own b. The price is
precision: in published simulations its intervals are 25 to 46 percent longer than that default
(Calonico, Cattaneo, and Titiunik 2014, Table I; Calonico, Cattaneo, and Farrell 2020, Table 2).

Why the conventional interval of the linear fit is not enough: in the survey's back-of-the-envelope
calculation (Cattaneo and Titiunik 2022), conventional 95 percent intervals at the MSE-optimal
bandwidth cover only about 80 percent, and bias correction with the matching variance adjustment
restores coverage at the same bandwidth. Two things get called robust: Cunningham, The Mixtape,
online ch. 6 sec. 6.6, moves between heteroskedasticity-robust OLS standard errors and rdrobust's
Robust row without flagging the difference, and this skill keeps them apart because HC-robust errors
leave the point estimate alone while rdrobust's Robust row recenters on the bias-corrected estimate
and widens the interval by the variance of the bias estimate.

Hard rules from the review, stated as prohibitions because that is how it states them:

- Bandwidths must be data-driven and criterion-optimal; choosing one by hand "is discouraged."
  The default reads its interval at the bandwidth that is MSE-optimal for the linear fit. A
  CE-optimal bandwidth is an optional robustness row for the linear fit. Distinct
  left/right bandwidths are available when curvature differs by side (Arai and Ichimura), and
  the selectors have clustered variants. The simple RBC implementation runs inference at
  polynomial order p+1 with the MSE-optimal bandwidth for order p. The Mixtape (online ch. 6
  sec. 6.6) replicates Hansen 2015 with hand-picked bandwidths and a rectangular kernel, which
  is how RD was done before 2014; this skill refuses that as a primary specification and keeps
  it only for reproducing a paper that predates the criterion-optimal machinery.
- Never cluster standard errors on the running variable. Lee 2008 and Lee and Card 2008
  recommended the practice. This skill states it as a prohibition because Kolesar and Rothe 2018
  show that the confidence interval clustered on a discrete score can undercover, with coverage
  as low as 58 percent at a nominal 95 percent (p. 2279). Use heteroskedasticity-robust
  variance, follow references/details.md, section "Discrete scores", and cluster only on a
  real assignment unit that is not the score. Replicating or refereeing an older RD, expect to
  find this and fix it. The family's clustering and multiplicity rules (cluster level, few
  clusters, a multiplicity statement for the balance battery) are in
  ../causal-design/references/shared-rules.md.
- Global polynomial fits are visualization only, never estimation (Gelman-Imbens): boundary
  behavior, counterintuitive weighting, overfitting.
- Polynomial order: p = 2 at the linear-fit bandwidth is the default. The robustness checks are
  p = 1 with the robust interval and a uniform kernel. A cubic appears only beside the other
  orders for a discrete score, and nothing higher is used. A data-driven choice of order exists
  (Pei, Lee, Card, and Weber). Underfitting
  biases in the other direction. Curvature is handled by narrowing the window, since
  the common MSE-optimal bandwidth shrinks as the curvature difference across the cutoff
  rises (Imbens and Kalyanaraman 2012). h_MSE
  also grows with p, so a p = 2 fit left to select its own bandwidth runs on a wider window and a
  different effective sample. In Hyytinen et al. (2018, Tables 3 and 4), whose experimental
  benchmark is 0.004, the quadratic at the linear-fit bandwidths gives 0.008 and 0.022, and both
  intervals cover zero. The quadratic at its own bandwidth gives a significant 0.057.
  The Mixtape's numbers for both points
  (Tables 6.1 and 6.8) are in references/details.md, section "Polynomial order: the Mixtape
  numbers".
- Covariates are for precision only (Calonico, Cattaneo, Farrell, and Titiunik 2019); they
  cannot restore identification of the canonical RD parameter, and adjusting an invalid design
  changes the parameter rather than rescuing it. The point estimate should barely move when
  covariates enter; a large move signals imbalance.

## The local-randomization recipe

Select the window by nested covariate-balance tests, then difference in means inside it, with
Fisherian randomization inference when the window holds few observations (exact under the sharp
null) and Neyman or super-population inference when it is well populated. Window-selection
mechanics, thresholds, and what a narrow window does to power: references/details.md.

## Fuzzy designs: the IV discipline applies

The fuzzy estimand is a complier average effect at the cutoff under relevance, exclusion, and
monotonicity, so the iv skill's habits transfer:

- Test the first stage inside the bandwidth or window, never on the full sample; the full-sample F
  overstates strength. The guide's contrast is the anchor: F around 698 in the valid design against
  F = 1.51 in the failed one, where the first-stage effect is 0.15 with a Fisherian p-value of 0.32.
  An in-bandwidth first-stage F that is neither the strong nor the hopeless extreme goes to the iv
  skill's ladder for reading F. The weak-first-stage intervals come from RD-native tools. In the
  window, use rdrandinf(fuzzy = list(d, "ar")), whose default statistic is Anderson-Rubin. In the
  continuity framework, report the Anderson-Rubin set (last bullet of this section). When the first
  stage is weak, add the bias-aware confidence sets of Noack and Rothe (2024) if the software is
  available. Do not report the 2SLS t.
- Argue exclusion qualitatively and concretely: it fails if crossing the cutoff changes behavior
  through anything other than treatment (a low churn score triggering a retention call AND a
  flag another team acts on).
- Monotonicity: safe when crossing the threshold moves treatment in one direction only; suspect
  when overrides run in both directions (the failed-design pattern above, reps contacting
  below-threshold leads while managers grant early crossings, is exactly the defiers case);
  one-sided noncompliance buys it for free.
- Run fuzzy-ratio balance tests: instrument strength amplifies covariate bias, so imbalance
  invisible to ITT balance can surface in the ratio.
- Use one MSE-optimal bandwidth for the ratio, not separate ones for numerator and denominator.
- The default fuzzy point estimate is the Conventional row of the p = 2 fit at the bandwidth from
  the p = 1 fuzzy fit. It is kernel-weighted 2SLS with quadratic score controls, and it does not
  equal the p = 1 Robust row. Report its interval as the Anderson-Rubin set at that bandwidth
  (template, section 3) at every first-stage strength, as the iv skill requires. Read the first
  stage from the p = 2 fit too, since the quadratic lowers its F.

## Falsification battery

Run them in this order. Each check's bandwidth convention and what its failure means are in
references/details.md, section "Falsification checklist with per-check conventions".

1. Qualitative manipulation account.
2. Manipulation test. Continuous score: the density continuity test (rddensity). Discrete score:
   Frandsen's (2017) test in its place (Abadie et al. 2026, p. 19). With hundreds of values and few
   observations at each, report rddensity too (our judgment, since Frandsen's test uses three
   values). The exact binomial count test checks the local-randomization window. Run the tests
   within the subgroups where sorting is plausible as well as on the pooled sample, since pooling
   can hide it (references/details.md). When a jump cannot be explained, use the differenced RD
   below if its conditions hold, report the manipulation-robust bounds of Gerard, Rokkanen, and
   Rothe (2020), or walk away.
3. Heaping: the raw histogram of the score, then a comparison of covariates and outcomes at heaped
   and other values. Heaping is usually less serious than manipulation (Abadie et al. 2026,
   p. 23). When the heaped units differ, drop all heaped values inside the bandwidth and
   re-estimate. The estimate then applies to units at unheaped values, and the write-up says so.
4. Covariate and placebo-outcome balance. A failure on a covariate that plausibly drives the
   outcome invalidates the ordinary RD, and the verdict is to walk away rather than to adjust. The
   one exception is the differenced RD below. There a jump in pre-period levels is expected, and
   the check that binds is the RD on pre-period changes.
5. Placebo cutoffs.
6. Donut hole, when manipulation or a heap sits at the cutoff. Widen the bandwidth by the donut
   radius (Abadie et al. 2026, p. 26).
7. Bandwidth and window sensitivity.

Differenced RD: after a manipulation failure with panel data, run the RD on the change in the
outcome (Abadie et al. 2026, pp. 24-25). It assumes that changes in untreated potential outcomes
are continuous at the cutoff, which cannot be tested directly (p. 24). Use it only when every
condition in references/details.md, section "Differenced RD", holds and the pre-period changes show
no jump. Name the assumption in the methods paragraph. Without panel data, or when a condition
fails, the choice is the bounds or walking away.

When a null matters, report minimum detectable effects (template, section 7), never ex-post power
from the observed effect.

## The live dispute, carried honestly

Robust bias correction (this canon's school) vs honest uniform-in-bias inference
(Armstrong-Kolesar, Imbens-Wager; R package RDHonest). The honest school bounds the second
derivative by a constant M and gets uniformly valid intervals; the canon's objection is that a
data-driven M destroys the uniformity that motivates the method, and a manual M is equivalent to
choosing the bandwidth by hand. RDHonest has two data-driven routes. RDSmoothnessBound()
estimates a lower bound on M, and RDHonest() falls back to the Armstrong-Kolesár (2020) rule
of thumb when M is omitted (MROT, confirmed in the 1.0.2 CRAN source). Default here: RBC, in the
form of the local quadratic at the linear-fit bandwidth. When a
referee or coauthor asks for honest intervals, report RDHonest alongside with the M choice
justified in text, and cite both sides.

The honest school's fuzzy answer is Noack and Rothe (2024). Their bias-aware confidence sets
match the usual procedures under strong identification and a continuous score. They stay valid
with a discrete score, a donut, or a weak first stage, where the delta-method interval relies
on approximations that can fail. Report them when the in-bandwidth first stage is weak. They
are not on CRAN (index checked 2026-10-09). The authors' FRD package is a Windows binary on
Noack's site, and we have not checked it. A 2025 preprint (Ghosh, Imbens, and Wager, PLRD)
argues that widely used RD intervals often behave suboptimally in simulations calibrated to
twelve published applications. In its v3, rdrobust's RBC intervals undercover in some
calibrated designs and at n = 500 (Tables 1 and 3).

## Extensions, briefly

- Kink designs: same machinery on first derivatives; identification is more delicate.
- Multiple cutoffs or scores (tiered loyalty programs): cutoff-specific effects or
  normalize-and-pool (rdmulti), with the pooled estimand's interpretation checked. When you
  stack the cutoffs in one regression, give each cutoff its own score controls and cluster on the
  unit if units repeat (Abadie et al. 2026, pp. 30-31). With several scores (a tier that needs
  spend and visits), they control for the local propensity score
  (references/details.md, section "Several cutoffs or scores").
- Geographic or boundary RD (DMA advertising borders): rd2d (Cattaneo, Titiunik, and Yu 2025)
  estimates effects along the boundary from each unit's two-dimensional location, with uniform
  inference over boundary points.
- Heterogeneity (subgroup effects at the cutoff): rdhte (Calonico, Cattaneo, Farrell, Palomba,
  and Titiunik 2025) fits a fully interacted local linear model with robust bias-corrected
  inference and tests group differences, where applied work has used ad hoc approaches. Never
  interact treatment with a covariate while leaving the score controls uninteracted: that biases
  the subgroup effects (Abadie et al. 2026, pp. 13-16). With few groups, estimate each group
  separately. rdhte's default is local linear, so the write-up says that subgroup rows use that
  estimator. The size of the error in their example is in references/details.md, section
  "Subgroup effects".
- Repeated thresholds (monthly tier evaluations, where a unit can cross the cutoff many times):
  a static RD misreads the long-run effect. Hsu and Shen (2024) give identification and
  inference for dynamic RD under heterogeneous effects.
- RD in time: hard to justify as standard RD; the local-randomization framework is the
  adaptation when it works at all. Prefer did or synthetic-control for policy-date designs.
- Extrapolation beyond the cutoff LATE needs added assumptions, and the menu is in
  references/details.md. Say which one when claiming anything away from the cutoff. Absent one,
  the methods paragraph says the estimate is local to the cutoff, full stop.

## R implementation

The complete runnable pipeline is scripts/rdd_template.R (estimation in both frameworks, fuzzy
diagnostics, the full falsification battery, power/MDE), with every call verified against the
rdpackages suite. The core:

```r
library(rdrobust); library(rddensity); library(rdlocrand)
rdplot(y, x, c = cutoff)                      # anatomy first
h  <- rdrobust(y, x, c = cutoff)$bws["h", ]   # bandwidth from the local LINEAR fit
summary(rdrobust(y, x, c = cutoff, p = 2, h = h))  # sharp default: read the Conventional row
hf <- rdrobust(y, x, c = cutoff, fuzzy = d)$bws["h", ]
summary(rdrobust(d, x, c = cutoff, p = 2, h = hf)) # first stage / ITT on take-up
summary(rdrobust(y, x, c = cutoff, p = 2, h = hf, fuzzy = d))  # fuzzy ratio
summary(rdrobust(y, x, c = cutoff))           # robustness: local linear, read the Robust row
summary(rddensity(x, c = cutoff))             # manipulation
w <- rdwinselect(x, Z, cutoff = cutoff)       # local-randomization window
rdrandinf(y, x, cutoff = cutoff, wl = w$w_left, wr = w$w_right)
```

Four figures carry a credible RD: the density of the score, take-up against the score, covariate
balance, and the outcome in bin means. Draw the bin means first with no fitted line, because a
fitted curve can suggest a break that is not there (Abadie et al. 2026, p. 5), and never let a bin
straddle the cutoff. If you cannot see the effect in the bin means you are
underpowered or it is not there. Report the estimate against the mean of the dependent variable,
so a small coefficient on a large base reads as a precise null (0.6 points on an 84.6 percent
base, in the Mixtape's balance table, online ch. 6 sec. 6.6, Table 6.6).

Package index with versions and links in references/details.md. Stata and Python mirrors of the
whole suite live at rdpackages.github.io; the guide ships full replication code in all three.

## Methods paragraph template

Report each effect with the results sentence in ../causal-design/references/shared-rules.md
(section "Results sentence"): magnitude, direction, a benchmark, and the calibration vocabulary.

> Treatment assignment changes discontinuously at [cutoff] in [score], a rule set by
> [institution] before the outcomes we study, and units [cannot / can only imprecisely] control
> their score near it. The estimand is [the average effect of treatment for units at the cutoff
> (sharp) / the average effect for compliers at the cutoff (fuzzy)]. We estimate the RD effect
> with local quadratic regression and a triangular kernel, at the bandwidth of [h] on [each side /
> the left and right] that is MSE-optimal for the local linear fit ([N_left] and [N_right]
> observations inside it), following Abadie, Angrist, Frandsen, and Pischke (2026). Fitting one
> order above the order that sets the bandwidth removes the leading bias from the confidence
> interval (Calonico, Cattaneo, and Titiunik 2014). Local linear estimates with robust
> bias-corrected intervals are in [table]. [For the fuzzy design, the interval is the Anderson-Rubin
> set.] Standard errors use [the nearest-neighbor heteroskedasticity-robust
> variance / CR3 variance clustered by [unit], with [G] clusters]. [In the local-randomization
> framework, the window [w_left, w_right] holds [N_w] observations, and the Fisherian
> difference in means is [estimate] (p = [p]).] We validate the design
> with [the Cattaneo-Jansson-Ma density test / Frandsen's (2017) test for a discrete score],
> covariate balance at the cutoff with per-covariate bandwidths, placebo cutoffs, [donut-hole
> estimates,] and bandwidth
> sensitivity [and, for the fuzzy design, verify first-stage strength within the estimation
> bandwidth and report intention-to-treat effects alongside the complier estimate]. [Heaped values
> do not differ from other values on [covariates] ([estimate], [SE]).] [The score is discrete, with
> [k_left] and [k_right] values inside the bandwidth, and [table] shows linear, quadratic, and cubic
> fits.] [Because the score shows sorting at the cutoff, we estimate the RD on the change in [outcome]
> from [pre-period] to [post-period]. This design assumes that changes in untreated outcomes are
> continuous at the cutoff, and the estimate applies to units just above the cutoff, including those
> that sorted. The RD on pre-period changes is [estimate] ([SE]).] The estimate
> is local to the cutoff; a limitation of this design is that it does not identify effects for
> [units far from the threshold], and we extrapolate only [not at all / under the stated
> assumption], which costs [generalizability across the score distribution].

The template is written in "we". Match the paper's voice: switch to "I" for a sole-authored paper.

Every claim traces to references/canon.md; keys live in ../causal-design/references/causal.bib.

## Handoffs

- causal-design: whether an RD exists at all; where to go when the design gate fails.
- iv: the fuzzy branch's in-bandwidth first stage and exclusion argument live here;
  the F ladder for reading an in-bandwidth F lives in iv, along with many-instrument and
  shift-share logic. Weak-first-stage intervals stay here, from RD-native tools (Fuzzy designs).
- did / synthetic-control: policy-date designs masquerading as RD in time.
- Preregistration: the user writes it themselves; this skill supplies the RD field list for an
  upcoming threshold change.
