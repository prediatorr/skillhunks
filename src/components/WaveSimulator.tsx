import { useEffect, useRef } from 'react';

class WaveSimulatorApp {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  ctx: CanvasRenderingContext2D;
  SAND_COLOR: { r: number; g: number; b: number };
  WAVE_COLOR: { r: number; g: number; b: number };
  particles: Array<{
    x: number; y: number; vx: number; vy: number;
    active: boolean; size: number; life: number; depth: number;
  }>;
  foamParticles: Array<{
    x: number; y: number; vx: number; vy: number;
    life: number; maxLife: number;
  }>;
  NUM_PARTICLES: number;
  GRAVITY: number;
  DRAG: number;
  waveTime: number;
  WAVE_SPEED: number;
  WAVE_HEIGHT: number;
  WAVE_WIDTH: number;
  BEACH_SLOPE: number;
  BEACH_INTERCEPT: number;
  CRASH_POINT: number;
  sandThreshold: number;
  paused: boolean;
  disposed: boolean;
  raf: number;
  isVisible: boolean;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.ctx = canvas.getContext('2d', { alpha: false })!;
    this.SAND_COLOR = { r: 200, g: 169, b: 126 };
    this.WAVE_COLOR = { r: 60, g: 100, b: 140 };
    this.particles = [];
    this.foamParticles = [];
    this.NUM_PARTICLES = 8000;
    this.GRAVITY = 0.12;
    this.DRAG = 0.99;
    this.waveTime = 0;
    this.WAVE_SPEED = 0.008;
    this.WAVE_HEIGHT = 150;
    this.WAVE_WIDTH = 0.004;
    this.BEACH_SLOPE = 0.35;
    this.BEACH_INTERCEPT = this.height * 0.65;
    this.CRASH_POINT = this.width * 0.75;
    this.sandThreshold = 10;
    this.paused = false;
    this.disposed = false;
    this.raf = 0;
    this.isVisible = false;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.initParticles();
    this.animate();
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.BEACH_INTERCEPT = this.height * 0.65;
    this.CRASH_POINT = this.width * 0.75;
    this.initParticles();
  }

  initParticles() {
    this.particles = [];
    for (let i = 0; i < this.NUM_PARTICLES; i++) {
      const progress = i / this.NUM_PARTICLES;
      const columnX = this.CRASH_POINT * 0.1 + progress * (this.CRASH_POINT * 0.8);
      const waveOffset = Math.sin(columnX * this.WAVE_WIDTH) * (this.WAVE_HEIGHT * 0.3);
      const startY = (this.height * 0.35) + waveOffset - Math.random() * 50;
      this.particles.push({
        x: columnX,
        y: startY,
        vx: 2.5 + Math.random() * 2,
        vy: Math.random() * 1.5,
        active: true,
        size: 1.5 + Math.random() * 1.5,
        life: 1.0,
        depth: Math.random(),
      });
    }
    this.foamParticles = [];
  }

  getWaveY(x: number) {
    return (this.height * 0.35) + Math.sin(x * this.WAVE_WIDTH + this.waveTime) * this.WAVE_HEIGHT + Math.cos(x * 0.01) * 30;
  }

  getBeachY(x: number) {
    return this.BEACH_SLOPE * x + this.BEACH_INTERCEPT;
  }

  metaballValue(x: number, y: number, px: number, py: number, radius: number) {
    const dx = x - px;
    const dy = y - py;
    const distSq = dx * dx + dy * dy;
    const radiusSq = radius * radius;
    return distSq < radiusSq ? (1 - distSq / radiusSq) * (1 - distSq / radiusSq) : 0;
  }

  animate() {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(() => this.animate());

    if (this.paused || !this.isVisible) return;

    this.ctx.fillStyle = '#87CEEB';
    this.ctx.fillRect(0, 0, this.width, this.height);

    const beachGrad = this.ctx.createLinearGradient(
      0, this.BEACH_INTERCEPT - 50, 0, this.height
    );
    beachGrad.addColorStop(0, 'rgba(240, 230, 200, 0.2)');
    beachGrad.addColorStop(
      0.3,
      `rgba(${this.SAND_COLOR.r}, ${this.SAND_COLOR.g}, ${this.SAND_COLOR.b}, 0.4)`
    );
    beachGrad.addColorStop(
      1,
      `rgba(${this.SAND_COLOR.r - 30}, ${this.SAND_COLOR.g - 20}, ${this.SAND_COLOR.b - 10}, 0.8)`
    );
    this.ctx.fillStyle = beachGrad;
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.height);
    this.ctx.lineTo(0, this.getBeachY(0));
    for (let x = 0; x <= this.width; x += 10) {
      this.ctx.lineTo(x, this.getBeachY(x));
    }
    this.ctx.lineTo(this.width, this.height);
    this.ctx.fill();

    this.waveTime += this.WAVE_SPEED;

    const activeParticles: typeof this.particles = [];
    const beachParticles: typeof this.particles = [];

    for (const p of this.particles) {
      if (!p.active) continue;

      const waveY = this.getWaveY(p.x);
      const beachY = this.getBeachY(p.x);

      if (p.y >= waveY - 5) {
        p.y = waveY - 5;
        const depthFactor = Math.max(
          0,
          Math.min(1, (waveY - this.height * 0.35) / this.WAVE_HEIGHT)
        );
        p.vx += 2.0 + depthFactor * 2.0;
        p.vy -= 1.0 + depthFactor * 1.5;
      }

      p.vy += this.GRAVITY;
      p.vx *= this.DRAG;
      p.vy *= this.DRAG;
      p.x += p.vx;
      p.y += p.vy;

      if (p.y >= beachY - this.sandThreshold) {
        beachParticles.push(p);
        if (Math.random() < 0.3) {
          this.foamParticles.push({
            x: p.x,
            y: beachY,
            vx: (Math.random() - 0.5) * 0.5,
            vy: -Math.random() * 1.5,
            life: 1.0,
            maxLife: 20 + Math.random() * 40,
          });
        }
        p.active = false;
      } else if (
        p.y > beachY - this.sandThreshold - 15 &&
        Math.random() < 0.05
      ) {
        this.foamParticles.push({
          x: p.x,
          y: beachY,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -Math.random() * 1.5,
          life: 1.0,
          maxLife: 20 + Math.random() * 40,
        });
      }

      if (p.active) {
        activeParticles.push(p);
      }
    }

    this.particles = activeParticles;

    const nextFoam: typeof this.foamParticles = [];
    const foamImage = this.ctx.createImageData(this.width, this.height);

    for (const f of this.foamParticles) {
      f.life--;
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.05;

      if (f.life > 0) {
        const px = Math.round(f.x);
        const py = Math.round(f.y);
        const radius = 6;
        const r2 = radius * radius;

        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const distSq = dx * dx + dy * dy;
            if (distSq > r2) continue;
            const idx = ((py + dy) * this.width + (px + dx)) * 4;
            if (idx < 0 || idx >= foamImage.data.length - 4) continue;
            const influence =
              (1 - distSq / r2) * (f.life / f.maxLife) * 100;
            foamImage.data[idx] += influence;
            foamImage.data[idx + 1] += influence;
            foamImage.data[idx + 2] += influence * 0.9;
          }
        }
        nextFoam.push(f);
      }
    }

    this.foamParticles = nextFoam;
    this.ctx.putImageData(foamImage, 0, 0);

    if (this.particles.length < this.NUM_PARTICLES * 0.3) {
      this.initParticles();
    }

    this.ctx.globalAlpha = 0.6;
    this.ctx.fillStyle = `rgb(${this.WAVE_COLOR.r}, ${this.WAVE_COLOR.g}, ${this.WAVE_COLOR.b})`;
    for (const p of activeParticles) {
      if (p.depth <= 0.7) continue;
      this.ctx.fillRect(
        p.x - p.size * 0.5,
        p.y - p.size * 0.5,
        p.size,
        p.size
      );
    }

    this.ctx.globalAlpha = 0.85;
    for (const p of activeParticles) {
      if (p.depth > 0.7 || p.depth <= 0.3) continue;
      this.ctx.fillRect(
        p.x - p.size * 0.5,
        p.y - p.size * 0.5,
        p.size,
        p.size
      );
    }

    this.ctx.globalAlpha = 1.0;
    this.ctx.fillStyle = `rgb(${Math.min(255, this.WAVE_COLOR.r + 40)}, ${Math.min(255, this.WAVE_COLOR.g + 40)}, ${Math.min(255, this.WAVE_COLOR.b + 40)})`;
    for (const p of activeParticles) {
      if (p.depth > 0.3) continue;
      this.ctx.fillRect(
        p.x - p.size * 0.5,
        p.y - p.size * 0.5,
        p.size,
        p.size
      );
    }

    this.ctx.globalAlpha = 1;

    const grad = this.ctx.createLinearGradient(
      0, this.height * 0.25, 0, this.height * 0.85
    );
    grad.addColorStop(0, 'rgba(100, 160, 200, 0.1)');
    grad.addColorStop(0.5, 'rgba(70, 130, 180, 0.3)');
    grad.addColorStop(1, 'rgba(200, 169, 126, 0.4)');
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.getWaveY(0));
    for (let x = 0; x <= this.width; x += 15) {
      this.ctx.lineTo(x, this.getWaveY(x));
    }
    this.ctx.lineTo(this.width, this.height);
    this.ctx.lineTo(0, this.height);
    this.ctx.closePath();
    this.ctx.fill();
  }

  setVisibility(visible: boolean) {
    this.isVisible = visible;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
  }
}

export default function WaveSimulator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<WaveSimulatorApp | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!canvasRef.current || appRef.current) return;

    appRef.current = new WaveSimulatorApp(canvasRef.current);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (appRef.current) {
          appRef.current.setVisibility(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
      if (appRef.current) {
        appRef.current.dispose();
        appRef.current = null;
      }
    };
  }, []);

  return (
    <section
      id="expertise"
      ref={sectionRef}
      className="wave-section-wrapper"
    >
      <canvas ref={canvasRef} className="wave-canvas" />
      <div className="wave-overlay-text">
        <h2
          ref={headingRef}
          className="text-[#080808] font-light tracking-[-1.44px] leading-tight"
          style={{ fontSize: 'clamp(32px, 5vw, 72px)' }}
        >
          PRECISION
          <br />
          <span className="font-light">&amp; FLOW</span>
        </h2>
      </div>
    </section>
  );
}
