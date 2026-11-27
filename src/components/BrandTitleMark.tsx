import React, { useEffect, useRef } from 'react';

/**
 * Renders the condense-proportioned phosphor dot-matrix ATLAS REACH wordmark onto
 * a high-DPI canvas while preserving screen-reader and DOM text visibility via sr-only.
 */
export const BrandTitleMark: React.FC = () => {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const draw = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(160, Math.floor(rect.width));
      const height = Math.max(28, Math.floor(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);

      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const oCtx = off.getContext('2d', { willReadFrequently: true });
      if (!oCtx) return;

      oCtx.clearRect(0, 0, width, height);
      const fontSize = Math.max(24, Math.min(height * 0.94, width * 0.175));
      oCtx.font = `700 ${fontSize}px "Ubuntu Mono", monospace`;
      oCtx.textBaseline = 'middle';
      oCtx.textAlign = 'left';
      oCtx.save();
      const scaleX = width >= 220 ? 1.12 : 1.02;
      const scaleY = 1.04;
      oCtx.scale(scaleX, scaleY);
      oCtx.fillStyle = '#ffffff';
      oCtx.fillText('ATLAS REACH', 2, (height * 0.51) / scaleY);
      oCtx.restore();

      const img = oCtx.getImageData(0, 0, width, height).data;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const step = width >= 220 ? 3 : 2;
      const dot = width >= 220 ? 2.15 : 1.5;

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const sx = Math.min(width - 1, x + 1);
          const sy = Math.min(height - 1, y + 1);
          const alpha = img[(sy * width + sx) * 4 + 3];
          if (alpha > 110) {
            ctx.fillStyle = alpha > 210 ? '#9cc260' : '#6d8a45';
            ctx.fillRect(x, y, dot, dot);
          } else if (alpha > 45) {
            ctx.fillStyle = 'rgba(111, 138, 78, 0.42)';
            ctx.fillRect(x, y, dot * 0.85, dot * 0.85);
          }
        }
      }

      ctx.restore();
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(host);
    if (document.fonts) {
      void document.fonts.ready.then(draw);
    }
    return () => ro.disconnect();
  }, []);

  return (
    <span ref={hostRef} className="brand-mark-host">
      <canvas ref={canvasRef} className="brand-mark-canvas" aria-hidden="true" />
      <span className="sr-only">ATLAS REACH</span>
    </span>
  );
};
