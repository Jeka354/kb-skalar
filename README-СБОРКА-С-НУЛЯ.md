# Сборка базы знаний с нуля (новое устройство, новый контекст)

Пакет самодостаточен: правила для Claude Code, шаблоны, готовый конфиг Docusaurus, бренд-ассеты и брендбук внутри. Порядок ниже отработан — делайте шаг за шагом, не пропуская.

## Шаг 0. Предпосылки (один раз)

- Node.js ≥ 20 LTS (`node -v`), Git, доступ к внутреннему GitLab.
- Claude Code установлен, ключ API настроен (помним урок: именно **ключ**, не ID).
- Рабочая папка под проект, например `C:\projects\kb-mxd-o`.

## Шаг 1. Каркас Docusaurus (пустая папка!)

```powershell
cd C:\projects
npx create-docusaurus@latest kb-mxd-o classic --typescript
cd kb-mxd-o
npm install
npm install @easyops-cn/docusaurus-search-local
```

## Шаг 2. Наложить пакет поверх каркаса

Распакуйте архив пакета и скопируйте поверх проекта (с заменой):

| Из пакета | Куда в проект |
|---|---|
| `CLAUDE.md` | корень проекта |
| `docusaurus.config.ts` | корень (заменить сгенерированный) |
| `sidebars/` | корень (заменить сгенерированный `sidebars.ts`) |
| `.gitlab-ci.yml` | корень |
| `dev/` (rules, templates, checklists, brand) | корень |
| `src/css/custom.css` | заменить `src/css/custom.css` |
| `static/img/*` (логотипы) | `static/img/` |
| `ТЗ-База-знаний-МХД.О.md` | корень (для команды) |

Удалить из каркаса мусор от classic-шаблона: `docs/tutorial-basics`, `docs/tutorial-extras`, `blog/`, стандартные `src/pages/index.tsx` и `markdown-page.md` (их заменит промт ниже). `package.json` не трогать руками — только установка зависимостей из шага 1.

## Шаг 3. Промты Claude Code (строго по порядку)

**Промт 1 — правила в контекст (всегда первым в новой сессии):**

```
Прочитай CLAUDE.md в корне проекта, затем dev/rules/00-stack.md,
dev/rules/01-style-guide.md, dev/rules/02-content-quality.md,
dev/rules/03-ia-structure.md и ТЗ-База-знаний-МХД.О.md полностью.
Кратко (10 пунктов) перечисли ключевые правила, которые ты будешь соблюдать.
Ничего не создавай и не меняй — жди следующего задания.
```

**Промт 2 — каркас контента и главная:**

```
Создай каркас контента по dev/rules/03-ia-structure.md:
- заглушки-статьи по шаблонам dev/templates в разделах:
  docs/base-diagnostika/ (1 how-to), docs/reshenie-problem/ (1 troubleshooting),
  reference/glossary/ (2 записи-термина), reference/faq/ (1 вопрос);
  во всех — пометка <!-- TODO(review): контент будет перенесён из Confluence -->
- index-файлы категорий с description (Базовая диагностика, Решение проблем,
  Глоссарий, ЧаВо) и главная страница «База знаний МХД.О» (src/pages/index.tsx):
  заголовок, одно предложение о базе, две карточки-входа (Инструкции,
  Справочные сведения) в стиле референса kb.rosplatforma.ru — аскетично,
  цвета только токенами из src/css/custom.css;
- после этого: npm run build без ошибок, затем npm start и перечисли,
  что проверить глазами (светлая/тёмная тема, поиск, мобильный вид).
Демо-статьи и лишний контент не создавать.
```

**Промт 3 — приёмка:**

```
Покажи структуру созданных файлов, запусти npm run build и пройди
dev/checklists/article-checklist.md по каждой созданной заглушке.
Составь список TODO(review) для меня.
```

**Промт 4 — первая настоящая статья** (когда пришлёте экспорт из Confluence):

```
Источник: <путь к файлу экспорта Confluence>
Жанр: how-to | troubleshooting | concept | reference
Размещение: docs/<подраздел>/ | reference/<подраздел>/
Машина: МХД.О, версия: <X.Y>
Задача: перенести и адаптировать по правилам dev/.
```

## Шаг 4. Проверка руками

- `npm start` — светлая и тёмная тема (логотип меняется, фон #002346), поиск находит заглушки, Ctrl+P на статье даёт чистый лист.
- Мобильный вид: сайдбар сворачивается, ничего не выезжает.

## Шаг 5. GitLab

```powershell
git init
git add -A
git commit -m "chore: каркас базы знаний по ТЗ"
# создать пустой репозиторий в GitLab и привязать:
git remote add origin <URL репозитория>
git push -u origin main
```

Перед коммитом проверить, что `.gitignore` (из каркаса Docusaurus) не коммитит `build/` и `node_modules/`. После push проверить CI: `build_site` зелёный.

## Что остаётся подставить руками (метки TODO(review) в конфиге)

- `url` — домен внешнего контура; `editUrl` — адрес репозитория в GitLab;
- favicon от дизайнера (знак-карет); сверить контакты в футере;
- pandoc-шаблоны `dev/export/` (reference.docx, latex-header.tex) — при запуске PDF-экспорта в CI.
