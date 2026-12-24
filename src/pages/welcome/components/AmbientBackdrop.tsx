import { useEffect, useRef } from 'react';

interface AmbientBackdropProps {
  burstTrigger: number;
}

interface DustParticle {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  warm: boolean;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  isHeart: boolean;
  color: string;
}

function drawMiniHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const s = size * 0.55;
  ctx.moveTo(0, s * 0.45);
  ctx.bezierCurveTo(-s * 1.1, -s * 0.4, -s * 0.9, -s * 1.4, 0, -s * 0.55);
  ctx.bezierCurveTo(s * 0.9, -s * 1.4, s * 1.1, -s * 0.4, 0, s * 0.45);
  ctx.fill();
  ctx.restore();
}

export function AmbientBackdrop({ burstTrigger }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstQueueRef = useRef<BurstParticle[]>([]);

  useEffect(() => {
    if (burstTrigger <= 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const palette = ['#f6d38b', '#ffb4c8', '#fde68a', '#f9a8d4', '#fff1d6'];

    for (let i = 0; i < 34; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 2.4 + Math.random() * 4.2;
      burstQueueRef.current.push({
        x: width * (0.28 + Math.random() * 0.44),
        y: height * (0.68 + Math.random() * 0.2),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        size: 7 + Math.random() * 8,
        life: 0,
        maxLife: 75 + Math.random() * 45,
        isHeart: i % 3 !== 0,
        color: palette[i % palette.length],
      });
    }
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const dustCount = reduceMotion ? 16 : 42;
    const dust: DustParticle[] = Array.from({ length: dustCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1 + Math.random() * 2.2,
      vy: 0.16 + Math.random() * 0.35,
      vx: (Math.random() - 0.5) * 0.18,
      alpha: 0.22 + Math.random() * 0.5,
      phase: i * 0.65,
      warm: i % 3 !== 0,
    }));

    let tick = 0;
    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (const p of dust) {
        if (!reduceMotion) {
          p.y += p.vy;
          p.x += p.vx + Math.sin(tick + p.phase) * 0.12;
          if (p.y > height + 10) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }
        const pulse = 0.65 + 0.35 * Math.sin(tick * 1.4 + p.phase);
        ctx.fillStyle = p.warm
          ? `rgba(246, 211, 139, ${(p.alpha * pulse).toFixed(3)})`
          : `rgba(255, 200, 220, ${(p.alpha * pulse * 0.85).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      const bursts = burstQueueRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.035;
        b.vx *= 0.99;

        const progress = b.life / b.maxLife;
        if (progress >= 1) {
          bursts.splice(i, 1);
          continue;
        }
        const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = b.color;
        if (b.isHeart) {
          drawMiniHeart(ctx, b.x, b.y, b.size);
        } else {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.size * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="wc-backdrop-canvas" aria-hidden="true" />;
}
