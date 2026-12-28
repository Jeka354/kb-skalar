import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

// Главная страница базы знаний: вход в разделы и заметный поиск.
// Дизайн по dev/rules/03-ia-structure.md §4 — аскетичный, без декора.

function focusNavbarSearch(): void {
  const input = document.querySelector<HTMLInputElement>(
    '.navbar__search input',
  );
  if (!input) {
    return;
  }
  input.focus();
  // Фокус уходит в поиск шапки — коротко подсвечиваем это поле
  // (стиль .skr-search-flash в custom.css), чтобы пользователь
  // видел, куда попал ввод, а не «пропажу» набранного текста.
  const box = document.querySelector<HTMLElement>('.navbar__search');
  if (box) {
    box.classList.add('skr-search-flash');
    window.setTimeout(() => box.classList.remove('skr-search-flash'), 1200);
  }
}

function HomepageHero(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={styles.heroBanner}>
      <div className="container">
        <Heading as="h1" className={styles.heroTitle}>
          {siteConfig.title}
        </Heading>
        <p className={styles.heroSubtitle}>{siteConfig.tagline}</p>
        <div className={styles.heroButtons}>
          <Link
            className="button button--primary button--lg"
            to="/mxd-o">
            Инструкции
          </Link>
          <Link
            className="button button--secondary button--lg"
            to="/reference">
            Справочные сведения
          </Link>
        </div>
        <button
          type="button"
          className={styles.searchBox}
          onClick={focusNavbarSearch}>
          <span className={styles.searchBoxText}>Поиск по базе знаний</span>
          <span className={styles.searchBoxKbd}>
            <kbd>Ctrl</kbd>
            <kbd>K</kbd>
          </span>
        </button>
      </div>
    </header>
  );
}

function MachineCard(): ReactNode {
  return (
    <main className="container">
      <div className={styles.machineCard}>
        <Heading as="h2" className={styles.machineCardTitle}>
          Машина МХД.О
        </Heading>
        <p className={styles.machineCardNote}>
          Инструкции и справочные сведения по машине МХД.О
        </p>
        <div className={styles.machineCardGrid}>
          <div>
            <Heading as="h3" className={styles.machineColumnTitle}>
              Инструкции
            </Heading>
            <ul className={styles.machineLinkList}>
              <li>
                <Link to="/mxd-o/arhitektura">Архитектура и устройство</Link>
              </li>
              <li>
                <Link to="/mxd-o/base-diagnostika">Базовая диагностика</Link>
              </li>
              <li>
                <Link to="/mxd-o/reshenie-problem">Решение проблем</Link>
              </li>
            </ul>
          </div>
          <div>
            <Heading as="h3" className={styles.machineColumnTitle}>
              Справочные сведения
            </Heading>
            <ul className={styles.machineLinkList}>
              <li>
                <Link to="/reference/monitoring">
                  Мониторинг и диагностика
                </Link>
              </li>
              <li>
                <Link to="/reference/glossary">Глоссарий</Link>
              </li>
              <li>
                <Link to="/reference/faq">ЧаВо</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description={siteConfig.tagline}>
      <HomepageHero />
      <MachineCard />
    </Layout>
  );
}
