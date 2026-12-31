import Logger from "../../shared/Logger";
import {
  calculateDistanceNm,
  calculateBearingDeg,
  formatBearingWithCompass,
  findNearestDispatchAirport,
  getGeoFSRunways,
  type AirportInfo,
} from "../career/AirportDatabase";
import { FinancialEngine, type TransportPayload } from "../career/FinancialEngine";
import { MarketEngine } from "../market/MarketEngine";
import {
  AIRCRAFT_TRANSPORT_PRESETS,
  getAircraftTransportPreset,
  type AircraftTransportPreset,
  type TransportCategory,
} from "../../assets/json/AircraftTransportDefs";

const log = Logger.create("TransportEngine");

export type TransportCapability = "none" | "passenger" | "cargo" | "both";

export interface AircraftInfoPreset {
  aircraftId: string;
  model: string;
  silhouette: "airliner" | "regional" | "turboprop" | "ga" | "heavy" | "business";
}

export interface TransportMission {
  id: string;
  category: "Airliner" | "Regional" | "Bush / GA" | "Cargo" | "VIP";
  aircraftId: string;               // GeoFS Aircraft ID
  aircraftModel: string;            // Aircraft Name and Model (live from GeoFS)
  silhouette: "airliner" | "regional" | "turboprop" | "ga" | "heavy" | "business";
  originIcao: string;
  originAirport: AirportInfo;
  destinationIcao: string;
  destinationAirport: AirportInfo;
  fixedDistanceNm: number;          // Fixed Great Circle Distance (NM)
  initialBearingDeg: number;        // Initial Departure Bearing (°)
  initialBearingFormatted: string;  // e.g. "312° (NW)"
  payload: TransportPayload;
  grossRevenue: number;             // Fixed Customer Contract Amount ($)
  ratePerUnitNm: number;
  baseHandlingFee: number;
  expectedDurationMs: number;       // Estimated Flight Duration (ms)
  timeLimitMs: number;
  fuelRequiredPercent: number;      // Recommended Fuel Percentage (%)
  recommendedAircraft: string;
  isAccepted: boolean;
  acceptedAt?: number;
  timeSlotIndex: number;            // 30-minute time block slot index
  cumulativeFlownNm?: number;       // Preserved across reloads and multi-session flights
  elapsedFlightMs?: number;         // Airborne simulator time, preserved across reloads
  fuelStartGal?: number;            // Mission fuel baseline, retained across reloads
  isExpired?: boolean;              // Deadline passed; keep the flight tracked through landing
  lastSavedLla?: [number, number, number];
  lastSavedFuelGal?: number;
}

function createPRNG(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class TransportEngine {
  /** Minimum separation (NM) between the departure and a contract destination. */
  static readonly MIN_CONTRACT_DISTANCE_NM = 2;

  static getCurrentTimeSlot(): number {
    const now = Date.now();
    return Math.floor(now / 1800000); // 30 minutes in ms
  }

  static getDynamicAircraftForCategory(
    category: TransportCategory,
    prng: () => number
  ): AircraftInfoPreset | null {
    // Resolve aircraft IDs, names, categories and silhouettes from the same
    // preset source used for payload/range calculations. A separate hand-written
    // list drifted from GeoFS IDs (for example ID 2 is a Cessna, not a 737),
    // which could dispatch the wrong aircraft for a contract.
    const pool: AircraftInfoPreset[] = Object.entries(AIRCRAFT_TRANSPORT_PRESETS)
      .filter(([, preset]) => preset.category === category)
      .map(([aircraftId, preset]) => ({
        aircraftId,
        model: preset.name,
        silhouette: preset.silhouette,
      }));

    const fallbackPool: AircraftInfoPreset[] = Object.entries(AIRCRAFT_TRANSPORT_PRESETS)
      .filter(([, preset]) => preset.category === "Regional")
      .map(([aircraftId, preset]) => ({
        aircraftId,
        model: preset.name,
        silhouette: preset.silhouette,
      }));

    const availableAircraft = pool.length > 0 ? pool : fallbackPool;
    // An empty pool must not crash the dispatch generator: the offer is
    // simply skipped instead of throwing on an undefined aircraft.
    if (availableAircraft.length === 0) {
      log.warn(`No transport aircraft preset available for category "${category}".`);
      return null;
    }
    const randomValue = Number(prng());
    const safeRandomValue = Number.isFinite(randomValue) ? Math.max(0, Math.min(0.999999999, randomValue)) : 0;
    return availableAircraft[Math.floor(safeRandomValue * availableAircraft.length)] ?? null;
  }

  static generate30MinDeterministicOperations(
    originLat?: number,
    originLon?: number,
    aircraftMassKg: number = 2500,
    _aircraftId?: string | number,
    forceSeed?: number
  ): TransportMission[] {
    const timeSlot = this.getCurrentTimeSlot();
    const geofs = (unsafeWindow as any).geofs;
    const lla =
      originLat !== undefined && originLon !== undefined
        ? [originLat, originLon]
        : geofs?.aircraft?.instance?.llaLocation || [41.2753, 28.7519];

    // Find nearest departure runway from GeoFS (bounded scan, see AirportDatabase)
    log.debug("dispatch: scanning GeoFS runways for the nearest departure…");
    const departure = findNearestDispatchAirport(lla[0], lla[1]);

    const seedBase = forceSeed !== undefined ? forceSeed : timeSlot * 1000003;
    const seed = Math.abs(
      (seedBase ^
        (Math.round(departure.lat * 1000) * 73856093) ^
        (Math.round(departure.lon * 1000) * 19349663) ^
        (Math.round(aircraftMassKg) * 83492791)) >>>
        0
    );
    const prng = createPRNG(seed);

    const allRunways = getGeoFSRunways();
    log.debug(`dispatch: ${allRunways.length} runways parsed, departure ${departure.icao}`);
    const rates = MarketEngine.getCurrentRates();

    const categories: ("Airliner" | "Regional" | "Bush / GA" | "Cargo" | "VIP")[] = [
      "Airliner",
      "Regional",
      "Bush / GA",
      "Cargo",
      "VIP",
      "Airliner",
      "Cargo",
      "Regional",
      "Bush / GA",
      "VIP",
      "Airliner",
      "Regional",
    ];

    const missions: TransportMission[] = [];
    const destUsageCount = new Map<string, number>();

    // Filter available real runways other than departure. A destination must
    // be a named airport: GeoFS keeps identity-less numeric runway rows
    // ("RWY-419") in the registry and offering those produced contracts that
    // could never be matched against a real arrival airport.
    const departureCode = departure.icao.split("|")[0].toUpperCase();
    const validDestinations = allRunways.filter((rw) => {
      if (rw.synthetic) return false;
      const code = rw.icao.split("|")[0].toUpperCase();
      if (code === departureCode) return false;
      return (
        calculateDistanceNm(departure.lat, departure.lon, rw.lat, rw.lon) >
        TransportEngine.MIN_CONTRACT_DISTANCE_NM
      );
    });

    for (let i = 0; i < categories.length; i++) {
      const cat = categories[i];
      const aircraft = this.getDynamicAircraftForCategory(cat, prng);
      if (!aircraft) continue;
      const preset = getAircraftTransportPreset(aircraft.aircraftId, undefined, aircraftMassKg);
      const cruiseSpeedKts = preset.cruiseSpeedKts;
      const maxRangeNm = preset.maxRangeNm;
      const maxPassengers = Number.isFinite(preset.maxPassengers)
        ? Math.max(0, Math.floor(preset.maxPassengers))
        : 0;
      const maxCargoKg = Number.isFinite(preset.maxCargoKg)
        ? Math.max(0, Math.floor(preset.maxCargoKg))
        : 0;

      // An aircraft with no supported payload must not receive a fabricated
      // one-seat/one-kilogram contract just to keep the dispatch count full.
      if (maxPassengers === 0 && maxCargoKg === 0) continue;

      // Realistic mission distance scaled to aircraft range
      const minDist = Math.max(15, Math.round(maxRangeNm * 0.05));
      const maxDist = Math.max(minDist + 20, Math.min(Math.round(maxRangeNm * 0.75), 4500));

      // Prefer real destinations inside the aircraft's operating range. If the
      // preferred distance band has no runway, use a closer in-range field
      // rather than silently offering an impossible over-range contract.
      const inRangeDestinations = validDestinations.filter(
        (rw) => calculateDistanceNm(departure.lat, departure.lon, rw.lat, rw.lon) <= maxDist
      );
      const candidates = inRangeDestinations.filter((rw) => {
        const d = calculateDistanceNm(departure.lat, departure.lon, rw.lat, rw.lon);
        const count = destUsageCount.get(rw.icao) || 0;
        return d >= minDist && count < 2;
      });

      // Low probability of a second offer: prefer airports with no offers yet.
      const zeroOfferCandidates = candidates.filter((rw) => (destUsageCount.get(rw.icao) || 0) === 0);
      const preferredPool =
        zeroOfferCandidates.length > 0 && prng() > 0.2
          ? zeroOfferCandidates
          : candidates.length > 0
          ? candidates
          : inRangeDestinations;

      // Do not manufacture an off-airfield destination or send an aircraft on
      // an over-range route. If no real destination is reachable, omit this offer.
      if (preferredPool.length === 0) continue;

      const destIdx = Math.min(preferredPool.length - 1, Math.floor(prng() * preferredPool.length));
      const destAirport = preferredPool[destIdx];

      destUsageCount.set(destAirport.icao, (destUsageCount.get(destAirport.icao) || 0) + 1);

      const fixedDistanceNm = calculateDistanceNm(
        departure.lat,
        departure.lon,
        destAirport.lat,
        destAirport.lon
      );

      const initialBearingDeg = calculateBearingDeg(
        departure.lat,
        departure.lon,
        destAirport.lat,
        destAirport.lon
      );
      const initialBearingFormatted = formatBearingWithCompass(initialBearingDeg);

      const forcePax = maxCargoKg === 0;
      const forceCargo = maxPassengers === 0;
      const isPax = forcePax
        ? true
        : forceCargo
        ? false
        : cat === "Airliner" ||
          cat === "VIP" ||
          (cat === "Regional" && i % 2 === 0) ||
          (cat === "Bush / GA" && i % 2 === 0);

      let payload: TransportPayload;

      if (isPax) {
        const maxP = maxPassengers;
        const pax = Math.max(1, Math.min(maxP, Math.round(maxP * (0.35 + prng() * 0.65))));

        payload = {
          type: "passenger",
          amount: pax,
          maxCapacity: maxP,
        };
      } else {
        const maxC = maxCargoKg;
        const kg = Math.max(1, Math.min(maxC, Math.round(maxC * (0.35 + prng() * 0.65))));

        payload = {
          type: "cargo",
          amount: kg,
          maxCapacity: maxC,
        };
      }

      const financialPlan = FinancialEngine.calculateFixedContractRevenue(fixedDistanceNm, payload, rates);
      const expectedDurationMs = Math.round((fixedDistanceNm / cruiseSpeedKts) * 3600000);
      const timeLimitMs = Math.round(expectedDurationMs * 2.2 + 300000);
      const fuelRequiredPercent = Math.min(
        100,
        Math.max(20, Math.round((fixedDistanceNm / Math.max(50, maxRangeNm)) * 100 * 1.25))
      );

      missions.push({
        id: `dyn_${timeSlot}_${departure.icao}_${destAirport.icao}_${i}`,
        category: cat,
        aircraftId: aircraft.aircraftId,
        aircraftModel: aircraft.model,
        silhouette: preset.silhouette || aircraft.silhouette,
        originIcao: departure.icao,
        originAirport: departure,
        destinationIcao: destAirport.icao,
        destinationAirport: destAirport,
        fixedDistanceNm,
        initialBearingDeg,
        initialBearingFormatted,
        payload,
        grossRevenue: financialPlan.grossRevenue,
        ratePerUnitNm: financialPlan.ratePerUnitNm,
        baseHandlingFee: financialPlan.baseHandlingFee,
        expectedDurationMs,
        timeLimitMs,
        fuelRequiredPercent,
        recommendedAircraft: aircraft.model,
        isAccepted: false,
        timeSlotIndex: timeSlot,
        cumulativeFlownNm: 0,
        elapsedFlightMs: 0,
      });
    }

    log.info(
      `Generated ${missions.length} dynamic missions originating from real GeoFS runway ${departure.icao}`
    );
    return missions;
  }

  static getPayloadDescription(payload: TransportPayload): string {
    if (payload.type === "passenger") {
      return `${payload.amount} Passengers (${payload.amount * 80} kg)`;
    } else {
      return `${payload.amount.toLocaleString()} kg Air Cargo (${(payload.amount * 2.20462).toFixed(0)} lbs)`;
    }
  }

  static getAircraftPreset(aircraftId?: string | number, massKg?: number): AircraftTransportPreset {
    return getAircraftTransportPreset(aircraftId, undefined, massKg);
  }
}

export default TransportEngine;
