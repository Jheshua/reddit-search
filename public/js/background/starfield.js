// Animated starfield drawn on a full-screen canvas

const NEON = ['#22d3ee', '#f472b6', '#a78bfa'];

export function startStarfield(canvas) {
  const ctx = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, stars = [], shooting = null, last = 0;

  function makeStar() {
    const depth = Math.random(); // 0 = far away, 1 = close
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      depth,
      size: 0.4 + depth * 1.3,
      speed: 3 + depth * 14,
      color: Math.random() < 0.15 ? NEON[Math.floor(Math.random() * NEON.length)] : '#ffffff',
      twinkle: 0.5 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
    };
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round((w * h) / 3500) }, makeStar);
  }

  function drawStars(t, dt) {
    for (const s of stars) {
      s.x -= s.speed * dt * 0.8;
      s.y += s.speed * dt * 0.25;
      if (s.x < -4) s.x = w + 4;
      if (s.y > h + 4) s.y = -4;
      const alpha = (0.25 + 0.75 * s.depth) * (0.7 + 0.3 * Math.sin(t / 1000 * s.twinkle + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
      if (s.color !== '#ffffff') {
        ctx.globalAlpha = alpha * 0.18;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawShootingStar(dt) {
    if (!shooting && Math.random() < dt * 0.06) {
      shooting = { x: w * (0.3 + Math.random() * 0.7), y: Math.random() * h * 0.4, life: 1 };
    }
    if (!shooting) return;
    shooting.x -= 700 * dt;
    shooting.y += 260 * dt;
    shooting.life -= dt * 0.9;
    const tail = ctx.createLinearGradient(shooting.x, shooting.y, shooting.x + 140, shooting.y - 52);
    tail.addColorStop(0, `rgba(34, 211, 238, ${Math.max(shooting.life, 0)})`);
    tail.addColorStop(1, 'rgba(34, 211, 238, 0)');
    ctx.strokeStyle = tail;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(shooting.x, shooting.y);
    ctx.lineTo(shooting.x + 140, shooting.y - 52);
    ctx.stroke();
    if (shooting.life <= 0) shooting = null;
  }

  function frame(t) {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    ctx.clearRect(0, 0, w, h);
    drawStars(t, dt);
    drawShootingStar(dt);
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(t => { last = t; frame(t); });
}
