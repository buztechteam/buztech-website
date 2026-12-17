import { isoStandards, officeFor, showsCompanyDetails, site } from '../config/site';
import { useLang } from '../i18n/LanguageContext';
import { publishedSlugs } from '../help/manifest';
import { publishedNews } from '../news/manifest';
import type { PageId } from '../i18n/types';
import { isProductPage, pagePath, pages } from '../routes';
import BuzLogo from './BuzLogo';
import { Facebook, LinkedIn, WhatsApp } from './icons';

/* py-3 with the same negative my: a 44px tap target on phones, while the rows keep their spacing. */
const linkClass = 'inline-block -my-2 py-3 text-light/85 transition-colors duration-(--dur-hover) ease-soft hover:text-brand-teal';

/**
 * Kept short: the logo, the pages, how to reach us and the company facts. The company overview lives on About,
 * Home is the logo's link and the legal name sits in the copyright line.
 */
export function Footer() {
  const { lang, t } = useLang();
  const office = officeFor(lang);
  const company = showsCompanyDetails(lang);
  const f = t.footer;
  // Help joins after Services and News after About, each only in a language with a published article
  const listed: PageId[] = pages.flatMap((page) => {
    if (page === 'services' && publishedSlugs(lang).length > 0) return [page, 'help' as const];
    if (page === 'about' && publishedNews(lang).length > 0) return [page, 'news' as const];
    return [page];
  });
  const quickLinks = listed
    .filter((page) => page !== 'privacy' && page !== 'home')
    .map((page) => ({
      page,
      label: isProductPage(page)
        ? t.pages[page].label
        : page === 'which-plan'
          ? t.quiz.label
          : t.nav[page as 'services' | 'help' | 'news' | 'about' | 'contact'],
    }));
  const social = [
    { label: 'Facebook', href: office.social.facebook, Icon: Facebook },
    { label: 'LinkedIn', href: office.social.linkedin, Icon: LinkedIn },
    { label: 'WhatsApp', href: office.whatsappHref, Icon: WhatsApp },
  ].filter((s): s is { label: string; href: string; Icon: typeof Facebook } => Boolean(s.href));

  return (
    <footer className="border-t border-white/10 bg-ink text-light">
      <div className="container-x grid grid-cols-2 gap-x-6 gap-y-8 py-10 text-sm sm:gap-x-10 sm:py-12 sm:text-base lg:grid-cols-[1fr_1fr_1.3fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          {/* 48px to tap, the 40px logo in the same place */}
          <a href={pagePath('home', lang)} aria-label={t.a11y.home} className="-my-1 inline-block py-1">
            <BuzLogo className="h-10 w-auto" />
          </a>
          <p lang="en" className="mt-3 text-[0.6875rem] leading-none tracking-[0.22em] text-brand-teal uppercase">
            {site.tagline}
          </p>
        </div>

        {/* Phones have the header menu and the quick-contact bar, so the page list is left out there. */}
        <nav aria-label={f.quickLinks} className="max-sm:hidden">
          <h2 className="text-base text-white sm:text-lg">{f.quickLinks}</h2>
          <ul className="mt-2 space-y-1">
            {quickLinks.map(({ page, label }) => (
              <li key={page}>
                <a href={pagePath(page, lang)} className={linkClass}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          <h2 className="text-base text-white sm:text-lg">{f.contactTitle}</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <a href={office.phoneHref} className={linkClass}>
                {office.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${office.email}`} className={`${linkClass} break-all`}>
                {office.email}
              </a>
            </li>
            <li>
              <a href={office.mapsHref} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {t.contact.address}
              </a>
            </li>
          </ul>
        </div>

        <div className="min-w-0">
          <h2 className="text-base text-white sm:text-lg">{f.complianceTitle}</h2>
          <ul className="mt-3 space-y-2">
            <li>{t.home.proof.partner}</li>
            {company && site.taxId && (
              <li>
                {f.taxId}: {site.taxId}
              </li>
            )}
            {company && <li>{f.founded}</li>}
            <li className="text-light/70">
              {isoStandards.join(' · ')}{' '}
              {f.isoHolder && <span className="block">{f.isoHolder}</span>}
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5 text-sm text-light/75">
          <p className="text-pretty">
            © {__BUILD_YEAR__} {company ? site.legalName : site.name}. {f.rights}
          </p>
          <a href={pagePath('privacy', lang)} className="-my-3 py-3 underline underline-offset-4 transition-colors duration-(--dur-hover) ease-soft hover:text-brand-teal">
            {f.privacy}
          </a>
          {social.length > 0 && (
            <ul aria-label={f.social} className="flex gap-3">
              {social.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-11 place-items-center rounded-lg border border-white/25 text-light transition-colors duration-(--dur-hover) ease-soft hover:border-brand-teal hover:text-brand-teal"
                  >
                    <Icon className="size-5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
