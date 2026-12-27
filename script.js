const KEY = 'rihip-followers';


const valid = d => d && Number.isInteger(d.followers) && d.followers >= 0
  && !Number.isNaN(Date.parse(d.updated_at));


function ago(iso) {
  const min = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  if (min < 60) return `${min}分前に更新`;
  if (min < 1440) return `${Math.floor(min / 60)}時間前に更新`;
  return `${Math.floor(min / 1440)}日前に更新`;
}


function render(d) {
  const n = d.followers.toLocaleString('ja-JP');
  document.getElementById('count').textContent = n;
  document.getElementById('footCount').textContent = n;
  document.getElementById('updated').textContent = ago(d.checked_at || d.updated_at);
}


async function load() {
  try { // 直前の正常値を先に表示
    const cached = JSON.parse(localStorage.getItem(KEY));
    if (valid(cached)) render(cached);
  } catch {}
  try {
    const res = await fetch('followers.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (!valid(data)) throw new Error('形式不正');
    data.checked_at = new Date().toISOString(); render(data);
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
  } catch (e) {
    console.warn('followers.json を取得できません:', e);
  }
}
load();


const targets = document.querySelectorAll('.reveal, .pop');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  }), { threshold: 0.1 });
  targets.forEach(el => io.observe(el));
} else {
  targets.forEach(el => el.classList.add('show'));
}

