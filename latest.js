// articles.json があれば、流れる帯を最新記事の写真カードに差し替える
(async () => {
  try {
    const res = await fetch('articles.json', { cache: 'no-cache' });
    if (!res.ok) return;
    const list = (await res.json()).filter(a => a.title && a.link?.startsWith('https://')).slice(0, 5);
    if (!list.length) return;


    const card = (a, copy) => {
      const el = document.createElement('a');
      el.className = 'news';
      el.href = a.link;
      if (copy) { el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); }
      const pic = document.createElement('span');
      pic.className = 'pic';
      if (a.image?.startsWith('https://')) pic.style.backgroundImage = `url(${JSON.stringify(a.image)})`;
      const title = document.createElement('b');
      title.textContent = a.title;
      const date = document.createElement('small');
      const d = new Date(a.date);
      if (!Number.isNaN(d.getTime())) date.textContent = d.toLocaleDateString('ja-JP');
      el.append(pic, title, date);
      return el;
    };
    // 途切れないよう6枚以上にしてから、同じ並びをもう一度続ける
    const half = [];
    while (half.length < 6) half.push(...list);
    const track = document.querySelector('.marquee > div');
    track.replaceChildren(
      ...half.map((a, i) => card(a, i >= list.length)),
      ...half.map(a => card(a, true)),
    );
    track.style.animationDuration = `${half.length * 7}s`;
  } catch (e) {
    console.warn('articles.json を読み込めません:', e);
  }
})();


// 開いたままのページも30分ごとに最新記事へ自動更新
setInterval(() => location.reload(), 30 * 60 * 1000);
