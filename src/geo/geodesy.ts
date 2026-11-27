export interface GeoPoint {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371.0;

export function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function toDegrees(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function normalizeLongitude(lng: number): number {
  let normalized = ((lng + 180) % 360 + 360) % 360 - 180;
  if (normalized === -180 && lng > 0) normalized = 180;
  return normalized;
}

export function clampLatitude(lat: number): number {
  return Math.max(-85, Math.min(85, lat));
}

export function haversineDistanceKm(a: GeoPoint, b: GeoPoint): number {
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function initialBearingDeg(a: GeoPoint, b: GeoPoint): number {
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const dLng = toRadians(b.lng - a.lng);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((toDegrees(Math.atan2(y, x)) % 360) + 360) % 360;
}

const COMPASS_8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export function compassDirection(deg: number): string {
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return COMPASS_8[idx];
}

export function antipode(p: GeoPoint): GeoPoint {
  const lat = -p.lat;
  const lng = p.lng >= 0 ? p.lng - 180 : p.lng + 180;
  return { lat, lng: normalizeLongitude(lng) };
}

export function formatCoordPair(p: GeoPoint, decimals = 2): string {
  const latHem = p.lat >= 0 ? 'N' : 'S';
  const lngHem = p.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(p.lat).toFixed(decimals)}° ${latHem}, ${Math.abs(p.lng).toFixed(decimals)}° ${lngHem}`;
}

export function formatCoordPlain(p: GeoPoint, decimals = 2): string {
  const latHem = p.lat >= 0 ? 'N' : 'S';
  const lngHem = p.lng >= 0 ? 'E' : 'W';
  return `${Math.abs(p.lat).toFixed(decimals)} ${latHem} ${Math.abs(p.lng).toFixed(decimals)} ${lngHem}`;
}

export function formatDMS(value: number, isLat: boolean): string {
  const hem = isLat ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  const abs = Math.abs(value);
  const deg = Math.floor(abs);
  const minFloat = (abs - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = Math.round((minFloat - min) * 60);
  if (sec === 60) {
    return `${deg}° ${String(min + 1).padStart(2, '0')}' 00" ${hem}`;
  }
  return `${deg}° ${String(min).padStart(2, '0')}' ${String(sec).padStart(2, '0')}" ${hem}`;
}

export function estimateFlightDuration(distanceKm: number): string {
  const hoursTotal = distanceKm / 880;
  const hrs = Math.floor(hoursTotal);
  const mins = Math.round((hoursTotal - hrs) * 60);
  return `${hrs}H ${String(mins).padStart(2, '0')}M`;
}

/**
 * Generates points along the spherical great-circle path between a and b,
 * splitting segments cleanly if crossing the antimeridian (±180°).
 */
export function greatCircleSegments(
  a: GeoPoint,
  b: GeoPoint,
  steps = 72
): GeoPoint[][] {
  const lat1 = toRadians(a.lat);
  const lon1 = toRadians(a.lng);
  const lat2 = toRadians(b.lat);
  const lon2 = toRadians(b.lng);

  const x1 = Math.cos(lat1) * Math.cos(lon1);
  const y1 = Math.cos(lat1) * Math.sin(lon1);
  const z1 = Math.sin(lat1);

  const x2 = Math.cos(lat2) * Math.cos(lon2);
  const y2 = Math.cos(lat2) * Math.sin(lon2);
  const z2 = Math.sin(lat2);

  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);

  const points: GeoPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x: number;
    let y: number;
    let z: number;

    if (omega < 1e-6) {
      x = x1;
      y = y1;
      z = z1;
    } else {
      const sinOmega = Math.sin(omega);
      const s0 = Math.sin((1 - t) * omega) / sinOmega;
      const s1 = Math.sin(t * omega) / sinOmega;
      x = s0 * x1 + s1 * x2;
      y = s0 * y1 + s1 * y2;
      z = s0 * z1 + s1 * z2;
    }

    const r = Math.hypot(x, y, z) || 1;
    const lat = toDegrees(Math.asin(Math.max(-1, Math.min(1, z / r))));
    const lng = toDegrees(Math.atan2(y, x));
    points.push({ lat, lng });
  }

  const segments: GeoPoint[][] = [[]];
  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const currentSeg = segments[segments.length - 1];
    if (currentSeg.length > 0) {
      const prev = currentSeg[currentSeg.length - 1];
      const rawDiff = curr.lng - prev.lng;
      if (Math.abs(rawDiff) > 180) {
        // Interpolate the exact ±180° antimeridian crossing so globe arcs never leave a mid-ocean gap
        const crossingEast = rawDiff < -180;
        const exitLng = crossingEast ? 180 : -180;
        const entryLng = crossingEast ? -180 : 180;
        const unwrappedDelta = crossingEast ? rawDiff + 360 : rawDiff - 360;
        const tCross =
          Math.abs(unwrappedDelta) > 1e-6
            ? Math.max(0, Math.min(1, (exitLng - prev.lng) / unwrappedDelta))
            : 0.5;
        const latCross = prev.lat + tCross * (curr.lat - prev.lat);
        currentSeg.push({ lat: latCross, lng: exitLng });
        segments.push([{ lat: latCross, lng: entryLng }, curr]);
        continue;
      }
    }
    currentSeg.push(curr);
  }
  return segments;
}

/**
 * Parses coordinate queries such as:
 * - "35.6762, 139.6503"
 * - "> goto Santiago / -33.4489, -70.6693"
 * - "51.5072° N, 0.1276° W"
 * - "33.4489 S 70.6693 W"
 */
export function parseCoordinateQuery(raw: string): GeoPoint | null {
  const cleaned = raw
    .replace(/^>?\s*goto\s+/i, '')
    .split('/')
    .pop()
    ?.trim();
  if (!cleaned) return null;

  // Hemispheric pattern: e.g. "35.6762 N, 139.6503 E" or "51.5°N 0.12°W"
  const hemiMatch = cleaned.match(
    /^([+-]?\d+(?:\.\d+)?)\s*°?\s*([NS])\s*[,;\s]+\s*([+-]?\d+(?:\.\d+)?)\s*°?\s*([EW])$/i
  );
  if (hemiMatch) {
    let lat = parseFloat(hemiMatch[1]);
    let lng = parseFloat(hemiMatch[3]);
    if (hemiMatch[2].toUpperCase() === 'S') lat = -Math.abs(lat);
    if (hemiMatch[4].toUpperCase() === 'W') lng = -Math.abs(lng);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  // Signed decimal pair: e.g. "-33.4489, -70.6693" or "35.68 139.65"
  const decMatch = cleaned.match(
    /^([+-]?\d+(?:\.\d+)?)\s*[,;\s]+\s*([+-]?\d+(?:\.\d+)?)$/
  );
  if (decMatch) {
    const lat = parseFloat(decMatch[1]);
    const lng = parseFloat(decMatch[2]);
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }

  return null;
}
