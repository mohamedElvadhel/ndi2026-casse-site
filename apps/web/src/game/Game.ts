// Contrôleur du jeu : les briques sont les vrais éléments HTML marqués data-brick.
import {
  bounceWalls,
  brickPoints,
  collideBallRect,
  normalizeSpeed,
  paddleBounce,
  type Ball,
  type Rect,
} from './engine';

export type Phase = 'ready' | 'playing' | 'paused' | 'won' | 'lost';
export type Power = 'wide' | 'slow' | 'multi';

export type Hud = {
  phase: Phase;
  score: number;
  lives: number;
  left: number;
  total: number;
  combo: number;
  power: Power | null;
  broken: number;
  elapsedMs: number;
  lastHit: string | null;
};

type Brick = { el: HTMLElement; rect: Rect; hp: number; power: Power | null; alive: boolean };

const BALL_R = 7;
const PADDLE_W = 110;
const PADDLE_WIDE = 180;
const PADDLE_H = 12;
const BASE_SPEED = 380;
const MAX_SPEED = 640;
const LIVES = 3;

export class Game {
  private ctx: CanvasRenderingContext2D;
  private W = 0;
  private H = 0;
  private bricks: Brick[] = [];
  private balls: Ball[] = [];
  private paddle: Rect = { x: 0, y: 0, w: PADDLE_W, h: PADDLE_H };
  private keys = { left: false, right: false };
  private raf = 0;
  private last = 0;
  private speed = BASE_SPEED;
  private wideUntil = 0;
  private slowUntil = 0;
  private colors = { paddle: '#e11d48', ball: '#0f172a' };
  private hud: Hud;

  constructor(
    private stage: HTMLElement,
    private canvas: HTMLCanvasElement,
    private onHud: (hud: Hud) => void,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D indisponible');
    this.ctx = ctx;
    this.hud = this.freshHud();
    this.reset();
  }

  private freshHud(): Hud {
    return {
      phase: 'ready',
      score: 0,
      lives: LIVES,
      left: 0,
      total: 0,
      combo: 0,
      power: null,
      broken: 0,
      elapsedMs: 0,
      lastHit: null,
    };
  }

  /** Répare le site et remet la partie à zéro. */
  reset(): void {
    this.stop();
    // Pas de transition pendant la réparation, sinon on mesurerait des briques en mouvement.
    this.stage.classList.add('no-anim');
    this.stage.querySelectorAll<HTMLElement>('[data-brick]').forEach((el) => {
      el.classList.remove('broken', 'cracked');
      el.removeAttribute('aria-hidden');
      el.style.removeProperty('--dx');
      el.style.removeProperty('--rot');
    });
    void this.stage.offsetWidth;
    requestAnimationFrame(() => this.stage.classList.remove('no-anim'));
    const css = getComputedStyle(this.stage);
    this.colors.paddle = css.getPropertyValue('--paddle').trim() || this.colors.paddle;
    this.colors.ball = css.getPropertyValue('--ball').trim() || this.colors.ball;

    this.hud = this.freshHud();
    this.speed = BASE_SPEED;
    this.wideUntil = 0;
    this.slowUntil = 0;
    this.paddle.w = PADDLE_W;
    this.measure(true);
    this.balls = [this.newBall()];
    this.emit();
    this.start();
  }

  /** Recalcule les dimensions et la position des briques (au démarrage et au redimensionnement). */
  measure(collect = false): void {
    const box = this.stage.getBoundingClientRect();
    this.W = this.stage.clientWidth;
    this.H = this.stage.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.W * dpr);
    this.canvas.height = Math.round(this.H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (collect) {
      this.bricks = [...this.stage.querySelectorAll<HTMLElement>('[data-brick]')].map((el) => ({
        el,
        rect: { x: 0, y: 0, w: 0, h: 0 },
        hp: Number(el.dataset.hp ?? 1),
        power: (el.dataset.power as Power | undefined) ?? null,
        alive: true,
      }));
      this.hud.total = this.bricks.length;
      this.hud.left = this.bricks.length;
    }
    for (const b of this.bricks) {
      if (!b.alive) continue;
      const r = b.el.getBoundingClientRect();
      b.rect = { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
    }

    this.paddle.y = this.H - 28;
    this.paddle.x = Math.min(Math.max(this.paddle.x || (this.W - this.paddle.w) / 2, 0), this.W - this.paddle.w);
    if (this.hud.phase !== 'playing') this.draw();
  }

  private newBall(): Ball {
    return { x: this.paddle.x + this.paddle.w / 2, y: this.paddle.y - BALL_R, vx: 0, vy: 0, r: BALL_R };
  }

  launch(): void {
    if (this.hud.phase !== 'ready') return;
    const angle = ((Math.random() * 50 - 25) * Math.PI) / 180;
    for (const b of this.balls) {
      b.vx = this.speed * Math.sin(angle);
      b.vy = -this.speed * Math.cos(angle);
    }
    this.hud.phase = 'playing';
    this.emit();
    this.start();
  }

  togglePause(): void {
    if (this.hud.phase === 'playing') {
      this.hud.phase = 'paused';
      this.emit();
      this.stop();
      this.draw();
    } else if (this.hud.phase === 'paused') {
      this.hud.phase = 'playing';
      this.emit();
      this.start();
    }
  }

  /** Espace / Entrée : lance, met en pause ou reprend. */
  primaryAction(): void {
    if (this.hud.phase === 'ready') this.launch();
    else this.togglePause();
  }

  setKey(key: 'left' | 'right', down: boolean): void {
    this.keys[key] = down;
  }

  pointerTo(clientX: number): void {
    if (this.hud.phase === 'paused' || this.hud.phase === 'won' || this.hud.phase === 'lost') return;
    const box = this.stage.getBoundingClientRect();
    this.movePaddle(clientX - box.left - this.paddle.w / 2);
  }

  private movePaddle(x: number): void {
    this.paddle.x = Math.min(Math.max(x, 0), this.W - this.paddle.w);
    if (this.hud.phase === 'ready') {
      for (const b of this.balls) b.x = this.paddle.x + this.paddle.w / 2;
    }
  }

  destroy(): void {
    this.stop();
  }

  // Boucle d'animation : active uniquement en phase « ready » ou « playing » (éco-conception).
  private start(): void {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  private stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private frame = (t: number): void => {
    const dt = Math.min(0.033, (t - this.last) / 1000);
    this.last = t;
    const dir = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    if (dir) this.movePaddle(this.paddle.x + dir * 560 * dt);
    if (this.hud.phase === 'playing') this.update(dt);
    this.draw();
    if (this.hud.phase === 'ready' || this.hud.phase === 'playing') {
      this.raf = requestAnimationFrame(this.frame);
    } else {
      this.raf = 0;
    }
  };

  private currentSpeed(): number {
    return this.speed * (this.slowUntil > this.hud.elapsedMs ? 0.6 : 1);
  }

  private update(dt: number): void {
    this.hud.elapsedMs += dt * 1000;
    const now = this.hud.elapsedMs;
    let changed = false;

    if (this.wideUntil && now > this.wideUntil) {
      this.wideUntil = 0;
      this.paddle.w = PADDLE_W;
      this.movePaddle(this.paddle.x + (PADDLE_WIDE - PADDLE_W) / 2);
      this.hud.power = this.slowUntil > now ? 'slow' : null;
      changed = true;
    }
    if (this.slowUntil && now > this.slowUntil) {
      this.slowUntil = 0;
      this.hud.power = this.wideUntil ? 'wide' : null;
      changed = true;
    }

    const speed = this.currentSpeed();
    for (const b of this.balls) {
      const steps = Math.max(1, Math.ceil((speed * dt) / (b.r * 0.8)));
      const sub = dt / steps;
      for (let i = 0; i < steps; i++) {
        b.x += b.vx * sub;
        b.y += b.vy * sub;
        bounceWalls(b, this.W, this.H);
        if (paddleBounce(b, this.paddle, speed)) {
          if (this.hud.combo) changed = true;
          this.hud.combo = 0;
        }
        for (const br of this.bricks) {
          if (br.alive && collideBallRect(b, br.rect)) {
            this.hit(br);
            changed = true;
            break;
          }
        }
        normalizeSpeed(b, speed);
      }
    }

    if (this.hud.phase === 'won') return;
    const before = this.balls.length;
    this.balls = this.balls.filter((b) => b.y - b.r <= this.H);
    if (this.balls.length === 0) {
      this.loseLife();
      return;
    }
    if (this.balls.length !== before) changed = true;
    if (changed) this.emit();
  }

  private hit(br: Brick): void {
    br.hp -= 1;
    this.hud.lastHit = br.el.dataset.label ?? br.el.textContent?.trim().slice(0, 30) ?? null;
    if (br.hp > 0) {
      br.el.classList.add('cracked');
      return;
    }
    br.alive = false;
    br.el.style.setProperty('--dx', `${Math.round(Math.random() * 160 - 80)}px`);
    br.el.style.setProperty('--rot', `${Math.round(Math.random() * 70 - 35)}deg`);
    br.el.classList.add('broken');
    br.el.setAttribute('aria-hidden', 'true');

    this.hud.combo += 1;
    this.hud.score += brickPoints(this.hud.combo);
    this.hud.broken += 1;
    this.hud.left -= 1;
    this.speed = Math.min(MAX_SPEED, this.speed + 6);
    if (br.power) this.applyPower(br.power);

    if (this.hud.left === 0) {
      this.hud.score += this.hud.lives * 100;
      this.hud.phase = 'won';
      this.emit();
    }
  }

  private applyPower(p: Power): void {
    const now = this.hud.elapsedMs;
    if (p === 'wide') {
      if (!this.wideUntil) this.movePaddle(this.paddle.x - (PADDLE_WIDE - PADDLE_W) / 2);
      this.paddle.w = PADDLE_WIDE;
      this.wideUntil = now + 10_000;
    } else if (p === 'slow') {
      this.slowUntil = now + 8_000;
    } else if (p === 'multi' && this.balls.length < 6) {
      const src = this.balls[0];
      const s = this.currentSpeed();
      for (const a of [-0.5, 0.5]) {
        this.balls.push({ x: src.x, y: src.y, vx: s * Math.sin(a), vy: -s * Math.cos(a), r: BALL_R });
      }
    }
    this.hud.power = p;
  }

  private loseLife(): void {
    this.hud.lives -= 1;
    this.hud.combo = 0;
    this.wideUntil = 0;
    this.slowUntil = 0;
    this.hud.power = null;
    this.paddle.w = PADDLE_W;
    if (this.hud.lives <= 0) {
      this.hud.phase = 'lost';
    } else {
      this.hud.phase = 'ready';
      this.balls = [this.newBall()];
    }
    this.emit();
  }

  private emit(): void {
    this.onHud({ ...this.hud, elapsedMs: Math.round(this.hud.elapsedMs) });
  }

  private draw(): void {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.W, this.H);
    if (this.hud.phase === 'won' || this.hud.phase === 'lost') return;

    ctx.fillStyle = this.colors.paddle;
    ctx.beginPath();
    ctx.roundRect(this.paddle.x, this.paddle.y, this.paddle.w, this.paddle.h, 6);
    ctx.fill();

    ctx.fillStyle = this.colors.ball;
    for (const b of this.balls) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
