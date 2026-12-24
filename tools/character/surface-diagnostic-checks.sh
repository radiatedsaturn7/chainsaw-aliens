#!/bin/sh
set -e
export PLAYWRIGHT_MODULE=/data/data/com.termux/files/home/ticklemonster/node_modules/playwright-core/index.mjs
export CHARACTER_URL=http://127.0.0.1:8000
export CHARACTER_EXPORT_ROOT=artifacts/surface-detail/final
run_render() { node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/surface-detail-render.mjs');"; }
export VIEWS=face,corsetRear,knees,boots
for MODE in clay albedo normal-map roughness ao wire; do export MODE; run_render; done
export MODE=final
for LIGHT in daylight overcast raking; do export LIGHT; run_render; done
export LIGHT=daylight
export VIEWS=front
run_render
export LIGHT=neutral
export VIEWS=threeQuarter
export POSE=idle
run_render
unset POSE
export CHARACTER_EXPORT_ROOT=artifacts/surface-detail/materials
node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/surface-material-review.mjs');"

node --input-type=module -e "Object.defineProperty(process,'platform',{value:'linux'});await import('./tools/character/surface-reference-sheet.mjs');"
