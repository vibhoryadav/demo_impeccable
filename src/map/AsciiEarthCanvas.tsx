import React, { useEffect, useMemo, useRef } from 'react';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-110m.json';
import {
  clampLatitude,
  GeoPoint,
  greatCircleSegments,
  normalizeLongitude,
} from '../geo/geodesy';
import {
  projectGeoPoint,
  ProjectionMode,
  unprojectScreenPoint,
} from '../geo/projection';

export type AsciiRampMode = 'luminance' | 'density' | 'minimal';

export interface AsciiEarthCanvasProps {
  center: GeoPoint;
  zoom: number;
  projection: ProjectionMode;
  rampMode: AsciiRampMode;
  origin: GeoPoint;
  destination: GeoPoint;
  onCenterChange: (next: GeoPoint) => void;
  onZoomChange: (nextZoom: number) => void;
  onPickPoint: (point: GeoPoint) => void;
  onHoverPoint: (point: GeoPoint | null) => void;
  onScreenCoordsUpdate?: (coords: {
    width: number;
    height: number;
    originPx: { x: number; y: number; visible: boolean };
    destPx: { x: number; y: number; visible: boolean };
  }) => void;
}

const RAMPS: Record<AsciiRampMode, string> = {
  luminance: ' .:-=+*#%@',
  density: ' .,:;ox#%@',
  minimal: ' ·-+*#@',
};

const ATLAS_TEX_W = 1440;
const ATLAS_TEX_H = 720;

interface WorldGeometryCache {
  landRings: [number, number][][];
  borderLines: [number, number][][];
  landTex: Uint8Array;
  borderTex: Uint8Array;
}

function buildWorldGeometryCache(): WorldGeometryCache {
  const topo = countriesAtlas as unknown as Topology<{
    countries: GeometryCollection;
    land: GeometryCollection;
  }>;
  const landGeo = feature(topo, topo.objects.land);
  const landRings: [number, number][][] = [];

  const pushPolygon = (coords: number[][][]) => {
    for (const ring of coords) {
      if (ring.length >= 3) {
        landRings.push(ring.map((pt) => [pt[0], pt[1]]));
      }
    }
  };

  if (landGeo.type === 'FeatureCollection') {
    for (const f of landGeo.features) {
      if (f.geometry.type === 'Polygon') {
        pushPolygon(f.geometry.coordinates);
      } else if (f.geometry.type === 'MultiPolygon') {
        for (const poly of f.geometry.coordinates) {
          pushPolygon(poly);
        }
      }
    }
  }

  const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
  const borderLines: [number, number][][] = borders.coordinates.map((line) =>
    line.map((pt) => [pt[0], pt[1]])
  );

  // Precompute an equirectangular lookup atlas once for artifact-free 3D globe sampling
  const landCanvas = document.createElement('canvas');
  landCanvas.width = ATLAS_TEX_W;
  landCanvas.height = ATLAS_TEX_H;
  const lCtx = landCanvas.getContext('2d');

  const borderCanvas = document.createElement('canvas');
  borderCanvas.width = ATLAS_TEX_W;
  borderCanvas.height = ATLAS_TEX_H;
  const bCtx = borderCanvas.getContext('2d');

  const landTex = new Uint8Array(ATLAS_TEX_W * ATLAS_TEX_H);
  const borderTex = new Uint8Array(ATLAS_TEX_W * ATLAS_TEX_H);

  if (lCtx && bCtx) {
    lCtx.fillStyle = '#000';
    lCtx.fillRect(0, 0, ATLAS_TEX_W, ATLAS_TEX_H);
    lCtx.fillStyle = '#fff';

    for (const ring of landRings) {
      // Unwrap continuous ring longitudes so Eurasia, Fiji, and Wrangel never close diagonally across ±180°
      const unwrapped: [number, number][] = [];
      let prevLng = ring[0][0];
      unwrapped.push([prevLng, ring[0][1]]);
      for (let i = 1; i < ring.length; i++) {
        let lng = ring[i][0];
        while (lng - prevLng > 180) lng -= 360;
        while (lng - prevLng < -180) lng += 360;
        unwrapped.push([lng, ring[i][1]]);
        prevLng = lng;
      }

      for (const shift of [-360, 0, 360]) {
        lCtx.beginPath();
        for (let i = 0; i < unwrapped.length; i++) {
          const tx = ((unwrapped[i][0] + shift + 180) / 360) * ATLAS_TEX_W;
          const ty = ((90 - unwrapped[i][1]) / 180) * ATLAS_TEX_H;
          if (i === 0) lCtx.moveTo(tx, ty);
          else lCtx.lineTo(tx, ty);
        }
        lCtx.closePath();
        lCtx.fill();
      }
    }

    bCtx.fillStyle = '#000';
    bCtx.fillRect(0, 0, ATLAS_TEX_W, ATLAS_TEX_H);
    bCtx.strokeStyle = '#fff';
    bCtx.lineWidth = 1.5;
    for (const line of borderLines) {
      bCtx.beginPath();
      let prevLng = 0;
      for (let i = 0; i < line.length; i++) {
        const lng = line[i][0];
        const lat = line[i][1];
        const tx = ((lng + 180) / 360) * ATLAS_TEX_W;
        const ty = ((90 - lat) / 180) * ATLAS_TEX_H;
        if (i === 0 || Math.abs(lng - prevLng) > 150) bCtx.moveTo(tx, ty);
        else bCtx.lineTo(tx, ty);
        prevLng = lng;
      }
      bCtx.stroke();
    }

    const lRaw = lCtx.getImageData(0, 0, ATLAS_TEX_W, ATLAS_TEX_H).data;
    const bRaw = bCtx.getImageData(0, 0, ATLAS_TEX_W, ATLAS_TEX_H).data;
    for (let i = 0; i < ATLAS_TEX_W * ATLAS_TEX_H; i++) {
      landTex[i] = lRaw[i * 4];
      borderTex[i] = bRaw[i * 4];
    }
  }

  return { landRings, borderLines, landTex, borderTex };
}

function pseudoRelief(lat: number, lng: number): number {
  const a = Math.sin(lat * 0.21 + Math.cos(lng * 0.14) * 1.9);
  const b = Math.cos(lng * 0.18 - Math.sin(lat * 0.27) * 1.4);
  const ridge = Math.sin((lat + lng * 0.55) * 0.35);
  return Math.max(0, Math.min(1, 0.48 + 0.26 * a + 0.16 * b + 0.15 * ridge));
}

function sampleAtlas(tex: Uint8Array, lat: number, lng: number): number {
  const normLng = normalizeLongitude(lng);
  const x = Math.min(
    ATLAS_TEX_W - 1,
    Math.max(0, Math.floor(((normLng + 180) / 360) * ATLAS_TEX_W))
  );
  const y = Math.min(
    ATLAS_TEX_H - 1,
    Math.max(0, Math.floor(((90 - lat) / 180) * ATLAS_TEX_H))
  );
  return tex[y * ATLAS_TEX_W + x];
}

export const AsciiEarthCanvas: React.FC<AsciiEarthCanvasProps> = ({
  center,
  zoom,
  projection,
  rampMode,
  origin,
  destination,
  onCenterChange,
  onZoomChange,
  onPickPoint,
  onHoverPoint,
  onScreenCoordsUpdate,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startCenter: GeoPoint;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startCenter: center,
  });

  const geoData = useMemo(() => buildWorldGeometryCache(), []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderFrame = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(300, Math.floor(rect.width));
      const height = Math.max(220, Math.floor(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const cellW = 5;
      const cellH = 7;
      const cols = Math.max(24, Math.floor(width / cellW));
      const rows = Math.max(16, Math.floor(height / cellH));

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = '#080908';
      ctx.fillRect(0, 0, width, height);

      // Subtle latitude/longitude graticule lines
      ctx.strokeStyle = 'rgba(43, 59, 26, 0.34)';
      ctx.lineWidth = 1;
      const globeRadius =
        Math.min(width, height) * 0.42 * Math.min(4.5, Math.max(0.85, zoom * 0.85));

      if (projection === 'flat') {
        for (let lng = -150; lng <= 150; lng += 30) {
          const p = projectGeoPoint(
            { lat: 0, lng },
            center,
            zoom,
            projection,
            width,
            height
          );
          if (p.x >= 0 && p.x <= width) {
            ctx.beginPath();
            ctx.moveTo(Math.round(p.x) + 0.5, 0);
            ctx.lineTo(Math.round(p.x) + 0.5, height);
            ctx.stroke();
          }
        }
        for (let lat = -60; lat <= 60; lat += 30) {
          const p = projectGeoPoint(
            { lat, lng: center.lng },
            center,
            zoom,
            projection,
            width,
            height
          );
          if (p.y >= 0 && p.y <= height) {
            ctx.beginPath();
            ctx.moveTo(0, Math.round(p.y) + 0.5);
            ctx.lineTo(width, Math.round(p.y) + 0.5);
            ctx.stroke();
          }
        }
      } else {
        // Spherical graticule curves & outer horizon circle
        for (let lat = -60; lat <= 60; lat += 30) {
          ctx.beginPath();
          let active = false;
          for (let lng = -180; lng <= 180; lng += 5) {
            const p = projectGeoPoint({ lat, lng }, center, zoom, 'globe', width, height);
            if (!p.visible) {
              active = false;
              continue;
            }
            if (!active) {
              ctx.moveTo(p.x, p.y);
              active = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }
          ctx.stroke();
        }
        for (let lng = -180; lng < 180; lng += 30) {
          ctx.beginPath();
          let active = false;
          for (let lat = -85; lat <= 85; lat += 4) {
            const p = projectGeoPoint({ lat, lng }, center, zoom, 'globe', width, height);
            if (!p.visible) {
              active = false;
              continue;
            }
            if (!active) {
              ctx.moveTo(p.x, p.y);
              active = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(width * 0.5, height * 0.5, globeRadius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(133, 173, 74, 0.52)';
        ctx.stroke();
      }

      const ramp = RAMPS[rampMode];
      ctx.font = `700 ${cellH}px "Ubuntu Mono", monospace`;
      ctx.textBaseline = 'top';

      for (let row = 0; row < rows; row++) {
        const py = row * cellH;
        for (let col = 0; col < cols; col++) {
          const px = col * cellW;

          if (projection === 'globe') {
            const cx = px + cellW * 0.5;
            const cy = py + cellH * 0.5;
            const dx = cx - width * 0.5;
            const dy = cy - height * 0.5;
            const distSq = dx * dx + dy * dy;
            if (distSq > globeRadius * globeRadius) {
              if ((col * 73 + row * 139) % 199 === 0) {
                ctx.fillStyle = 'rgba(111, 138, 78, 0.28)';
                ctx.fillText('.', px, py);
              }
              continue;
            }

            const geoPt = unprojectScreenPoint(
              cx,
              cy,
              center,
              zoom,
              'globe',
              width,
              height
            );
            if (!geoPt) continue;

            const landVal = sampleAtlas(geoData.landTex, geoPt.lat, geoPt.lng);
            if (landVal > 90) {
              const stepDeg = Math.max(0.28, 1.4 / zoom);
              const nL = sampleAtlas(geoData.landTex, geoPt.lat, geoPt.lng - stepDeg);
              const nR = sampleAtlas(geoData.landTex, geoPt.lat, geoPt.lng + stepDeg);
              const nU = sampleAtlas(geoData.landTex, Math.min(89, geoPt.lat + stepDeg), geoPt.lng);
              const nD = sampleAtlas(geoData.landTex, Math.max(-89, geoPt.lat - stepDeg), geoPt.lng);
              const isCoast = nL < 90 || nR < 90 || nU < 90 || nD < 90;
              const isBorder = sampleAtlas(geoData.borderTex, geoPt.lat, geoPt.lng) > 90;
              const rel = pseudoRelief(geoPt.lat, geoPt.lng);

              const ndx = dx / globeRadius;
              const ndy = dy / globeRadius;
              const limb = Math.sqrt(Math.max(0, 1 - ndx * ndx - ndy * ndy));
              let intensity = isCoast ? 0.94 : isBorder ? 0.58 : 0.2 + rel * 0.65;
              intensity = Math.min(
                1,
                intensity * (0.48 + 0.64 * limb) + (limb < 0.26 ? 0.16 : 0)
              );

              const rampIdx = Math.min(
                ramp.length - 1,
                Math.max(1, Math.floor(intensity * (ramp.length - 1)))
              );
              const ch = ramp[rampIdx];

              ctx.fillStyle = isCoast ? 'rgba(64, 88, 32, 0.48)' : 'rgba(26, 36, 14, 0.42)';
              ctx.fillRect(px, py, cellW, cellH);

              if (isCoast) {
                ctx.fillStyle = '#a4d662';
              } else if (intensity > 0.7) {
                ctx.fillStyle = '#7ea844';
              } else if (isBorder) {
                ctx.fillStyle = '#5c7f30';
              } else {
                ctx.fillStyle = '#3f5722';
              }
              ctx.fillText(ch, px, py);
            } else {
              const hash = (col * 37 + row * 91 + Math.floor(center.lng * 2)) % 97;
              if (hash < 2) {
                ctx.fillStyle = 'rgba(73, 98, 46, 0.26)';
                ctx.fillText('·', px, py);
              }
            }
          } else {
            const spanLng = 352 / zoom;
            const aspect = height / Math.max(1, width);
            const spanLat = Math.max(10, (spanLng * aspect * 165) / 185);
            const cx = px + cellW * 0.5;
            const cy = py + cellH * 0.5;
            const rawLat = center.lat - ((cy - height * 0.5) / height) * spanLat;
            const rawLng = center.lng + ((cx - width * 0.5) / width) * spanLng;
            if (rawLat > 84.5 || rawLat < -84.5) {
              continue;
            }

            const lng = normalizeLongitude(rawLng);
            const landVal = sampleAtlas(geoData.landTex, rawLat, lng);

            if (landVal > 90) {
              const stepDegLng = Math.max(0.32, (spanLng / cols) * 1.1);
              const stepDegLat = Math.max(0.32, (spanLat / rows) * 1.1);
              const nLeft = sampleAtlas(geoData.landTex, rawLat, lng - stepDegLng);
              const nRight = sampleAtlas(geoData.landTex, rawLat, lng + stepDegLng);
              const nUp = sampleAtlas(
                geoData.landTex,
                Math.min(89, rawLat + stepDegLat),
                lng
              );
              const nDown = sampleAtlas(
                geoData.landTex,
                Math.max(-89, rawLat - stepDegLat),
                lng
              );
              const isCoast =
                nLeft < 90 || nRight < 90 || nUp < 90 || nDown < 90;
              const isBorder = sampleAtlas(geoData.borderTex, rawLat, lng) > 90;
              const rel = pseudoRelief(rawLat, lng);

              const intensity = isCoast
                ? 0.92
                : isBorder
                ? 0.56
                : 0.16 + rel * 0.68;

              const rampIdx = Math.min(
                ramp.length - 1,
                Math.max(1, Math.floor(intensity * (ramp.length - 1)))
              );
              const ch = ramp[rampIdx];

              ctx.fillStyle = isCoast ? 'rgba(64, 88, 32, 0.52)' : 'rgba(26, 36, 14, 0.45)';
              ctx.fillRect(px, py, cellW, cellH);

              if (isCoast) {
                ctx.fillStyle = '#a4d662';
              } else if (intensity > 0.72) {
                ctx.fillStyle = '#7ea844';
              } else if (isBorder) {
                ctx.fillStyle = '#5c7f30';
              } else {
                ctx.fillStyle = '#3f5722';
              }
              ctx.fillText(ch, px, py);
            } else {
              const hash =
                (col * 37 + row * 91 + Math.floor(center.lng * 2)) % 149;
              if (hash === 0) {
                ctx.fillStyle = 'rgba(73, 98, 46, 0.24)';
                ctx.fillText('·', px, py);
              }
            }
          }
        }
      }

      // Draw luminous great-circle route segments
      const arcSegments = greatCircleSegments(origin, destination, 96);
      ctx.save();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#a4ea63';
      ctx.shadowColor = 'rgba(150, 200, 76, 0.72)';
      ctx.shadowBlur = 10;

      for (const seg of arcSegments) {
        ctx.beginPath();
        let active = false;
        for (let i = 0; i < seg.length; i++) {
          const p = projectGeoPoint(
            seg[i],
            center,
            zoom,
            projection,
            width,
            height
          );
          if (projection === 'globe' && !p.visible) {
            active = false;
            continue;
          }
          if (!active) {
            ctx.moveTo(p.x, p.y);
            active = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();
      }
      ctx.restore();

      const drawBracketPin = (pt: GeoPoint, primary: boolean) => {
        const proj = projectGeoPoint(pt, center, zoom, projection, width, height);
        if (!proj.visible) return;
        const size = primary ? 8 : 6;
        const arm = 3;
        ctx.save();
        ctx.strokeStyle = primary ? '#d8f0a8' : '#9cc464';
        ctx.lineWidth = 1.5;
        ctx.fillStyle = '#d8f0a8';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, primary ? 2.5 : 2, 0, Math.PI * 2);
        ctx.fill();

        const x0 = proj.x - size;
        const x1 = proj.x + size;
        const y0 = proj.y - size;
        const y1 = proj.y + size;

        ctx.beginPath();
        ctx.moveTo(x0, y0 + arm);
        ctx.lineTo(x0, y0);
        ctx.lineTo(x0 + arm, y0);
        ctx.moveTo(x1 - arm, y0);
        ctx.lineTo(x1, y0);
        ctx.lineTo(x1, y0 + arm);
        ctx.moveTo(x0, y1 - arm);
        ctx.lineTo(x0, y1);
        ctx.lineTo(x0 + arm, y1);
        ctx.moveTo(x1 - arm, y1);
        ctx.lineTo(x1, y1);
        ctx.lineTo(x1, y1 - arm);
        ctx.stroke();
        ctx.restore();
      };

      drawBracketPin(origin, false);
      drawBracketPin(destination, true);
      ctx.restore();

      if (onScreenCoordsUpdate) {
        const originPx = projectGeoPoint(
          origin,
          center,
          zoom,
          projection,
          width,
          height
        );
        const destPx = projectGeoPoint(
          destination,
          center,
          zoom,
          projection,
          width,
          height
        );
        onScreenCoordsUpdate({
          width,
          height,
          originPx: { x: originPx.x, y: originPx.y, visible: originPx.visible },
          destPx: { x: destPx.x, y: destPx.y, visible: destPx.visible },
        });
      }
    };

    const rafId = requestAnimationFrame(renderFrame);
    const resizeObserver = new ResizeObserver(() =>
      requestAnimationFrame(renderFrame)
    );
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [
    center,
    zoom,
    projection,
    rampMode,
    origin,
    destination,
    geoData,
    onScreenCoordsUpdate,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startCenter: center,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const hovered = unprojectScreenPoint(
      e.clientX - rect.left,
      e.clientY - rect.top,
      center,
      zoom,
      projection,
      rect.width,
      rect.height
    );
    onHoverPoint(hovered);

    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 4) {
      dragRef.current.moved = true;
    }

    const degPerPxLng = 360 / zoom / Math.max(1, rect.width);
    const degPerPxLat = 180 / zoom / Math.max(1, rect.height);
    const nextLng = normalizeLongitude(
      dragRef.current.startCenter.lng - dx * degPerPxLng * 0.9
    );
    const nextLat = clampLatitude(
      dragRef.current.startCenter.lat + dy * degPerPxLat * 0.9
    );
    onCenterChange({ lat: nextLat, lng: nextLng });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (!wasMoved && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const picked = unprojectScreenPoint(
        e.clientX - rect.left,
        e.clientY - rect.top,
        center,
        zoom,
        projection,
        rect.width,
        rect.height
      );
      if (picked) {
        onPickPoint(picked);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    onZoomChange(Math.max(1, Math.min(24, Number((zoom * factor).toFixed(2)))));
  };

  return (
    <div ref={containerRef} className="ascii-canvas-container">
      <canvas
        ref={canvasRef}
        className="ascii-canvas"
        aria-label="Interactive ASCII World Map Canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => onHoverPoint(null)}
        onWheel={handleWheel}
      />
    </div>
  );
};
