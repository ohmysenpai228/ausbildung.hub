(function () {
  let canvas = null;
  let ctx = null;
  let particles = [];
  let rafId = null;

  const CONFETTI_COLORS = ['#C084FC', '#F472B6', '#F9A8D4', '#34D399', '#FBBF24', '#60A5FA', '#A78BFA'];
  const SPARKLE_COLORS = ['#FBBF24', '#F472B6', '#C084FC', '#FDE047', '#FFFFFF'];

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas';
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function isFxDisabled() {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return true;
    if (window.AusbildungSettings && !window.AusbildungSettings.get().confettiEnabled) return true;
    return false;
  }

  function spawnLoop() {
    if (rafId) return;
    const step = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= 1;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        const alpha = Math.min(1, p.life / (p.maxLife * 0.35));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.32, p.size * 1.2, p.size * 0.64);
        } else if (p.shape === 'star') {
          drawStar(ctx, 0, 0, 5, p.size * 0.65, p.size * 0.28);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
    rafId = requestAnimationFrame(step);
  }

  function drawStar(c, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;
    c.beginPath();
    c.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerR;
      y = cy + Math.sin(rot) * outerR;
      c.lineTo(x, y);
      rot += step;
      x = cx + Math.cos(rot) * innerR;
      y = cy + Math.sin(rot) * innerR;
      c.lineTo(x, y);
      rot += step;
    }
    c.closePath();
  }

  function getPointFromEventOrEl(target) {
    if (target && typeof target.clientX === 'number' && target.clientX > 0) {
      return { x: target.clientX, y: target.clientY };
    }
    if (target && target.getBoundingClientRect) {
      const r = target.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.38 };
  }

  function launchConfetti(target) {
    if (isFxDisabled()) return;
    ensureCanvas();
    const { x, y } = getPointFromEventOrEl(target);
    const count = 48;
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 2);
      const speed = 3.2 + Math.random() * 7.5;
      const life = 46 + Math.floor(Math.random() * 34);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.6,
        gravity: 0.22,
        drag: 0.965,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.28,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: i % 5 === 0 ? 'star' : (i % 3 === 0 ? 'circle' : 'rect'),
        life,
        maxLife: life
      });
    }
    spawnLoop();
  }

  function launchSparkles(target) {
    if (isFxDisabled()) return;
    ensureCanvas();
    const { x, y } = getPointFromEventOrEl(target);
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.3;
      const speed = 2.0 + Math.random() * 4.4;
      const life = 28 + Math.floor(Math.random() * 20);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        gravity: 0.08,
        drag: 0.94,
        size: 6 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.2,
        color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        shape: 'star',
        life,
        maxLife: life
      });
    }
    spawnLoop();
  }

  function launchCopyPop(target) {
    if (isFxDisabled()) return;
    ensureCanvas();
    const { x, y } = getPointFromEventOrEl(target);
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 3.0;
      const life = 22 + Math.floor(Math.random() * 14);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.0,
        gravity: 0.06,
        drag: 0.93,
        size: 4 + Math.random() * 4,
        rot: 0,
        vRot: 0,
        color: i % 2 === 0 ? '#34D399' : '#C084FC',
        shape: 'circle',
        life,
        maxLife: life
      });
    }
    spawnLoop();
  }

  window.AusbildungFX = {
    launchConfetti,
    launchSparkles,
    launchCopyPop
  };
})();
