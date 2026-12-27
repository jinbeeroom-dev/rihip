(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const count = document.getElementById('count');
const source = document.getElementById('footCount');
const read = () => Number(source.textContent.replace(/,/g, '')) || 0;

// 数字のカウントアップ（script.js の更新を検知）
let shown = 0, raf, seen = false;
function countTo(target) {
  if (!seen && !still) { count.textContent = target.toLocaleString('ja-JP'); return; }
  cancelAnimationFrame(raf);
  if (still) { count.textContent = target.toLocaleString('ja-JP'); return; }
  const from = shown, start = performance.now();
  const step = now => {
    const t = Math.min(1, Math.max(0, (now - start) / 1800));
    shown = Math.round(from + (target - from) * (1 - (1 - t) ** 4));
    count.textContent = shown.toLocaleString('ja-JP');
    if (t < 1) raf = requestAnimationFrame(step);
  };
  count.textContent = from.toLocaleString('ja-JP');
  raf = requestAnimationFrame(step);
}

// 星座：点の数 = フォロワー数（描画負荷を抑えるため上限1500）
const canvas = document.getElementById('sky'), ctx = canvas.getContext('2d');
let w, h, stars = [], mouse = { x: -999, y: -999 };
const star = () => ({ a: Math.random() * Math.PI * 2, r: .25 + Math.random() ** .7 * .75,
  s: (.2 + Math.random()) * .00006, size: .5 + Math.random() * 1.4 });
function resize() {
  const d = devicePixelRatio || 1;
  w = canvas.clientWidth; h = canvas.clientHeight;
  canvas.width = w * d; canvas.height = h * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  if (still) draw(0);
}
function sync() {
  const n = Math.min(read(), 1500);
  while (stars.length < n) stars.push(star());
  stars.length = n;
  countTo(read());
  if (still) draw(0);
}
function draw(t) {
  ctx.clearRect(0, 0, w, h);
  const near = [];
  for (const p of stars) {
    const a = p.a + t * p.s;
    const x = w / 2 + Math.cos(a) * p.r * w * .48;
    const y = h / 2 + Math.sin(a) * p.r * h * .46;
    const close = Math.hypot(x - mouse.x, y - mouse.y) < 120;
    if (close) near.push([x, y]);
    ctx.fillStyle = close ? '#ff6b57' : '#2f6bff99';
    ctx.beginPath(); ctx.arc(x, y, close ? p.size + 1 : p.size, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#2f6bff55';
  ctx.beginPath();
  for (const [x, y] of near) { ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(x, y); }
  ctx.stroke();
}
function loop(t) {
  const box = canvas.getBoundingClientRect();
  if (box.bottom > 0 && box.top < innerHeight) draw(t);
  requestAnimationFrame(loop);
}
addEventListener('resize', resize);
resize();
new IntersectionObserver(([e], o) => {
  if (e.isIntersecting) { seen = true; countTo(read()); o.disconnect(); }
}, { threshold: .35 }).observe(canvas);
new MutationObserver(sync).observe(source, { childList: true });
sync();
if (!still) requestAnimationFrame(loop);

// スクロール進捗
const bar = document.querySelector('.progress');
const progress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', progress, { passive: true });
progress();

if (still) return;
addEventListener('pointermove', e => {
  const box = canvas.getBoundingClientRect();
  mouse = { x: e.clientX - box.left, y: e.clientY - box.top };
});
addEventListener('pointerup', e => { if (e.pointerType === 'touch') mouse = { x: -999, y: -999 }; });

// カードの傾きとスポットライト
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const b = card.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    card.style.setProperty('--x', `${x * 100}%`);
    card.style.setProperty('--y', `${y * 100}%`);
    card.style.setProperty('--rx', `${(.5 - y) * 6}deg`);
    card.style.setProperty('--ry', `${(x - .5) * 6}deg`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  });
});
})();
