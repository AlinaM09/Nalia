#!/bin/sh
set -eu
out=nalia-public-build
rm -rf "$out"
mkdir -p "$out/nalia-research" "$out/docs" "$out/data"
# Publish only the already-public browser interface, not server code, databases,
# credentials, experimental exports, model bundles, or raw research data.
cp index.html "$out/"
# Integrative Neuroarchitecture: explicit browser-only module assets.
cp nalia-neuroarchitecture.css nalia-neuroarchitecture.mjs nalia-neuro-core.mjs "$out/"
for file in molecular-lab.html nalia-*.html nalia-*.js gri-*.html gri-statistics.js crs*.html public-educational-pilot-staging.html research-readiness.html research-stimuli.html; do
  [ -f "$file" ] || continue
  case "$file" in nalia-*-demo.html|nalia-prof-client-demo.js|nalia-expert-precollection.html|public-educational-pilot-staging.html|nalia-educational-entry.html|crs.html|crs-expert-review.html|crs-analysis.html|crs-governance.html|gri-pilot.html|gri-expert-review.html|gri-pilot-analysis.html|gri-centralizer.html|gri-sample-size.html|research-readiness.html|research-stimuli.html) continue;; esac
  cp "$file" "$out/"
done
# Curated static research instruments only. The dedicated directory contains
# blank templates and versioned visual assets, never response exports.
mkdir -p "$out/nalia-questionnaires-public"
cp nalia-questionnaires-public/*.html "$out/nalia-questionnaires-public/"
cp -R nalia-questionnaires-public/assets "$out/nalia-questionnaires-public/"
test -s "$out/nalia-questionnaires-public.html"
test -s "$out/nalia-questionnaires-public-en.html"
test -s "$out/nalia-questionnaires-en.html"
# Retired demos must not be copied by any public build step.
for demo in nalia-amg-demo.html nalia-amf-demo.html nalia-aml-demo.html nalia-bfkt-demo.html nalia-prof-admin-demo.html nalia-prof-expert-demo.html nalia-prof-client-demo.js nalia-expert-precollection.html public-educational-pilot-staging.html nalia-educational-entry.html crs.html crs-expert-review.html crs-analysis.html crs-governance.html gri-pilot.html gri-expert-review.html gri-pilot-analysis.html gri-centralizer.html gri-sample-size.html research-readiness.html research-stimuli.html; do
  test ! -e "$out/$demo"
done
for d in AMG AMF AML BFKT; do
  test -s "$out/nalia-questionnaires-public/$d.html"
  test -s "$out/nalia-questionnaires-public/$d-specialist.html"
  test -s "$out/nalia-questionnaires-public/$d-specialist-en.html"
done
# Existing public interface assets; no new source material is imported.
cp -R assets "$out/"
# Local audiovisual rights evidence is insufficient: do not ship the unverified film or poster.
rm -f "$out"/assets/embriologie-ro/film-v1-*.bin "$out/assets/embriologie-ro/film-coperta.jpg"
for file in nalia-homepage-background.png nalia-research-background*.png parkinson-fiv.png; do [ ! -f "$file" ] || cp "$file" "$out/"; done
cp nalia-research/integrated-genetics-protocol.md nalia-research/verify-integrated-genetics.R nalia-research/verify-integrated-genetics.m nalia-research/native-pilot-analysis.html nalia-research/verify-native-pilot.cjs nalia-research/verify-native-browser.py "$out/nalia-research/"
cp docs/nalia-research-transparency.html docs/NALIA-software-and-data-notices.md "$out/docs/"
cp docs/NALIA-multimedia-rights-register.csv docs/NALIA-legal-audit-2026-12-12.md "$out/docs/"
# Include every downloadable legal register in the staged public package.
for record in NALIA-rights-reconciliation-2026-12-13.csv NALIA-rights-evidence-169-2026-12-13.csv NALIA-rights-snapshot-2026-12-13.csv NALIA-traceability-2026-12-13.json NALIA-media-git-evidence-32-2026-12-13.csv NALIA-wikimedia-reconciled-2026-12-13.csv NALIA-spdx-missing-license-reconciliation-2026-12-14.csv NALIA-wikimedia-visual-review-2026-12-14.csv; do
  cp "docs/$record" "$out/docs/"
  test -s "$out/docs/$record"
done
cp docs/NALIA-visual-release-2026-12-19.md docs/NALIA-visual-release-2026-12-19.json "$out/docs/"
test -s "$out/docs/NALIA-visual-release-2026-12-19.json"
cp data/nalia-pharmacology-panel.json "$out/data/"
# Verify the canonical browser entry and production calculator, not the retired standalone page.
test -s "$out/index.html"
node --check "$out/nalia-embriologie.js"
test -s "$out/docs/NALIA-software-and-data-notices.md"
for withheld in "$out"/assets/embriologie-ro/film-v1-*.bin "$out/assets/embriologie-ro/film-coperta.jpg"; do test ! -e "$withheld"; done
test -s "$out/nalia-family-pilot.html"
test -s "$out/nalia-current-pilot.html"
test -s "$out/nalia-calculator-expert-review.html"
test -s "$out/nalia-research/native-pilot-analysis.html"
for script in "$out"/assets/nalia-family-pilot/*.js; do node --check "$script"; done
node tests/nalia-family-canonical.cjs "$out"
