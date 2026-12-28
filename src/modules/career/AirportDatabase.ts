import Logger from "../../shared/Logger";

const log = Logger.create("AirportDatabase");

export interface AirportInfo {
  icao: string;
  name?: string;
  lat: number;
  lon: number;
  elevationFt: number;
  heading?: number;
  runwayHeading?: string;
  lengthFeet?: number;
  widthFeet?: number;
  country?: string;
  city?: string;
  /**
   * True for registry rows that carry a position but no airport identity
   * (GeoFS numeric runway rows). Such entries are usable as a position but
   * must never be offered as a contract destination.
   */
  synthetic?: boolean;
}

/**
 * Calculate an unrounded Great-Circle Haversine distance in Nautical Miles.
 * Keep this precision for incremental flight tracking, where per-tick distances
 * are much smaller than the tenth-of-a-mile display precision.
 */
export function calculateDistanceNmPrecise(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3440.065; // Earth radius in NM
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const clampedA = Math.max(0, Math.min(1, a));
  const c = 2 * Math.atan2(Math.sqrt(clampedA), Math.sqrt(1 - clampedA));
  return R * c;
}

/**
 * Calculate Great-Circle Haversine distance rounded to the nearest 0.1 NM for display.
 */
export function calculateDistanceNm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  return Number(calculateDistanceNmPrecise(lat1, lon1, lat2, lon2).toFixed(1));
}

export const calculateGreatCircleNm = calculateDistanceNm;

/**
 * Calculate Initial Bearing / Heading (0 - 360°)
 */
export function calculateBearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLon);
  return Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360);
}

export function formatBearingWithCompass(bearing: number): string {
  const cardinals = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "N"];
  const compassIndex = Math.round(bearing / 45) % 8;
  return `${bearing.toString().padStart(3, "0")}° (${cardinals[compassIndex]})`;
}

/**
 * Cleanly format display label for an airport using ONLY what exists in GeoFS
 */
export function formatAirportDisplay(ap: AirportInfo): { mainTitle: string; subDetail: string } {
  const icao = ap.icao || "AIRPORT";
  const name = ap.name && ap.name !== icao ? ap.name : "";
  const locationParts = [ap.city, ap.country].filter(Boolean);
  const locationStr = locationParts.join(", ");

  const mainTitle = name ? `${icao} - ${name}` : icao;
  let subDetail = locationStr;
  if (ap.elevationFt !== undefined && ap.elevationFt !== 0) {
    subDetail = subDetail ? `${subDetail} • Elev: ${Math.round(ap.elevationFt)} ft` : `Elev: ${Math.round(ap.elevationFt)} ft`;
  }
  if (ap.runwayHeading) {
    subDetail = subDetail ? `${subDetail} • ${ap.runwayHeading}` : ap.runwayHeading;
  }
  if (ap.lengthFeet) {
    subDetail = subDetail ? `${subDetail} • Rwy: ${ap.lengthFeet.toLocaleString()} ft` : `Rwy: ${ap.lengthFeet.toLocaleString()} ft`;
  }

  return { mainTitle, subDetail: subDetail || "Runway Airfield" };
}

/**
 * Fetch all available runways directly and comprehensively from GeoFS engine
 */
// Parsed-runway cache: one walk serves the nearest-airport scan and the
// dispatch generator within the same burst instead of re-walking live GeoFS
// collections (which can be huge and mutate under our feet on beta builds).
let runwayCache: { at: number; list: AirportInfo[] } | null = null;

export function clearRunwayCache(): void {
  runwayCache = null;
}

export function getGeoFSRunways(): AirportInfo[] {
  const geofs = (typeof unsafeWindow !== "undefined" ? (unsafeWindow as any) : (globalThis as any))?.geofs;
  if (!geofs) return [];
  if (runwayCache && Date.now() - runwayCache.at < 10000) return runwayCache.list;

  const results: AirportInfo[] = [];
  const seenIndex = new Map<string, number>();
  // Hard cap: a pathological live collection must cost bounded time, never a
  // frozen main thread (a stuck Runtime.evaluate takes the whole run down).
  const MAX_RUNWAY_ENTRIES = 100000;
  let processed = 0;

  const processRunwayObj = (rw: any) => {
    if (!rw || processed >= MAX_RUNWAY_ENTRIES) return;
    processed++;
    // GeoFS also stores runway rows positionally:
    // [name, heading, lat, lon, major, freq, ident, slope] with name "ICAO|IDENT".
    if (Array.isArray(rw) && typeof rw[0] === "string") {
      const parts = String(rw[0]).split("|");
      rw = {
        icao: parts[0],
        name: rw[0],
        heading: typeof rw[1] === "number" && rw[1] >= 0 ? rw[1] : undefined,
        location: [rw[2], rw[3], 0],
      };
    }
    const loc = rw.threshold || rw.location || rw.lla || (Array.isArray(rw) ? rw : null);
    if (!loc || !Array.isArray(loc) || loc.length < 2) return;

    const lat = Number(loc[0]);
    const lon = Number(loc[1]);
    if (isNaN(lat) || isNaN(lon) || (lat === 0 && lon === 0)) return;

    const icao = String(rw.icao || rw.id || rw.name || "").toUpperCase().trim();
    const key = icao || `${lat.toFixed(3)},${lon.toFixed(3)}`;
    // Rows without a real identity (GeoFS numeric rows) are positional only:
    // they must never be offered as a contract destination.
    const synthetic =
      rw.synthetic === true || icao === "" || icao === "RWY" || icao.startsWith("RWY-");
    const elevationFt = Number(rw.elevation || (loc.length > 2 ? loc[2] : 0) || 0) * 3.28084;

    // The same airport appears in several collections (object rows carry
    // elevation, positional rows and grid rows often do not). Keep the first
    // sighting but upgrade its elevation when a later source has real data.
    const existingIdx = seenIndex.get(key);
    if (existingIdx !== undefined) {
      const prev = results[existingIdx];
      const newElev = Math.round(elevationFt);
      if (!prev.elevationFt && newElev > 0) prev.elevationFt = newElev;
      return;
    }
    seenIndex.set(key, results.length);
    const name = rw.name && rw.name !== icao ? String(rw.name).trim() : rw.title;
    const city = rw.city || rw.locality || undefined;
    const country = rw.country || rw.c || undefined;
    const heading = typeof rw.heading === "number" && rw.heading >= 0 ? Math.round(rw.heading) : undefined;
    const runwayHeading = heading !== undefined ? `RWY ${heading.toString().padStart(3, "0")}°` : undefined;
    const lengthFeet = rw.lengthFeet !== undefined ? Math.round(Number(rw.lengthFeet)) : (rw.length ? Math.round(Number(rw.length) * 3.28084) : undefined);
    const widthFeet = rw.widthFeet !== undefined ? Math.round(Number(rw.widthFeet)) : (rw.width ? Math.round(Number(rw.width) * 3.28084) : undefined);

    results.push({
      icao: icao || "RWY",
      name,
      lat,
      lon,
      elevationFt: Math.round(elevationFt),
      heading,
      runwayHeading,
      lengthFeet,
      widthFeet,
      country,
      city,
      synthetic,
    });
  };

  // 1. Check geofs.runways.nearRunways
  if (geofs.runways?.nearRunways) {
    const nr = geofs.runways.nearRunways;
    if (typeof nr === "object") {
      for (const k of Object.keys(nr)) processRunwayObj(nr[k]);
    }
  }

  // 2. Check geofs.runways.tempRunways
  if (geofs.runways?.tempRunways) {
    const tr = geofs.runways.tempRunways;
    if (typeof tr === "object") {
      for (const k of Object.keys(tr)) processRunwayObj(tr[k]);
    }
  }

  // 3. Check geofs.runways.runways
  if (geofs.runways?.runways) {
    const rw = geofs.runways.runways;
    if (Array.isArray(rw)) {
      for (const r of rw) processRunwayObj(r);
    } else if (typeof rw === "object") {
      for (const k of Object.keys(rw)) processRunwayObj(rw[k]);
    }
  }

  // 4. Check geofs.initialRunways
  if (Array.isArray(geofs.initialRunways)) {
    for (const r of geofs.initialRunways) {
      if (Array.isArray(r) && r.length >= 2) {
        processRunwayObj({
          icao: `RWY-${Math.abs(Math.round(r[0] * 10)) % 1000}`,
          location: r,
          heading: r.length > 3 ? r[3] : undefined,
          elevation: r.length > 2 ? r[2] : 0,
          // GeoFS numeric rows have no airport identity: they are a valid
          // position but never a contract destination.
          synthetic: true,
        });
      }
    }
  }

  // 5. Check geofs.majorRunwayGrid (GeoFS global major runway database)
  if (geofs.majorRunwayGrid && typeof geofs.majorRunwayGrid === "object") {
    try {
      const grid = geofs.majorRunwayGrid;
      for (const lonKey of Object.keys(grid)) {
        if (processed >= MAX_RUNWAY_ENTRIES) break;
        const latCol = grid[lonKey];
        if (latCol && typeof latCol === "object") {
          for (const latKey of Object.keys(latCol)) {
            if (processed >= MAX_RUNWAY_ENTRIES) break;
            const arr = latCol[latKey];
            if (Array.isArray(arr)) {
              for (let i = 0; i < arr.length; i++) {
                const r = arr[i];
                if (Array.isArray(r) && r.length >= 6) {
                  // r[0]: icao, r[1]: lengthFeet, r[2]: widthFeet, r[3]: heading, r[4]: lat, r[5]: lon
                  processRunwayObj({
                    icao: r[0],
                    location: [r[4], r[5], 0],
                    heading: r[3],
                    lengthFeet: r[1],
                    widthFeet: r[2],
                  });
                }
              }
            }
          }
        }
      }
    } catch (e) {
      log.debug("Failed reading majorRunwayGrid:", e);
    }
  }

  // Only cache a non-empty walk: an empty result usually means the host data
  // is still loading and must not poison lookups for the next 10 seconds.
  if (results.length > 0) runwayCache = { at: Date.now(), list: results };
  return results;
}

/**
 * Fast spatial search for GeoFS runways around a specific coordinate.
 * Instead of traversing the entire planet, this queries only the 3-9 grid cells
 * in geofs.majorRunwayGrid[lonIndex][latIndex] within radiusNm, plus geofs.runways.nearRunways.
 */
export function getNearGeoFSRunways(centerLat: number, centerLon: number, radiusNm: number): AirportInfo[] {
  const geofs = (typeof unsafeWindow !== "undefined" ? (unsafeWindow as any) : (globalThis as any))?.geofs;
  if (!geofs) return [];

  const results: AirportInfo[] = [];
  const seenIcaos = new Set<string>();

  const processRunwayObj = (rw: any) => {
    if (!rw) return;
    const loc = rw.threshold || rw.location || rw.lla || (Array.isArray(rw) ? rw : null);
    if (!loc || !Array.isArray(loc) || loc.length < 2) return;

    const lat = Number(loc[0]);
    const lon = Number(loc[1]);
    if (isNaN(lat) || isNaN(lon) || (lat === 0 && lon === 0)) return;

    const icao = String(rw.icao || rw.id || rw.name || "").toUpperCase().trim();
    const key = icao || `${lat.toFixed(3)},${lon.toFixed(3)}`;
    const synthetic =
      rw.synthetic === true || icao === "" || icao === "RWY" || icao.startsWith("RWY-");
    if (seenIcaos.has(key)) return;
    seenIcaos.add(key);

    const elevationFt = Number(rw.elevation || (loc.length > 2 ? loc[2] : 0) || 0) * 3.28084;
    const name = rw.name && rw.name !== icao ? String(rw.name).trim() : rw.title;
    const city = rw.city || rw.locality || undefined;
    const country = rw.country || rw.c || undefined;
    const heading = typeof rw.heading === "number" && rw.heading >= 0 ? Math.round(rw.heading) : undefined;
    const runwayHeading = heading !== undefined ? `RWY ${heading.toString().padStart(3, "0")}°` : undefined;
    const lengthFeet = rw.lengthFeet !== undefined ? Math.round(Number(rw.lengthFeet)) : (rw.length ? Math.round(Number(rw.length) * 3.28084) : undefined);
    const widthFeet = rw.widthFeet !== undefined ? Math.round(Number(rw.widthFeet)) : (rw.width ? Math.round(Number(rw.width) * 3.28084) : undefined);

    results.push({
      icao: icao || "RWY",
      name,
      lat,
      lon,
      elevationFt: Math.round(elevationFt),
      heading,
      runwayHeading,
      lengthFeet,
      widthFeet,
      country,
      city,
      synthetic,
    });
  };

  // 1. Check nearRunways (already local to player)
  if (geofs.runways?.nearRunways) {
    const nr = geofs.runways.nearRunways;
    if (typeof nr === "object") {
      for (const k of Object.keys(nr)) processRunwayObj(nr[k]);
    }
  }

  // 2. Fast spatial 1x1 degree grid lookup around center coordinates
  // 1 degree latitude is ~60 NM.
  if (geofs.majorRunwayGrid && typeof geofs.majorRunwayGrid === "object") {
    const grid = geofs.majorRunwayGrid;
    const degRadius = Math.ceil(radiusNm / 60) + 1;
    const latInt = Math.floor(centerLat);
    const lonInt = Math.floor(centerLon);

    for (let dLon = -degRadius; dLon <= degRadius; dLon++) {
      const lonKey = lonInt + dLon;
      const latCol = grid[lonKey];
      if (!latCol || typeof latCol !== "object") continue;

      for (let dLat = -degRadius; dLat <= degRadius; dLat++) {
        const latKey = latInt + dLat;
        const cellRunways = latCol[latKey];
        if (!Array.isArray(cellRunways)) continue;

        for (let i = 0; i < cellRunways.length; i++) {
          const r = cellRunways[i];
          if (Array.isArray(r) && r.length >= 6) {
            processRunwayObj({
              icao: r[0],
              location: [r[4], r[5], 0],
              heading: r[3],
              lengthFeet: r[1],
              widthFeet: r[2],
            });
          }
        }
      }
    }
  }

  return results;
}

/**
 * Helper to validate genuine ICAO code (e.g. LTFM, KJFK, not '35L', '05', 'RWY')
 */
export function isValidIcaoCode(code?: string): boolean {
  if (!code) return false;
  const clean = String(code).trim().toUpperCase();
  if (clean.length < 3 || clean.length > 5) return false;
  if (/^\d{1,2}[LRC]?$/.test(clean)) return false;
  if (clean.startsWith("RWY") || clean.startsWith("RUNWAY")) return false;
  if (!/[A-Z]/.test(clean)) return false;
  return true;
}

/**
 * Find the nearest airport/runway from GeoFS's runway data.
 *
 * NOTE: GeoFS's native `runways.getNearestRunway` is deliberately NOT used.
 * On GeoFS v4 it returned wrong airports (RJTT for Istanbul coordinates) and
 * was observed hanging the main thread while GeoFS rebuilds its runway
 * collections mid-flight — a synchronous hang there froze every later
 * Runtime.evaluate and took whole test runs down. The bounded scan below is
 * deterministic and always terminates.
 */
export function findNearestAirport(lat: number, lon: number): AirportInfo {
  const allRunways = getGeoFSRunways();
  if (allRunways.length > 0) {
    let nearest = allRunways[0];
    let minDist = calculateDistanceNm(lat, lon, nearest.lat, nearest.lon);

    for (let i = 1; i < allRunways.length; i++) {
      const dist = calculateDistanceNm(lat, lon, allRunways[i].lat, allRunways[i].lon);
      if (dist < minDist) {
        minDist = dist;
        nearest = allRunways[i];
      }
    }
    return nearest;
  }

  return {
    icao: "ORIG",
    lat,
    lon,
    elevationFt: 0,
    heading: 270,
  };
}

/**
 * Maximum distance (NM) at which an identity-less runway row is still
 * considered to belong to the nearest named airport.
 */
export const MAX_DISPATCH_IDENTIFIER_NM = 10;

/**
 * Maximum distance (NM) at which the nearest runway row's elevation is still
 * considered a usable stand-in for the local ground level.
 *
 * Beyond this radius the aircraft is no longer "near a field": the nearest
 * registry row's elevation is unrelated to the terrain actually beneath the
 * aircraft, so using it as a ground reference would turn a MSL altitude into a
 * meaningless height above ground. Returning null (unknown) keeps the state
 * machine on its relative-evidence path instead of a wrong AGL.
 */
export const MAX_GROUND_ELEVATION_DISTANCE_NM = 50;

/**
 * Elevation (ft MSL) of the ground around a position, or null when the
 * runway registry carries no usable information.
 *
 * GeoFS reports MSL altitude, so the local ground level is what turns an
 * altitude reading into a height above ground. When the registry is empty
 * (or its nearest row has no elevation) the honest answer is "unknown" —
 * callers must then rely on relative evidence instead of pretending the
 * terrain sits at sea level.
 */
export function findNearestGroundElevationFt(lat: number, lon: number): number | null {
  const allRunways = getGeoFSRunways();
  if (allRunways.length === 0) return null;

  let nearest = allRunways[0];
  let minDist = calculateDistanceNm(lat, lon, nearest.lat, nearest.lon);
  for (let i = 1; i < allRunways.length; i++) {
    const dist = calculateDistanceNm(lat, lon, allRunways[i].lat, allRunways[i].lon);
    if (dist < minDist) {
      minDist = dist;
      nearest = allRunways[i];
    }
  }
  // A runway far from the aircraft is not the local terrain: its elevation
  // would corrupt the height-above-ground computation. Honour "unknown".
  if (minDist > MAX_GROUND_ELEVATION_DISTANCE_NM) return null;
  const elevation = Number(nearest.elevationFt);
  if (!Number.isFinite(elevation) || elevation <= 0) return null;
  return elevation;
}

/**
 * Nearest airfield that can carry a contract identity.
 *
 * GeoFS keeps a few runway rows without an ICAO (numeric spawn rows). When
 * such a row happens to be the closest thing to the aircraft, a contract
 * would be dispatched from — and settled at — a pseudo code such as
 * "RWY-419". This resolver keeps the position but prefers the closest named
 * airport in the same area.
 */
export function findNearestDispatchAirport(lat: number, lon: number): AirportInfo {
  const allRunways = getGeoFSRunways();
  if (allRunways.length === 0) {
    return { icao: "ORIG", lat, lon, elevationFt: 0, heading: 270 };
  }

  let nearest = allRunways[0];
  let minDist = calculateDistanceNm(lat, lon, nearest.lat, nearest.lon);
  for (let i = 1; i < allRunways.length; i++) {
    const dist = calculateDistanceNm(lat, lon, allRunways[i].lat, allRunways[i].lon);
    if (dist < minDist) {
      minDist = dist;
      nearest = allRunways[i];
    }
  }
  if (!nearest.synthetic) return nearest;

  let best: AirportInfo | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const rw of allRunways) {
    if (rw.synthetic) continue;
    const dist = calculateDistanceNm(lat, lon, rw.lat, rw.lon);
    if (dist < bestDist) {
      bestDist = dist;
      best = rw;
    }
  }
  if (best && bestDist <= MAX_DISPATCH_IDENTIFIER_NM) return best;
  return nearest;
}
