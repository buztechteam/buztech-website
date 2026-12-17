import { StrictMode, type ReactNode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { LanguageProvider } from './i18n/LanguageContext';
import { loadDictionary } from './i18n/loadDictionary';
import { HelpProvider } from './help/HelpContext';
import { loadHelp } from './help/loadHelp';
import { isHelpLang } from './help/manifest';
import { NewsProvider } from './news/NewsContext';
import { loadNews } from './news/loadNews';
import { isNewsLang } from './news/manifest';
import { matchPath } from './routes';

const { page, lang, article } = matchPath(window.location.pathname);
/*
 * Only this language's dictionary is downloaded (preloaded by the page), and before the first render, so it equals
 * the pre-rendered HTML. Help and News pages also wait for their language's text, the only pages that download it.
 */
const [t, help, news] = await Promise.all([
  loadDictionary(lang),
  page === 'help' && isHelpLang(lang) ? loadHelp(lang) : undefined,
  page === 'news' && isNewsLang(lang) ? loadNews(lang) : undefined,
]);
const root = document.getElementById('root')!;
let body: ReactNode = <App />;
if (help) body = <HelpProvider help={help}>{body}</HelpProvider>;
if (news) body = <NewsProvider news={news}>{body}</NewsProvider>;
const app = (
  <StrictMode>
    <LanguageProvider lang={lang} page={page} t={t} article={article} help={help} news={news}>
      {body}
    </LanguageProvider>
  </StrictMode>
);

/* Built pages arrive pre-rendered and are hydrated; the dev server sends an empty root. */
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
