import { useEffect, type ReactNode } from 'react';
import { showsCompanyDetails, site } from './config/site';
import { Clients } from './components/Clients';
import { Contact } from './components/Contact';
import { ContactBand } from './components/ContactBand';
import { Equipment, IdeaHub } from './components/Equipment';
import { Events } from './components/Events';
import { Footer } from './components/Footer';
import { HelpPage } from './components/Help';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AfterSale, M365Teaser, OnRequest } from './components/Home';
import { Microsoft365, PriceActions, QuizLink } from './components/Microsoft365';
import { NewsPage } from './components/News';
import { PageIntro } from './components/PageIntro';
import { PlanQuiz } from './components/PlanQuiz';
import { Privacy } from './components/Privacy';
import { ProductLinks } from './components/ProductLinks';
import { QUICK_BAR_SPACE, QuickContactBar } from './components/QuickContactBar';
import { InPerson, Services, StepsSection } from './components/Services';
import { MicrosoftPartner, Presence, Proof } from './components/TrustStrip';
import { useLang } from './i18n/LanguageContext';
import { initReveal } from './motion/reveal';
import type { Dict, Lang, PageId } from './i18n/types';
import { btn } from './components/ui';
import { inquireHref, pagePath } from './routes';

/**
 * What each page shows. Microsoft 365 leads; every page ends in a price request (ContactBand, or the form itself).
 * "What every order includes" sits where the decision is made: the Microsoft 365 page and Contact.
 */
function pageBody(page: PageId, t: Dict, lang: Lang): ReactNode {
  const priceButton = (
    <a href={pagePath('contact', lang)} data-hero-cta className={`${btn('primary')} mt-8`}>
      {t.cta}
    </a>
  );
  const documentsAction = t.included.items.find((item) => item.icon === 'documents')?.action;
  switch (page) {
    case 'home':
      return (
        <>
          <Hero />
          <M365Teaser />
          <OnRequest />
          <AfterSale />
          <Proof />
        </>
      );
    case 'microsoft-365':
      return (
        <>
          <PageIntro title={t.pages[page].label} lead={t.m365.lead}>
            <PriceActions className="mt-8" />
            <QuizLink onDark className="mt-4" />
          </PageIntro>
          {/* Ends in its own navy close and the contact band; the menu already links the other products. */}
          <Microsoft365 />
        </>
      );
    case 'which-plan':
      return (
        <>
          <PageIntro title={t.quiz.title} lead={t.quiz.lead} />
          <PlanQuiz />
        </>
      );
    case 'it-equipment':
      return (
        <>
          <PageIntro title={t.pages[page].label} lead={t.equipment.lead}>
            {priceButton}
          </PageIntro>
          <Equipment />
          <ProductLinks current={page} />
        </>
      );
    case 'ideahub':
      return (
        <>
          <PageIntro title={t.pages[page].label} lead={t.pages[page].summary} />
          <IdeaHub />
          <ProductLinks current={page} />
        </>
      );
    case 'services':
      return (
        <>
          <PageIntro title={t.services.heading} lead={t.services.lead} />
          <Services />
          <InPerson />
          <StepsSection />
          <ProductLinks />
        </>
      );
    case 'about':
      return (
        <>
          <PageIntro title={t.nav.about} lead={t.footer.overview}>
            <Presence className="mt-10" />
            {/* The company details tender teams look for, not only in the footer. */}
            {showsCompanyDetails(lang) && (
              <p className="mt-4 text-sm text-light/85">
                {/* Each detail stays whole; the line breaks only between them. */}
                <span className="whitespace-nowrap">{site.legalName}</span> ·{' '}
                <span className="whitespace-nowrap">
                  {t.footer.taxId}: {site.taxId}
                </span>{' '}
                · <span className="whitespace-nowrap">{t.footer.founded}</span>
              </p>
            )}
            {documentsAction && (
              <a
                href={inquireHref('documents', lang)}
                className="mt-2 inline-flex min-h-11 items-center font-extrabold text-white underline decoration-white/60 decoration-2 underline-offset-4 transition-colors duration-(--dur-hover) ease-soft hover:decoration-white"
              >
                {documentsAction}
              </a>
            )}
          </PageIntro>
          <Clients />
          {/* Microsoft first: the CSP partnership (and the tender documents) before the events gallery. */}
          <MicrosoftPartner />
          <Events />
        </>
      );
    case 'contact':
      return (
        <>
          <PageIntro title={t.contact.heading} lead={t.contact.lead} />
          <Contact />
        </>
      );
    case 'privacy':
      return (
        <>
          <PageIntro title={t.privacy.title} lead={t.privacy.intro} />
          <Privacy />
        </>
      );
    case 'help':
      return <HelpPage />;
    case 'news':
      return <NewsPage />;
    case 'notFound':
      return (
        <>
          <PageIntro title={t.notFound.title} lead={t.notFound.lead}>
            <a href={pagePath('home', lang)} className={`${btn('primary')} mt-8`}>
              {t.nav.home}
            </a>
          </PageIntro>
          <ProductLinks />
        </>
      );
  }
}

export default function App() {
  const { lang, page, article, t } = useLang();
  const quickBar = page !== 'contact';
  /* Contact has the form itself; a Help article ends in its own contact buttons (with mail) instead of the band. */
  const band = page !== 'contact' && !(page === 'help' && article);
  // after hydration, so server and client markup match
  useEffect(() => initReveal(), []);
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-brand-teal px-4 py-3 font-extrabold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t.a11y.skip}
      </a>
      <Header />
      <main id="main">
        {pageBody(page, t, lang)}
        {band && <ContactBand />}
      </main>
      <Footer />
      {quickBar && (
        <>
          {/* Keeps the end of the footer clear of the fixed phone bar. */}
          <div aria-hidden="true" className={`${QUICK_BAR_SPACE} md:hidden`} />
          <QuickContactBar />
        </>
      )}
    </>
  );
}
