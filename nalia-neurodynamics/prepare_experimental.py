"""One-time reproducible curation from the two original Roeper-Lab files."""
import base64,csv,gzip,hashlib,json,math,statistics
from pathlib import Path
import numpy as np
from scipy.io import loadmat
from scipy.signal import find_peaks
import sys
HERE=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path.cwd()
OUT=Path(__file__).resolve().parent/'examples'
PACK=OUT/'packed'
PACK.mkdir(exist_ok=True)
COMMIT='dbf05eb4b50f1a89555da4d59b125e1e17a6df49'
REPO='https://github.com/Roeper-Lab/Kovacheva_et_al_2025'
ARTICLE='https://doi.org/10.7554/eLife.104037'
DATA='https://doi.org/10.5061/dryad.76hdr7t6z'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def git_blob(p):
 b=p.read_bytes()
 return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
def pack(p):
 b=base64.b64encode(gzip.compress(p.read_bytes(), compresslevel=9,mtime=0)).decode()
 files=[]
 for i in range(0,len(b),60000):
  name=f'{p.stem}.{i//60000:02d}.b64'
  (PACK/name).write_text(b[i:i+60000])
  files.append('packed/'+name)
 return files
source=HERE/'in_vitro_contCC_example.mat'
assert git_blob(source)=='bd3ba22bab013df630fb81e57011aabd0048005f'
a=loadmat(source)['Trace_1_2_1_1']
assert a.shape==(200200,3) and np.allclose(np.diff(a[:,0]),0.00005,atol=1e-12,rtol=0)
assert np.all(a[:,2]==0)
# Time rounding only removes floating-point accumulation error under 1e-11 s.
# Voltage values converted to mV, preserving float64 precision.
t=a[:100000,0]; v=a[:100000,1]*1000
assert np.max(np.abs(t-np.round(t,5)))<1e-10
p=OUT/'EXPERIMENTAL_Kovacheva_contCC_5s.csv'
with p.open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['time_s','voltage_mV'])
 for tt,vv in zip(t,v):w.writerow([f'{tt:.5f}',repr(float(vv))])
peaks,_=find_peaks(v,height=0,prominence=30,distance=100)
full_peaks,_=find_peaks(a[:,1]*1000,height=0,prominence=30,distance=100)
entries={'signal':{'file':p.name,'sha256_csv':sha(p),'packed_parts':pack(p),'meta':{'kind':'experimental','source':'Kovacheva et al. 2025 | eLife.104037 | contCC example','species':'Mus musculus','biological_level':'single_recording','protocol':'In vitro continuous current clamp; Trace_1_2_1_1; first 100000 samples; 20 kHz; V to mV; exact experimental group unspecified'},'original_file':source.name,'original_sha256':sha(source),'original_git_blob_sha1':git_blob(source),'original_url':f'{REPO}/blob/{COMMIT}/{source.name}','article_doi':ARTICLE,'dataset_doi':DATA,'repository_license':'MIT','notes':'Experimental trace from the authors’ repository. Condition and animal/cell identity not supplied in this example. First 100000 native samples, 0 to 4.99995 s. No interpolation or filtering. Seconds rounded to 5 decimals (50 microsecond grid); volts multiplied by 1000. Third column (zero) not used. Original 200200 samples.','reference':{'method':'Independent SciPy peak detection, height >=0 mV, prominence >=30 mV, minimum spacing 5 ms (100 samples).','event_count':int(len(peaks)),'peak_times_s':[round(float(t[i]),5) for i in peaks],'full_trace_peak_count':int(len(full_peaks))}}}
source=HERE/'in_vivo_late_6OHDA_ISIs.txt'
assert git_blob(source)=='ddbbad33c293fdfd0502400b341ffd7fcadc8d16'
p=OUT/'EXPERIMENTAL_Kovacheva_late_6OHDA_spikes.csv'
with source.open(newline='') as f:
 reader=csv.reader(f,delimiter='\t');names=next(reader);values={n:[] for n in names}
 for row in reader:
  assert len(row)<=len(names)
  for n,x in zip(names,row):
   if x.strip() and x.strip().lower()!='nan':values[n].append(x.strip())
with p.open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['unit_id','time_s'])
 for n,vals in values.items():
  t=np.array([float(x) for x in vals]);assert np.all(np.diff(t)>0)
  w.writerows((n,x) for x in vals)
reference=[]
for n,vals in values.items():
 t=np.array([float(x) for x in vals]);d=np.diff(t)
 reference.append({'unit_id':n,'event_count':len(vals),'span_s':float(t[-1]-t[0]),'span_rate_hz':float(1/np.mean(d)),'isi_cv':float(np.std(d,ddof=1)/np.mean(d))})
entries['spikes']={'file':p.name,'sha256_csv':sha(p),'packed_parts':pack(p),'meta':{'kind':'experimental','source':'Kovacheva et al. 2025 | eLife.104037 | late 6-OHDA times','species':'Mus musculus','biological_level':'cell','protocol':'In vivo extracellular single-unit timestamps, chronic post-lesion 6-OHDA; 9 neuron columns from authors’ example. Already detected events; not voltage traces.'},'original_file':source.name,'original_sha256':sha(source),'original_git_blob_sha1':git_blob(source),'original_url':f'{REPO}/blob/{COMMIT}/{source.name}','article_doi':ARTICLE,'dataset_doi':DATA,'repository_license':'MIT','notes':'The authors’ MATLAB import script identifies the columns as cumulative spike times in seconds, despite ISIs in the filename. Each column retained independently with source code as unit_id; blank/NaN padding removed only. No merging, gap filling, resampling, or biochemical measurements.','reference':{'method':'NumPy independent first-to-last duration, reciprocal mean interval, and sample standard deviation divided by mean interval.','units':reference}}
(OUT/'experimental_manifest.json').write_text(json.dumps(entries,indent=2,ensure_ascii=False)+'\n')
(OUT/'LICENSE_Roeper-Lab.txt').write_bytes((HERE/'LICENSE_Roeper-Lab.txt').read_bytes())
for k,e in entries.items():
 print(k,e['file'],e['sha256_csv'],len(e['packed_parts']),e['reference'])
