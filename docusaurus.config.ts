// Конфигурация «База знаний МХД.О» (Docusaurus 3, TypeScript).
// Два docs-инстанса: «Инструкции» (машина МХД.О) и «Справочные сведения».
// Новая машина позже = ещё один plugin-content-docs с новым id и path.
// Правила изменения конфига: dev/rules/00-stack.md.

import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'База знаний МХД.О',
  tagline: 'Инструкции и справочные сведения по машине МХД.О',
  favicon: 'img/favicon.ico', // TODO(review): добавить favicon со знаком (карет) от дизайнера

  // TODO(review): подставить домен внешнего контура при публикации
  url: 'https://kb.example.com',
  baseUrl: '/',

  i18n: {
    defaultLocale: 'ru',
    locales: ['ru'],
  },

  presets: [
    [
      'classic',
      {
        docs: false, // docs-инстансы подключаются отдельно, ниже
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    // ── Инструкции: машина МХД.О ──
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'mxd-o',
        path: 'docs',
        routeBasePath: 'mxd-o',
        sidebarPath: './sidebars/mxd-o.ts',
        editUrl:
          'https://gitlab.example.com/skala-r/kb-mxd-o/-/edit/main/', // TODO(review): реальный репозиторий
        includeCurrentVersion: true,
        lastVersion: 'current',
      },
    ],
    // ── Справочные сведения: глоссарий, ЧаВо ──
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'reference',
        path: 'reference',
        routeBasePath: 'reference',
        sidebarPath: './sidebars/reference.ts',
        editUrl:
          'https://gitlab.example.com/skala-r/kb-mxd-o/-/edit/main/', // TODO(review)
        includeCurrentVersion: true,
      },
    ],
    // ── Офлайн-поиск с поддержкой русского (требование 3 из ТЗ) ──
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['ru', 'en'],
        indexDocs: true,
        indexBlog: false,
        docsRouteBasePath: ['mxd-o', 'reference'],
        docsPluginIdForPreferredVersion: 'mxd-o',
        docsDir: ['docs', 'reference'],
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'База знаний МХД.О',
      logo: {
        alt: 'Скала^р',
        src: 'img/logo.svg', // светлая тема: тёмный текст + бирюзовый карет
        srcDark: 'img/logo-white.png', // тёмная тема: белый текст + бирюзовый карет
        width: 130, // не мельчить: см. охранное поле в dev/brand/BRAND-NOTES.md
        height: 31,
      },
      items: [
        {to: '/mxd-o', label: 'Инструкции', position: 'left'},
        {to: '/reference', label: 'Справочные сведения', position: 'left'},
        {
          href: 'https://www.skala-r.ru/',
          label: 'skala-r.ru',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      logo: {
        alt: 'Скала^р',
        src: 'img/logo-white.png',
        width: 120,
      },
      copyright: `© ${new Date().getFullYear()} Скала^р. Информация для пользователей машины МХД.О.`,
      links: [
        {
          title: 'База знаний',
          items: [
            {to: '/mxd-o', label: 'Инструкции'},
            {to: '/reference', label: 'Справочные сведения'},
          ],
        },
        {
          title: 'Контакты',
          items: [
            {
              href: 'https://www.skala-r.ru/',
              label: 'www.skala-r.ru',
            },
            {
              href: 'mailto:info@skala-r.ru', // TODO(review): сверить контакт
              label: 'info@skala-r.ru',
            },
          ],
        },
      ],
    },
  },
};

export default config;
