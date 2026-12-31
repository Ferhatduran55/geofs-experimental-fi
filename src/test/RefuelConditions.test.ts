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
      expect(areBrakesEngaged({ brakesOn: true }, null)).toBe(true);
    });

    it("is true when only the parking brake is engaged (issue #35)", () => {
      // The parking brake mirrors to aircraft.animationValue.parkingBrake; the
      // fuel tab must still recognise it, otherwise a parked aircraft can
      // never refuel.
      expect(
        areBrakesEngaged({ brakesOn: false, animationValue: { parkingBrake: 1 } }, null)
      ).toBe(true);
    });

    it("accepts a boolean parking brake mirror", () => {
      expect(
        areBrakesEngaged({ brakesOn: false, animationValue: { parkingBrake: true } }, null)
      ).toBe(true);
    });

    it("is false when neither the pad nor the parking brake is engaged", () => {
      expect(areBrakesEngaged({ brakesOn: false }, null)).toBe(false);
      expect(areBrakesEngaged({ brakesOn: false, animationValue: {} }, null)).toBe(false);
      expect(areBrakesEngaged({ brakesOn: false, animationValue: { parkingBrake: 0 } }, null)).toBe(
        false
      );
      expect(areBrakesEngaged(null, null)).toBe(false);
    });

    it("is true if either the pad or the parking brake is engaged", () => {
      expect(areBrakesEngaged({ brakesOn: true }, null)).toBe(true);
      expect(
        areBrakesEngaged({ brakesOn: false, animationValue: { parkingBrake: 1 } }, null)
      ).toBe(true);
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
      // the parking brake set (mirrored to animationValue.parkingBrake).
      const parkedWithParkingBrake = {
        ...parkedAircraft,
        brakesOn: false,
        animationValue: { parkingBrake: 1 },
      };
      const conditions = evaluateRefuelConditions(parkedWithParkingBrake, null);
      expect(conditions).toEqual({
        onGround: true,
        brakesOn: true,
        lowSpeed: true,
        enginesOff: true,
      });
      expect(Object.values(conditions).every((c) => c === true)).toBe(true);
    });

    it("blocks refuel when the parking brake is not engaged", () => {
      const conditions = evaluateRefuelConditions(
        { ...parkedAircraft, brakesOn: false, animationValue: {} },
        null
      );
      expect(conditions.brakesOn).toBe(false);
      expect(Object.values(conditions).every((c) => c === true)).toBe(false);
    });

    it("does not let the parking brake satisfy the on-ground/engine conditions", () => {
      // Parking brake alone must not mask an unsafe state.
      const inAir = {
        groundContact: false,
        groundSpeed: 150,
        engine: { on: true },
        brakesOn: false,
        animationValue: { parkingBrake: 1 },
      };
      const conditions = evaluateRefuelConditions(inAir, null);
      expect(conditions.brakesOn).toBe(true);
      expect(conditions.onGround).toBe(false);
      expect(conditions.enginesOff).toBe(false);
      expect(Object.values(conditions).every((c) => c === true)).toBe(false);
    });
  });
});
