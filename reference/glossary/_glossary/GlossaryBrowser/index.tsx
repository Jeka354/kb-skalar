import React, {useMemo, useState} from 'react';
import type {ReactNode} from 'react';
import termsJson from '@site/reference/glossary/_glossary/terms.json';
import styles from './styles.module.css';

// Интерактивный глоссарий МХД.О: локальный поиск по странице + алфавитный
// указатель (по мотивам Confluence-виджета, заменён на нативный React).
// Все термины рендерятся и без JS — они попадают в статический HTML
// и индексируются поиском сайта; после гидратации работает фильтр.

type Term = {
  letter: string;
  term: string;
  subtitle: string | null;
  desc: string[];
  list: string[] | null;
};

type Group = {letter: string; items: Term[]};

const data = termsJson as Term[];

const isCyrillic = (letter: string): boolean => /[\u0400-\u04FF]/.test(letter);

// Секции: латиница, затем кириллица, по алфавиту (как в терминах из источника)
const allGroups: Group[] = (() => {
  const map = new Map<string, Term[]>();
  for (const t of data) {
    const arr = map.get(t.letter) ?? [];
    arr.push(t);
    map.set(t.letter, arr);
  }
  return [...map.entries()]
    .map(([letter, items]) => ({letter, items}))
    .sort((a, b) => {
      const ca = isCyrillic(a.letter) ? 1 : 0;
      const cb = isCyrillic(b.letter) ? 1 : 0;
      return ca - cb || a.letter.localeCompare(b.letter);
    });
})();

function matches(t: Term, q: string): boolean {
  if (!q) {
    return true;
  }
  return (
    t.term.toLowerCase().includes(q) ||
    (t.subtitle ?? '').toLowerCase().includes(q) ||
    t.desc.some((p) => p.toLowerCase().includes(q)) ||
    (t.list ?? []).some((li) => li.toLowerCase().includes(q))
  );
}

// Подсветка первого совпадения — как в исходном виджете (термин и расшифровка)
function highlight(text: string, q: string): ReactNode {
  if (!q) {
    return text;
  }
  const idx = text.toLowerCase().indexOf(q);
  if (idx < 0) {
    return text;
  }
  return (
    <>
      {text.slice(0, idx)}
      <mark className={styles.mark}>{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export default function GlossaryBrowser(): ReactNode {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const filteredGroups = useMemo(
    () =>
      allGroups
        .map((g) => ({letter: g.letter, items: g.items.filter((t) => matches(t, q))}))
        .filter((g) => g.items.length > 0),
    [q],
  );

  const found = filteredGroups.reduce((n, g) => n + g.items.length, 0);

  const scrollToLetter = (letter: string): void => {
    document
      .getElementById(`skr-glossary-letter-${letter}`)
      ?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  return (
    <div className={styles.root}>
      <div className={styles.controls}>
        <input
          type="search"
          className={styles.search}
          placeholder="Поиск по глоссарию: термин, расшифровка, определение…"
          aria-label="Поиск по глоссарию"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <p className={styles.stats}>
          {q
            ? `Найдено: ${found} из ${data.length}`
            : `Всего терминов: ${data.length}`}
        </p>
        <nav className={styles.letters} aria-label="Алфавитный указатель глоссария">
          {allGroups.map(({letter}) => {
            const hasMatches =
              !q || filteredGroups.some((g) => g.letter === letter);
            return (
              <button
                key={letter}
                type="button"
                className={styles.letterBtn}
                disabled={!hasMatches}
                aria-label={`Секция ${letter}`}
                onClick={() => scrollToLetter(letter)}>
                {letter}
              </button>
            );
          })}
        </nav>
      </div>

      {filteredGroups.length === 0 && (
        <p className={styles.empty}>
          По запросу «{query.trim()}» ничего не найдено. Проверьте раскладку
          или попробуйте часть слова.
        </p>
      )}

      {filteredGroups.map(({letter, items}) => (
        <section
          key={letter}
          id={`skr-glossary-letter-${letter}`}
          className={styles.section}>
          <h2 className={styles.letterTitle}>{letter}</h2>
          {items.map((t) => (
            <div key={t.term} className={styles.card}>
              <p className={styles.termTitle}>{highlight(t.term, q)}</p>
              {t.subtitle && (
                <p className={styles.termSubtitle}>{highlight(t.subtitle, q)}</p>
              )}
              {t.desc.map((p, i) => (
                <p key={i} className={styles.termText}>
                  {p}
                </p>
              ))}
              {t.list && t.list.length > 0 && (
                <ul className={styles.termList}>
                  {t.list.map((li, i) => (
                    <li key={i}>{li}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
