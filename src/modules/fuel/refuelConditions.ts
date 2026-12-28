/**
 * Refuel safety-condition evaluation for the fuel tab.
 *
 * Extracted from the fuel view so the gating logic is pure and testable.
 * GeoFS exposes the aircraft instance and a global `controls` object; this
 * module reads the small slice of state that decides whether refueling is
 * safe.
 */

export interface RefuelConditions {
  onGround: boolean;
  brakesOn: boolean;
  lowSpeed: boolean;
  enginesOff: boolean;
}

/**
 * True when the aircraft's brakes are effectively engaged.
 *
 * GeoFS drives the wheel-brake pad from `controls.brakes` and mirrors it on
 * the aircraft instance as `aircraft.brakesOn` (the held brake key, e.g.
 * Space). The **parking brake** is a separate toggle whose state lives in
 * `controls.parkingBrake`; engaging it does **not** set `aircraft.brakesOn`.
 *
 * The fuel tab must accept either: otherwise an aircraft parked with only the
 * parking brake set (the common case for "stop and refuel") can never satisfy
 * the brakes condition and refueling stays blocked — the bug reported in
 * issue #35. The parking-brake property is read tolerantly (singular
 * `parkingBrake`, the canonical GeoFS name, with a `parkingBrakes` fallback)
 * and accepts boolean or numeric truthiness.
 */
export function areBrakesEngaged(aircraft: unknown, controls: unknown): boolean {
  const ac = aircraft as { brakesOn?: unknown } | null | undefined;
  if (ac && ac.brakesOn === true) return true;

  const c = controls as { parkingBrake?: unknown; parkingBrakes?: unknown } | null | undefined;
  if (!c) return false;
  const parkingBrake = c.parkingBrake ?? c.parkingBrakes;
  return parkingBrake === true || parkingBrake === 1 || parkingBrake === "1";
}

/**
 * Evaluate the four refuel safety conditions from the GeoFS aircraft instance
 * and controls object.
 */
export function evaluateRefuelConditions(
  aircraft: unknown,
  controls: unknown
): RefuelConditions {
  const ac = aircraft as {
    groundContact?: unknown;
    groundSpeed?: unknown;
    engine?: { on?: unknown } | null | undefined;
  } | null | undefined;

  const groundSpeed = Number(ac?.groundSpeed) || 0;
  return {
    onGround: ac?.groundContact === true,
    brakesOn: areBrakesEngaged(ac, controls),
    lowSpeed: groundSpeed < 0.5,
    enginesOff: !ac?.engine?.on,
  };
}
