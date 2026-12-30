# RDD analysis template. Sections 1-7 ran end to end on simulated data on 2026-10-08 under
# R 4.6.1, rdrobust 4.1.1, rddensity 3.0, rdlocrand 3.0, and rdpower 3.0 (section 8, the only
# rdmulti section, is commented out and was not run). The raw bin-means plot in section 1 and
# fit_q in section 2 were added and run under the same versions on 2026-12-30. Version pins, release dates, and the API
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
# Discrete scores (roughly <= 30 distinct values): no binning, plot mass-point means,
# and lead with the local-randomization branch (section 5).
length(unique(x))

## ---- 2. Sharp estimation (continuity framework) ----------------------------
# Consensus recipe: local linear (p=1 default), triangular kernel (default),
# MSE-optimal bandwidth (bwselect="mserd" default), robust bias-corrected CIs.
fit <- rdrobust(y, x, c = CUT)
summary(fit, all = TRUE)          # Conventional + Bias-Corrected + Robust rows
# The Robust row is NOT the HC-robust standard error from lm() or feols(vcov = "hc1"). It
# recenters the estimate on the bias-corrected value and widens the interval by the variance of
# the bias estimate itself. Never describe the two as the same thing in a table note.

# With covariates (precision only; the point estimate should barely move):
fit_cov <- rdrobust(y, x, c = CUT, covs = Z)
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
# fit_cl <- rdrobust(y, x, c = CUT, cluster = df$cluster, vce = "cr3")
# Robustness variants: p = 2, uniform kernel, CE-optimal bandwidth:
fit_p2 <- rdrobust(y, x, c = CUT, p = 2)
fit_ce <- rdrobust(y, x, c = CUT, bwselect = "cerrd")
# Named check from Abadie et al. (2026, p. 8, and footnote 4 on p. 10): local quadratic at the
# bandwidth that is MSE-optimal for the LINEAR fit. Read the Conventional row. fit_p2 above selects
# its own bandwidth, so it is a different estimator. They use a uniform kernel in the enlistment
# and scholarship applications (pp. 17, 28, 36); this keeps the triangular default so that only
# the polynomial order changes against `fit`.
fit_q <- rdrobust(y, x, c = CUT, p = 2, h = fit$bws["h", ])
summary(fit_q, all = TRUE)

## ---- 3. Fuzzy estimation and diagnostics -----------------------------------
fzy <- rdrobust(y, x, c = CUT, fuzzy = d)
summary(fzy, all = TRUE)          # prints a first-stage block before the ratio
# First stage as its own sharp RD at the SAME bandwidths (CKT 2023 pattern):
h <- fzy$bws["h", ]; b <- fzy$bws["b", ]          # c(left, right); named, so msetwo works too
fs <- rdrobust(d, x, c = CUT, h = h, b = b)
summary(fs)
# Weak-instrument check INSIDE the bandwidth, never full-sample. The package
# reports no F; the native strength measure is the first-stage z (fs output),
# z^2 ~ F for one instrument. The manual kernel-weighted F below is OUR addition,
# not from the guides. It uses an HC1 variance, since a weighted lm() t is homoskedastic:
hl <- h[["left"]]; hr <- h[["right"]]
inb <- (x < CUT & x >= CUT - hl) | (x >= CUT & x <= CUT + hr)
wgt <- ifelse(x >= CUT, pmax(0, 1 - (x - CUT) / hr), pmax(0, 1 - (CUT - x) / hl))  # triangular
fs_lm <- lm(d ~ I(x >= CUT) * I(x - CUT), weights = wgt, subset = inb)
fs_t  <- lmtest::coeftest(fs_lm, vcov = sandwich::vcovHC(fs_lm, type = "HC1"))
fs_F  <- fs_t["I(x >= CUT)TRUE", "t value"]^2      # one instrument: F = t^2
fs_F
# ITT effects on take-up and outcome are reported ALONGSIDE the fuzzy ratio, always.

## ---- 4. Manipulation testing -----------------------------------------------
# Density test (jackknife vce per the applied guide) + built-in binomial table
# (bino = TRUE default in rddensity 3.0; binoP = 0.5 null, 10 nested windows).
mtest <- rddensity(X = x, c = CUT)   # vce = "jackknife" is the default
summary(mtest)
rdplotdensity(mtest, X = x)
# Manual binomial route on the chosen local-randomization window (guide's pattern):
# binom.test(sum(x >= CUT & inwin), sum(inwin), 1/2)
# Keep windows narrow: a trending density fails the constant-probability null
# mechanically, which is not evidence of sorting.

## ---- 5. Local randomization branch -----------------------------------------
# Window by nested covariate balance: loose threshold level = 0.15 (default),
# minimum ~10 obs per side, no multiplicity correction (over-rejection only
# shrinks the window). R = running variable, X = covariate matrix.
w <- rdwinselect(R = x, X = Z, cutoff = CUT, reps = 1000, seed = 50)
# Fisherian inference in the selected window (exact under the sharp null):
ri <- rdrandinf(Y = y, R = x, cutoff = CUT, wl = w$w_left, wr = w$w_right,
                reps = 1000, seed = 50)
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
  print(summary(rdrobust(Z[, j], x, c = CUT)))
}
# 6b. Placebo cutoffs: one side of the true cutoff at a time, so real treatment
#     effects cannot contaminate the placebo. The +/-50 offset is scaled to the
#     CUT = 350 example; adapt it to your score's scale.
summary(rdrobust(y[x >= CUT], x[x >= CUT], c = CUT + 50))
summary(rdrobust(y[x < CUT],  x[x < CUT],  c = CUT - 50))
# 6c. Donut hole: drop cutoff-adjacent observations, KEEP the original bandwidths.
donut <- abs(x - CUT) > 1     # tune the radius to the score's granularity
summary(rdrobust(y[donut], x[donut], c = CUT, h = fit$bws["h", ], b = fit$bws["b", ]))
# 6d. Bandwidth sensitivity: instability at or below the MSE-optimal h is the
#     warning sign; degradation far above it is expected by construction.
#     Scale b with h so rho = b/h stays at the main fit's value; passing h alone
#     sets b = h (rho = 1) and mixes a bandwidth change with a rho change.
for (k in c(0.75, 1, 1.25, 1.5)) {
  print(summary(rdrobust(y, x, c = CUT, h = k * fit$bws["h", ], b = k * fit$bws["b", ])))
}

## ---- 7. Power and MDE (report with any null result) ------------------------
# R functions are rdpower()/rdsampsi()/rdmde(); rdpow is the Stata name.
# data = two columns, outcome then running variable.
pow <- rdpower(data = cbind(y, x), cutoff = CUT, tau = 5)   # tau in outcome units
# Ex-ante design: rdsampsi(data = cbind(y, x), cutoff = CUT, tau = 5)

## ---- 8. Multiple cutoffs (tiered programs) ----------------------------------
# library(rdmulti)
# cvec <- df$tier_cutoff                       # observation-level cutoff values
# rdmc(Y = y, X = x, C = cvec)                 # per-cutoff + pooled estimands

## ---- Session ----------------------------------------------------------------
# Pins: see the package index in references/details.md.
sessionInfo()
