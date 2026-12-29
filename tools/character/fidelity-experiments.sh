#!/bin/sh
set -eu
export PLAYWRIGHT_MODULE=/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs
export CHARACTER_URL=http://127.0.0.1:8000
export HEAD_PRESET=artifacts/fidelity-calibration/candidates/B-lip-alignment.json
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-load.mjs');"
export FIDELITY_OUTPUT=artifacts/fidelity-calibration/B-lip-alignment
export VIEWS=gameplay,dialogue,portrait,threeQuarter,eyes
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-views.mjs');"
for candidate in D-geometry E-hair-atlas F-hair-geometry; do
 export HEAD_PRESET=artifacts/fidelity-calibration/candidates/$candidate.json
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-apply.mjs');"
 export FIDELITY_OUTPUT=artifacts/fidelity-calibration/$candidate
 export VIEWS=gameplay,dialogue,portrait,threeQuarter,hair
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-views.mjs');"
done
