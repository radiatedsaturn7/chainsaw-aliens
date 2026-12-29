#!/bin/sh
set -eu
export PLAYWRIGHT_MODULE=/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs
export CHARACTER_URL=http://127.0.0.1:8000
export VARIANT=eyes
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-live-variants.mjs');"
export FIDELITY_OUTPUT=artifacts/fidelity-calibration/G-eyes
export VIEWS=gameplay,dialogue,portrait,threeQuarter,eyes
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-views.mjs');"
export VARIANT=hair
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-live-variants.mjs');"
export FIDELITY_OUTPUT=artifacts/fidelity-calibration/G-hair
export VIEWS=gameplay,dialogue,portrait,threeQuarter,eyes,hair
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/fidelity-views.mjs');"
