/// <reference path="./geofs.d.ts" />

import type { ICoreEngine } from "../core/types";
import type { Storage } from "../shared/Storage";
import FrameCapture from "../shared/FrameCapture";
import type {
  FrameCaptureOptions,
  FrameCaptureResult,
} from "../shared/FrameCapture";

/**
 * Ambient declarations for the extension.
 *
 * Only two kinds of type belong here:
 *   1. GeoFS page globals the extension reads directly (`geofs.*`, declared
 *      in ./geofs.d.ts).
 *   2. Types that are genuinely ambient — used by more than one module and
 *      not owned by any single file (the shared component contracts below,
 *      the airport registry record, the flight-state machine contract).
 *
 * Types owned by a module (StorageOptions, LogLevel, ModalProps, the
 * TransportMission record, …) are exported from that module and imported
 * where they are needed — do not duplicate them here.
 */

declare global {

  interface AircraftMarkers {
    [key: string]: unknown;
  }

  interface AircraftGroups {
    [key: string]: string[];
  }

  interface AircraftMarkerOptions {
    anchor: number[];
    className: string;
    size: number[];
  }

  /** The extension's own namespace, exposed on `unsafeWindow` at boot. */
  var flightAssistant: ExperimentalFlightInterface.APP;

  interface UserInterface {
    left: HTMLElement | null;
    bottom: HTMLElement | null;
  }

  interface Window {
    flightAssistant: ExperimentalFlightInterface.APP;
    [key: string]: unknown;
  }

  // FuelSystem types
  interface FuelStatus {
    isActive: boolean;
    percentage: number;
    currentGal: number;
    capacityGal: number;
    consumptionRateGalPerSec: number;
  }

  // Input component shared types
  type InputType = 'int' | 'float' | 'number' | 'range' | 'color' | 'boolean' | 'text';
  type InputNotifyMode = 'input' | 'apply' | 'both' | 'none';

  // Modal component types
  type ModalType = "default" | "success" | "warning" | "error" | "info";
  type ModalPosition = "center" | "top" | "bottom" | "top-right" | "bottom-right";

  interface ModalButton {
    text: string;
    onClick: () => void;
    style?: "primary" | "secondary" | "danger" | "ghost";
  }

  interface ModalProps {
    title?: string;
    content: string | HTMLElement; // Can be raw text or HTML string
    type?: ModalType;
    position?: ModalPosition;
    overlay?: boolean;
    buttons?: ModalButton[];
    icon?: string; // HTML string or path to icon or emoji
    width?: string; // e.g. "max-w-md", "max-w-xl", "w-full"
    duration?: number; // Auto close after ms
  }

  /** A value accepted by an Input control (number, string, or boolean). */
  type InputValue = number | string | boolean;

  interface InputRef {
    reset(overrideValue?: InputValue): void;
    resetToDefault(overrideValue?: InputValue): void;
    setValue?(val: InputValue): void;
  }

  interface InputProps {
    name?: string;
    label?: string;
    comment?: string;
    type?: InputType;
    resource?: string | object;
    value?: InputValue;
    onChange?(value: InputValue): void;
    onApply?(value: InputValue): void;
    debounceApply?: number; // ms
    notifyMode?: InputNotifyMode;
    notifyCategory?: string;
    unit?: string; // display unit (e.g., '%', 'NM', 's')
    showLimits?: boolean; // show min/max under the slider
    minLabel?: string;
    maxLabel?: string;
    valueFormatter?: (v: number | string) => string;
    min?: number;
    max?: number;
    step?: number | string;
    variant?: 'default' | 'compact' | 'small' | 'wide';
    ref?: (r: InputRef) => void;
    disabled?: boolean;
    placeholder?: string;
    ariaLabel?: string;
  }

  // ---------------------------------------------------------------------
  // Airport registry (src/modules/career/AirportDatabase.ts)
  // ---------------------------------------------------------------------
  interface AirportInfo {
    icao: string;
    name?: string;
    lat: number;
    lon: number;
    /** Field elevation in feet MSL. */
    elevationFt: number;
    heading?: number;
    runwayHeading?: string;
    lengthFeet?: number;
    widthFeet?: number;
    country?: string;
    city?: string;
    /**
     * True for registry rows that carry a position but no airport identity
     * (GeoFS numeric runway rows). Usable as a position, never as a
     * contract destination.
     */
    synthetic?: boolean;
  }

  // ---------------------------------------------------------------------
  // Flight state machine (src/modules/career/FlightStateMachine.ts)
  // ---------------------------------------------------------------------
  type FlightState =
    | "PARKED"
    | "TAXI"
    | "TAKEOFF_ROLL"
    | "LIFTOFF_PENDING"
    | "AIRBORNE_CONFIRMED"
    | "IN_FLIGHT"
    | "TOUCHDOWN_PENDING"
    | "LANDING_CONFIRMED";

  interface FlightTrackingData {
    departureIcao: string;
    departureCoords: [number, number, number];
    takeoffTimestamp: number;
    maxGForce: number;
    lastVerticalSpeedFpm: number;
    touchdownVsfpm: number;
    flownDistanceNm: number;
  }

  // ---------------------------------------------------------------------
  // Transport and career types
  // ---------------------------------------------------------------------
  type TransportType = "passenger" | "cargo";
  type TransportCategory = "Bush / GA" | "Regional" | "Airliner" | "Cargo" | "VIP";
  type AircraftSilhouette =
    | "airliner"
    | "regional"
    | "turboprop"
    | "ga"
    | "heavy"
    | "business";

  interface TransportPayload {
    type: TransportType;
    amount: number;
    maxCapacity: number;
  }

  interface AircraftInfoPreset {
    aircraftId: string;
    model: string;
    silhouette: AircraftSilhouette;
  }

  interface TransportMission {
    id: string;
    category: TransportCategory;
    /** GeoFS aircraft id the contract is bound to. */
    aircraftId: string;
    aircraftModel: string;
    silhouette: AircraftSilhouette;
    originIcao: string;
    originAirport: AirportInfo;
    destinationIcao: string;
    destinationAirport: AirportInfo;
    /** Great-circle distance of the route (NM). */
    fixedDistanceNm: number;
    initialBearingDeg: number;
    initialBearingFormatted: string;
    payload: TransportPayload;
    /** Fixed customer contract amount ($). */
    grossRevenue: number;
    ratePerUnitNm: number;
    baseHandlingFee: number;
    expectedDurationMs: number;
    timeLimitMs: number;
    fuelRequiredPercent: number;
    recommendedAircraft: string;
    isAccepted: boolean;
    acceptedAt?: number;
    /** 30-minute dispatch slot index. */
    timeSlotIndex: number;
    /** Distance flown so far (NM) — survives reloads and multi-session flights. */
    cumulativeFlownNm?: number;
    /** Airborne simulator time so far (ms) — survives reloads. */
    elapsedFlightMs?: number;
    /** Mission fuel baseline (gal), retained across reloads. */
    fuelStartGal?: number;
    /** Deadline passed: the flight is still tracked through the landing. */
    isExpired?: boolean;
    lastSavedLla?: [number, number, number];
    lastSavedFuelGal?: number;
  }

  /** Settlement breakdown written into every completed logbook entry. */
  interface FlightFinancials {
    fixedDistanceNm: number;
    baseHandlingFee: number;
    ratePerUnitNm: number;
    grossContractRevenue: number;
    smoothnessBonus: number;
    timingBonus: number;
    landingPenalty: number;
    totalBonusPenalty: number;
    burnedFuelGal: number;
    fuelPricePerGal: number;
    fuelCost: number;
    netIncome: number;
    rating?: string;
  }

  /** One recorded flight in the career logbook. */
  interface FlightLogEntry {
    aircraftId: string | number;
    aircraftName: string;
    departureIcao: string;
    arrivalIcao: string;
    takeoffTime: number;
    landingTime: number;
    flightDurationHours: string;
    flownDistanceNm: number;
    fixedDistanceNm: number;
    payloadDescription: string;
    financials?: FlightFinancials;
    fuelCost?: number;
    callsign: string;
    status?: "completed" | "crashed" | "diverted" | "expired";
  }

  // ---------------------------------------------------------------------
  // Market types
  // ---------------------------------------------------------------------
  interface MarketRates {
    passenger: number; // rate per NM per pax
    cargo: number;     // rate per NM per kg
    fuel: number;      // rate per gallon
  }

  interface MarketTrendPoint {
    hour: number;
    rates: MarketRates;
  }
}

declare namespace ExperimentalFlightInterface {
  export interface Status {
    loading: boolean;
    ready: boolean;
    initDelay?: number;
    error?: Error | string;
  }

  /** Shared references the extension exposes to its modules. */
  export interface Refs {
    [key: string]: unknown;
  }
  /** The live GeoFS/extension instance handle exposed to modules. */
  export interface Instance {
    [key: string]: unknown;
  }
  export interface APP {
    /** Userscript version — from GM.info, or the build-time constant. */
    version: string;
    core?: ICoreEngine;
    status?: Status;
    refs: Refs;
    instance: Instance;
    /** The GM-backed storage facade (src/shared/Storage.ts). */
    Storage?: Storage;
    frameCapture?: typeof FrameCapture;
    captureTestFrame?: (options?: FrameCaptureOptions) => Promise<FrameCaptureResult>;
  }
}

declare module "solid-js" {
  namespace JSX {
    interface CoreSVGAttributes<T> {
      name?: string;
      filters?: number[];
    }
  }
}
export { };
