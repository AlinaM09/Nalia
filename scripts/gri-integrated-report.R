#!/usr/bin/env Rscript
# NALIA GRI integrated demonstration report. Run from repository root.
# Usage: Rscript scripts/gri-integrated-report.R validated_long.csv new_output_dir [--cohort]
args <- commandArgs(trailingOnly=TRUE)
if (!(length(args) %in% 2:3) || (length(args)==3 && args[3]!="--cohort")) stop("Usage: Rscript scripts/gri-integrated-report.R input.csv output_dir [--cohort]")
source("scripts/gri-validate.R")
d <- validate_gri(args[1])
out <- args[2]
if (file.exists(out) || dir.exists(out)) stop("Output directory must not already exist")
if (!dir.create(out,recursive=TRUE)) stop("Cannot create output directory")
adjust <- length(args)==3
for (nm in c("correct","confidence_pct","response_ms","training_ms","training_actions","pre_score","post_score")) d[[nm]] <- as.numeric(d[[nm]])
med <- function(x) if(length(x)) median(x) else NA_real_
mean_or_na <- function(x) if(length(x)) mean(x) else NA_real_
s <- do.call(rbind,lapply(split(d,d$id),function(v){
  p <- v[v$phase=="pre",]; q <- v[v$phase=="post",]
  bp <- function(w) mean((w$confidence_pct/100-w$correct)^2)
  gap <- function(w) mean(w$confidence_pct/100-w$correct)
  data.frame(id=v$id[1],arm=v$arm[1],form_order=v$form_order[1],cohort=v$cohort[1],
    pre=v$pre_score[1],post=v$post_score[1],brier_pre=bp(p),brier_post=bp(q),
    confidence_gap_pre=gap(p),confidence_gap_post=gap(q),
    median_pre_ms=med(p$response_ms[p$response_ms>0]),median_post_ms=med(q$response_ms[q$response_ms>0]),
    zero_pre=sum(p$response_ms==0),zero_post=sum(q$response_ms==0),
    training_ms=v$training_ms[1],training_actions=v$training_actions[1])
}))
rownames(s)<-NULL
s$arm <- factor(s$arm,levels=c("text","interactive"))
s$form_order <- factor(s$form_order,levels=c("AB","BA"))
s$cohort <- factor(s$cohort)
write.csv(s,file.path(out,"sessions.csv"),row.names=FALSE,na="")
# Same estimand and t/HC3 convention as browser ANCOVA. All model failures are explicit.
fit_hc3 <- function(dat,formula,endpoint,term="arminteractive"){
  tryCatch({
    m <- lm(formula,dat,na.action=na.fail)
    x <- model.matrix(m); p <- ncol(x); n <- nrow(x); df <- df.residual(m)
    if(df<2 || m$rank!=p || min(table(dat$arm))<2) stop("Insufficient independent sessions or rank deficiency")
    h <- hatvalues(m); e <- residuals(m)
    if(any(h>=1-1e-10)||sum(e^2)<=1e-20) stop("Unit leverage or zero residual variance")
    q <- qr(x); inv <- chol2inv(qr.R(q)); pivot <- q$pivot
    if(!identical(pivot,seq_len(p))) { tmp<-inv; inv[pivot,pivot]<-tmp }
    v <- inv %*% crossprod(x,x*(e/(1-h))^2) %*% inv
    if(!term %in% names(coef(m))) stop("Requested term absent")
    b <- unname(coef(m)[term]); se <- sqrt(v[match(term,names(coef(m))),match(term,names(coef(m)))])
    if(!is.finite(se)||se<=1e-12) stop("HC3 standard error undefined")
    c95<-qt(.975,df)
    data.frame(endpoint,term,n,df,estimate=b,se_hc3=se,low95=b-c95*se,high95=b+c95*se,
      p_raw=2*pt(-abs(b/se),df),r2=summary(m)$r.squared,rmse=sigma(m),max_leverage=max(h),status="estimated",detail="")
  },error=function(e) data.frame(endpoint,term,n=nrow(dat),df=NA_real_,estimate=NA_real_,se_hc3=NA_real_,low95=NA_real_,
    high95=NA_real_,p_raw=NA_real_,r2=NA_real_,rmse=NA_real_,max_leverage=NA_real_,status="not_estimable",detail=conditionMessage(e)))
}
co <- if(adjust && nlevels(s$cohort)>1) " + cohort" else ""
f <- function(x) as.formula(paste0(x,co))
primary <- fit_hc3(s,f("post ~ arm + pre + form_order"),"score_ANCOVA")
brier <- fit_hc3(s,f("brier_post ~ arm + brier_pre + form_order"),"Brier_ANCOVA")
s$change <- s$post-s$pre
sens <- rbind(fit_hc3(s,change~arm,"unadjusted_change"),
  fit_hc3(s,post~arm+pre+form_order,"score_no_cohort"))
if(nlevels(s$cohort)>1) sens<-rbind(sens,fit_hc3(s,post~arm+pre+form_order+cohort,"score_with_cohort"))
# Exploratory response-time model: one median per participant/phase, no pseudoreplication.
rt <- s[is.finite(s$median_pre_ms)&is.finite(s$median_post_ms),]
rt$log_pre <- log(rt$median_pre_ms);rt$log_post <- log(rt$median_post_ms)
timefit<-fit_hc3(rt,f("log_post ~ arm + log_pre + form_order"),"log_median_time_exploratory")
timefit$ratio<-exp(timefit$estimate);timefit$ratio_low95<-exp(timefit$low95);timefit$ratio_high95<-exp(timefit$high95)
write.csv(rbind(primary,brier),file.path(out,"ancova.csv"),row.names=FALSE,na="")
write.csv(sens,file.path(out,"sensitivity.csv"),row.names=FALSE,na="")
write.csv(timefit,file.path(out,"time_exploratory.csv"),row.names=FALSE,na="")
describe <- function(x) {x<-x[is.finite(x)];if(!length(x))return(c(n=0,median=NA,q1=NA,q3=NA));c(n=length(x),median=median(x),q1=unname(quantile(x,.25)),q3=unname(quantile(x,.75)))}
timing <- do.call(rbind,lapply(levels(s$arm),function(a){
  z<-s[s$arm==a,]; do.call(rbind,lapply(c("median_pre_ms","median_post_ms","training_ms","training_actions"),function(nm){
    as.data.frame(as.list(c(list(arm=a,measure=nm),as.list(describe(z[[nm]])),list(zero_item_times=sum(z$zero_pre+z$zero_post),n_sessions=nrow(z)))))
  }))
}))
write.csv(timing,file.path(out,"timing_descriptive.csv"),row.names=FALSE,na="")
# Fixed 11 probability bins, separated by arm and phase, descriptive only.
cal <- aggregate(correct~arm+phase+confidence_pct,data=d,FUN=mean)
names(cal)[4]<-"observed_accuracy"
counts<-aggregate(correct~arm+phase+confidence_pct,data=d,FUN=length)
names(counts)[4]<-"n_item_responses"
cal<-merge(cal,counts,by=c("arm","phase","confidence_pct"))
write.csv(cal,file.path(out,"calibration_descriptive.csv"),row.names=FALSE)
# Refit GLMM on the exact same input; do not combine independently imported p-values.
glmm_dir<-file.path(out,"glmm")
status<-tryCatch(system2("Rscript",c("scripts/gri-longitudinal-glmm.R",shQuote(args[1]),shQuote(glmm_dir),if(adjust)"--cohort" else NULL),stdout=TRUE,stderr=TRUE),error=function(e)structure(conditionMessage(e),status=1L))
writeLines(as.character(status),file.path(out,"glmm-run.log"))
glmm_ok<-is.null(attr(status,"status")) && file.exists(file.path(glmm_dir,"primary_interaction_secondary.csv"))
g<-if(glmm_ok) read.csv(file.path(glmm_dir,"primary_interaction_secondary.csv")) else NULL
# Fixed family of two secondary hypotheses. Retain family size if one fails;
# no adjusted inference for unavailable endpoint, no substitution or selective removal.
raw<-c(brier$p_raw,if(glmm_ok&&nrow(g)==1)g$p_unadjusted[1] else NA_real_)
q<-rep(NA_real_,2); avail<-is.finite(raw)&raw>=0&raw<=1
if(any(avail))q[avail]<-p.adjust(raw[avail],method="BH",n=2)
family<-data.frame(hypothesis=c("H2_Brier_ANCOVA","H3_GLMM_arm_phase"),p_raw=raw,q_BH=q,
  family_size=2,status=ifelse(avail,"estimated","not_estimable"))
write.csv(family,file.path(out,"secondary_BH.csv"),row.names=FALSE,na="")
writeLines(c("NALIA GRI INTEGRATED REPORT — SYNTHETIC DEMO ONLY",paste("version: GRI-0.1.3-demo"),
  paste("input_md5:",unname(tools::md5sum(args[1]))),paste("sessions:",nrow(s)),paste("item_rows:",nrow(d)),
  paste("cohort_adjustment_requested:",adjust),paste("primary_status:",primary$status),paste("Brier_status:",brier$status),
  paste("GLMM_status:",if(glmm_ok)"estimated" else "not_estimable; inspect glmm-run.log"),
  "Primary ANCOVA p is unadjusted; secondary family H2/H3 uses BH with n=2; CIs are unadjusted.",
  "Timing is exploratory; zero item times excluded from median only, no trimming of positive times; counts reported. Training duration zero is retained.",
  "Timing ratio is an adjusted ratio of geometric means of participant-level median positive times, not item-level speed.",
  "Calibration bins are descriptive; item responses are clustered. No independent-item confidence intervals.",
  "Sensitivity estimates are not new confirmatory hypotheses; do not select models by significance.",
  "Complete exported sessions only; no ITT, recruitment or empirical validation. No real data may be uploaded to GitHub."),
  file.path(out,"README.txt"))
writeLines(capture.output(sessionInfo()),file.path(out,"session-info.txt"))
cat("Integrated DEMO report written:",out,"\n")
