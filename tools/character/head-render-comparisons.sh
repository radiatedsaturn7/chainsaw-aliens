#!/bin/sh
set -eu
export PLAYWRIGHT_MODULE=/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs
export CHARACTER_URL=http://127.0.0.1:8000
for version in before final; do
 export HEAD_OUTPUT=artifacts/head-likeness/$version
 if [ "$version" = before ]; then export HEAD_GLB=/artifacts/head-likeness/baseline/cait-native.glb; else export HEAD_GLB=/artifacts/head-likeness/final/cait-native.glb; fi
 export VIEWS=front,threeQuarter,opposite,profile,eyes,nose,lips,crown,hairRear,neck,speaking
 export MODES=final LIGHTS=neutral
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-export-review.mjs');"
 export VIEWS=front,threeQuarter MODES=final LIGHTS=warm,cool,overcast
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-export-review.mjs');"
 export VIEWS=front,threeQuarter,profile MODES=clay LIGHTS=neutral
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-export-review.mjs');"
 export VIEWS=front MODES=albedo,roughness LIGHTS=neutral
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-export-review.mjs');"
 export VIEWS=referenceAligned MODES=final LIGHTS=referenceWarm
 node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-export-review.mjs');"
done
export HEAD_OUTPUT=artifacts/head-likeness/production-viewer HEAD_GLB=/artifacts/head-likeness/final/cait-production.glb VIEWS=front,threeQuarter,speaking MODES=final LIGHTS=neutral
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/head-export-review.mjs');await import('./tools/character/head-contact-sheet.mjs');"
