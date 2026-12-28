import { ArrowUpRight } from 'lucide-react';
import NextLink from 'next/link';
import type { AppLocale } from '@/i18n/locales';
import { promptStudyLinks } from '@/lib/examples/prompt-films';
import { isKeyvoServableWatchHref } from '@/server/keyvo-watch-links';
import styles from './milo-marketing.module.css';

const copy = {
  en: {
    title: '3 prompts to adapt with Milo',
    timing: 'Delay the first line',
    camera: 'Make the camera dive',
    dialogue: 'End on a close-up',
  },
  fr: {
    title: '3 prompts à adapter avec Milo',
    timing: 'Décaler la première réplique',
    camera: 'Faire plonger la caméra',
    dialogue: 'Finir sur un gros plan',
  },
  es: {
    title: '3 prompts para adaptar con Milo',
    timing: 'Retrasar la primera frase',
    camera: 'Bajar la cámara en picado',
    dialogue: 'Cerrar con un primer plano',
  },
  zh: {
    title: '可以交给 Milo 改编的提示词',
    timing: '推迟第一句台词',
    camera: '让镜头俯冲',
    dialogue: '以特写收尾',
  },
};

export function MiloPromptExamples({ locale }: { locale: AppLocale }) {
  const text = copy[locale];
  // Keyvo: only link the films its watch page can serve.
  const links = promptStudyLinks(locale).filter((link) => isKeyvoServableWatchHref(link.href));
  if (!links.length) return null;
  return (
    <section className={styles.filmExamples} aria-labelledby="milo-film-examples">
      <h2 id="milo-film-examples">{text.title}</h2>
      <ul>
        {links.map(({ href, label, model, topic }) => (
          <li key={href}>
            <NextLink
              href={href}
              title={label}
              prefetch={false}
              data-analytics-event="cta_click"
              data-analytics-cta-name="view_example_details"
              data-analytics-cta-location="milo_examples"
            >
              <span>{model}</span>
              <strong>{text[topic]}</strong>
              <ArrowUpRight size={16} aria-hidden />
            </NextLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
