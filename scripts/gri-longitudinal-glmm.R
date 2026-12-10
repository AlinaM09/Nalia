#!/usr/bin/env Rscript
# NALIA GRI: reproducible secondary item-level GLMM. DEMO only.
# Usage: Rscript scripts/gri-longitudinal-glmm.R NALIA_GRI_DEMO_long.csv output_directory [--cohort]
args <- commandArgs(trailingOnly=TRUE)
if (!(length(args) %in% 2:3) || (length(args)==3 && args[3]!="--cohort"))
  stop("Usage: Rscript scripts/gri-longitudinal-glmm.R input.csv output_dir [--cohort]")
if (!requireNamespace("lme4", quietly=TRUE)) stop("Install lme4 in an approved local R environment.")
adjust_cohort <- length(args)==3
source("scripts/gri-validate.R")
d <- validate_gri(args[1])
domains <- c("dominant","recessive","penetrance","susceptibility","uncertainty","pgt","joint")
d$correct <- as.integer(d$correct)
d$id <- factor(d$id); d$arm <- factor(d$arm,levels=c("text","interactive"))
d$phase <- factor(d$phase,levels=c("pre","post")); d$form <- factor(d$form,levels=c("A","B"))
d$domain <- factor(d$domain,levels=domains); d$cohort <- factor(d$cohort)
n <- nlevels(d$id)
if (n<12 || any(table(unique(d[c("id","arm")])$arm)<2)) stop("Insufficient independent sessions; minimum numerical gate is not a power criterion")
if (any(table(d$arm,d$phase,d$correct)==0)) stop("Empty arm/phase/outcome cell; possible separation")
rhs <- "arm * phase + form + domain"
if (adjust_cohort && nlevels(d$cohort)>1) rhs <- paste(rhs,"+ cohort")
fixed <- as.formula(paste("correct ~",rhs))
X <- model.matrix(fixed,d)
if (qr(X)$rank!=ncol(X) || n<=ncol(X)) stop("Fixed effects not identifiable or too few sessions")
formula <- as.formula(paste("correct ~",rhs,"+ (1|id)"))
warnings_seen <- character()
fit <- withCallingHandlers(lme4::glmer(formula,data=d,family=binomial(link="logit"),nAGQ=9,
  control=lme4::glmerControl(optimizer="bobyqa",optCtrl=list(maxfun=200000),check.rankX="stop.deficient")),
  warning=function(w){warnings_seen <<- c(warnings_seen,conditionMessage(w));invokeRestart("muffleWarning")})
conv <- fit@optinfo$conv
singular <- lme4::isSingular(fit,tol=1e-4)
messages <- unlist(conv$lme4$messages)
ok <- !singular && length(messages)==0 && length(warnings_seen)==0 && isTRUE(conv$opt==0)
co <- summary(fit)$coefficients
if (any(!is.finite(co)) || any(abs(co[,1])>15) || any(co[,2]>10)) ok <- FALSE
out <- args[2]
if (dir.exists(out) || file.exists(out)) stop("Output directory must not already exist")
dir.create(out,recursive=TRUE,showWarnings=FALSE)
if (!dir.exists(out)) stop("Cannot create output directory")
writeLines(c("DEMO ONLY — no empirical validation",paste("formula:",deparse(formula)),
  paste("sessions:",n),paste("item_rows:",nrow(d)),paste("nAGQ:",9),paste("singular:",singular),
  paste("inference_reportable:",ok),paste("optimizer_code:",conv$opt),paste("messages:",paste(messages,collapse="; ")),
  paste("warnings:",paste(warnings_seen,collapse="; ")),paste("logLik:",as.numeric(logLik(fit))),
  paste("random_intercept_variance:",as.numeric(lme4::VarCorr(fit)$id[1,1])),
  "Wald normal CI; unadjusted secondary p-values. Complete exported sessions only.",
  "No automatic fallback; inspect separation, singularity, model fit and multiplicity."),
  file.path(out,"diagnostics.txt"))
writeLines(capture.output(sessionInfo()),file.path(out,"session-info.txt"))
if (!ok) stop("Inference withheld: inspect diagnostics.txt (singularity/convergence/instability).")
tab <- data.frame(term=rownames(co),estimate=co[,1],se=co[,2],OR=exp(co[,1]),
  OR_low95=exp(co[,1]-qnorm(.975)*co[,2]),OR_high95=exp(co[,1]+qnorm(.975)*co[,2]),
  p_unadjusted=co[,4],row.names=NULL)
write.csv(tab,file.path(out,"coefficients.csv"),row.names=FALSE)
write.csv(tab[tab$term=="arminteractive:phasepost",,drop=FALSE],file.path(out,"primary_interaction_secondary.csv"),row.names=FALSE)
