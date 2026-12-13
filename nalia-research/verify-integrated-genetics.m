% NALIA independent reference; GNU Octave, no packages.
% Run: octave --quiet verify-integrated-genetics.m
1;
function p = cross_ref(a,b)
 p=zeros(1,3);
 for x=0:1
  for y=0:1
   px=(a/2)^x*(1-a/2)^(1-x);
   py=(b/2)^y*(1-b/2)^(1-y);
   p(x+y+1)+=px*py;
  endfor
 endfor
endfunction
function m = posterior_ref(t,q,status=NaN(1,8),age=NaN(1,8),risk=[])
 h=[(1-q)^2,2*q*(1-q),q^2];m=zeros(8,3);z=0;
 for n=0:6560
  g=dec2base(n,3,8)-'0';
  if any(!isnan(t) & g!=t), continue; endif
  p5=cross_ref(g(1),g(2));p6=cross_ref(g(3),g(4));p7=cross_ref(g(5),g(6));
  w=prod(h(g(1:4)+1))*p5(g(5)+1)*p6(g(6)+1)*p7(g(7)+1)*p7(g(8)+1);
  if !isempty(risk)
   for j=find(!isnan(status))
    assert(isfinite(age(j)) && age(j)>=0 && age(j)<=120);
    f=risk(g(j)+1)*min(1,(age(j)/80)^3);
    if status(j)==1, w*=f; else w*=1-f; endif
   endfor
  endif
  z+=w;
  for j=1:8, m(j,g(j)+1)+=w; endfor
 endfor
 assert(z>0);m=m/z;
endfunction
assert(max(abs(cross_ref(1,1)-[.25,.5,.25]))<1e-12);
t=NaN(1,8);m=posterior_ref(t,.1);assert(max(abs(m(7,:)-[.81,.18,.01]))<1e-10);
t(5:6)=[1,0];m=posterior_ref(t,.1);assert(max(abs(m(7,:)-[.5,.5,0]))<1e-10);
assert(abs((.01*.5)/(.01*.5+.99*.5)-.01)<1e-12);
rand("seed",20261213);total=0;
for a=0:2
 for b=0:2
  n=11111+(a==2 && b==2); total+=n;p=cross_ref(a,b);
  g=(rand(n,1)<a/2)+(rand(n,1)<b/2);
  obs=[sum(g==0),sum(g==1),sum(g==2)]/n;
  assert(all(abs(obs-p)<=5*sqrt(p.*(1-p)/n)+1e-12));
  disp([a,b,p,obs]);
 endfor
endfor
assert(total==100000);
disp("PASS: 100000 synthetic offspring; deterministic fixtures.");

% Full-pedigree synthetic phenotype and impossible-evidence fixtures.
t=NaN(1,8);status=NaN(1,8);age=NaN(1,8);risk=[.05,.3,.6];
status(7)=1;age(7)=80;w=[.81,.18,.01].*risk;
m=posterior_ref(t,.1,status,age,risk);assert(max(abs(m(7,:)-w/sum(w)))<1e-10);
status(7)=0;age(7)=40;w=[.81,.18,.01].*(1-risk/8);
m=posterior_ref(t,.1,status,age,risk);assert(max(abs(m(7,:)-w/sum(w)))<1e-10);
for q=[0,1e-8,.001,.1,.5,.99999999,1]
 m=posterior_ref(t,q);assert(max(abs(sum(m,2)-1))<1e-10);assert(max(abs(m(:,3)-q*q))<1e-10);
endfor
t(5:7)=[0,0,1];rejected=false;
try
 posterior_ref(t,.1);
catch
 rejected=true;
end_try_catch
assert(rejected);
child=cross_ref(1,1);target=child(3);res=(1-.99)*target/((1-.99)*target+.99*(1-target));
assert(abs(res-.0025/.745)<1e-12);
disp("PASS: phenotype, rare priors, incompatible evidence and recessive PGT fixtures.");
disp(version());
