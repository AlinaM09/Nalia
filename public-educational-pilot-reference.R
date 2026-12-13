# NALIA synthetic reference only. Run: Rscript public-educational-pilot-reference.R
calc <- function(t,p,f,e,se=.9,sp=.9) {
  stopifnot(all(is.finite(c(t,p,f,se,sp))), all(c(t,p,f,se,sp)>=0),all(c(t,p,f,se,sp)<=1), e %in% c("none","positive","negative"))
  a <- switch(e,none=1,positive=se,negative=1-se)
  b <- switch(e,none=1,positive=1-sp,negative=sp)
  d <- t*a+(1-t)*b
  if(d==0) return(c(posterior=NA_real_,joint=NA_real_,ivfJoint=NA_real_))
  post <- t*a/d
  c(posterior=post,joint=post*p,ivfJoint=post*p*f)
}
expected <- rbind(c(.5,.15,.06),c(.9,.27,.108),c(.1,.03,.012))
actual <- t(sapply(c("none","positive","negative"),function(e)calc(.5,.3,.4,e)))
stopifnot(max(abs(actual-expected))<1e-12, all(is.na(calc(.5,.3,.4,"positive",0,1))))
print(actual)
