# RDD analysis template. Sections 1-7 ran end to end on simulated data on 2026-10-08 under
# R 4.6.1, rdrobust 4.1.1, rddensity 3.0, rdlocrand 3.0, and rdpower 3.0 (section 8, the only
# rdmulti section, is commented out and was not run). Sections 1 to 4 and 6 were revised to the
# Abadie et al. (2026) defaults on 2026-12-30 and rerun that day, with section 7, on simulated
# continuous and integer scores. Version pins, release dates, and the API
# traps older tutorials get wrong live in the package index, references/details.md.
# Suite home: rdpackages.github.io. Adapt the CONFIG block and run section by section.
# Do NOT trust rdrr.io for these packages (stale 2023 builds).

## ---- CONFIG ----------------------------------------------------------------
df <- your_data              # replace
y  <- df$y                   # outcome
x  <- df$score               # running variable
d  <- df$takeup              # observed treatment (fuzzy designs only)
Z  <- as.matrix(df[, c("cov1", "cov2")])   # predetermined covariates
CUT <- 350                   # the cutoff
DISCRETE <- FALSE            # TRUE when score values repeat (rdrobust reports mass points)
set.seed(94305)
# Which side of the cutoff does the institutional rule treat? rdrobust treats x >= c, so every
# hand-written comparison below is `x >= CUT` and never `x > CUT`. Check yours matches before
# running anything. Cunningham, The Mixtape, online ch. 6 sec. 6.6, writes
# `df$dui = (df$bac1 > 0.08)` in its R code where its Stata code uses `bac1>=0.08`; this skill
# fixes the convention here because the strict inequality moves every observation sitting
# exactly on the cutoff to the control side, and a heaped score puts many of them there.

library(rdrobust); library(rddensity); library(rdlocrand); library(rdpower)

## ---- 1. Anatomy first ------------------------------------------------------
# Raw bin means first, with no fitted line: a fitted curve can suggest a break that is not
# there (Abadie, Angrist, Frandsen, and Pischke 2026, p. 5). "qs" gives quantile-spaced bins.
raw <- rdplot(y, x, c = CUT, binselect = "qs", hide = TRUE)$vars_bins
plot(raw$rdplot_mean_x, raw$rdplot_mean_y, xlab = "score", ylab = "outcome, bin means")
abline(v = CUT, lty = 2)
# Global p=4 fit is for VISUALIZATION ONLY, never estimation.
rdplot(y, x, c = CUT)
# Fuzzy pre-check: take-up against the score. Jumps AWAY from the official cutoff
# are the first disqualifying red flag (soft rule).
rdplot(d, x, c = CUT)
# Discrete scores: plot the mean at every score value, with no bins and no fitted line.
if (DISCRETE) {
  mv <- tapply(y, x, mean)
  plot(as.numeric(names(mv)), mv, xlab = "score", ylab = "mean outcome at each score value")
  abline(v = CUT, lty = 2)
}
length(unique(x))

## ---- 2. Sharp estimation (continuity framework) ----------------------------
# Default: local quadratic at the bandwidth that is MSE-optimal for the local LINEAR fit (Abadie,
# Angrist, Frandsen, and Pischke 2026, p. 8, and footnote 4 on p. 10), triangular kernel. The
# Conventional row of that fit is the estimate and the interval. It is valid because h comes from
# p = 1 and is narrower than the quadratic's own optimum; rdrobust(p = 2) alone picks its own
# bandwidth and is a different estimator. The helper passes every option to both steps, so h is
# chosen for the design being estimated.
rd_lqr <- function(y, x, c, h = NULL, ...) {
  if (is.null(h)) h <- rdrobust(y, x, c = c, p = 1, ...)$bws["h", ]
  h <- rep_len(as.numeric(h), 2)
  f <- rdrobust(y, x, c = c, p = 2, h = h, ...)
  r <- "Conventional"
  data.frame(est = f$coef[r, ], se = f$se[r, ], lo = f$ci[r, 1], hi = f$ci[r, 2], p = f$pv[r, ],
             h_l = h[1], h_r = h[2], n_l = f$N_h[1], n_r = f$N_h[2], row.names = NULL)
}
# Discrete score: count the distinct values with positive weight per side at the linear-fit h, BEFORE
# the quadratic fit, which can stop with an error when there are fewer than five.
# A count of 0 0 means rdrobust found no bandwidth because the score is too coarse.
h1 <- tryCatch(rdrobust(y, x, c = CUT, p = 1)$bws["h", ], error = function(e) c(0, 0))
pts <- c(length(unique(x[which(x < CUT & x > CUT - h1[1])])),
         length(unique(x[which(x >= CUT & x < CUT + h1[2])])))
pts
if (DISCRETE && min(pts) < 5) {
  message("Fewer than five score values on a side: lead with section 5 and RDHonest (references/details.md).")
}
fit <- rd_lqr(y, x, c = CUT)
fit
h <- c(fit$h_l, fit$h_r)
# First robustness row: local linear with rdrobust's robust interval.
fit_ll <- rdrobust(y, x, c = CUT)
summary(fit_ll, all = TRUE)       # Conventional + Bias-Corrected + Robust rows
# The Robust row is NOT the HC-robust standard error from lm() or feols(vcov = "hc1"). It
# recenters the estimate on the bias-corrected value and widens the interval by the variance of
# the bias estimate itself. Never describe the two as the same thing in a table note.

# With covariates (precision only; the point estimate should barely move):
fit_cov <- rd_lqr(y, x, c = CUT, covs = Z)
fit_cov
# With clustering (cluster= requires vce = "cr1"/"cr2"/"cr3"). NEVER put the running variable,
# or any bin or rounding of it, in cluster=: Kolesar and Rothe (2018, AER) show that the
# confidence interval clustered on a discrete score can undercover, with coverage as low as 58
# percent at a nominal 95 percent (p. 2279). Cluster only on a real sampling or assignment unit
# (customer, store, market). Lee (2008) and Lee and Card (2008) recommended the practice; this
# skill bans it outright, and when you replicate or referee an older RD, expect to find it and
# take it out.
# With few clusters, use vce = "cr3" first and vce = "cr2" as the cross-check (small-G rule in
# ../../causal-design/references/shared-rules.md). rdrobust has no wild cluster restricted
# bootstrap, so that half of the small-G default has no rdrobust implementation.
# fit_cl <- rd_lqr(y, x, c = CUT, cluster = df$cluster, vce = "cr3")
# Discrete score with at least five values per side: show the three orders at the same h. The linear
# row has no interval because at this h it is not bias-corrected.
if (DISCRETE && min(pts) >= 5) {
  print(t(sapply(1:3, function(p) {
    f <- rdrobust(y, x, c = CUT, p = p, h = h)
    c(order = p, est = f$coef["Conventional", ],
      lo = if (p > 1) f$ci["Conventional", 1] else NA,
      hi = if (p > 1) f$ci["Conventional", 2] else NA)
  })))
}
# Robustness variant: uniform kernel. Abadie et al. (2026, p. 9) say the kernel rarely matters. Its
# bandwidth is narrower, so on a discrete score it can stop when the default fit does not.
fit_uni <- rd_lqr(y, x, c = CUT, kernel = "uniform")
fit_uni
# Differenced RD after a failed manipulation test (panel data, conditions in references/details.md):
# rd_lqr(df$y_post - df$y_pre, x, c = CUT)      # effect
# rd_lqr(df$y_pre - df$y_pre2, x, c = CUT)      # pre-period check: should show no jump

## ---- 3. Fuzzy estimation and diagnostics -----------------------------------
# Point estimate equals kernel-weighted 2SLS with quadratic score controls.
fzy <- rd_lqr(y, x, c = CUT, fuzzy = d)
fzy
# First stage as its own sharp RD at the SAME bandwidth (CKT 2023 pattern), read from the p = 2
# fit because the quadratic weakens the first stage. Never use the full sample.
hf <- c(fzy$h_l, fzy$h_r)
fs <- rd_lqr(d, x, c = CUT, h = hf)
fs
fs_F <- (fs$est / fs$se)^2                       # one instrument: F = z^2
fs_F
itt <- rd_lqr(y, x, c = CUT, h = hf)
itt
# Interval for the fuzzy estimate: the Anderson-Rubin set by grid, at every first-stage strength.
# With a weak first stage the set can be unbounded, and then it reaches the edge of any grid.
grid <- seq(fzy$est - 10 * fzy$se, fzy$est + 10 * fzy$se, length.out = 801)
keep <- sapply(grid, function(t0) rd_lqr(y - t0 * d, x, c = CUT, h = hf)$p > .05)
if (!any(keep) || keep[1] || keep[length(keep)]) {
  message("The AR set is empty on this grid or reaches its edge: widen the grid. If it still reaches the edge, report it as unbounded.")
} else {
  if (any(diff(which(keep)) > 1)) message("The AR set has gaps: report the pieces.")
  print(range(grid[keep]))
}
# ITT effects on take-up and outcome are reported ALONGSIDE the fuzzy ratio, always.

## ---- 4. Manipulation testing -----------------------------------------------
# Density test (jackknife vce per the applied guide) + built-in binomial table
# (bino = TRUE default in rddensity 3.0; binoP = 0.5 null, 10 nested windows).
# For a discrete score, Frandsen's (2017) test replaces it (Abadie et al. 2026, p. 19, footnote 9):
# under no manipulation the count at the cutoff is about one third of the three-value total. This is
# the K = 0 case. The three values must be adjacent steps of the score.
if (DISCRETE) {
  v <- sort(unique(x)); j <- which(v >= CUT)[1]
  stopifnot("the cutoff value needs a score value on each side" = j > 1 && j < length(v),
            "the three values must be equally spaced" =
              isTRUE(all.equal(v[j] - v[j - 1], v[j + 1] - v[j])))
  print(binom.test(sum(x == v[j]), sum(x %in% v[(j - 1):(j + 1)]), p = 1/3))
} else {
  mtest <- rddensity(X = x, c = CUT)   # vce = "jackknife" is the default
  summary(mtest)
  rdplotdensity(mtest, X = x)
}
# Manual binomial route on the chosen local-randomization window (guide's pattern):
# binom.test(sum(x >= CUT & inwin), sum(inwin), 1/2)
# Keep windows narrow: a trending density fails the constant-probability null
# mechanically, which is not evidence of sorting.

## ---- 5. Local randomization branch -----------------------------------------
# Window by nested covariate balance: loose threshold level = 0.15 (default),
# minimum ~10 obs per side, no multiplicity correction (over-rejection only
# shrinks the window). R = running variable, X = covariate matrix.
w <- rdwinselect(R = x, X = Z, cutoff = CUT, reps = 1000, seed = 50, wmasspoints = DISCRETE)
# Fisherian inference in the selected window (exact under the sharp null):
# rdwinselect returns NA limits when the smallest window fails covariate balance.
if (is.na(w$w_left)) {
  message("Smallest window fails covariate balance; rdrandinf skipped. See the rdwinselect output.")
} else {
  ri <- rdrandinf(Y = y, R = x, cutoff = CUT, wl = w$w_left, wr = w$w_right,
                  reps = 1000, seed = 50)
}
# Fuzzy local randomization. fuzzy = list(treatment, statistic). The default statistic
# "ar" (Anderson-Rubin) is the weak-first-stage-robust one; "tsls" relies on a
# large-sample approximation, so the exact-under-the-sharp-null framing does not carry over.
# rdrandinf(Y = y, R = x, cutoff = CUT, wl = w$w_left, wr = w$w_right,
#           fuzzy = list(d, "ar"))
# Window sensitivity: rdsensitivity(Y = y, R = x, cutoff = CUT, wlist = ..., tlist = ...)

## ---- 6. Falsification battery ----------------------------------------------
# 6a. Covariate / placebo-outcome balance: full RD machinery per covariate,
#     FRESH MSE-optimal bandwidth each time (do not reuse the outcome bandwidth).
for (j in seq_len(ncol(Z))) {
  cat("--", colnames(Z)[j], "--\n")
  print(rd_lqr(Z[, j], x, c = CUT))
}
# 6b. Placebo cutoffs: one side of the true cutoff at a time, so real treatment
#     effects cannot contaminate the placebo. The +/-50 offset is scaled to the
#     CUT = 350 example; adapt it to your score's scale.
rd_lqr(y[x >= CUT], x[x >= CUT], c = CUT + 50)
rd_lqr(y[x < CUT],  x[x < CUT],  c = CUT - 50)
# 6c. Heaping: compare heaped and other values inside h (after Barreca, Lindo, and Waddell 2016).
#     Set HEAP to the heaped values you see in the raw histogram. If the heaped units differ, drop
#     all of them and re-estimate. Pooling can hide heaps that deviate in opposite directions.
heap_check <- function(v, x, c, h, heap) {
  k <- abs(x - c) <= h
  d <- data.frame(v = v, r = x - c, D = x >= c, heap = heap)[k, ]
  f <- lm(v ~ heap + D * r, d)
  lmtest::coeftest(f, vcov = sandwich::vcovHC(f, "HC1"))["heapTRUE", c(1, 2, 4)]
}
# HEAP <- x %% 10 == 0
# heap_check(Z[, 1], x, CUT, min(h), HEAP); heap_check(y, x, CUT, min(h), HEAP)
# rd_lqr(y[!HEAP], x[!HEAP], c = CUT)
# 6d. Donut hole: drop cutoff-adjacent observations and WIDEN the bandwidth by the donut radius
#     (Abadie et al. 2026, p. 26). Run it when manipulation or a heap sits at the cutoff.
RADIUS <- 1                   # tune to the score's granularity and justify it
donut <- abs(x - CUT) > RADIUS
rd_lqr(y[donut], x[donut], c = CUT, h = h + RADIUS)
# 6e. Bandwidth sensitivity: instability at or below the default h is the warning sign;
#     degradation far above it is expected by construction. Above h the quadratic loses bias
#     protection, so read the point estimates there and not the intervals.
do.call(rbind, lapply(c(0.5, 0.75, 1, 1.25, 1.5), function(k) rd_lqr(y, x, c = CUT, h = k * h)))

## ---- 7. Power and MDE (report with any null result) ------------------------
# R functions are rdpower()/rdsampsi()/rdmde(); rdpow is the Stata name.
# data = two columns, outcome then running variable.
# h and b = h match the default estimate; the rdpower default would describe the local linear test.
pow <- rdpower(data = cbind(y, x), cutoff = CUT, tau = 5, h = h, b = h)   # tau in outcome units
summary(pow)
# MDE at 80 percent power for a two-sided 5 percent test of the default estimate. Do not call
# rdmde(h = h, b = h): in rdpower 3.0 its solver can loop forever (15 of 120 simulated samples).
mde <- (qnorm(.975) + qnorm(.8)) * fit$se
mde
# Ex-ante design: rdsampsi(data = cbind(y, x), cutoff = CUT, tau = 5)

## ---- 8. Multiple cutoffs (tiered programs) ----------------------------------
# library(rdmulti)
# cvec <- df$tier_cutoff                       # observation-level cutoff values
# rdmc(Y = y, X = x, C = cvec)                 # per-cutoff + pooled estimands

## ---- Session ----------------------------------------------------------------
# Pins: see the package index in references/details.md.
sessionInfo()
