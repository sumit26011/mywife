/* =====================================================================
   DREAMY AMBIENT PARTICLES & NEW YEAR 2027 GOLDEN FIREWORKS
   - Ambient Canvas: Glowing stars, soft hearts, floating rose petals & sparkles
   - Fireworks Canvas: Realistic golden / rose-gold / lavender bursts & confetti
   - Burst API: burstHearts() for opening screen & final love letter surprise
   ===================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function random(min, max) {
    return min + Math.random() * (max - min);
  }

  /* -------------------------------------------------------------------
     1. AMBIENT STARS, HEARTS, ROSE PETALS & SPARKLES
     ------------------------------------------------------------------- */
  class AmbientCanvas {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.stars = [];
      this.petals = [];
      this.hearts = [];
      this.bursts = [];
      this.rafId = null;
      this.lastTime = 0;

      this.resize();
      this.initParticles();
      window.addEventListener('resize', () => this.resize());
      if (!prefersReducedMotion) this.start();
      else this.drawFrame(0);
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    initParticles() {
      const mobile = this.width < 700;
      const starCount = mobile ? 42 : 82;
      const petalCount = mobile ? 11 : 20;
      const heartCount = mobile ? 7 : 13;

      this.stars = Array.from({ length: starCount }, () => ({
        x: random(0, this.width),
        y: random(0, this.height),
        r: random(0.6, 2.2),
        baseAlpha: random(0.25, 0.85),
        twinkleSpeed: random(0.9, 2.6),
        phase: random(0, Math.PI * 2),
        hue: Math.random() > 0.65 ? '#fae3ad' : (Math.random() > 0.5 ? '#f8c6d5' : '#dcd0ff')
      }));

      this.petals = Array.from({ length: petalCount }, () => this.createPetal(true));
      this.hearts = Array.from({ length: heartCount }, () => this.createHeart(true));
    }

    createPetal(randomY = false) {
      const colors = ['#f6a5bf', '#e25c86', '#f9cedd', '#c7b2f2', '#e88ca8'];
      return {
        x: random(-20, this.width + 20),
        y: randomY ? random(-20, this.height + 20) : random(-40, -10),
        size: random(6, 13),
        speedY: random(0.28, 0.72),
        swayAmp: random(0.4, 1.3),
        swaySpeed: random(0.008, 0.02),
        angle: random(0, Math.PI * 2),
        spin: random(-0.018, 0.018),
        phase: random(0, Math.PI * 2),
        alpha: random(0.24, 0.56),
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    createHeart(randomY = false) {
      return {
        x: random(0, this.width),
        y: randomY ? random(0, this.height) : this.height + random(15, 50),
        size: random(5, 11),
        speedY: random(0.24, 0.58),
        drift: random(-0.25, 0.25),
        alpha: random(0.14, 0.34),
        phase: random(0, Math.PI * 2),
        color: Math.random() > 0.4 ? '#ff7da4' : '#f4cf82'
      };
    }

    burstHearts(originX, originY, count = 34) {
      if (prefersReducedMotion) return;
      const cx = originX ?? this.width * 0.5;
      const cy = originY ?? this.height * 0.5;
      const colors = ['#ff6b98', '#ffd1df', '#fae3ad', '#e03a65', '#d0baff'];
      for (let i = 0; i < count; i++) {
        const angle = random(0, Math.PI * 2);
        const speed = random(1.8, 6.4);
        this.bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - random(1.4, 3.6),
          size: random(6, 15),
          alpha: 1,
          decay: random(0.008, 0.017),
          rot: random(-0.4, 0.4),
          isHeart: Math.random() > 0.3,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    drawHeartPath(ctx, size) {
      ctx.beginPath();
      ctx.moveTo(0, size * 0.35);
      ctx.bezierCurveTo(size * 0.5, -size * 0.45, size * 1.35, size * 0.2, 0, size * 1.1);
      ctx.bezierCurveTo(-size * 1.35, size * 0.2, -size * 0.5, -size * 0.45, 0, size * 0.35);
      ctx.closePath();
    }

    drawFrame(time) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Stars & Sparkles
      for (const s of this.stars) {
        const twinkle = 0.45 + 0.55 * Math.sin(time * 0.001 * s.twinkleSpeed + s.phase);
        ctx.save();
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        // Delicate 4-point sparkle on larger stars
        if (s.r > 1.7) {
          const arm = s.r * 3.4 * twinkle;
          ctx.strokeStyle = s.hue;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x - arm, s.y);
          ctx.lineTo(s.x + arm, s.y);
          ctx.moveTo(s.x, s.y - arm);
          ctx.lineTo(s.x, s.y + arm);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Floating Rose Petals
      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        p.y += p.speedY;
        p.x += Math.sin(time * 0.0012 + p.phase) * p.swayAmp;
        p.angle += p.spin;
        if (p.y > this.height + 24) {
          this.petals[i] = this.createPetal(false);
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.55, p.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Rising Soft Hearts
      for (let i = 0; i < this.hearts.length; i++) {
        const h = this.hearts[i];
        h.y -= h.speedY;
        h.x += Math.sin(time * 0.0009 + h.phase) * 0.4 + h.drift;
        if (h.y < -30) {
          this.hearts[i] = this.createHeart(false);
        }
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.globalAlpha = h.alpha;
        ctx.fillStyle = h.color;
        this.drawHeartPath(ctx, h.size);
        ctx.fill();
        ctx.restore();
      }

      // Interactive Heart & Gold Sparkle Bursts
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.08;
        b.vx *= 0.985;
        b.alpha -= b.decay;
        if (b.alpha <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.globalAlpha = b.alpha;
        ctx.fillStyle = b.color;
        if (b.isHeart) {
          this.drawHeartPath(ctx, b.size * 0.8);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, b.size * 0.25, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    start() {
      const tick = (now) => {
        this.drawFrame(now);
        this.lastTime = now;
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  /* -------------------------------------------------------------------
     2. NEW YEAR 2027 GOLDEN FIREWORKS & CONFETTI
     ------------------------------------------------------------------- */
  class FireworksCanvas {
    constructor(canvas, sectionEl) {
      this.canvas = canvas;
      this.section = sectionEl;
      this.ctx = canvas.getContext('2d');
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = 0;
      this.height = 0;
      this.rockets = [];
      this.sparks = [];
      this.confetti = [];
      this.isVisible = false;
      this.lastLaunch = 0;
      this.rafId = null;

      this.resize();
      window.addEventListener('resize', () => this.resize());

      const observer = new IntersectionObserver(
        (entries) => {
          this.isVisible = entries[0].isIntersecting;
          if (this.isVisible && !prefersReducedMotion) {
            this.launchSalvo(2);
          }
        },
        { threshold: 0.15 }
      );
      observer.observe(sectionEl);

      if (!prefersReducedMotion) this.start();
    }

    resize() {
      const rect = this.section.getBoundingClientRect();
      this.width = Math.max(rect.width, 320);
      this.height = Math.max(rect.height, 420);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    launchRocket(targetX, targetY) {
      const x = targetX ?? random(this.width * 0.14, this.width * 0.86);
      const destY = targetY ?? random(this.height * 0.14, this.height * 0.44);
      const palettes = [
        ['#fff4cc', '#e8ba62', '#ff8fb1'],
        ['#fae3ad', '#f6a7c1', '#c7b2f2'],
        ['#ffd97d', '#ff5f8d', '#fff8e7']
      ];
      this.rockets.push({
        x,
        y: this.height + 10,
        vx: (random(-0.8, 0.8)),
        vy: random(-9.5, -12.5),
        destY,
        palette: palettes[Math.floor(Math.random() * palettes.length)]
      });
    }

    explode(x, y, palette) {
      const count = this.width < 640 ? 44 : 68;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + random(-0.08, 0.08);
        const speed = random(1.2, 5.2);
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: random(0.01, 0.022),
          size: random(1.3, 3),
          color: palette[i % palette.length]
        });
      }

      // Add a touch of falling golden confetti
      for (let i = 0; i < 12; i++) {
        this.confetti.push({
          x: x + random(-30, 30),
          y: y + random(-20, 20),
          vx: random(-1.6, 1.6),
          vy: random(-1.2, 0.8),
          w: random(4, 8),
          h: random(2, 4),
          rot: random(0, Math.PI * 2),
          spin: random(-0.14, 0.14),
          alpha: 0.95,
          color: palette[i % palette.length]
        });
      }
    }

    launchSalvo(count = 4) {
      for (let i = 0; i < count; i++) {
        setTimeout(() => this.launchRocket(), i * 240);
      }
    }

    start() {
      const tick = (now) => {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        if (this.isVisible && now - this.lastLaunch > random(1400, 2600)) {
          this.launchRocket();
          this.lastLaunch = now;
        }

        // Update rockets
        for (let i = this.rockets.length - 1; i >= 0; i--) {
          const r = this.rockets[i];
          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.12;
          ctx.save();
          ctx.fillStyle = '#fff0c4';
          ctx.shadowBlur = 12;
          ctx.shadowColor = '#e8ba62';
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          if (r.y <= r.destY || r.vy >= -0.8) {
            this.explode(r.x, r.y, r.palette);
            this.rockets.splice(i, 1);
          }
        }

        // Update sparks
        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const s = this.sparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.975;
          s.vy = s.vy * 0.975 + 0.05;
          s.alpha -= s.decay;
          if (s.alpha <= 0) {
            this.sparks.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = s.alpha;
          ctx.fillStyle = s.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Update confetti
        for (let i = this.confetti.length - 1; i >= 0; i--) {
          const c = this.confetti[i];
          c.x += c.vx;
          c.y += c.vy;
          c.vy += 0.045;
          c.rot += c.spin;
          c.alpha -= 0.006;
          if (c.alpha <= 0 || c.y > this.height + 20) {
            this.confetti.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.globalAlpha = c.alpha;
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }

        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  window.AmbientCanvas = AmbientCanvas;
  window.FireworksCanvas = FireworksCanvas;
})();
