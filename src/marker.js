// The target marker: what hangs over the car you're hunting, and how big it reads at a distance (pure, tested).
export const MARKER = {
  height: 5.5, // m above the road at rest
  bob: 0.6, // m up and down
  bobHz: 1.2,
  spinHz: 0.5,
  baseScale: 1, // at `nearM` and closer
  nearM: 20,
  perM: 0.035, // extra scale per metre beyond nearM, so it stays a readable size far away
  maxScale: 8,
  color: 0xffa020,
  glow: 3.5, // colour multiplier (bloom picks it up)
};

/** Where the marker floats and how big, for a target at (x, z) seen from (cx, cz), at time t seconds. */
export function markerPose(x, z, cx, cz, t, cfg = MARKER) {
  const d = Math.hypot(x - cx, z - cz);
  const scale = Math.min(cfg.maxScale, cfg.baseScale + Math.max(0, d - cfg.nearM) * cfg.perM);
  const y = (cfg.height + Math.sin(t * cfg.bobHz * Math.PI * 2) * cfg.bob) * Math.max(1, scale * 0.6);
  return { x, y, z, scale, spin: (t * cfg.spinHz * Math.PI * 2) % (Math.PI * 2), dist: d };
}
