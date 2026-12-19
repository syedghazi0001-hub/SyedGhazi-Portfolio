'use client';
import { useEffect, useRef } from 'react';

export default function AmbientCanvas({ light }: { light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const lightRef = useRef(light);
  lightRef.current = light;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, t = 0, raf = 0;
    const glyphs = ['{ }', '< />', 'const', 'API', 'async', '01', 'SQL', '=>'];
    const items = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random(), y: Math.random(),
      speed: 0.00018 + Math.random() * 0.00022,
      text: glyphs[i % glyphs.length],
      alpha: 0.06 + Math.random() * 0.05
    }));

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      raf = requestAnimationFrame(draw);
      t += 0.008;
      ctx.clearRect(0, 0, w, h);
      const isLight = lightRef.current;
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';
      const horizonY = h * 0.56;
      const offset = (t * 28) % 60;
      for (let y = horizonY; y < h + 60; y += 28 + (y - horizonY) * 0.14) {
        const yy = y + offset * ((y - horizonY) / h);
        ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke();
      }
      for (let i = -12; i <= 12; i++) {
        ctx.beginPath(); ctx.moveTo(w / 2 + i * 36, horizonY); ctx.lineTo(w / 2 + i * 240, h); ctx.stroke();
      }
      const txtCol = isLight ? '0,0,0' : '255,255,255';
      ctx.font = '500 12px monospace';
      items.forEach((d) => {
        d.y -= d.speed;
        if (d.y < -0.05) { d.y = 1.05; d.x = Math.random(); }
        ctx.fillStyle = `rgba(${txtCol}, ${d.alpha})`;
        ctx.fillText(d.text, d.x * w, d.y * h);
      });
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={ref} className="fixed inset-0 w-full h-full pointer-events-none z-0" />;
}
