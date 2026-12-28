import { describe, expect, it } from "vitest";
import { areBrakesEngaged, evaluateRefuelConditions } from "../modules/fuel/refuelConditions";

/**
 * Refuel safety-condition gating.
 *
 * Regression for issue #35: the parking brake is a separate toggle from the
 * wheel-brake pad, so engaging only the parking brake must still satisfy the
 * "brakes on" refuel condition.
 */
describe("Refuel conditions (parking brake recognition)", () => {
  describe("areBrakesEngaged", () => {
    it("is true when the wheel-brake pad is held (aircraft.brakesOn)", () => {
      expect(areBrakesEngaged({ brakesOn: true }, { parkingBrake: 0 })).toBe(true);
    });

    it("is true when only the parking brake is engaged (issue #35)", () => {
      // The parking brake does not set aircraft.brakesOn — the fuel tab must
      // still recognise it, otherwise a parked aircraft can never refuel.
      expect(areBrakesEngaged({ brakesOn: false }, { parkingBrake: 1 })).toBe(true);
    });

    it("accepts a boolean parking brake", () => {
      expect(areBrakesEngaged({ brakesOn: false }, { parkingBrake: true })).toBe(true);
    });

    it("accepts the parkingBrakes fallback spelling", () => {
      expect(areBrakesEngaged({ brakesOn: false }, { parkingBrakes: 1 })).toBe(true);
    });

    it("is false when neither the pad nor the parking brake is engaged", () => {
      expect(areBrakesEngaged({ brakesOn: false }, { parkingBrake: 0 })).toBe(false);
      expect(areBrakesEngaged({ brakesOn: false }, { parkingBrake: undefined })).toBe(false);
      expect(areBrakesEngaged({ brakesOn: false }, null)).toBe(false);
    });

    it("is true if either the pad or the parking brake is engaged", () => {
      expect(areBrakesEngaged({ brakesOn: true }, { parkingBrake: 0 })).toBe(true);
      expect(areBrakesEngaged({ brakesOn: false }, { parkingBrake: 1 })).toBe(true);
    });
  });

  describe("evaluateRefuelConditions", () => {
    const parkedAircraft = {
      groundContact: true,
      groundSpeed: 0,
      engine: { on: false },
    };

    it("reports all conditions met with only the parking brake engaged", () => {
      // The exact scenario from issue #35: parked, stopped, engines off, and
      // the parking brake set (but not the held brake pad).
      const conditions = evaluateRefuelConditions(parkedAircraft, { parkingBrake: 1 });
      expect(conditions).toEqual({
        onGround: true,
        brakesOn: true,
        lowSpeed: true,
        enginesOff: true,
      });
      expect(Object.values(conditions).every((c) => c === true)).toBe(true);
    });

    it("blocks refuel when the parking brake is not engaged", () => {
      const conditions = evaluateRefuelConditions(parkedAircraft, { parkingBrake: 0 });
      expect(conditions.brakesOn).toBe(false);
      expect(Object.values(conditions).every((c) => c === true)).toBe(false);
    });

    it("does not let the parking brake satisfy the on-ground/engine conditions", () => {
      // Parking brake alone must not mask an unsafe state.
      const inAir = {
        groundContact: false,
        groundSpeed: 150,
        engine: { on: true },
      };
      const conditions = evaluateRefuelConditions(inAir, { parkingBrake: 1 });
      expect(conditions.brakesOn).toBe(true);
      expect(conditions.onGround).toBe(false);
      expect(conditions.enginesOff).toBe(false);
      expect(Object.values(conditions).every((c) => c === true)).toBe(false);
    });
  });
});
