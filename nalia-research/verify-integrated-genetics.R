# NALIA independent reference, R base only; synthetic data.
# Run: Rscript verify-integrated-genetics.R
cross <- function(a,b) convolve(c(1-a/2,a/2),rev(c(1-b/2,b/2)),type="open")
# Independent explicit gamete enumeration (avoid sharing implementation).
reference <- function(a,b) {
  out <- numeric(3)
  for(x in c(0,1)) for(y in c(0,1)) {
    px <- if(x==1) a/2 else 1-a/2
    py <- if(y==1) b/2 else 1-b/2
    out[x+y+1] <- out[x+y+1]+px*py
  }
  out
}
posterior <- function(tests=rep(NA_integer_,8), q=.1, status=rep(NA_integer_,8), age=rep(NA_real_,8), risk=NULL) {
  grid <- as.matrix(expand.grid(rep(list(0:2),8)))
  m <- matrix(0,8,3); z <- 0
  h <- dbinom(0:2,2,q)
  for (i in seq_len(nrow(grid))) {
    g <- grid[i,]
    if(any(!is.na(tests) & g!=tests,na.rm=TRUE)) next
    w <- prod(h[g[1:4]+1]) *
      reference(g[1],g[2])[g[5]+1] *
      reference(g[3],g[4])[g[6]+1] *
      reference(g[5],g[6])[g[7]+1] *
      reference(g[5],g[6])[g[8]+1]
    if(!is.null(risk)) for(j in which(!is.na(status))) {
      f <- risk[g[j]+1]*min(1,(age[j]/80)^3)
      w <- w * if(status[j]==1) f else 1-f
    }
    z <- z+w
    for(j in 1:8) m[j,g[j]+1] <- m[j,g[j]+1]+w
  }
  stopifnot(z>0); m/z
}
stopifnot(isTRUE(all.equal(reference(1,1),c(.25,.5,.25))))
stopifnot(isTRUE(all.equal(posterior()[7,],c(.81,.18,.01))))
t <- rep(NA_integer_,8);t[5:6] <- c(1,0)
stopifnot(isTRUE(all.equal(posterior(t)[7,],c(.5,.5,0))))
stopifnot(abs((.01*.5)/(.01*.5+.99*.5)-.01)<1e-12)
set.seed(20261213)
for(a in 0:2) for(b in 0:2) {
  n <- 11111 + as.integer(a==2 && b==2)
  p <- reference(a,b)
  x <- tabulate(rbinom(n,1,a/2)+rbinom(n,1,b/2)+1,nbins=3)/n
  stopifnot(all(abs(x-p)<=5*sqrt(p*(1-p)/n)+1e-12))
  cat(a,b,p,x,"\n")
}
cat("PASS: 100000 synthetic offspring; deterministic fixtures.\n")

# Full-pedigree synthetic phenotype and impossible-evidence fixtures.
risk <- c(.05,.3,.6)
s <- rep(NA_integer_,8); a <- rep(NA_real_,8); s[7] <- 1L; a[7] <- 80
w <- dbinom(0:2,2,.1)*risk
stopifnot(max(abs(posterior(q=.1,status=s,age=a,risk=risk)[7,]-w/sum(w)))<1e-10)
s[7]<-0L; a[7]<-40
w<-dbinom(0:2,2,.1)*(1-risk/8)
stopifnot(max(abs(posterior(q=.1,status=s,age=a,risk=risk)[7,]-w/sum(w)))<1e-10)
for(q in c(0,1e-8,.001,.1,.5,.99999999,1)) {
 m<-posterior(q=q);stopifnot(max(abs(rowSums(m)-1))<1e-10,max(abs(m[,3]-q*q))<1e-10)
}
t<-rep(NA_integer_,8);t[5:7]<-c(0L,0L,1L)
stopifnot(inherits(try(posterior(t),silent=TRUE),"try-error"))
child<-reference(1,1); target<-child[3];res<-(1-.99)*target/((1-.99)*target+.99*(1-target))
stopifnot(abs(res-.0025/.745)<1e-12)
cat("PASS: phenotype, rare priors, incompatible evidence and recessive PGT fixtures.\n")
print(R.version.string)
