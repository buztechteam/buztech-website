import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { help as helpEn } from './help/en';
import { help as helpGe } from './help/ge';
import { HelpProvider } from './help/HelpContext';
import type { HelpSlug } from './help/manifest';
import { dictionaries } from './i18n/dictionaries';
import { LanguageProvider } from './i18n/LanguageContext';
import type { Lang, PageId } from './i18n/types';
import { pageMeta } from './routes';

export { helpLangs, publishedSlugs } from './help/manifest';
export { helpPageLangs, helpPath, htmlLang, langs, pagePath, pages, routesFor } from './routes';
export { offices } from './config/site';
export { dictionaries } from './i18n/dictionaries';

/** Used only at build time by scripts/prerender.mjs. */
export function render(page: PageId, lang: Lang, article?: HelpSlug) {
  const help = page === 'help' ? (lang === 'en' ? helpEn : lang === 'ge' ? helpGe : undefined) : undefined;
  const html = renderToString(
    <StrictMode>
      <LanguageProvider lang={lang} page={page} t={dictionaries[lang]} article={article} help={help}>
        {help ? (
          <HelpProvider help={help}>
            <App />
          </HelpProvider>
        ) : (
          <App />
        )}
      </LanguageProvider>
    </StrictMode>,
  );
  return { html, meta: pageMeta(page, dictionaries[lang], help && { content: help, article }) };
}
