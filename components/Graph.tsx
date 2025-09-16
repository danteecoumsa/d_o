
import React, { useRef, useEffect, useCallback } from 'react';
import type { Answer, Curve } from '../types';

interface GraphProps {
  isStatic: boolean;
  curveToShift?: Curve;
  shiftDirection?: Answer | null;
}

const PADDING = 50;
const ANIMATION_DURATION = 500;
const SHIFT_AMOUNT = 60;

// Helper to draw an arrow head
const drawArrow = (ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number) => {
    const headlen = 10;
    const angle = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - headlen * Math.cos(angle - Math.PI / 6), y - headlen * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(x, y);
    ctx.lineTo(x - headlen * Math.cos(angle + Math.PI / 6), y - headlen * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
};

export const Graph: React.FC<GraphProps> = ({ isStatic, curveToShift, shiftDirection }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // FIX: `useRef<number>()` requires an initial value. Since it's initialized later and can be undefined, `useRef<number | undefined>()` is the correct type. This resolves the "Expected 1 arguments, but got 0" TypeScript error.
  const animationFrameId = useRef<number | undefined>();

  const getIntersectionPoint = useCallback((ctx: CanvasRenderingContext2D, dShift: number, sShift: number) => {
    const { width, height } = ctx.canvas;
    const x1 = PADDING + dShift;
    const y1 = height - PADDING - (height * 0.6);
    const x2 = width - PADDING * 1.5 + dShift;
    const y2 = PADDING + (height * 0.2);
    
    const x3 = PADDING + sShift;
    const y3 = height - PADDING - (height * 0.1);
    const x4 = width - PADDING * 1.5 + sShift;
    const y4 = PADDING + (height * 0.1);

    const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (den === 0) return null;

    const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
    const ix = x1 + t * (x2 - x1);
    const iy = y1 + t * (y2 - y1);
    return { x: ix, y: iy };
  }, []);

  const drawEquilibrium = useCallback((ctx: CanvasRenderingContext2D, eqX: number, eqY: number, label: string, color: string) => {
    ctx.beginPath();
    ctx.arc(eqX, eqY, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillText(label, eqX + 10, eqY - 10);
    
    ctx.strokeStyle = '#9ca3af';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(eqX, eqY);
    ctx.lineTo(eqX, ctx.canvas.height - PADDING);
    ctx.moveTo(eqX, eqY);
    ctx.lineTo(PADDING, eqY);
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.fillStyle = '#4b5563';
    ctx.font = '16px Inter, sans-serif';
    ctx.fillText(label === 'E' ? 'P*' : 'P₁', PADDING - 30, eqY + 5);
    ctx.fillText(label === 'E' ? 'Q*' : 'Q₁', eqX - 10, ctx.canvas.height - PADDING + 20);
  }, []);
  
  const drawCurve = useCallback((ctx: CanvasRenderingContext2D, xOffset: number, color: string, curveType: 'demanda' | 'oferta', label: string) => {
    const { width, height } = ctx.canvas;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    
    let startX, startY, endX, endY;
    if (curveType === 'demanda') {
      startX = PADDING;
      startY = height - PADDING - (height * 0.6);
      endX = width - PADDING * 1.5;
      endY = PADDING + (height * 0.2);
    } else {
      startX = PADDING;
      startY = height - PADDING - (height * 0.1);
      endX = width - PADDING * 1.5;
      endY = PADDING + (height * 0.1);
    }
    
    ctx.moveTo(startX + xOffset, startY);
    ctx.lineTo(endX + xOffset, endY);
    ctx.stroke();
    
    ctx.fillStyle = color;
    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.fillText(label, endX + xOffset + 10, endY + (curveType === 'demanda' ? 10 : 0));
  }, []);

  const drawState = useCallback((ctx: CanvasRenderingContext2D, dShift: number, sShift: number) => {
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.font = '16px Inter, sans-serif';
    ctx.fillStyle = '#4b5563';
    ctx.lineWidth = 1.5;

    ctx.strokeStyle = '#333';
    ctx.beginPath();
    ctx.moveTo(PADDING, PADDING / 2);
    ctx.lineTo(PADDING, height - PADDING);
    ctx.lineTo(width - PADDING / 2, height - PADDING);
    ctx.stroke();
    drawArrow(ctx, PADDING, PADDING / 2, 0, -1);
    drawArrow(ctx, width - PADDING / 2, height - PADDING, 1, 0);
    ctx.fillText('P', PADDING - 20, PADDING / 2 + 5);
    ctx.fillText('Q', width - PADDING / 2, height - PADDING + 20);

    drawCurve(ctx, 0, '#ef4444', 'demanda', 'D');
    drawCurve(ctx, 0, '#22c55e', 'oferta', 'O');

    const initialEq = getIntersectionPoint(ctx, 0, 0);
    if(initialEq) drawEquilibrium(ctx, initialEq.x, initialEq.y, 'E', '#333');

    if (dShift !== 0 || sShift !== 0) {
      if (curveToShift === 'demanda') {
        drawCurve(ctx, dShift, '#f87171', 'demanda', 'D₁');
      } else {
        drawCurve(ctx, sShift, '#4ade80', 'oferta', 'O₁');
      }
      const newEq = getIntersectionPoint(ctx, dShift, sShift);
      if(newEq) drawEquilibrium(ctx, newEq.x, newEq.y, 'E₁', '#16a34a');
    }
  }, [drawCurve, getIntersectionPoint, drawEquilibrium, curveToShift]);

  const animateGraph = useCallback((ctx: CanvasRenderingContext2D, shift: number, curve: Curve, startTime: number) => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / ANIMATION_DURATION, 1);
    const xOffset = shift * progress;

    let dShift = 0;
    let sShift = 0;
    if (curve === 'demanda') dShift = xOffset;
    else sShift = xOffset;

    drawState(ctx, dShift, sShift);

    if (progress < 1) {
      animationFrameId.current = requestAnimationFrame(() => animateGraph(ctx, shift, curve, startTime));
    }
  }, [drawState]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    
    let shift = 0;
    if (shiftDirection === 'derecha') shift = SHIFT_AMOUNT;
    if (shiftDirection === 'izquierda') shift = -SHIFT_AMOUNT;

    if (!isStatic && shift !== 0 && curveToShift) {
        const startTime = Date.now();
        animateGraph(context, shift, curveToShift, startTime);
    } else {
        drawState(context, 0, 0);
    }
    
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isStatic, shiftDirection, curveToShift, drawState, animateGraph]);


  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        canvas.width = width;
        canvas.height = height;
        drawState(context, 0, 0);
      }
    });
    
    resizeObserver.observe(canvas.parentElement!);
    
    return () => {
      resizeObserver.disconnect();
    };
  }, [drawState]);


  return <canvas ref={canvasRef} className="w-full h-full" />;
};
