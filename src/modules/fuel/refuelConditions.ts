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
 * GeoFS drives the wheel-brake pad from `controls.brakes` and mirrors the
 * engaged state on the aircraft instance as `aircraft.brakesOn`. Both the held
 * brake (Space) and the parking-brake toggle
 * (`controls.setters.toggleParkingBrake.set()`, bound to `;`) write to
 * `aircraft.brakesOn`, and the parking-brake state is also mirrored to
 * `aircraft.animationValue.parkingBrake`.
 *
 * The fuel tab must accept an engaged brake or parking brake: otherwise an
 * aircraft parked with the parking brake set (the common "stop and refuel"
 * case) can never satisfy the brakes condition and refueling stays blocked —
 * the bug reported in issue #35. State is read from the aircraft instance
 * (the authoritative source); the old `controls.parkingBrake` flag does not
 * exist in real GeoFS.
 */
export function areBrakesEngaged(aircraft: unknown, _controls: unknown): boolean {
  const ac = aircraft as {
    brakesOn?: unknown;
    animationValue?: { parkingBrake?: unknown } | null | undefined;
  } | null | undefined;

  if (!ac) return false;
  if (ac.brakesOn === true) return true;

  // Parking-brake mirror on the animation values (1 when engaged).
  const parkingBrake = ac.animationValue?.parkingBrake;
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
