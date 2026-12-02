/** Presentation speed only; never changes the machine's learning parameters/RPM. */
export function turretVisualRadiansPerSecond(turretSpeed: number): number {
  const speed = Number.isFinite(turretSpeed) ? turretSpeed : 35;
  // Positive Y is counterclockwise viewed from above (+X right, -Z up).
  // 40% of the previous animation rate, with bounded malformed input handling.
  return 1.15 * 0.4 * Math.min(Math.max(speed || 35, 20), 120) / 35;
}
