# Private, conditional categorical factor analysis. No real data in GitHub or demo.
# Usage: Rscript nalia_factor_analysis.R efa input.csv output-dir factors independent
# Usage: Rscript nalia_factor_analysis.R cfa input.csv output-dir model.txt independent-confirmation
args <- commandArgs(trailingOnly=TRUE)
if(length(args)!=5L || !args[1] %in% c("efa","cfa")) stop("Specify mode, private CSV, new output directory, factors/model and independence declaration.")
mode <- args[1]
if(args[5] != if(mode=="efa") "independent" else "independent-confirmation") stop("Independent observations required; CFA requires independent confirmation sample.")
filearg <- grep("^--file=",commandArgs(),value=TRUE)
root <- normalizePath(file.path(dirname(sub("^--file=","",filearg[1])),".."),mustWork=TRUE)
outside <- function(p) { p<-normalizePath(p,mustWork=TRUE); if(p==root || startsWith(p,paste0(root,"/"))) stop("Private files must be outside repository.");p }
src<-outside(args[2])
dest<-file.path(outside(dirname(args[3])),basename(args[3]))
if(file.exists(dest)) stop("Output directory must not exist.")
if(file.info(src)$size>1e7) stop("Input exceeds size limit.")
d<-read.csv(src,check.names=FALSE,colClasses="character",na.strings=NULL)
if(anyDuplicated(names(d)) || any(!grepl("^[A-Za-z][A-Za-z0-9_]*$",names(d)))) stop("Use unique syntactically valid item IDs.")
if(ncol(d)<3 || ncol(d)>100 || nrow(d)<max(100,10*ncol(d))) stop("Conservative numerical screen not met; sample-size justification is still required.")
if(anyNA(d) || any(!as.matrix(d)%in%c("0","1"))) stop("Complete binary item matrix only, no respondent IDs.")
d[]<-lapply(d,as.integer)
if(any(vapply(d,function(x)min(sum(x),length(x)-sum(x))<10,logical(1)))) stop("Constant/sparse items.")
for(i in seq_len(ncol(d)-1L)) for(j in (i+1L):ncol(d)) if(any(table(factor(d[[i]],levels=0:1),factor(d[[j]],levels=0:1))==0)) stop("Zero bivariate cell; review data before factor analysis.")
if(!requireNamespace("psych",quietly=TRUE)) stop("Install psych from trusted CRAN repository.")
R<-psych::tetrachoric(d,correct=0,smooth=FALSE)$rho
if(any(!is.finite(R)) || min(eigen(R,symmetric=TRUE,only.values=TRUE)$values)<=1e-8) stop("Tetrachoric matrix not positive definite; no silent smoothing.")
options(mc.cores=1)
set.seed(20261212)
if(mode=="efa"){
 f<-suppressWarnings(as.integer(args[4]))
 if(is.na(f)||as.character(f)!=args[4]||f<1||f>=ncol(d)||((ncol(d)-f)^2-ncol(d)-f)/2<1) stop("Specify an identified, overidentified candidate factor count.")
 pa<-psych::fa.parallel(d,cor="tet",fa="fa",fm="minres",n.iter=100,quant=.95,plot=FALSE,correct=.5)
 fit<-psych::fa(R,nfactors=f,n.obs=nrow(d),fm="minres",rotate=if(f==1)"none" else "oblimin")
 result<-list(mode=mode,n=nrow(d),items=names(d),tetrachoric=R,parallel_factors=pa$nfact,requested_factors=f,loadings=unclass(fit$loadings),uniqueness=fit$uniquenesses,phi=fit$Phi,df=fit$dof,parallel_correction=.5)
} else {
 if(!requireNamespace("lavaan",quietly=TRUE)) stop("Install lavaan from trusted CRAN repository.")
 model_path<-outside(args[4])
 model<-paste(readLines(model_path,warn=FALSE),collapse="\n")
 if(!nzchar(trimws(model))) stop("Prespecified measurement model required.")
 fit<-lavaan::cfa(model,data=d,ordered=names(d),estimator="WLSMV",std.lv=TRUE)
 if(!lavaan::lavInspect(fit,"converged")||!lavaan::lavInspect(fit,"post.check")||lavaan::fitMeasures(fit,"df")<=0) stop("Nonconvergent, inadmissible or non-overidentified CFA.")
 result<-list(mode=mode,n=nrow(d),items=names(d),model=model,fit= lavaan::fitMeasures(fit,c("chisq.scaled","df.scaled","pvalue.scaled","cfi.scaled","tli.scaled","rmsea.scaled","srmr")),parameters=lavaan::parameterEstimates(fit,standardized=TRUE))
}
result$caution<-"Conditional exploratory/confirmatory output; no automatic validity decision. Review sample size, model, warnings, residuals, fit and independence. EFA and CFA require distinct evidence."
result$session<-capture.output(sessionInfo())
Sys.umask("077")
if(!dir.create(dest,mode="0700")) stop("Cannot create private output.")
saveRDS(result,file.path(dest,"factor-report.rds"))
writeLines(capture.output(str(result,max.level=3)),file.path(dest,"summary.txt"))
if(mode=="efa")write.csv(result$loadings,file.path(dest,"loadings.csv"))
if(mode=="cfa")write.csv(result$parameters,file.path(dest,"parameters.csv"),row.names=FALSE)

# Machine-readable aggregate output for the authenticated browser bridge.
if(requireNamespace("jsonlite",quietly=TRUE)){
 browser<-if(mode=="efa") list(mode=mode,n=result$n,items=result$items,parallel_factors=result$parallel_factors,requested_factors=result$requested_factors,loadings=unclass(result$loadings),uniqueness=result$uniqueness,phi=result$phi,df=result$df,parallel_correction=result$parallel_correction) else list(mode=mode,n=result$n,items=result$items,model=result$model,fit=as.list(result$fit),parameters=result$parameters)
 browser$caution<-result$caution
 browser$session<-result$session
 jsonlite::write_json(browser,file.path(dest,"browser-report.json"),auto_unbox=TRUE,na="null",null="null",digits=12)
}
