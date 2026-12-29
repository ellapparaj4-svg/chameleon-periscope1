/**
 * Phase 2: Collision & Detection Logic.
 */

/**
 * Axis-Aligned Bounding Box (AABB) overlap check.
 * @param {{ x: number, y: number, width: number, height: number }} a
 * @param {{ x: number, y: number, width: number, height: number }} b
 * @returns {boolean}
 */
export function checkAABB(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Circle-to-circle collision check (used for orbs, beacons, and radial hazards).
 * @param {{ x: number, y: number, radius: number }} a
 * @param {{ x: number, y: number, radius: number }} b
 * @returns {boolean}
 */
export function checkCircleCollision(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const rSum = a.radius + b.radius;
  return dx * dx + dy * dy <= rSum * rSum;
}

/**
 * Clamp an entity position inside the playable arena bounds.
 * @param {{ x: number, y: number, radius: number }} entity
 * @param {{ width: number, height: number }} bounds
 */
export function clampToBounds(entity, bounds) {
  return {
    ...entity,
    x: Math.max(entity.radius, Math.min(bounds.width - entity.radius, entity.x)),
    y: Math.max(entity.radius, Math.min(bounds.height - entity.radius, entity.y)),
  };
}

/**
 * Determine whether a predator detects the chameleon, accounting for camouflage.
 * @param {{ x: number, y: number, color: string }} player
 * @param {{ x: number, y: number, visionRange: number, zoneColor: string }} predator
 * @returns {boolean}
 */
export function isPlayerDetected(player, predator) {
  const isCamouflaged = player.color === predator.zoneColor;
  const effectiveRange = isCamouflaged
    ? predator.visionRange * 0.35
    : predator.visionRange;

  const dx = player.x - predator.x;
  const dy = player.y - predator.y;
  return dx * dx + dy * dy <= effectiveRange * effectiveRange;
}
