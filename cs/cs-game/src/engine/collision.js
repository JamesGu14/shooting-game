import * as THREE from 'three';

/**
 * checkAABB — sphere-vs-AABB collision response on the horizontal plane.
 *
 * @param {THREE.Vector3} position  Player position (centre of capsule base)
 * @param {number}        radius    Player collision radius
 * @param {THREE.Box3[]}  boxes     World bounding boxes to test against
 * @returns {THREE.Vector3}         Corrected position (new Vector3, input unchanged)
 */
export function checkAABB(position, radius, boxes) {
  const corrected = position.clone();

  for (const box of boxes) {
    // Expand box by radius on X and Z only (horizontal plane)
    const minX = box.min.x - radius;
    const maxX = box.max.x + radius;
    const minZ = box.min.z - radius;
    const maxZ = box.max.z + radius;

    // Quick rejection — is the player inside the expanded box?
    if (
      corrected.x < minX || corrected.x > maxX ||
      corrected.z < minZ || corrected.z > maxZ
    ) {
      continue;
    }

    // Compute penetration depth on each axis
    const overlapPosX = maxX - corrected.x; // pushing left  (-x)
    const overlapNegX = corrected.x - minX; // pushing right (+x)
    const overlapPosZ = maxZ - corrected.z; // pushing back  (-z)
    const overlapNegZ = corrected.z - minZ; // pushing fwd   (+z)

    // Find smallest penetration axis
    const minOverlapX = Math.min(overlapPosX, overlapNegX);
    const minOverlapZ = Math.min(overlapPosZ, overlapNegZ);

    if (minOverlapX <= minOverlapZ) {
      // Resolve on X axis
      if (overlapNegX < overlapPosX) {
        corrected.x = minX; // push to left edge
      } else {
        corrected.x = maxX; // push to right edge
      }
    } else {
      // Resolve on Z axis
      if (overlapNegZ < overlapPosZ) {
        corrected.z = minZ; // push to front edge
      } else {
        corrected.z = maxZ; // push to back edge
      }
    }
  }

  return corrected;
}
