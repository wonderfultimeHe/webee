// 姓名：何良辰 | 学号：24001010908 | 时间：2026-11-19 | 大模型：GPT-6（Codex）
const hlc_canvas = document.getElementById('tide');
const hlc_ctx = hlc_canvas.getContext('2d');
const hlc_motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let hlc_frame = 0;
let hlc_lastDraw = -Infinity;

function hlc_drawShoal(hlc_x, hlc_y, hlc_scale, hlc_phase) {
  hlc_ctx.save();
  hlc_ctx.translate(hlc_x, hlc_y);
  hlc_ctx.rotate(-0.44);
  hlc_ctx.scale(hlc_scale, hlc_scale * 0.62);
  for (let hlc_ring = 23; hlc_ring >= 1; hlc_ring--) {
    hlc_ctx.beginPath();
    for (let hlc_step = 0; hlc_step < 140; hlc_step++) {
      const hlc_angle = 2 * Math.PI * hlc_step / 140;
      const hlc_shape = 1 + 0.14 * Math.cos(3 * hlc_angle + hlc_ring * 0.035)
        + 0.09 * Math.sin(5 * hlc_angle + hlc_phase) + 0.04 * Math.cos(8 * hlc_angle);
      const hlc_radius = (10 + hlc_ring * 8) * hlc_shape;
      const hlc_px = hlc_radius * Math.cos(hlc_angle) * 1.45;
      const hlc_py = hlc_radius * Math.sin(hlc_angle);
      if (hlc_step === 0) hlc_ctx.moveTo(hlc_px, hlc_py);
      else hlc_ctx.lineTo(hlc_px, hlc_py);
    }
    hlc_ctx.closePath();
    if (hlc_ring % 4 === 0) {
      hlc_ctx.fillStyle = 'rgba(39, 169, 155, .09)';
      hlc_ctx.fill();
    }
    hlc_ctx.strokeStyle = hlc_ring % 4 === 0 ? '#70cabc' : 'rgba(100, 202, 189, .52)';
    hlc_ctx.lineWidth = hlc_ring % 4 === 0 ? 1.6 : 0.9;
    hlc_ctx.stroke();
  }
  hlc_ctx.restore();
}

function hlc_draw(hlc_time) {
  const hlc_w = hlc_canvas.clientWidth;
  const hlc_h = hlc_canvas.clientHeight;
  const hlc_density = Math.min(window.devicePixelRatio || 1, 2);
  const hlc_width = Math.round(hlc_w * hlc_density);
  const hlc_height = Math.round(hlc_h * hlc_density);
  if (hlc_canvas.width !== hlc_width || hlc_canvas.height !== hlc_height) {
    hlc_canvas.width = hlc_width;
    hlc_canvas.height = hlc_height;
  }
  hlc_ctx.setTransform(hlc_density, 0, 0, hlc_density, 0, 0);
  hlc_ctx.clearRect(0, 0, hlc_w, hlc_h);
  hlc_ctx.fillStyle = '#315968';
  for (let hlc_x = 16; hlc_x < hlc_w; hlc_x += 24) {
    for (let hlc_y = 16; hlc_y < hlc_h; hlc_y += 24) {
      hlc_ctx.fillRect(hlc_x, hlc_y, 1.5, 1.5);
    }
  }
  const hlc_phase = 0.6 * Math.sin(hlc_time / 5800);
  hlc_drawShoal(hlc_w * 0.77, hlc_h * 0.48, hlc_h / 270, hlc_phase);
  hlc_drawShoal(hlc_w * 0.43, hlc_h * 1.26, hlc_h / 490, 2 + hlc_phase);
}

function hlc_animate(hlc_time) {
  if (hlc_time - hlc_lastDraw >= 50) {
    hlc_draw(hlc_time);
    hlc_lastDraw = hlc_time;
  }
  hlc_frame = requestAnimationFrame(hlc_animate);
}

function hlc_refresh() {
  cancelAnimationFrame(hlc_frame);
  if (document.hidden) return;
  hlc_draw(hlc_motion.matches ? 0 : performance.now());
  if (!hlc_motion.matches) hlc_frame = requestAnimationFrame(hlc_animate);
}

if (hlc_ctx) {
  new ResizeObserver(hlc_refresh).observe(hlc_canvas);
  document.addEventListener('visibilitychange', hlc_refresh);
  hlc_motion.addEventListener('change', hlc_refresh);
  hlc_refresh();
}
