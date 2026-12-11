import type { MarketRates } from "./MarketEngine";

export interface TransportPayload {
  type: "passenger" | "cargo";
  amount: number;       // Pax count or kg cargo
  maxCapacity: number;
}

export interface FlightFinancials {
  // --- Fixed Contract Data (Locked with Customer) ---
  fixedDistanceNm: number;          // Great circle departure-arrival distance (NM)
  baseHandlingFee: number;          // Fixed operational/handling fee ($)
  ratePerUnitNm: number;            // Rate per unit distance ($/pax/NM or $/kg/NM)
  grossContractRevenue: number;     // Total gross amount paid by customer ($)

  // --- Flight Performance & Comfort (Pilot Performance) ---
  smoothnessBonus: number;          // Smooth landing and stable flight bonus (+$)
  timingBonus: number;              // On-time arrival bonus/deduction (+$ / -$)
  landingPenalty: number;           // Hard landing / excess G penalty (-$)
  totalBonusPenalty: number;        // Net performance difference ($)

  // --- Operational Costs (Expenses Incurred) ---
  burnedFuelGal: number;            // Total fuel consumed during flight (gal)
  fuelPricePerGal: number;          // Fuel price per gallon at landing ($/gal)
  fuelCost: number;                 // Total fuel expense (-$)
  landingFee: number;               // Airport landing/taxi fee (-$)
  maintenanceFee: number;           // Aircraft wear & maintenance share (-$)

  // --- Final Financial Result (Net P&L) ---
  totalExpenses: number;            // Total operational expenses ($)
  netIncome: number;                // Final NET PROFIT earned ($)
  rating: "S" | "A" | "B" | "C" | "D";
}

export class FinancialEngine {
  /**
   * Calculate Fixed Contract Price at the moment of mission generation / acceptance.
   * This value NEVER changes regardless of the actual path flown.
   */
  static calculateFixedContractRevenue(
    fixedDistanceNm: number,
    payload: TransportPayload,
    rates: MarketRates
  ): { grossRevenue: number; ratePerUnitNm: number; baseHandlingFee: number } {
    const baseHandlingFee = Number.isFinite(rates.baseContractFee)
      ? Math.max(0, rates.baseContractFee)
      : 0;
    const distanceNm = Number.isFinite(fixedDistanceNm) ? Math.max(0, fixedDistanceNm) : 0;
    const payloadAmount = Number.isFinite(payload.amount) ? Math.max(0, payload.amount) : 0;
    let ratePerUnitNm = 0;

    if (payload.type === "passenger") {
      ratePerUnitNm = Number.isFinite(rates.passengerRatePerNm)
        ? Math.max(0, rates.passengerRatePerNm)
        : 0;
    } else {
      ratePerUnitNm = Number.isFinite(rates.cargoRatePerNm)
        ? Math.max(0, rates.cargoRatePerNm)
        : 0;
    }

    const distanceRevenue = payloadAmount * distanceNm * ratePerUnitNm;
    const grossRevenue = Math.round(baseHandlingFee + distanceRevenue);

    return {
      grossRevenue,
      ratePerUnitNm,
      baseHandlingFee,
    };
  }

  /**
   * Final Settlement on Landing:
   * Calculates net income by taking the fixed contract revenue, adding performance incentives,
   * and deducting actual operational expenses (fuel burned, penalties, wear & tear).
   */
  static calculateSettlement(
    grossContractRevenue: number,
    fixedDistanceNm: number,
    ratePerUnitNm: number,
    baseHandlingFee: number,
    flightDurationMs: number,
    expectedDurationMs: number,
    maxGForce: number,
    touchdownVsfpm: number,
    burnedFuelGal: number,
    currentFuelRatePerGal: number,
    additionalFees?: { landingFee?: number; maintenanceFee?: number }
  ): FlightFinancials {
    const safeNonNegative = (value: number, fallback: number = 0): number =>
      Number.isFinite(value) ? Math.max(0, value) : fallback;

    const safeGrossRevenue = safeNonNegative(grossContractRevenue);
    const safeDistanceNm = safeNonNegative(fixedDistanceNm);
    const safeRatePerUnitNm = safeNonNegative(ratePerUnitNm);
    const safeHandlingFee = safeNonNegative(baseHandlingFee);
    const safeFlightDurationMs = safeNonNegative(flightDurationMs);
    const safeExpectedDurationMs = safeNonNegative(expectedDurationMs);
    const safeMaxGForce = Number.isFinite(maxGForce) ? maxGForce : 1;
    const safeTouchdownVsfpm = Number.isFinite(touchdownVsfpm) ? touchdownVsfpm : 0;
    const safeBurnedFuelGal = safeNonNegative(burnedFuelGal);
    const safeFuelPrice = safeNonNegative(currentFuelRatePerGal);

    // 1. Performance Bonus & Penalties
    let smoothnessBonus = 0;
    let landingPenalty = 0;
    let timingBonus = 0;

    // Smooth landing check (Touchdown Vertical Speed)
    // Positive or mild negative VS is smooth (e.g. -50 to -250 fpm)
    if (safeTouchdownVsfpm > -250) {
      smoothnessBonus += Math.round(safeGrossRevenue * 0.10); // +10% Butter Landing Bonus
    } else if (safeTouchdownVsfpm < -750) {
      landingPenalty += Math.round(safeGrossRevenue * 0.35); // -35% Crash/Heavy Impact Penalty
    } else if (safeTouchdownVsfpm < -450) {
      landingPenalty += Math.round(safeGrossRevenue * 0.15); // -15% Hard Landing Penalty
    }

    // G-Force Penalty
    if (safeMaxGForce > 3.0) {
      landingPenalty += Math.round(safeGrossRevenue * 0.20); // -20% Passenger Terror / Structural stress
    } else if (safeMaxGForce > 2.2) {
      landingPenalty += Math.round(safeGrossRevenue * 0.08);
    } else if (safeMaxGForce <= 1.5) {
      smoothnessBonus += Math.round(safeGrossRevenue * 0.05); // +5% Passenger Comfort
    }

    // Timing Bonus (capped at ±10%)
    if (safeExpectedDurationMs > 0 && safeFlightDurationMs > 0) {
      const timeDiff = safeExpectedDurationMs - safeFlightDurationMs;
      const ratio = timeDiff / safeExpectedDurationMs;
      timingBonus = Math.round(safeGrossRevenue * Math.max(-0.10, Math.min(0.10, ratio)));
    }

    const totalBonusPenalty = smoothnessBonus + timingBonus - landingPenalty;

    // 2. Operational Costs (Real expenses incurred)
    const fuelCost = Math.round(safeBurnedFuelGal * safeFuelPrice);
    const landingFee = safeNonNegative(additionalFees?.landingFee ?? 0);
    const maintenanceFee = safeNonNegative(additionalFees?.maintenanceFee ?? 0);
    const totalExpenses = fuelCost + landingFee + maintenanceFee;

    // 3. Final Net Income
    const netIncome = Math.max(0, safeGrossRevenue + totalBonusPenalty - totalExpenses);

    // 4. Performance Rating
    let rating: "S" | "A" | "B" | "C" | "D" = "C";
    if (safeGrossRevenue > 0) {
      const performanceRatio = (safeGrossRevenue + totalBonusPenalty) / safeGrossRevenue;
      if (landingPenalty === 0 && performanceRatio >= 1.10) rating = "S";
      else if (landingPenalty === 0 && performanceRatio >= 1.0) rating = "A";
      else if (landingPenalty <= safeGrossRevenue * 0.15) rating = "B";
      else if (landingPenalty <= safeGrossRevenue * 0.30) rating = "C";
      else rating = "D";
    }

    return {
      fixedDistanceNm: safeDistanceNm,
      baseHandlingFee: safeHandlingFee,
      ratePerUnitNm: safeRatePerUnitNm,
      grossContractRevenue: safeGrossRevenue,
      smoothnessBonus,
      timingBonus,
      landingPenalty,
      totalBonusPenalty,
      burnedFuelGal: Number(safeBurnedFuelGal.toFixed(2)),
      fuelPricePerGal: safeFuelPrice,
      fuelCost,
      landingFee,
      maintenanceFee,
      totalExpenses,
      netIncome,
      rating,
    };
  }
}
