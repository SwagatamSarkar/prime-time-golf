/** Frame-rate independent smoothing: the share to move this frame so that `k60` of the gap closes per 1/60 s, whatever the frame time. */
export const damp = (k60, dt) => 1 - Math.pow(1 - k60, Math.max(0, dt) * 60);
