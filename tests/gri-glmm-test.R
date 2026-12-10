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
# Reject duplicate rows and inconsistent score/answer.
bad <- file.path(out,"bad.csv")
write.csv(rbind(rows,rows[1,]),bad,row.names=FALSE)
stopifnot(run(bad,file.path(out,"bad-fit"))!=0)
rows$correct[1] <- 1-rows$correct[1]
write.csv(rows,bad,row.names=FALSE)
stopifnot(run(bad,file.path(out,"bad-fit2"))!=0)
cat("PASS: synthetic GLMM fit, cohort sensitivity, interaction export, malformed-session rejection\n")
unlink(out,recursive=TRUE)
