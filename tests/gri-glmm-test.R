# Synthetic regression fixture only; no human data.
set.seed(20261210)
out <- tempfile("gri-glmm-")
dir.create(out)
domains <- c("dominant","recessive","penetrance","susceptibility","uncertainty","pgt","joint")
keys <- list(A=c(2,3,3,4,1,2,3),B=c(3,4,1,2,3,4,1))
rows <- do.call(rbind,lapply(1:120,function(i){
  arm <- if(i%%2==0) "interactive" else "text"
  order <- if((i%/%2)%%2==0) "AB" else "BA"
  cohort <- paste0("G",i%%3+1)
  b <- rnorm(1,0,1.1)
  z <- do.call(rbind,lapply(1:2,function(k){
    f <- substr(order,k,k); phase <- c("pre","post")[k]
    p <- plogis(-.25+b+.25*(k==2)+.55*(arm=="interactive" && k==2)+.12*(f=="B")+seq(-.6,.6,length.out=7))
    y <- rbinom(7,1,p)
    data.frame(id=sprintf("%032x",i),version="GRI-0.1.1-demo",cohort=cohort,arm=arm,
      form_order=order,pre_score=0,post_score=0,delta=0,training_ms=100,training_actions=if(arm=="text")0 else 2,
      phase=phase,form=f,item=paste0(f,1:7),domain=domains,
      answer=ifelse(y==1,keys[[f]],keys[[f]]%%4+1),correct=y,confidence_pct=80,response_ms=100)
  }))
  z$pre_score <- sum(z$correct[z$phase=="pre"]);z$post_score <- sum(z$correct[z$phase=="post"]);z$delta <- z$post_score-z$pre_score
  z
}))
csv <- file.path(out,"synthetic.csv")
write.csv(rows,csv,row.names=FALSE)
run <- function(input,output,extra="") system2("Rscript",c("scripts/gri-longitudinal-glmm.R",shQuote(input),shQuote(output),extra))
target <- file.path(out,"fit")
stopifnot(run(csv,target)==0)
tab <- read.csv(file.path(target,"coefficients.csv"))
stopifnot(nrow(tab)==11, all(is.finite(tab$estimate)), all(tab$OR>0),
          all(tab$OR_low95<tab$OR),all(tab$OR_high95>tab$OR))
effect <- read.csv(file.path(target,"primary_interaction_secondary.csv"))
stopifnot(nrow(effect)==1,effect$term=="arminteractive:phasepost",
          abs(effect$OR-exp(effect$estimate))<1e-10)
target2 <- file.path(out,"fit-cohort")
stopifnot(run(csv,target2,"--cohort")==0,nrow(read.csv(file.path(target2,"coefficients.csv")))==13)
# Integrated report on same validated fixture, with variable timing and zero-time edge cases.
rows$response_ms <- 100L + (seq_len(nrow(rows))*137L) %% 2400L
rows$response_ms[seq(1,nrow(rows),by=23)] <- 0L
rows$response_ms[rows$id==rows$id[1] & rows$phase=="pre"] <- 0L
write.csv(rows,csv,row.names=FALSE)
integrated <- file.path(out,"integrated")
stopifnot(system2("Rscript",c("scripts/gri-integrated-report.R",shQuote(csv),shQuote(integrated)))==0)
a <- read.csv(file.path(integrated,"ancova.csv"))
bh <- read.csv(file.path(integrated,"secondary_BH.csv"))
ss <- read.csv(file.path(integrated,"sessions.csv"))
tm <- read.csv(file.path(integrated,"time_exploratory.csv"))
stopifnot(nrow(ss)==120,nrow(a)==2,all(a$status=="estimated"),nrow(bh)==2,
  all(bh$status=="estimated"),all(bh$family_size==2),
  max(abs(bh$q_BH-p.adjust(bh$p_raw,"BH")))<1e-12,
  tm$n==119,tm$status=="estimated",abs(tm$ratio-exp(tm$estimate))<1e-12,
  sum(ss$zero_pre+ss$zero_post)==sum(rows$response_ms==0))
# Independent HC3 matrix reference for the primary effect.
m <- lm(post~factor(arm,levels=c("text","interactive"))+pre+factor(form_order),ss)
X <- model.matrix(m); A <- solve(crossprod(X)); V <- A%*%crossprod(X,X*(residuals(m)/(1-hatvalues(m)))^2)%*%A
stopifnot(abs(a$estimate[1]-coef(m)[2])<1e-10,abs(a$se_hc3[1]-sqrt(V[2,2]))<1e-10)
stopifnot(nrow(read.csv(file.path(integrated,"sensitivity.csv")))==3,
  nrow(read.csv(file.path(integrated,"timing_descriptive.csv")))==8)
# Calibration counts account for every item row.
stopifnot(sum(read.csv(file.path(integrated,"calibration_descriptive.csv"))$n_item_responses)==nrow(rows))
# Reject duplicate rows and inconsistent score/answer.
bad <- file.path(out,"bad.csv")
write.csv(rbind(rows,rows[1,]),bad,row.names=FALSE)
stopifnot(run(bad,file.path(out,"bad-fit"))!=0)
rows$correct[1] <- 1-rows$correct[1]
write.csv(rows,bad,row.names=FALSE)
stopifnot(run(bad,file.path(out,"bad-fit2"))!=0)
cat("PASS: synthetic GLMM fit, integrated BH/HC3/timing/calibration, sensitivity and malformed-session rejection\n")
unlink(out,recursive=TRUE)
