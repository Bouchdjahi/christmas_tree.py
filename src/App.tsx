import { useEffect, useRef } from 'react';
import './index.css';

const CODE = [
  'import numpy as np',
  'import random as rng',
  '',
  '# initialize the winter universe',
  'particles = generate_particles(3500)',
  'rotation = 0.0',
  '',
  'def create_christmas_tree():',
  '    for p in particles:',
  '        x, y, z = p.position',
  '        angle = rotation + p.angle',
  '        radius = p.radius',
  '',
  '        X = radius * np.cos(angle)',
  '        Z = radius * np.sin(angle)',
  '',
  '        color = p.material',
  '        draw_character(X, y, Z, color)',
  '',
  '    rotate_tree(speed=0.35)',
  '    illuminate(stars, snow, ornaments)',
  '',
  'while True:',
  '    create_christmas_tree()',
  '    render_frame()',
];

const CHARACTERS = 'WwXxVv&%#*+:.';
const COLORS = {
  green: ['#155e35', '#18834b', '#23a45b', '#4bc77b'],
  snow: ['#d9efff', '#ffffff', '#9dcce5'],
  gold: ['#c49b45', '#f2d48a', '#ffe5a6'],
  red: ['#a93d43', '#dc5c61'],
  blue: ['#6dabc9', '#b6e4ff'],
};

function createParticles() {
  const particles = [];

  // Main tree branches
  for (let row = 0; row < 55; row++) {
    const t = row / 54;
    const y = -1.48 + t * 2.65;
    const radius = 0.025 + t * 0.91;
    const count = Math.floor(13 + t * 43);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.12;

      const r = radius * (0.88 + Math.random() * 0.22);
      const random = Math.random();

      let type = 'green';

      if (random > 0.965) type = 'snow';
      else if (random > 0.945) type = 'gold';
      else if (random > 0.925) type = 'red';
      else if (random > 0.91) type = 'blue';

      particles.push({
        x: Math.cos(angle) * r,
        y: y + (Math.random() - 0.5) * 0.055,
        z: Math.sin(angle) * r,
        char: CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)],
        type,
        size: 8 + Math.random() * 3,
        phase: Math.random() * 6,
      });
    }
  }

  // Spiral ornaments
  for (let i = 0; i < 190; i++) {
    const t = i / 189;
    const y = -1.43 + t * 2.5;
    const radius = 0.04 + t * 0.9;
    const angle = t * Math.PI * 2 * 9;

    particles.push({
      x: Math.cos(angle) * radius,
      y,
      z: Math.sin(angle) * radius,
      type: ['gold', 'red', 'blue'][Math.floor(Math.random() * 3)],
      char: '✦',
      size: 8 + Math.random() * 3,
      phase: Math.random() * 6,
    });
  }

  // Tree trunk
  for (let i = 0; i < 50; i++) {
    particles.push({
      x: (Math.random() - 0.5) * 0.2,
      y: 1.17 + Math.random() * 0.45,
      z: (Math.random() - 0.5) * 0.2,
      type: 'gold',
      char: '|',
      size: 9,
      phase: 0,
    });
  }

  return particles;
}

export default function App() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let rotation = 0;
    let frame = 0;

    const start = performance.now();
    let lastTime = start;
    let animation;

    const BUILD_DURATION = 10000;

    const particles = createParticles();

    const stars = Array.from({ length: 420 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.4 + 0.2,
      phase: Math.random() * 10,
    }));

    const snow = Array.from({ length: 110 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.0003 + Math.random() * 0.0006,
      size: Math.random() * 1.3 + 0.3,
    }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = rect.width;
      height = rect.height;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawStars() {
      stars.forEach((s) => {
        const alpha = 0.2 + Math.abs(Math.sin(frame * 0.018 + s.phase)) * 0.8;

        ctx.fillStyle = `rgba(210,230,255,${alpha})`;

        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawGrid() {
      const horizon = height * 0.64;

      ctx.strokeStyle = 'rgba(100,150,190,0.10)';
      ctx.lineWidth = 0.6;

      for (let i = -width; i <= width * 2; i += 11) {
        ctx.beginPath();
        ctx.moveTo(width / 2, horizon);
        ctx.lineTo(i, height);
        ctx.stroke();
      }

      for (let i = 0; i < 22; i++) {
        const t = i / 22;
        const y = horizon + t * t * height * 0.42;

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      for (let x = 0; x < width; x += 9) {
        for (let y = horizon; y < height; y += 9) {
          ctx.fillStyle = 'rgba(110,160,200,0.15)';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    function drawSnow() {
      snow.forEach((s) => {
        s.y += s.speed * height;
        s.x += Math.sin(frame * 0.006 + s.y * 10) * 0.0003;

        if (s.y > 1) {
          s.y = 0;
          s.x = Math.random();
        }

        ctx.fillStyle = 'rgba(215,235,255,0.65)';
        ctx.fillRect(s.x * width, s.y * height, s.size, s.size);
      });
    }

    function drawTree(buildProgress) {
      const cx = width / 2;
      const cy = height * 0.47;
      const scale = Math.min(width * 0.34, height * 0.3);

      const projected = [];

      particles.forEach((p) => {
        // 3D rotation
        const X = p.x * Math.cos(rotation) - p.z * Math.sin(rotation);

        const Z = p.x * Math.sin(rotation) + p.z * Math.cos(rotation);

        const camera = 4.2;
        const perspective = camera / (camera + Z);

        // Bottom-to-top construction
        const buildAt = Math.max(0, Math.min(1, (1.62 - p.y) / 3.1));

        if (buildProgress < buildAt) return;

        const appear = Math.min(1, (buildProgress - buildAt) / 0.045);

        projected.push({
          ...p,
          screenX: cx + X * scale * perspective,
          screenY: cy + p.y * scale * perspective,
          depth: Z,
          perspective,
          appear,
        });
      });

      // Correct depth ordering
      projected.sort((a, b) => a.depth - b.depth);

      projected.forEach((p) => {
        const colors = COLORS[p.type] || COLORS.green;

        const color =
          colors[
            Math.floor(
              ((Math.sin(p.phase + frame * 0.03) + 1) / 2) * (colors.length - 1)
            )
          ];

        const pulse = 0.8 + Math.sin(frame * 0.035 + p.phase) * 0.15;

        ctx.globalAlpha = p.appear * pulse;
        ctx.fillStyle = color;

        ctx.font = `${Math.max(5, p.size * p.perspective)}px monospace`;

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (p.type !== 'green') {
          ctx.shadowBlur = 7 * p.appear;
          ctx.shadowColor = color;
        }

        ctx.fillText(p.char, p.screenX, p.screenY);
        ctx.shadowBlur = 0;
      });

      ctx.globalAlpha = 1;

      // Star appears at the end
      if (buildProgress > 0.94) {
        const opacity = Math.min(1, (buildProgress - 0.94) / 0.06);

        ctx.globalAlpha = opacity;
        ctx.font = '24px serif';
        ctx.textAlign = 'center';
        ctx.shadowBlur = 18;
        ctx.shadowColor = '#fff0b5';
        ctx.fillStyle = '#fff0c6';

        ctx.fillText('✦', cx, cy - scale * 1.57);

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    }

    function draw() {
      const now = performance.now();
      const delta = Math.min(now - lastTime, 50);

      lastTime = now;
      frame++;

      // Natural rotation: approximately 35 seconds per turn
      rotation += delta * 0.00018;

      // Build the tree over 10 seconds
      const elapsed = now - start;

      const rawProgress = Math.min(elapsed / BUILD_DURATION, 1);

      const buildProgress = rawProgress * rawProgress * (3 - 2 * rawProgress);

      ctx.clearRect(0, 0, width, height);

      const bg = ctx.createRadialGradient(
        width / 2,
        height * 0.4,
        10,
        width / 2,
        height * 0.4,
        height
      );

      bg.addColorStop(0, '#101b2a');
      bg.addColorStop(0.55, '#050912');
      bg.addColorStop(1, '#010309');

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      drawStars();
      drawGrid();
      drawSnow();
      drawTree(buildProgress);

      const clock = document.getElementById('clock');

      if (clock) {
        clock.textContent = Math.round(buildProgress * 100) + '%';
      }

      animation = requestAnimationFrame(draw);
    }

    resize();
    draw();

    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animation);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <main className="app">
      <section className="visual">
        <div className="timer">
          ✦ <span id="clock">0%</span>
        </div>

        <canvas ref={canvasRef} />

        <div className="stats">
          <span>@xlilith.codex</span>
          <span>rotation · 3D</span>
          <span>particles · 3500+</span>
          <span>lights · ∞</span>
        </div>

        <div className="file-name">christmas_tree.py</div>

        <div className="fps">● running · 60 fps target</div>
      </section>

      <section className="editor">
        <div className="editor-header">
          <span>christmas_tree.py</span>
          <span className="status">● running</span>
        </div>

        <div className="code-content">
          {CODE.map((line, i) => (
            <div className="code-line" key={i}>
              <span className="line-number">{i + 1}</span>

              <span
                className={
                  line.trim().startsWith('#')
                    ? 'comment'
                    : line.includes('def ') || line.includes('while ')
                    ? 'keyword'
                    : line.includes('import ')
                    ? 'import'
                    : 'normal'
                }
              >
                {line || ' '}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
