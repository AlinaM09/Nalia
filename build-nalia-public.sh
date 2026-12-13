#!/bin/sh
set -eu
out=nalia-public-build
rm -rf "$out"
mkdir -p "$out/nalia-research" "$out/docs" "$out/data"
# Publish only the already-public browser interface, not server code, databases,
# credentials, experimental exports, model bundles, or raw research data.
cp index.html "$out/"
for file in molecular-lab.html nalia-*.html nalia-*.js gri-*.html gri-statistics.js crs*.html public-educational-pilot-staging.html research-readiness.html research-stimuli.html; do
  [ -f "$file" ] || continue
  case "$file" in nalia-educational-entry.html|nalia-prof-admin-demo.html|nalia-prof-expert-demo.html|nalia-expert-precollection.html|crs-expert-review.html|gri-expert-review.html) continue;; esac
  cp "$file" "$out/"
done
# Existing public interface assets; no new source material is imported.
cp -R assets "$out/"
for file in nalia-homepage-background.png nalia-research-background*.png parkinson-fiv.png; do [ ! -f "$file" ] || cp "$file" "$out/"; done
cp nalia-research/integrated-genetics-protocol.md nalia-research/verify-integrated-genetics.R nalia-research/verify-integrated-genetics.m nalia-research/native-pilot-analysis.html nalia-research/verify-native-pilot.cjs nalia-research/verify-native-browser.py "$out/nalia-research/"
cp docs/nalia-research-transparency.html "$out/docs/"
cp docs/NALIA-multimedia-rights-register.csv docs/NALIA-legal-audit-2026-12-12.md "$out/docs/"
cp data/nalia-pharmacology-panel.json "$out/data/"
test -s "$out/index.html"
test -s "$out/nalia-integrated-genetics.js"
grep -q 'nalia-integrated-genetics.js' "$out/index.html"
node --check "$out/nalia-integrated-genetics.js"

test -s "$out/nalia-current-pilot.html"
test -s "$out/nalia-research/native-pilot-analysis.html"
if grep -qi "<iframe" "$out/nalia-current-pilot.html"; then echo "Unexpected external pilot frame"; exit 1; fi
node nalia-research/verify-native-pilot.cjs
