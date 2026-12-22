/** Whether a tree's foliage sits between the camera (`from`) and the point it has to see (`to`), seen from above. */
export function blocksView(tree, from, to) {
  const dx = to.x - from.x, dz = to.z - from.z, len2 = dx * dx + dz * dz || 1;
  const k = Math.max(0, Math.min(1, ((tree.x - from.x) * dx + (tree.z - from.z) * dz) / len2));
  return Math.hypot(tree.x - (from.x + dx * k), tree.z - (from.z + dz * k)) < tree.r + 2;
}
