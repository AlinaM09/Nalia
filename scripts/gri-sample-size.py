#!/usr/bin/env python3
"""GRI planning scenarios, no participant data, normal approximations only."""
from math import ceil, sqrt
from statistics import NormalDist

Z = NormalDist().inv_cdf

def tost_n(sd, margin, power=.80, alpha=.05):
    """Balanced parallel TOST, true difference zero, known common variance."""
    return ceil(2 * sd**2 * (Z(1-alpha)+Z((1+power)/2))**2 / margin**2)

def ancova_n(sd, delta, rho, power=.80, alpha=.05):
    """Balanced ANCOVA, normal approximation, baseline adjustment."""
    return ceil(2 * sd**2 * (1-rho**2) * (Z(1-alpha/2)+Z(power))**2 / delta**2)

def recruit(n, loss=.10):
    return 2*ceil(n/(1-loss))

def wilson_half(n, p=.5):
    z=Z(.975)
    return z*sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+z*z/n)

def main():
    print("DEMO planning assumptions only; no empirical results")
    print("TOST: SD, margin, n per form, total recruitment")
    for sd in (1,1.5,2):
        for margin in (.5,.75):
            n=tost_n(sd,margin)
            print(sd,margin,n,recruit(n))
    print("ANCOVA: SD=1.5; delta, rho, n per arm, total recruitment")
    for delta in (.5,.75,1):
        for rho in (0,.5,.7):
            n=ancova_n(1.5,delta,rho)
            print(delta,rho,n,recruit(n))
    for p in (.8,.9):
        n=ancova_n(1.5,.75,.5,p)
        print("ANCOVA power",p,n,recruit(n))
    for n in (30,40):
        print("Wilson half-width",n,round(wilson_half(n),3))

if __name__=="__main__":
    assert tost_n(1.5,.5)==155
    assert ancova_n(1.5,.75,.5)==48
    assert ancova_n(1.5,.75,.5,.9)==64
    assert recruit(48)==108
    main()
