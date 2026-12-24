import { useEffect, useRef } from 'react';

interface StarNode {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  hue: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function StarlightCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const pointer = { x: width * 0.5, y: height * 0.45, active: false };
    const ripples: RippleWave[] = [];
    const stars: StarNode[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(140, Math.max(58, Math.floor((width * height) / 11500)));
      stars.length = 0;
      const palette = [42, 165, 330, 28, 200];
      for (let i = 0; i < targetCount; i += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.7 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.06 - Math.random() * 0.22,
          alpha: 0.35 + Math.random() * 0.55,
          twinkleSpeed: 0.014 + Math.random() * 0.025,
          phase: Math.random() * Math.PI * 2,
          hue: palette[i % palette.length],
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 110,
        alpha: 0.45,
      });
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.active) {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
        glow.addColorStop(0, 'rgba(246, 211, 139, 0.11)');
        glow.addColorStop(0.45, 'rgba(139, 92, 246, 0.06)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < stars.length; i += 1) {
        const s = stars[i];
        s.x += s.vx;
        s.y += s.vy;
        s.phase += s.twinkleSpeed;

        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;

        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);
        const alpha = s.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${s.hue}, 85%, 78%, ${alpha})`;
        ctx.fill();

        if (s.r > 2.0 && twinkle > 0.78) {
          ctx.strokeStyle = `hsla(${s.hue}, 90%, 86%, ${alpha * 0.55})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - s.r * 2.8, s.y);
          ctx.lineTo(s.x + s.r * 2.8, s.y);
          ctx.moveTo(s.x, s.y - s.r * 2.8);
          ctx.lineTo(s.x, s.y + s.r * 2.8);
          ctx.stroke();
        }
      }

      // 柔和近邻星芒连线
      const maxDistSq = 115 * 115;
      for (let i = 0; i < stars.length; i += 1) {
        const a = stars[i];
        for (let j = i + 1; j < stars.length; j += 1) {
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const lineAlpha = (1 - distSq / maxDistSq) * 0.12;
            ctx.strokeStyle = `rgba(226, 232, 240, ${lineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.radius += 2.6;
        rp.alpha *= 0.94;
        if (rp.radius >= rp.maxRadius || rp.alpha <= 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(246, 211, 139, ${rp.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return <canvas ref={canvasRef} className="home-canvas" aria-hidden="true" />;
}
