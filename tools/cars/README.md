# Catalog equipment maintenance

`python tools/cars/sync_exterior_gauges.py` audits the installed catalog against RTG-001's exterior HUD; add `--apply` to synchronize it.

`node tools/cars/complete_catalog_equipment.mjs` updates the catalog cars with measured `cockpitCalibration.size` data and missing/catalog-generated light sets. It retains existing custom FX. It writes equipment to both saved car documents and their `assets/car-catalog/<id>/import.json` sources. It checks that dimensions, physics, gearing, body placement, smoke and exterior gauges remain unchanged.

Interior instruments use the authored dashboard cluster rectangle and color. Steering side follows the authored wheel anchor; center-mounted clusters stay centered. Electric cars use motor power and traction-battery charge. RPM dials derive range and redline from the actual car.

Lights are anchored in the full padded body-frame coordinate system. They follow body transforms rather than the world-space vehicle rectangle. Lamp-zone pixel fitting supplies initial locations; low-confidence locations use silhouette-relative estimates. `lamp-placement-overrides.json` contains visually reviewed front/rear corrections. Per-angle points and confidence are persisted under `equipmentCalibration` in each import source and in `artifacts/catalog-equipment-report.json`. These are approximate placements, not an exhaustive in-game visual certification of all angles. Popup headlamps are lighting overlays; no headlamp-opening animation is added.

Audio uses the approximate synthesized families in `catalog_audio.mjs` and the existing engine sound generator. These are not manufacturer recordings. EVs retain the existing electric audio behavior (no combustion loop).

Validation: `node --test --test-concurrency=1 tests/unit/catalogEquipment.test.js tests/unit/carGauges.test.js tests/unit/carFx.test.js tests/unit/catalogCockpitAnchors.test.js tests/unit/engineSfxLifecycle.test.js`.

`node tools/cars/refresh_interior_clusters.mjs` applies the shared cluster design to all 171 catalog dashboards (both calibration schemas), preserving bespoke original-car layouts. Colored RPM arcs are drawn procedurally: inheriting RTG-001's green arc image would override each car's palette.

`python tools/cars/refresh_chase_framing.py` rebuilds rear-sprite silhouette metadata after artwork changes. The chase camera uses this to lower cars whose visible body midpoint would sit above RTG-001's reference. This is camera clearance, not a body/wheel/art offset or physics adjustment; cockpit and cinematic cameras keep their own framing. Transparent image padding is excluded from the midpoint measurement.
