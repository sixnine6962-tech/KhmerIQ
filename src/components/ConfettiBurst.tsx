import { useEffect, useRef } from 'react';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  alpha: number;
  shape: 'rect' | 'diamond';
}

const CELEBRATION_COLORS = [
  '#FBBF24', // Royal Khmer Gold
  '#FDE68A', // Soft Gold Highlight
  '#F59E0B', // Deep Amber Gold
  '#38BDF8', // Liquid Sky Blue
  '#2563EB', // Royal Sapphire Blue
  '#93C5FD', // Frosted Ice Blue
];

export default function ConfettiBurst({ triggerCount }: { triggerCount: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (triggerCount <= 0 || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateSize();

    const originX = window.innerWidth * 0.5;
    const originY = window.innerHeight * 0.42;

    const spawned: ConfettiParticle[] = Array.from({ length: 84 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 5 + Math.random() * 10.5;
      return {
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: 6 + Math.random() * 6,
        color: CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.22,
        tiltAngle: Math.random() * Math.PI,
        tiltSpeed: 0.08 + Math.random() * 0.1,
        alpha: 1,
        shape: Math.random() > 0.35 ? 'rect' : 'diamond',
      };
    });

    particlesRef.current = [...particlesRef.current, ...spawned];

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28; // gravity
        p.vx *= 0.985; // air drag
        p.rotation += p.rotationSpeed;
        p.tiltAngle += p.tiltSpeed;
        if (p.y > window.innerHeight * 0.72) {
          p.alpha -= 0.025;
        } else {
          p.alpha -= 0.005;
        }
        return p.alpha > 0.02 && p.y < window.innerHeight + 40;
      });

      for (const p of particlesRef.current) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const scaleY = Math.cos(p.tiltAngle);
        ctx.scale(1, Math.abs(scaleY) < 0.2 ? 0.2 : scaleY);
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.7);
          ctx.lineTo(p.size * 0.65, 0);
          ctx.lineTo(0, p.size * 0.7);
          ctx.lineTo(-p.size * 0.65, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.55, -p.size * 0.32, p.size * 1.1, p.size * 0.64);
        }
        ctx.restore();
      }

      if (particlesRef.current.length > 0) {
        rafRef.current = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(render);
    }

    return () => {
      if (rafRef.current !== null && particlesRef.current.length === 0) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [triggerCount]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none w-full h-full"
    />
  );
}
