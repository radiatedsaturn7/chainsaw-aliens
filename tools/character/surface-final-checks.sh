#!/bin/sh
set -e
export PLAYWRIGHT_MODULE=/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs
export CHARACTER_URL=http://127.0.0.1:8000
export CHARACTER_EXPORT_ROOT=artifacts/surface-detail/final
export CHARACTER_CAPTURE_ROOT=artifacts/surface-detail
export REUSE_CHARACTER=1
run_check() { node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/$1');"; }
run_check complexity-audit.mjs > artifacts/surface-detail/final/audit-log.txt
run_check belt-face-contact.mjs
run_check silhouette-check.mjs
run_check boot-contact.mjs
run_check pose-regression.mjs
run_check calibration-export.mjs
cp src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb artifacts/surface-detail/final/cait-production.glb
run_check surface-detail-render.mjs
run_check surface-silhouette.mjs
run_check wardrobe-review.mjs
run_check hair-overdraw.mjs
run_check render-cost.mjs
run_check surface-map-roundtrip.mjs
run_check calibration-ui-check.mjs
run_check verify-export-viewer.mjs
run_check import.mjs
cp tools/character/import-result.json artifacts/surface-detail/final/production-import.json
cp tools/character/production-idle.png tools/character/production-walk.png tools/character/production-wave.png tools/character/production-tpose.png artifacts/surface-detail/final/
