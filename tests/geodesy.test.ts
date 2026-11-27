import { describe, expect, it } from 'vitest';
import {
  antipode,
  compassDirection,
  estimateFlightDuration,
  formatDMS,
  greatCircleSegments,
  haversineDistanceKm,
  initialBearingDeg,
  parseCoordinateQuery,
} from '../src/geo/geodesy';
import { searchOfflinePlaces } from '../src/geo/gazetteer';

describe('geodesy', () => {
  it('computes accurate great-circle distance and bearing from London to Santiago', () => {
    const london = { lat: 51.5072, lng: -0.1276 };
    const santiago = { lat: -33.4489, lng: -70.6693 };
    const km = haversineDistanceKm(london, santiago);
    const brg = initialBearingDeg(london, santiago);

    expect(Math.round(km)).toBeGreaterThan(11600);
    expect(Math.round(km)).toBeLessThan(11700);
    expect(compassDirection(brg)).toBe('SW');
    expect(Math.round(brg)).toBeGreaterThanOrEqual(230);
    expect(Math.round(brg)).toBeLessThanOrEqual(240);
  });

  it('computes exact antipode coordinates', () => {
    const anti = antipode({ lat: -33.4489, lng: -70.6693 });
    expect(anti.lat).toBeCloseTo(33.4489, 3);
    expect(anti.lng).toBeCloseTo(109.3307, 3);
  });

  it('splits great-circle segments across the antimeridian with seamless boundary vertices', () => {
    const tokyo = { lat: 35.6762, lng: 139.6503 };
    const sanFrancisco = { lat: 37.7749, lng: -122.4194 };
    const segs = greatCircleSegments(tokyo, sanFrancisco, 48);
    expect(segs.length).toBe(2);
    expect(Math.abs(segs[0][segs[0].length - 1].lng)).toBe(180);
    expect(Math.abs(segs[1][0].lng)).toBe(180);
    expect(segs[0][segs[0].length - 1].lat).toBeCloseTo(segs[1][0].lat, 4);
  });

  it('parses decimal and hemispheric coordinate queries including omnibox syntax', () => {
    expect(parseCoordinateQuery('> goto Santiago / -33.4489, -70.6693')).toEqual({
      lat: -33.4489,
      lng: -70.6693,
    });
    expect(parseCoordinateQuery('35.6762° N, 139.6503° E')).toEqual({
      lat: 35.6762,
      lng: 139.6503,
    });
    expect(parseCoordinateQuery('London')).toBeNull();
  });

  it('finds curated places offline case-insensitively', () => {
    const hits = searchOfflinePlaces('mariana');
    expect(hits[0]?.id).toBe('mariana');
  });

  it('formats DMS coordinates and flight durations accurately', () => {
    expect(formatDMS(51.5072, true)).toBe('51° 30\' 26" N');
    expect(formatDMS(-70.6693, false)).toBe('70° 40\' 09" W');
    expect(estimateFlightDuration(8800)).toBe('10H 00M');
  });
});
