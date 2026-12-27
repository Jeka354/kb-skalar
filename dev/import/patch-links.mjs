// Точечная замена битых ссылок в уже сконвертированных статьях
// (вложения Confluence и внешние страницы с скобками в URL).
// Запуск из корня: node dev/import/patch-links.mjs

import {readFileSync, writeFileSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

let replaced = 0;
for (const file of [...walk('docs'), ...walk('reference')]) {
  const raw = readFileSync(file, 'utf8');
  const lines = raw.split('\n');
  let inFence = false;
  let changed = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    let next = line;
    // Вложения Confluence (.py, .pcap и пр.).
    next = next.replace(/\[([^\]]*)\]\(([^)]*attachments\/[^)]*)\)/g, (w, text, href) => {
      changed = true;
      replaced++;
      const name = decodeURIComponent(href.split('/').pop());
      return `${text} <!-- TODO(review): в исходнике ссылка на вложение Confluence «${name}», не входившее в экспорт -->`;
    });
    // Внешние страницы (percent-encoded, вне экспорта) — с учётом скобок в URL.
    next = next.replace(/\[(.+?)\]\(((?:\.\.\/|%).*?\.md)\)/g, (w, text, href) => {
      // Пропускаем ссылки, которые уже переписаны на маршруты базы (/mxd-o, /reference).
      const decoded = decodeURIComponent(href);
      if (!/\.\.\//.test(href)) return w;
      changed = true;
      replaced++;
      return `${text} <!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «${decoded.split('/').pop()}» -->`;
    });
    if (next !== line) lines[i] = next;
  }
  if (changed) writeFileSync(file, lines.join('\n'));
}
console.log(`Заменено битых ссылок: ${replaced}`);
