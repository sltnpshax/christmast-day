'use client';

import { useCallback, useRef } from 'react';

export function useConfetti(liteMode) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ particles: [], running: false });

  const burst = useCallback(
    (count = 45) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const total = liteMode ? Math.min(count, 24) : count;
      const colors = ['#f5d08a', '#fae6ba', '#fb7185', '#6ee7b7', '#ffffff'];
      const st = stateRef.current;
      for (let i = 0; i < total; i += 1) {
        st.particles.push({
          x: canvas.width * 0.5 + (Math.random() - 0.5) * 160,
          y: canvas.height * 0.36 + (Math.random() - 0.5) * 70,
          vx: (Math.random() - 0.5) * 7.5,
          vy: -Math.random() * 6.5 - 2,
          size: 3 + Math.random() * 3.5,
          color: colors[i % colors.length],
          life: 1,
        });
      }

      if (st.running) return;
      st.running = true;

      const tick = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        st.particles = st.particles.filter((p) => p.life > 0.02);
        for (let i = 0; i < st.particles.length; i += 1) {
          const p = st.particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.16;
          p.life -= 0.016;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (st.particles.length > 0) requestAnimationFrame(tick);
        else st.running = false;
      };
      tick();
    },
    [liteMode]
  );

  return { canvasRef, burst };
}
