"""Reconstruct the original labelled synthetic demo, never experimental data."""
import csv,math
from pathlib import Path
r=Path(__file__).parent/"examples"
r.mkdir(exist_ok=True)
with (r/"SYNTHETIC_signal.csv").open("w",newline="") as f:
 w=csv.writer(f);w.writerow(["time_s","voltage_mV"])
 for i in range(10001):
  t=i/2000
  phase=t%0.25
  v=-60+1.5*math.sin(2*math.pi*4*t)+89*math.exp(-((phase-.1)/.0015)**2)
  w.writerow([f"{t:.4f}",f"{v:.5f}"])
