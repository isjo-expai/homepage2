// Run locally after editorial approval. The published file never contains review notes.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const source = JSON.parse(readFileSync(new URL('content/news.json', root), 'utf8').replace(/^\uFEFF/, ''));
const items = source.items.filter(article => article.publish === true)
  .map(({ title, date, outlet, url }) => {
    if (![title, outlet, date, url].every(s => typeof s === 'string' && s.trim()) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) || new URL(url).protocol !== 'https:') {
      throw new Error('기사의 제목, 매체, 날짜, HTTPS 원문 주소를 확인하세요.');
    }
    return { date, outlet, title, url, publish: true };
  }).sort((a, b) => b.date.localeCompare(a.date));
writeFileSync(new URL('assets/news.json', root), JSON.stringify({items}, null, 2) + '\n');
console.log(items.length + ' articles');
