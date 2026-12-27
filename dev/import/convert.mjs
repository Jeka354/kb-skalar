// Механический конвертер экспорта Confluence (Obsidian-разметка) → MDX базы.
// Ручная доводка статей выполняется ПОСЛЕ конвертации (см. dev/rules/).
// Запуск из корня репозитория: node dev/import/convert.mjs dev/import/mapping.json

import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {dirname} from 'node:path';

const mappingFile = process.argv[2];
if (!mappingFile) {
  console.error('Использование: node dev/import/convert.mjs <mapping.json>');
  process.exit(1);
}
const mapping = JSON.parse(readFileSync(mappingFile, 'utf8'));

// Маршрут целевого файла (для перезаписи внутренних ссылок).
function dstToRoute(dst) {
  if (dst.startsWith('docs/')) return '/mxd-o/' + dst.slice(5).replace(/\.md$/, '');
  if (dst.startsWith('reference/')) return '/reference/' + dst.slice(10).replace(/\.md$/, '');
  throw new Error('Неизвестный корень назначения: ' + dst);
}

// Индекс: базовое имя исходника → маршрут.
const routeBySrcName = new Map();
for (const e of mapping.entries) {
  const targets = e.split ?? [e];
  for (const t of targets) {
    const src = e.src ?? t.src;
    routeBySrcName.set(src.split('/').pop(), dstToRoute(t.dst));
  }
}

const CALLOUT_TYPE = {
  NOTE: 'warning',
  IMPORTANT: 'warning',
  INFO: 'info',
  TIP: 'tip',
  SUCCESS: 'tip',
  WARNING: 'danger',
  CAUTION: 'danger',
};

const report = {articles: [], images: 0, links: 0, unresolvedLinks: [], warnings: []};

// Текстовые преобразования одной строки (вне код-блоков и заголовков).
function transformTextLine(line, ctx) {
  // Автоссылки Confluence: <https://…> → [url](url).
  line = line.replace(/<(https?:\/\/[^>\s]+)>/g, '[$1]($1)');
  // Ссылки на вложения Confluence (скрипты, дампы и пр.) → TODO(review).
  line = line.replace(/\[([^\]]*)\]\(([^)]*attachments\/[^)]*)\)/g, (_w, text, href) => {
    const name = decodeURIComponent(href.split('/').pop());
    return `${text} <!-- TODO(review): в исходнике ссылка на вложение Confluence «${name}», не входившее в экспорт -->`;
  });
  // Ссылки на .md-файлы экспорта → маршруты базы (незадирчивый href —
  // допускает скобки внутри URL).
  line = line.replace(/\[([^\]]*)\]\((.*?\.md)\)/g, (_w, text, href) => {
    const decoded = decodeURIComponent(href);
    const base = decoded.split('/').pop();
    const route = routeBySrcName.get(base);
    if (route) {
      report.links++;
      return `[${text}](${route})`;
    }
    report.unresolvedLinks.push(`${ctx.dst}: «${text}» → ${decoded}`);
    return `${text}<!-- TODO(review): в исходнике ссылка на страницу Confluence вне экспорта: «${decoded.split('/').pop()}» -->`;
  });
  // Изображения → TODO(review): файлы вложений в экспорт не входили.
  line = line.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_w, _alt, href) => {
    const name = href.split('/').pop().split('?')[0];
    report.images++;
    return `<!-- TODO(review): изображение ${name} не входило в экспорт Confluence — вставить в static/img после доэкспорта -->`;
  });
  // <mark> с inline-стилями → обычный текст.
  line = line.replace(/<\/?mark[^>]*>/g, '');
  // Ссылки на недоступные страницы Confluence.
  line = line.replace(
    /\*{0,2}\[Page not accessible \(ID: (\d+)\)\]\*{0,2}/g,
    '<!-- TODO(review): в исходнике ссылка на недоступную страницу Confluence (ID $1) -->',
  );
  // MDX-экранирование в обычном тексте.
  line = line
    .replace(/&(?![a-zA-Z#][a-zA-Z0-9]{1,10};)/g, '&amp;')
    .replace(/ < /g, ' &lt; ')
    .replace(/ > /g, ' &gt; ')
    .replace(/<(?!\/?[a-zA-Z])/g, '&lt;')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}');
  // Клавиши-односимволы: <i> → `i` (и уже экранированные \<c\>).
  line = line.replace(/\\<([a-zA-Z0-9])\\>/g, '`$1`');
  line = line.replace(/<([a-zA-Z0-9])>/g, '`$1`');
  // <br> → самозакрывающий.
  line = line.replace(/<br\s*\/?>/g, '<br />');
  return line;
}

// Самый мелкий нумерованный заголовок (вне код-блоков).
function minNumberedLevel(lines) {
  let inFence = false;
  let min = Infinity;
  for (const l of lines) {
    if (l.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = l.match(/^(#{1,4}) \d/);
    if (m) min = Math.min(min, m[1].length);
  }
  return min === Infinity ? 0 : min;
}

function convertLines(lines, ctx) {
  const out = [];
  let inFence = false;
  let i = 0;
  let lastLevel = ctx.startLevel ?? 1;


  while (i < lines.length) {
    let line = lines[i];

    // Код-блоки пропускаем без изменений (только shell → bash на открывающей строке).
    if (line.startsWith('```')) {
      if (!inFence) {
        inFence = true;
        line = line.replace(/^```shell\b/, '```bash');
      } else {
        inFence = false;
      }
      out.push(line);
      i++;
      continue;
    }
    if (inFence) {
      out.push(line);
      i++;
      continue;
    }

    // Breadcrumbs-строка.
    if (/^\[(🛠|📖)/.test(line)) {
      i++;
      continue;
    }

    // Callout-блоки Obsidian: "> [!TYPE]" … до первой строки без ">".
    const callout = line.match(/^>\s*\[!(NOTE|TIP|INFO|WARNING|CAUTION|IMPORTANT|SUCCESS)\]\s*(.*)$/);
    if (callout) {
      const type = CALLOUT_TYPE[callout[1]];
      const rest = callout[2].trim();
      const content = rest ? [rest] : [];
      i++;
      while (i < lines.length && /^>/.test(lines[i])) {
        content.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      // Пустые края содержимого.
      while (content.length && content[0].trim() === '') content.shift();
      while (content.length && content[content.length - 1].trim() === '') content.pop();
      let title = '';
      const m = content[0]?.match(/^\*\*(.+?)\*\*$/);
      if (m) {
        title = m[1];
        content.shift();
      }
      // Ручное оглавление («СОДЕРЖАНИЕ …») — TOC строит Docusaurus, удаляем.
      if (/^СОДЕРЖАНИЕ/.test(title) || /^СОДЕРЖАНИЕ/.test(content[0] ?? '')) {
        i++;
        continue;
      }
      if (type === 'tip' && callout[1] === 'SUCCESS') title = '✅ ' + (title || '');
      out.push('');
      out.push(`:::${type}${title ? `[${title}]` : ''}`);
      out.push('');
      out.push(...content.map((l) => transformTextLine(l, ctx)));
      out.push('');
      out.push(':::');
      i++;
      continue;
    }

    // Заголовки: снимаем нумерацию, выравниваем уровни (тело — с H2),
    // не допускаем перескоков уровней.
    let h;
    if ((h = line.match(/^(#{1,4}) (\d+(?:\.\d+)*)\.? (.+)$/))) {
      const level = h[1].length;
      if (level === 1 && ctx.dropSectionH1) {
        // Заголовок раздела-одиночки — это title статьи, опускаем.
        i++;
        continue;
      }
      const target = Math.max(
        2,
        Math.min(4, level + ctx.shift, lastLevel + 1),
      );
      lastLevel = target;
      out.push(`${'#'.repeat(target)} ${h[3]}`);
      i++;
      continue;
    }
    if ((h = line.match(/^# (.+)$/))) {
      // Заголовок статьи (первая строка) — удаляется, title переходит во frontmatter.
      if (ctx.dropTitleH1) {
        ctx.dropTitleH1 = false;
        i++;
        continue;
      }
      // Прочие одиночные H1 в Confluence — это текст, замаскированный под заголовок.
      out.push('');
      out.push(`**${h[1]}**`);
      report.warnings.push(`${ctx.dst}: «${h[1].slice(0, 60)}» — H1-абзац из источника, переформулировать при доводке`);
      i++;
      continue;
    }
    if ((h = line.match(/^(#{2,4}) (.+)$/))) {
      const level = h[1].length;
      const target = Math.min(4, level + ctx.shift);
      out.push(`${'#'.repeat(Math.max(2, target))} ${h[2]}`);
      i++;
      continue;
    }

    out.push(transformTextLine(line, ctx));
    i++;
  }

  // Нормализация details-блоков: markdown внутри отделяем пустыми строками.
  let text = out.join('\n');
  text = text.replace(/(<summary>.*?<\/summary>)\n(?!\n)/g, '$1\n\n');
  text = text.replace(/\n(?!\n)(<\/details>)/g, '\n\n$1');
  // Схлопнуть 3+ пустые строки.
  text = text.replace(/\n{3,}/g, '\n\n');
  return text.trim() + '\n';
}

// Удаляем ручное оглавление (якорные списки) в начале тела.
function stripLeadingToc(text) {
  const lines = text.split('\n');
  let idx = 0;
  // Пропускаем пустые строки и непрерывный блок TOC-ссылок.
  while (idx < lines.length) {
    const l = lines[idx];
    if (l.trim() === '' || /^\*\*СОДЕРЖАНИЕ\*\*$/.test(l.trim()) || /^\s*- \[[^\]]*\]\(#/.test(l) || /^\s*- \[.*\]\(https:\/\/confluence\.skala-r\.ru/.test(l)) {
      idx++;
    } else {
      break;
    }
  }
  return lines.slice(idx).join('\n').replace(/^\n+/, '');
}

// Разбор исходника: frontmatter → тело.
function readSource(src) {
  const raw = readFileSync(src, 'utf8').replace(/\r\n/g, '\n');
  let body = raw;
  if (raw.startsWith('---')) {
    const end = raw.indexOf('\n---', 3);
    if (end !== -1) body = raw.slice(end + 4);
  }
  return body.replace(/^\n+/, '');
}

// Разбивка тела на нумерованные H1-разделы.
function splitSections(body) {
  const lines = body.split('\n');
  const heads = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^# (\d+)\. /);
    if (m) heads.push({num: m[1], start: i});
  }
  const sections = new Map();
  for (let h = 0; h < heads.length; h++) {
    const end = h + 1 < heads.length ? heads[h + 1].start : lines.length;
    sections.set(heads[h].num, {titleLine: lines[heads[h].start], lines: lines.slice(heads[h].start + 1, end)});
  }
  return {sections, intro: heads.length ? lines.slice(0, heads[0].start) : lines};
}

function buildFrontmatter(t, fallbackDescription) {
  const desc = t.description || fallbackDescription;
  return [
    '---',
    `title: ${JSON.stringify(t.title)}`,
    `description: ${JSON.stringify(desc)}`,
    `sidebar_position: ${t.position}`,
    `tags: [${t.tags[0]}]`,
    `machine: ${mapping.machine}`,
    `version: ${JSON.stringify(mapping.version)}`,
    '---',
    '',
    '<!-- TODO(review): версия машины МХД.О не указана в экспорте — уточнить -->',
    '',
    '',
  ].join('\n');
}

// description из метатаблицы «Назначение».
function extractNaznachenie(text) {
  const m = text.match(/^\|\s*\*\*Назначение\*\*\s*\|(.+)\|\s*$/m);
  if (!m) return '';
  let v = m[1].trim();
  const dot = v.indexOf('. ');
  if (dot > 0 && dot < 160) v = v.slice(0, dot + 1);
  if (v.length > 200) v = v.slice(0, 197) + '…';
  return v;
}

function emitArticle(t, bodyText, src) {
  const clean = stripLeadingToc(bodyText);
  const naz = extractNaznachenie(clean);
  const fm = buildFrontmatter(t, naz || `Материал по машине МХД.О: ${t.title.toLowerCase()}.`);
  mkdirSync(dirname(t.dst), {recursive: true});
  writeFileSync(t.dst, fm + clean);
  report.articles.push(`${t.dst}  ←  ${src.split('/').pop()}`);
}

for (const e of mapping.entries) {
  const src = e.src;
  let body = readSource(src);
  if (e.split) {
    const {sections, intro} = splitSections(body);
    for (const t of e.split) {
      const parts = [];
      for (const num of t.sections) {
        if (!sections.has(num)) {
          report.warnings.push(`${t.dst}: раздел §${num} не найден в ${src}`);
          continue;
        }
        const s = sections.get(num);
        parts.push({title: s.titleLine, lines: s.lines});
      }
      let merged = [];
      let ctx;
      if (parts.length === 1) {
        // Одиночная группа: заголовок раздела = title статьи, дети выравниваются к H2.
        merged = [...parts[0].lines];
        ctx = {
          dst: t.dst,
          dropTitleH1: false,
          dropSectionH1: true,
          shift: Math.max(0, 2 - minNumberedLevel(merged)),
          startLevel: 1,
        };
      } else {
        // Сборная группа: заголовки разделов → H2, дети выравниваются к H3.
        parts.forEach((p, idx) => {
          const m = p.title.match(/^# \d+\. (.+)$/);
          merged.push(`## ${m ? m[1] : p.title}`);
          merged.push(...p.lines);
          if (idx < parts.length - 1) merged.push('');
        });
        const childLines = parts.flatMap((p) => p.lines);
        ctx = {
          dst: t.dst,
          dropTitleH1: false,
          dropSectionH1: false,
          shift: Math.max(0, 3 - minNumberedLevel(childLines)),
          startLevel: 2,
        };
      }
      const text = convertLines(merged, ctx);
      emitArticle(t, text, src);
    }
    // Контроль: в интро не должно быть потерянного содержимого.
    const introContent = stripLeadingToc(intro.join('\n')).split('\n').filter((l) => l.trim() !== '');
    if (introContent.length > 0) {
      report.warnings.push(`${src}: отброшено интро (${introContent.length} строк) — проверить`);
    }
  } else {
    const lines = body.split('\n');
    const ctx = {
      dst: e.dst,
      dropTitleH1: true,
      dropSectionH1: false,
      shift: Math.max(0, 2 - minNumberedLevel(lines)),
      startLevel: 1,
    };
    const text = convertLines(lines, ctx);
    emitArticle(e, text, src);
  }
}

console.log(`Статей записано: ${report.articles.length}`);
console.log(`Изображений помечено TODO(review): ${report.images}`);
console.log(`Ссылок перезаписано: ${report.links}`);
if (report.unresolvedLinks.length) {
  console.log(`Неразрешённые .md-ссылки: ${report.unresolvedLinks.length}`);
  for (const l of report.unresolvedLinks) console.log('  - ' + l);
}
if (report.warnings.length) {
  console.log(`Предупреждения: ${report.warnings.length}`);
  for (const w of report.warnings) console.log('  - ' + w);
}
