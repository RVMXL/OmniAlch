/** Canvas particle layer: emoji + glow-dot bursts for synthesis effects. */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  life: number;
  size: number;
  emoji?: string;
  color: string;
  rot: number;
  vrot: number;
}

export interface BurstOptions {
  emojis?: string[];
  color?: string;
  count?: number;
  power?: number;
}

const CATEGORY_COLORS: Record<string, string> = {
  Nature: '#7dd88a',
  Life: '#f2a2c0',
  Mysticism: '#b48bf7',
  Cosmos: '#7ab8ff',
  Technology: '#f7b45a',
};

export function colorForCategory(cat: string): string {
  return CATEGORY_COLORS[cat] ?? '#d8c9ff';
}

export class Fx {
  private ctx: CanvasRenderingContext2D;
  private parts: Particle[] = [];
  private raf = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    const onResize = () => this.resize();
    window.addEventListener('resize', onResize);
    this.resize();
  }

  resize(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(window.innerWidth * dpr);
    this.canvas.height = Math.floor(window.innerHeight * dpr);
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  burst(x: number, y: number, opts: BurstOptions = {}): void {
    const count = opts.count ?? 26;
    const power = opts.power ?? 5;
    const emojis = opts.emojis ?? [];
    const color = opts.color ?? '#d8c9ff';
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.4 + Math.random() * 0.9) * power;
      const useEmoji = emojis.length > 0 && Math.random() < 0.45;
      this.parts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        ttl: 0,
        life: 0.7 + Math.random() * 0.8,
        size: useEmoji ? 14 + Math.random() * 16 : 2 + Math.random() * 3,
        emoji: useEmoji ? emojis[Math.floor(Math.random() * emojis.length)] : undefined,
        color,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 6,
      });
    }
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (): void => {
    const ctx = this.ctx;
    const dt = 1 / 60;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.parts = this.parts.filter((p) => {
      p.ttl += dt;
      if (p.ttl >= p.life) return false;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.vx *= 0.985;
      p.rot += p.vrot * dt;
      const alpha = Math.max(0, 1 - p.ttl / p.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.emoji) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.font = `${p.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji, 0, 0);
      } else {
        // soft halo + core instead of ctx.shadowBlur — shadowBlur is a heavy
        // GPU operation on mobile and heated devices during bursts
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    });
    if (this.parts.length > 0) {
      this.raf = requestAnimationFrame(this.tick);
    } else {
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.raf = 0;
    }
  };
}
