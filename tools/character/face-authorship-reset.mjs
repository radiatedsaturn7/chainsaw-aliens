// Reload the exact serialized preset: editing an inherited facial setting can
// leave an equivalent explicit override, so numeric control resets are insufficient.
process.env.HEAD_PRESET='src/ui/characterStudio/presets/cait.json';
await import('./head-apply.mjs');
