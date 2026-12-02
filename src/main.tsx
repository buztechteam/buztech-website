import { StrictMode, type ReactNode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { LanguageProvider } from './i18n/LanguageContext';
import { loadDictionary } from './i18n/loadDictionary';
import { HelpProvider } from './help/HelpContext';
import { loadHelp } from './help/loadHelp';
import { isHelpLang } from './help/manifest';
import { matchPath } from './routes';

const { page, lang, article } = matchPath(window.location.pathname);
/*
 * Only this language's dictionary is downloaded (preloaded by the page), and before the first render, so it equals
 * the pre-rendered HTML. Help pages also wait for their language's Help text, the only pages that download it.
 */
const [t, help] = await Promise.all([loadDictionary(lang), page === 'help' && isHelpLang(lang) ? loadHelp(lang) : undefined]);
const root = document.getElementById('root')!;
const body: ReactNode = help ? (
  <HelpProvider help={help}>
    <App />
  </HelpProvider>
) : (
  <App />
);
const app = (
  <StrictMode>
    <LanguageProvider lang={lang} page={page} t={t} article={article} help={help}>
      {body}
    </LanguageProvider>
  </StrictMode>
);

/* Built pages arrive pre-rendered and are hydrated; the dev server sends an empty root. */
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
