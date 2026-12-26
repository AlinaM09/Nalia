"""Exploratory research methods. No clinical or biological inference engine."""
from __future__ import annotations
import csv, io, math, hashlib, statistics
from bisect import bisect_left
from collections import defaultdict
from itertools import combinations

VERSION = "0.2.0"
MAX_CHARS = 8_000_000
MAX_SIGNAL_ROWS = 200_000
MAX_PANEL_ROWS = 2_000
MARKERS = {"ros_au": 1, "atp_au": -1, "alpha_syn_au": 1}
FIELDS = ("unit_id", "condition", "time_h", "firing_hz", *MARKERS)

def provenance(meta: dict, raw: str):
    keys = ("source", "species", "biological_level", "protocol", "kind")
    if any(not isinstance(meta.get(k), str) or not meta[k].strip() for k in keys):
        raise ValueError("Completați sursa, specia, nivelul biologic, protocolul și tipul datelor.")
    if meta["kind"] not in ("synthetic", "experimental"):
        raise ValueError("Tipul datelor trebuie declarat explicit.")
    if any(len(meta[k]) > 300 for k in keys):
        raise ValueError("Metadatele nu pot depăși 300 de caractere pe câmp.")
    return {**{k:meta[k].strip() for k in keys},
            "source_verified": False, "sha256_csv": hashlib.sha256(raw.encode()).hexdigest(),
            "engine_version": VERSION}

def rows(raw, required, limit):
    if not isinstance(raw, str) or len(raw)>MAX_CHARS:
        raise ValueError("Fișierul CSV depășește limita de 8 milioane de caractere.")
    stream=csv.DictReader(io.StringIO(raw.lstrip("\ufeff")))
    if not stream.fieldnames or len(set(stream.fieldnames)) != len(stream.fieldnames) or not set(required).issubset(stream.fieldnames):
        raise ValueError("Coloane CSV obligatorii: "+", ".join(required))
    result=[]
    for i, row in enumerate(stream,2):
        if i > limit+1: raise ValueError(f"Limită: {limit} rânduri.")
        if None in row or any(row[k] is None for k in required):
            raise ValueError(f"Rândul {i}: structură CSV invalidă.")
        if any(len(str(row[k]))>300 for k in required):
            raise ValueError(f"Rândul {i}: celulă prea lungă.")
        result.append(row)
    if not result: raise ValueError("Fișier fără observații.")
    return result

def number(value, name, missing=False):
    if value.strip()=="" and missing: return None
    try: result=float(value)
    except (ValueError,TypeError): raise ValueError(f"Valoare numerică invalidă: {name}.")
    if not math.isfinite(result) or abs(result)>1e12:
        raise ValueError(f"Valoare numerică în afara domeniului: {name}.")
    return result

def cfg_number(cfg,key,default,lo,hi):
    try: x=float(cfg.get(key,default))
    except (ValueError,TypeError): raise ValueError(f"Parametru invalid: {key}")
    if not math.isfinite(x) or not lo<=x<=hi:
        raise ValueError(f"Parametru în afara intervalului permis: {key}")
    return x

def preview_trace(ts, vs, maxpoints=1500):
    if len(ts)<=maxpoints: return [[t,v] for t,v in zip(ts,vs)]
    chunk=math.ceil(len(ts)/(maxpoints//2))
    ans=[]
    for i in range(0,len(ts),chunk):
        idx=range(i,min(i+chunk,len(ts)))
        low=min(idx,key=vs.__getitem__);high=max(idx,key=vs.__getitem__)
        ans.extend([[ts[j],vs[j]] for j in sorted(set([low,high]))])
    return ans

def analyze_signal(raw, meta, config=None):
    config=config or {}; prov=provenance(meta,raw)
    if meta["biological_level"]!="single_recording":
        raise ValueError("Analiza electrofiziologică acceptă o singură înregistrare per fișier.")
    data=rows(raw,("time_s","voltage_mV"),MAX_SIGNAL_ROWS)
    ts=[number(r["time_s"],"time_s") for r in data]
    vs=[number(r["voltage_mV"],"voltage_mV") for r in data]
    if len(ts)<100: raise ValueError("Sunt necesare cel puțin 100 de eșantioane.")
    steps=[b-a for a,b in zip(ts,ts[1:])]
    if min(steps)<=0: raise ValueError("Timpul trebuie să fie strict crescător.")
    dt=statistics.median(steps); duration=ts[-1]-ts[0]
    if dt<=0 or 1/dt>1_000_000 or max(steps)>3*dt:
        raise ValueError("Intervale de eșantionare incompatibile sau goluri mari; verificați exportul.")
    irregular=sum(abs(s-dt)>0.05*dt for s in steps)/len(steps)
    if irregular>0.05:
        raise ValueError("Mai mult de 5% din intervale se abat cu peste 5% de la pasul median.")
    threshold=cfg_number(config,"threshold_mV",-20,-150,100)
    refractory_ms=cfg_number(config,"refractory_ms",3,0.5,100)
    if refractory_ms/1000 < dt:
        raise ValueError("Perioada refractară nu poate fi mai scurtă decât intervalul de eșantionare.")
    events=[]
    for t0,t1,v0,v1 in zip(ts,ts[1:],vs,vs[1:]):
        if v0<threshold<=v1:
            t=t0+(t1-t0)*(threshold-v0)/(v1-v0)
            if not events or t-events[-1]>=refractory_ms/1000:
                events.append(t)
    isi=[b-a for a,b in zip(events,events[1:])]
    warnings=["Detecție prin trecerea ascendentă a pragului; fără filtrare sau clasificare neuronală.",
              "Identitatea celulară și originea semnalului sunt declarate, nu verificate automat."]
    if 1/dt<1000: warnings.append("Frecvență <1 kHz: detecția potențialelor rapide poate fi nesigură.")
    if duration<2: warnings.append("Înregistrare scurtă; estimarea ratei poate fi instabilă.")
    if len(events)<3: warnings.append("Prea puține evenimente pentru variabilitatea ISI.")
    if vs[0]>=threshold: warnings.append("Semnalul începe deja deasupra pragului; primul eveniment nu poate fi stabilit.")
    return {"type":"signal","provenance":prov,"parameters":{"threshold_mV":threshold,"refractory_ms":refractory_ms},
            "metrics":{"samples":len(ts),"duration_s":duration,"sampling_hz":1/dt,
                       "event_count":len(events),"event_rate_hz":len(events)/duration,
                       "mean_isi_ms":1000*statistics.mean(isi) if isi else None,
                       "isi_cv":statistics.stdev(isi)/statistics.mean(isi) if len(isi)>=2 else None,
                       "voltage_median_mV":statistics.median(vs)},
            "event_times_s":events,"trace_preview":preview_trace(ts,vs),"warnings":warnings}

def pct(value, baseline):
    result=(value-baseline)/baseline*100
    if not math.isfinite(result) or abs(result)>1e9:
        return None
    return result

def crossing(points, direction, threshold):
    """First observed crossing. No interpolation or prediction beyond observed visits."""
    prev=None
    for t,value in points:
        if value is None: continue
        if direction*value>=threshold:
            return {"status":"observed_crossing","interval_h":[prev,t]}
        prev=t
    return {"status":"not_observed" if prev is not None else "insufficient_data",
            "last_observed_h":prev}

def relation(bio,electrical):
    if bio["status"]!="observed_crossing" or electrical["status"]!="observed_crossing":
        return {"status":"undetermined","lag_interval_h":None}
    b0,b1=bio["interval_h"];e0,e1=electrical["interval_h"]
    if b0 is None or e0 is None: return {"status":"undetermined","lag_interval_h":None}
    # t_e - t_b belongs to [e0-b1,e1-b0]; equality means ordering not conclusive.
    return {"status":"biochemical_before_electrical" if b1<e0 else
            "electrical_before_biochemical" if e1<b0 else "intervals_touch_or_overlap",
            "lag_interval_h":[e0-b1,e1-b0]}

def analyze_panel(raw, meta, config=None):
    config=config or {}; prov=provenance(meta,raw)
    if meta["biological_level"] not in ("cell","animal","culture"):
        raise ValueError("Niveluri admise: celulă, animal sau cultură; fără date clinice.")
    if meta.get("matched") is not True:
        raise ValueError("Confirmați că fiecare rând reprezintă aceeași unitate biologică la același moment, fără agregare din studii diferite.")
    threshold=cfg_number(config,"change_threshold_pct",20,1,1000)
    tolerance=cfg_number(config,"electrical_tolerance_pp",5,0,500)
    difference=cfg_number(config,"biochemical_difference_pp",25,1,1000)
    data=rows(raw,FIELDS,MAX_PANEL_ROWS)
    grouped=defaultdict(list); seen=set()
    for r in data:
        uid=r["unit_id"].strip(); condition=r["condition"].strip()
        if not uid or not condition: raise ValueError("Identificatorul unității și condiția sunt obligatorii.")
        t=number(r["time_h"],"time_h")
        vals={k:number(r[k],k,True) for k in ("firing_hz",*MARKERS)}
        if any(x is not None and x<0 for x in vals.values()):
            raise ValueError("Acest format acceptă rate și semnale/abundențe nenegative; nu introduceți valori log-transformate.")
        k=(uid,t)
        if k in seen: raise ValueError(f"Observație duplicată: {uid}, {t} h.")
        seen.add(k); grouped[uid].append({"time_h":t,"condition":condition,**vals})
    if len(grouped)>100: raise ValueError("Limita exploratorie: 100 unități într-un fișier.")
    units=[]; matches=defaultdict(list)
    for uid, series in grouped.items():
        series.sort(key=lambda r:r["time_h"])
        if len(set(r["condition"] for r in series))!=1:
            raise ValueError("Condiția trebuie să fie constantă pentru fiecare unitate.")
        base=series[0]; points=[]
        fields=("firing_hz",*MARKERS); baseline_unavailable=[k for k in fields if not base[k]]
        for r in series:
            p={"time_h":r["time_h"]}
            for k in fields:p[k]=pct(r[k],base[k]) if r[k] is not None and base[k] else None
            points.append(p)
            if r["time_h"]!=base["time_h"] and p["firing_hz"] is not None:
                key=(r["condition"],base["time_h"],r["time_h"])
                matches[key].append((uid,p))
        ec=crossing([(p["time_h"],p["firing_hz"]) for p in points],-1,threshold)
        bc={k:crossing([(p["time_h"],p[k]) for p in points],d,threshold) for k,d in MARKERS.items()}
        units.append({"unit_id":uid,"condition":base["condition"],"baseline_h":base["time_h"],
                      "n_observations":len(points),"baseline_unavailable":baseline_unavailable,
                      "changes_pct":points,"electrical_crossing":ec,"biochemical_crossings":bc,
                      "temporal_relations":{k:relation(v,ec) for k,v in bc.items()}})
    twins=[]; reverse=[]; total_twins=0; total_reverse=0
    for (condition,baseline,time), values in matches.items():
        for (u,p),(v,q) in combinations(values,2):
            ed=abs(p["firing_hz"]-q["firing_hz"])
            bd={k:abs(p[k]-q[k]) for k in MARKERS if p[k] is not None and q[k] is not None}
            if not bd: continue
            for k,b in bd.items():
                record={"unit_a":u,"unit_b":v,"condition":condition,"time_h":time,"baseline_h":baseline,
                        "marker":k,"electrical_difference_pp":ed,"biochemical_difference_pp":b}
                if ed<=tolerance and b>=difference:
                    total_twins+=1
                    if len(twins)<500: twins.append(record)
                if b<=tolerance and ed>=difference:
                    total_reverse+=1
                    if len(reverse)<500: reverse.append(record)
    return {"type":"panel","provenance":{**prov,"matching_declared":True},
            "parameters":{"change_threshold_pct":threshold,"electrical_tolerance_pp":tolerance,
                          "biochemical_difference_pp":difference,"directions":{"firing_hz":-1,**MARKERS}},
            "units":units,"twin_candidates":twins,"reverse_candidates":reverse,
            "twin_count":total_twins,"reverse_count":total_reverse,
            "warnings":["Asociere exploratorie, fără scor clinic, cauzalitate sau predicție a supraviețuirii.",
                        "Praguri configurabile, nevalidate. Perechile sunt potrivite numai în interiorul aceleiași condiții, la aceleași momente și același baseline.",
                        "Timpul trecerii pragului este interval-cenzurat; lipsurile nu sunt imputate.",
                        "O valoare baseline nulă, zero sau lipsă face schimbarea relativă nedefinită.",
                        "Sensurile presupuse ale markerilor sunt operaționale, nu reguli biologice universale.",
                        "Rezultatele exportate sunt limitate la 500 de perechi pe direcție; numărul total rămâne raportat."]}

MAX_SPIKE_ROWS = 60_000

def burst_summary(times, onset=0.08, offset=0.16):
    """Count runs of ISIs < onset to start, < offset to continue.
    Report terminal run as right-censored; observed members still counted.
    """
    intervals = [b-a for a,b in zip(times,times[1:])]
    # Round only roundoff at strict comparison boundaries, not measurement values.
    runs=[]; start=None
    for i, dt in enumerate(intervals):
        if start is None:
            if round(dt,12) < onset: start=i
        elif round(dt,12) >= offset:
            runs.append((start,i,False)); start=None
    if start is not None: runs.append((start,len(times)-1,True))
    # Runs include both endpoints; a separating ISI is never included.
    count=sum(end-begin+1 for begin,end,_ in runs)
    return {"burst_count_complete":sum(not cut for _,_,cut in runs),
            "terminal_burst_censored":any(cut for _,_,cut in runs),
            "observed_spikes_in_bursts":count,
            "observed_burst_spike_pct":100*count/len(times)}

def analyze_spikes(raw, meta, config=None):
    """Analyze source-provided spike timestamps; no invented waveform or identity."""
    prov=provenance(meta,raw)
    if meta["biological_level"]!="cell":
        raise ValueError("Trenurile de impulsuri necesită identificator individual pentru fiecare celulă.")
    data=rows(raw,("unit_id","time_s"),MAX_SPIKE_ROWS)
    groups=defaultdict(list)
    for r in data:
        uid=r["unit_id"].strip()
        if not uid: raise ValueError("Identificator de celulă lipsă.")
        t=number(r["time_s"],"time_s")
        if t<0 or t>1e8: raise ValueError("Timpul evenimentelor trebuie să fie nenegativ și în secunde.")
        series=groups[uid]
        if series and t<=series[-1]: raise ValueError(f"Timp nesortat sau duplicat pentru {uid}.")
        series.append(t)
    if len(groups)>100: raise ValueError("Limită: 100 celule.")
    units=[]
    for uid, ts in groups.items():
        if len(ts)<2: raise ValueError(f"Celula {uid} are sub două evenimente.")
        d=[b-a for a,b in zip(ts,ts[1:])]
        mean=statistics.mean(d)
        if mean<1e-9: raise ValueError("Intervale incompatibile cu secunde; verificați unitatea.")
        points=[[b,1000*dt] for b,dt in zip(ts[1:],d)]
        # Keep a time-ordered min/max representation of ISI, avoiding loss of extremes.
        preview=preview_trace([a[0] for a in points],[a[1] for a in points],800)
        unit={"unit_id":uid,"event_count":len(ts),"first_s":ts[0],"last_s":ts[-1],
              "span_s":ts[-1]-ts[0],"span_rate_hz":1/mean,"mean_isi_ms":1000*mean,
              "isi_cv":statistics.stdev(d)/mean if len(d)>1 else None,
              "median_isi_ms":1000*statistics.median(d),"isi_preview":preview,
              "raster_first_30s":[t-ts[0] for t in ts if t-ts[0]<=30][:2000],
              **burst_summary(ts)}
        units.append(unit)
    rates=[u["span_rate_hz"] for u in units]
    return {"type":"spikes","provenance":prov,"parameters":{"burst_onset_ms":80,"burst_offset_ms":160},
            "metrics":{"units":len(units),"events":len(data),"min_span_rate_hz":min(rates),
                       "max_span_rate_hz":max(rates),"median_span_rate_hz":statistics.median(rates)},
            "units":units,
            "warnings":["Timpi ai evenimentelor detectate anterior; nu sunt valori de tensiune și nu reconstituim forma potențialului de acțiune.",
                        "Rata este (N−1)/(ultimul − primul eveniment), nu N/durata achiziției; ferestrele marginilor nu sunt cunoscute.",
                        "CV: deviație standard de eșantion / medie ISI. Criteriul burst exploratoriu: debut ISI <80 ms, continuare <160 ms; episodul terminal este cenzurat, evenimentele sale observate sunt numărate în procent.",
                        "Fiecare celulă este raportată distinct. Celulele nu sunt echivalente cu animale independente; fără test inferențial sau predicție a supraviețuirii.",
                        "Nu există măsurători ROS, ATP, α-sinucleină ori date proteomice potrivite acestor identificatori în acest exemplu."]}
