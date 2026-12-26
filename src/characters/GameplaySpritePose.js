// A sprite is always rendered facing screen-positive and mirrored by the
// canvas afterwards. Express horizontal motion in that same coordinate
// system, or left-facing forward strides become backwards/zero-speed poses.
export function canonicalSpriteMotion(visual = {}) {
  const sign = visual.facing < 0 ? -1 : 1;
  return {
    ...visual,
    facing: 1,
    velocityX: Number.isFinite(visual.velocityX) ? visual.velocityX * sign : visual.velocityX,
  };
}

// The renderer shares this test between native world placements and the
// canonical sprite path. Distances are model units per second.
export function forwardTravelRunSpeed(velocityX, facing, modelHeight, visualHeight) {
  if (!(visualHeight > 0 && modelHeight > 0 && Number(velocityX) * facing > 0)) return 0;
  return Math.abs(Number(velocityX) || 0) * modelHeight / visualHeight;
}
