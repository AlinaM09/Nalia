# Shared strict validation for GRI-0.1.3-demo long exports.
validate_gri <- function(input) {
  d <- read.csv(input, colClasses="character", check.names=FALSE, na.strings=NULL)
  fields <- c("id","version","cohort","arm","form_order","pre_score","post_score","delta","training_ms","training_actions","phase","form","item","domain","answer","correct","confidence_pct","response_ms")
  domains <- c("dominant","recessive","penetrance","susceptibility","uncertainty","pgt","joint")
  keys <- list(A=c(2,3,3,4,1,2,3),B=c(3,4,1,2,3,4,1))
  if (!identical(names(d),fields) || !nrow(d) || anyNA(d)) stop("Invalid schema or empty file")
  if (any(d$version!="GRI-0.1.3-demo") || any(!grepl("^[0-9a-f]{32}$",d$id)) ||
      any(!d$cohort %in% c("G1","G2","G3")) || any(!d$arm %in% c("text","interactive")) ||
      any(!d$form_order %in% c("AB","BA"))) stop("Invalid version or category")
  check_int <- function(x,lo,hi) {
    v <- suppressWarnings(as.numeric(x))
    all(grepl("^-?[0-9]+$",x) & is.finite(v) & v>=lo & v<=hi)
  }
  for (nm in c("pre_score","post_score")) if (!check_int(d[[nm]],0,7)) stop("Invalid score")
  if (!check_int(d$delta,-7,7) || !check_int(d$answer,1,4) || !check_int(d$correct,0,1) ||
      !check_int(d$confidence_pct,0,100) || any(as.numeric(d$confidence_pct)%%10!=0)) stop("Invalid response")
  for (nm in c("training_ms","training_actions","response_ms"))
    if (!check_int(d[[nm]],0,2^53-1)) stop("Invalid time/action")
  for (id in unique(d$id)) {
    v <- d[d$id==id,]
    if (nrow(v)!=14 || any(vapply(v[fields[1:10]], function(x) length(unique(x))!=1,logical(1)))) stop("Duplicate or incomplete session")
    if (v$arm[1]=="text" && as.numeric(v$training_actions[1])!=0) stop("Invalid actions")
    if (as.numeric(v$delta[1])!=as.numeric(v$post_score[1])-as.numeric(v$pre_score[1])) stop("Invalid delta")
    for (k in 1:2) {
      phase <- c("pre","post")[k]; f <- substr(v$form_order[1],k,k)
      w <- v[v$phase==phase,]
      if (nrow(w)!=7 || !setequal(w$item,paste0(f,1:7)) || any(w$form!=f)) stop("Invalid phase or form")
      w <- w[match(paste0(f,1:7),w$item),]
      y <- as.integer(w$answer)==keys[[f]]
      if (!identical(w$domain,domains) || any(as.integer(w$correct)!=y) ||
          sum(y)!=as.integer(v[[c("pre_score","post_score")[k]]][1])) stop("Invalid domain, key or score")
    }
  }
  d
}
