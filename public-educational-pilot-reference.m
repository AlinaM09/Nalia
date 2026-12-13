% NALIA synthetic reference only. Run: octave public-educational-pilot-reference.m
1;
function out = calc(t,p,f,e,se,sp)
  vals=[t,p,f,se,sp];
  assert(all(isfinite(vals)) && all(vals>=0) && all(vals<=1));
  switch e
    case "none", a=1; b=1;
    case "positive", a=se; b=1-sp;
    case "negative", a=1-se; b=sp;
    otherwise, error("Invalid evidence");
  endswitch
  d=t*a+(1-t)*b;
  if d==0, out=[NaN,NaN,NaN]; return; endif
  post=t*a/d;
  out=[post,post*p,post*p*f];
endfunction
expected=[.5,.15,.06;.9,.27,.108;.1,.03,.012];
actual=[calc(.5,.3,.4,"none",.9,.9);calc(.5,.3,.4,"positive",.9,.9);calc(.5,.3,.4,"negative",.9,.9)];
assert(max(abs(actual(:)-expected(:)))<1e-12);
assert(all(isnan(calc(.5,.3,.4,"positive",0,1))));
disp(actual);
