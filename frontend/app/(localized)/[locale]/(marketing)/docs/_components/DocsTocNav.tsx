import type { ReactNode } from 'react';
import { academyLessons } from '@/lib/academy/catalog';
import type { AppLocale } from '@/i18n/locales';
import { LessonNavigator } from '../../academy/_components/LessonNavigator.client';
import { lessonCard } from '../../academy/_lib/cards';
import DocsTocActive from '../components/DocsTocActive';
import type { DocsTocLink } from '../_lib/docs-index-data';
import { isKeyvoAcademyHidden } from '@/config/keyvo-disabled-features';
import '../../academy/academy.css';
import '../../academy/reader.css';
import '../../academy/navigation.css';
import '../../academy/directory.css';

type Props = {
  children: ReactNode;
  locale: AppLocale;
  article?: 'start' | 'safety';
  /** Index heading, rendered above the reader. */
  header?: ReactNode;
  /** In-page index of Keyvo's reader. */
  title?: string;
  tocLinks?: DocsTocLink[];
};

export function DocsTocNav({ children, locale, article, header, title, tocLinks = [] }: Props) {
  // Keyvo hides the Academy (and it has no Chinese pages): keep the numbered in-page index without Academy links.
  if (locale === 'zh' || isKeyvoAcademyHidden()) {
    const indexLabel = title ?? (locale === 'zh' ? '本页内容' : 'On this page');
    if (article) return <div className="container-page max-w-3xl section">{children}</div>;
    return (
      <div className="container-page max-w-5xl section">
        <div className="stack-gap-lg">
          {header}
          <div className="studio-docs-reader">
            {tocLinks.length ? (
              <nav className="studio-docs-index" aria-label={indexLabel}>
                <p>{indexLabel}</p>
                <ol>{tocLinks.map((link, index) => <li key={link.id}>
                  <a href={`#${link.id}`}><span aria-hidden>{String(index + 1).padStart(2, '0')}</span>{link.label}</a>
                </li>)}</ol>
              </nav>
            ) : null}
            <div className="stack-gap-lg"><DocsTocActive />{children}</div>
          </div>
        </div>
      </div>
    );
  }
  const items = academyLessons(locale).map(lessonCard);
  return (
    <div className="container-page academy reader-page">
      <div className="guide-directory">
        <LessonNavigator locale={locale} items={items} reference={article ?? 'index'} />
        <div className="guide-body docs-body">
          {!article && <DocsTocActive />}
          {header ? <div className="stack-gap-lg">{header}{children}</div> : children}
        </div>
      </div>
    </div>
  );
}
