#!/bin/bash
set -euo pipefail
out="$PWD/audit-output/software"
mkdir -p "$out"
git rev-parse HEAD > "$out/repository-commit.txt"
docker image inspect nalia-sbom:local --format '{{.Id}}' > "$out/container-image-id.txt"
docker run --rm --entrypoint python nalia-sbom:local -m pip inspect > "$out/hosted-pip-inspect.json"
docker run --rm --entrypoint dpkg-query nalia-sbom:local -W '-f=${Package}\t${Version}\t${Architecture}\n' > "$out/debian-packages.tsv"
docker run --rm --entrypoint Rscript nalia-sbom:local --vanilla -e 'x<-installed.packages(); write.csv(x[,c("Package","Version","License","LibPath")],row.names=FALSE)' > "$out/r-packages.csv"
docker run --rm --user 0 --entrypoint sh nalia-sbom:local -c 'tar -czf - --ignore-failed-read $(find /usr/share/doc -maxdepth 2 -name copyright -type f)' > "$out/debian-copyrights.tar.gz"
python3 - "$out" <<'PY'
import csv,json,sys
from pathlib import Path
out=Path(sys.argv[1])
obj=json.loads((out/'hosted-pip-inspect.json').read_text())
rows=[]
for item in obj['installed']:
    m=item['metadata']
    rows.append([m['name'],m['version'],m.get('license_expression') or m.get('license',''),'; '.join(c for c in m.get('classifier',[]) if c.startswith('License ::')), 'REVIEW_REQUIRED'])
with (out/'python-license-metadata.csv').open('w',newline='') as f:
    w=csv.writer(f); w.writerow(['package','version','declared_license','license_classifiers','review']); w.writerows(sorted(rows))
print('HOSTED_PYTHON_PACKAGES',len(rows))
print('DEBIAN_PACKAGES',len((out/'debian-packages.tsv').read_text().splitlines()))
with (out/'r-packages.csv').open() as f:
    print('R_PACKAGES',sum(1 for _ in csv.DictReader(f)))
PY
for spec in molecular qsar statistics; do
  python3 -m venv "$RUNNER_TEMP/nalia-$spec"
  p="$RUNNER_TEMP/nalia-$spec/bin/python"
  "$p" -m pip install --disable-pip-version-check -r "server/nalia-$spec-requirements.txt"
  "$p" -m pip inspect > "$out/$spec-pip-inspect.json"
  "$p" -m pip freeze --all > "$out/$spec-resolved.txt"
  "$p" - "$out/$spec-license-metadata.csv" <<'PY'
import csv,importlib.metadata as md,sys
with open(sys.argv[1],'w',newline='') as f:
    w=csv.writer(f);w.writerow(['package','version','declared_license','license_classifiers','review'])
    for d in sorted(md.distributions(),key=lambda d:d.metadata['Name'].lower()):
        m=d.metadata
        w.writerow([m['Name'],d.version,m.get('License-Expression') or m.get('License',''),'; '.join(c for c in m.get_all('Classifier',[]) if c.startswith('License ::')),'REVIEW_REQUIRED'])
PY
done
# Hash the evidence files; do not include the manifest in its own digest.
(cd "$out" && find . -maxdepth 1 -type f ! -name SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS)
