#!/bin/sh
set -e
export PLAYWRIGHT_MODULE=/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs
export CHARACTER_URL=http://127.0.0.1:8000
export CHARACTER_EXPORT_ROOT=artifacts/surface-detail/final
export CHARACTER_CAPTURE_ROOT=artifacts/surface-detail
export SKIP_BASELINE=1
run_check() { node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/$1');"; }
run_check surface-apply-final.mjs
REUSE_CHARACTER=1 CONTACT_ONLY=1 run_check calibration-export.mjs
run_check boot-contact.mjs
run_check boot-shaft-contact.mjs
VIEWS=front,side,rear,gameplay,boots run_check surface-detail-render.mjs
for MODE in clay albedo normal-map roughness ao wire; do VIEWS=boots MODE=$MODE run_check surface-detail-render.mjs; done
for LIGHT in daylight overcast raking; do VIEWS=boots LIGHT=$LIGHT run_check surface-detail-render.mjs; done
VIEWS=threeQuarter POSE=idle run_check surface-detail-render.mjs
VIEWS=front LIGHT=daylight run_check surface-detail-render.mjs
run_check surface-reference-sheet.mjs
run_check surface-texture-density.mjs
run_check surface-export-normalized.mjs
run_check verify-export-viewer.mjs
run_check import.mjs
cp tools/character/import-result.json artifacts/surface-detail/final/production-import.json
cp tools/character/production-idle.png tools/character/production-walk.png tools/character/production-wave.png tools/character/production-tpose.png artifacts/surface-detail/final/
python tools/character/texture-export-audit.py artifacts/surface-detail/texture-export-audit.json
python tools/character/component-manifest.py
python tools/character/build-manifest.py
