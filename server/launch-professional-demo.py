"""Launch a fresh loopback-only synthetic demo, with generated test tokens."""
import json, os, pathlib, secrets, subprocess, sys, tempfile
D=("AMF","BFKT","AML","AMG")
root=pathlib.Path(__file__).resolve().parents[1]
folder=pathlib.Path(tempfile.mkdtemp(prefix="nalia-prof-demo-"))
if os.name=="posix": folder.chmod(0o700)
env=os.environ.copy()
env["NALIA_PROF_DB"]=str(folder/"demo.sqlite")
env["NALIA_PROF_ADMIN"]=secrets.token_urlsafe(32)
env["NALIA_PROF_PARTICIPANTS"]=json.dumps({d:secrets.token_urlsafe(32) for d in D})
env["NALIA_PROF_EXPERTS"]=json.dumps({d:{"DEMO-"+d:secrets.token_urlsafe(32)} for d in D})
print("SYNTHETIC DEMO ONLY — private local terminal. Keep tokens confidential.",flush=True)
for k in ["NALIA_PROF_DB","NALIA_PROF_ADMIN","NALIA_PROF_PARTICIPANTS","NALIA_PROF_EXPERTS"]:print(k+"="+env[k],flush=True)
print("Admin: http://127.0.0.1:8768/nalia-prof-admin-demo.html",flush=True)
print("Expert: http://127.0.0.1:8768/nalia-prof-expert-demo.html",flush=True)
for d in D:print(d+": http://127.0.0.1:8768/nalia-"+d.lower()+"-demo.html",flush=True)
subprocess.run([sys.executable,str(root/"server/nalia-professional-demo.py")],env=env,check=True)
