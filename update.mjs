// noteから最新記事とフォロワー数を取得して JSON に保存する（Node 20以上）
import { writeFile } from 'node:fs/promises';
const ID = 'rihipippi0315';

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}
const decode = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').trim();
const tag = (xml, name) => decode(xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '');

export function parse(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 5).map(([, x]) => ({
    title: tag(x, 'title'),
    link: tag(x, 'link'),
    date: tag(x, 'pubDate'),
    image: tag(x, 'media:thumbnail') || decode(x.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1] ?? ''),
  }));
}
const save = (file, data) => writeFile(file, JSON.stringify(data, null, 2) + '\n');

async function articles() {
  const list = parse(await get(`https://note.com/${ID}/rss`));
  if (!list.length) throw new Error('記事が0件');
  await save('articles.json', list);
}
async function followers() {
  const n = JSON.parse(await get(`https://note.com/api/v2/creators/${ID}`)).data?.followerCount;
  if (!Number.isInteger(n)) throw new Error('フォロワー数の形式が不正');
  await save('followers.json', { followers: n, updated_at: new Date().toISOString() });
}
if (!process.env.TEST) {
  const results = await Promise.allSettled([articles(), followers()]);
  for (const r of results) if (r.status === 'rejected') { console.error(r.reason); process.exitCode = 1; }
}
