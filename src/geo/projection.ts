import { clampLatitude, GeoPoint, normalizeLongitude, toDegrees, toRadians } from './geodesy';

export type ProjectionMode = 'flat' | 'globe';

export interface ProjectedPoint {
  x: number;
  y: number;
  visible: boolean;
  depth?: number;
}

export function projectGeoPoint(
  p: GeoPoint,
  center: GeoPoint,
  zoom: number,
  projection: ProjectionMode,
  width: number,
  height: number
): ProjectedPoint {
  if (projection === 'flat') {
    const spanLng = 352 / zoom;
    const aspect = height / Math.max(1, width);
    const spanLat = Math.max(10, (spanLng * aspect * 165) / 185);
    const dLng = normalizeLongitude(p.lng - center.lng);
    const x = width * 0.5 + (dLng / spanLng) * width;
    const y = height * 0.5 - ((p.lat - center.lat) / spanLat) * height;
    return {
      x,
      y,
      visible: x >= -48 && x <= width + 48 && y >= -48 && y <= height + 48,
    };
  }

  const radius =
    Math.min(width, height) * 0.42 * Math.min(4.5, Math.max(0.85, zoom * 0.85));
  const phi0 = toRadians(center.lat);
  const lam0 = toRadians(center.lng);
  const phi = toRadians(p.lat);
  const lam = toRadians(p.lng);

  const cosC =
    Math.sin(phi0) * Math.sin(phi) +
    Math.cos(phi0) * Math.cos(phi) * Math.cos(lam - lam0);

  const x = width * 0.5 + radius * Math.cos(phi) * Math.sin(lam - lam0);
  const y =
    height * 0.5 -
    radius *
      (Math.cos(phi0) * Math.sin(phi) -
        Math.sin(phi0) * Math.cos(phi) * Math.cos(lam - lam0));

  return { x, y, visible: cosC >= 0, depth: cosC };
}

export function unprojectScreenPoint(
  x: number,
  y: number,
  center: GeoPoint,
  zoom: number,
  projection: ProjectionMode,
  width: number,
  height: number
): GeoPoint | null {
  if (projection === 'flat') {
    const spanLng = 352 / zoom;
    const aspect = height / Math.max(1, width);
    const spanLat = Math.max(10, (spanLng * aspect * 165) / 185);
    const lng = normalizeLongitude(
      center.lng + ((x - width * 0.5) / width) * spanLng
    );
    const lat = clampLatitude(
      center.lat - ((y - height * 0.5) / height) * spanLat
    );
    return { lat, lng };
  }

  const radius =
    Math.min(width, height) * 0.42 * Math.min(4.5, Math.max(0.85, zoom * 0.85));
  const nx = (x - width * 0.5) / radius;
  const ny = (height * 0.5 - y) / radius;
  const rho = Math.hypot(nx, ny);
  if (rho > 1) return null;

  const c = Math.asin(Math.min(1, rho));
  const phi0 = toRadians(center.lat);
  const lam0 = toRadians(center.lng);

  if (rho < 1e-6) return { lat: center.lat, lng: center.lng };

  const lat = toDegrees(
    Math.asin(
      Math.cos(c) * Math.sin(phi0) + (ny * Math.sin(c) * Math.cos(phi0)) / rho
    )
  );
  const lng = normalizeLongitude(
    toDegrees(
      lam0 +
        Math.atan2(
          nx * Math.sin(c),
          rho * Math.cos(phi0) * Math.cos(c) - ny * Math.sin(phi0) * Math.sin(c)
        )
    )
  );
  return { lat, lng };
}
