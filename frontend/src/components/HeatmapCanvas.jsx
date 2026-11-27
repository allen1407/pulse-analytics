import React, { useEffect, useRef } from 'react';

const CANVAS_W = 1000;
const CANVAS_H = 625;
const POINT_RADIUS = 32;

function buildPalette() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 1;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0.0, 'rgba(99,102,241,0)');
  grad.addColorStop(0.2, 'rgba(99,102,241,0.85)');
  grad.addColorStop(0.42, 'rgba(6,182,212,0.9)');
  grad.addColorStop(0.62, 'rgba(16,185,129,0.9)');
  grad.addColorStop(0.8, 'rgba(245,158,11,0.9)');
  grad.addColorStop(1.0, 'rgba(239,68,68,0.95)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 1);
  return ctx.getImageData(0, 0, 256, 1).data;
}

export default function HeatmapCanvas({ points }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    if (!points || points.length === 0) return;

    const grid = document.createElement('canvas');
    grid.width = CANVAS_W;
    grid.height = CANVAS_H;
    const gctx = grid.getContext('2d');

    points.forEach((p) => {
      const cx = p.nx * CANVAS_W;
      const cy = p.ny * CANVAS_H;
      const g = gctx.createRadialGradient(cx, cy, 0, cx, cy, POINT_RADIUS);
      g.addColorStop(0, 'rgba(0,0,0,0.42)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      gctx.fillStyle = g;
      gctx.beginPath();
      gctx.arc(cx, cy, POINT_RADIUS, 0, Math.PI * 2);
      gctx.fill();
    });

    const imageData = gctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    const palette = buildPalette();
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha === 0) continue;
      const idx = Math.min(255, alpha) * 4;
      data[i] = palette[idx];
      data[i + 1] = palette[idx + 1];
      data[i + 2] = palette[idx + 2];
      data[i + 3] = palette[idx + 3];
    }

    ctx.putImageData(imageData, 0, 0);
  }, [points]);

  return <canvas ref={canvasRef} className="h-full w-full rounded-lg" style={{ display: 'block' }} />;
}
