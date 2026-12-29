#!/bin/sh
set -eu
export PLAYWRIGHT_MODULE=/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs
export CHARACTER_URL=http://127.0.0.1:8000
export HEAD_PRESET=artifacts/fidelity-calibration/candidates/D2-contact.json
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-load.mjs');"
export FIDELITY_OUTPUT=artifacts/fidelity-calibration/D2-contact
export VIEWS=gameplay,dialogue,portrait,threeQuarter
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-views.mjs');"
for candidate in B2-lips E-hair-atlas; do
 export HEAD_PRESET=artifacts/fidelity-calibration/candidates/$candidate.json
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-apply.mjs');"
 export FIDELITY_OUTPUT=artifacts/fidelity-calibration/${candidate}-refined
 export VIEWS=gameplay,dialogue,portrait,threeQuarter,hair
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-views.mjs');"
done
