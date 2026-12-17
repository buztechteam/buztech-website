import { useHelp } from '../help/HelpContext';
import { helpArticles, isHelpSlug, publishedSlugs, type HelpGroup, type HelpSlug } from '../help/manifest';
import type { Block } from '../help/types';
import { useLang } from '../i18n/LanguageContext';
import { revealProps } from '../motion/reveal';
import { helpPath } from '../routes';
import { ContactActions } from './ContactBand';
import { ArrowRight } from './icons';
import { PageIntro } from './PageIntro';
import { RenewalReminder } from './RenewalReminder';
import { cardArrow, cardLink, textCta } from './ui';

const groups: HelpGroup[] = ['m365', 'equipment'];

/** Help: the index (/help/) or one article (/help/<slug>/). Only published articles are built or linked. */
export function HelpPage() {
  const { article } = useLang();
  return isHelpSlug(article) ? <HelpArticlePage slug={article} /> : <HelpIndex />;
}

/** A link card for one article: the question, its one-line answer, an arrow; the whole card is the link. */
function ArticleCard({ slug, index, compact = false }: { slug: HelpSlug; index?: number; compact?: boolean }) {
  const { lang } = useLang();
  const { articles } = useHelp();
  const a = articles[slug];
  return (
    <li
      {...(index === undefined ? {} : revealProps(index))}
      className={`group relative flex items-start gap-4 rounded-xl border border-navy/12 bg-white ${compact ? 'p-4' : 'p-5'} ${cardLink} hover:border-deep-teal has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-deep-teal`}
    >
      <div className="min-w-0 flex-1">
        <h3 className="text-lg leading-snug font-extrabold text-balance break-words">
          <a href={helpPath(slug, lang)} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none">
            {a.title}
          </a>
        </h3>
        {!compact && a.summary && <p className="mt-1 text-pretty text-navy/80">{a.summary}</p>}
      </div>
      <ArrowRight className={`mt-1 size-5 shrink-0 text-deep-teal ${cardArrow}`} />
    </li>
  );
}

/** The Help index: two groups of article cards, side by side from lg. The contact band follows (App). */
function HelpIndex() {
  const { lang } = useLang();
  const { copy } = useHelp();
  const live = publishedSlugs(lang);
  return (
    <>
      <PageIntro title={copy.title} lead={copy.lead} />
      <div className="surface-light bg-light py-16 text-navy lg:py-20">
        <div className="container-x grid items-start gap-12 lg:grid-cols-2 lg:gap-10">
          {groups.map((group) => {
            const slugs = helpArticles.filter((a) => a.group === group && live.includes(a.slug)).map((a) => a.slug);
            if (slugs.length === 0) return null;
            return (
              <section key={group} data-help-group={group} aria-labelledby={`help-${group}`}>
                <h2 {...revealProps(0)} id={`help-${group}`} className="text-2xl leading-tight font-extrabold">
                  {copy.groups[group]}
                </h2>
                <ul className="mt-6 grid gap-4">
                  {slugs.map((slug, i) => (
                    <ArticleCard key={slug} slug={slug} index={Math.min(i + 1, 5)} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

/**
 * One article: the question as the h1 and the month it was checked, then the answer, the stuck block (the contact
 * buttons with mail, in place of the contact band) and two or three related articles. The text doesn't reveal on
 * scroll: it is there at once, to be read.
 */
function HelpArticlePage({ slug }: { slug: HelpSlug }) {
  const { lang } = useLang();
  const { copy, articles } = useHelp();
  const a = articles[slug];
  const [year, month] = a.checked.split('-').map(Number);
  const live = publishedSlugs(lang);
  const related = a.related.filter((r) => live.includes(r)).slice(0, 3);
  return (
    <>
      <PageIntro title={a.title}>
        <p data-checked={a.checked} className="mt-4 text-sm text-light/85">
          {copy.checked.replace('{month}', copy.months[month - 1]).replace('{year}', String(year))}
        </p>
      </PageIntro>
      <div className="surface-light bg-light py-12 text-navy sm:py-16">
        <div className="container-x">
          <div className="max-w-[44rem]">
            <HelpBlocks blocks={a.body} />

            <div data-help-stuck className="mt-12 border-t border-navy/15 pt-8">
              <p className="text-xl leading-snug font-extrabold text-balance">{copy.stuck}</p>
              <ContactActions onLight mail className="mt-5" />
            </div>

            {related.length > 0 && (
              <nav aria-labelledby="help-related" className="mt-12">
                <h2 id="help-related" className="text-xl leading-snug font-extrabold">
                  {copy.related}
                </h2>
                <ul className="mt-4 grid gap-3">
                  {related.map((r) => (
                    <ArticleCard key={r} slug={r} compact />
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * An article's body. Paragraphs, numbered steps (the number in a Deep Teal ring), a note in a white card, and plain
 * links: Microsoft's pages open in a new tab, this site's in the same one; and the renewal reminder (licence-expiry).
 */
export function HelpBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-lg leading-relaxed text-pretty">
      {blocks.map((block, i) => {
        const space = i === 0 ? '' : 'mt-5';
        if ('p' in block) return <p key={i} className={space}>{block.p}</p>;
        if ('steps' in block)
          return (
            <ol key={i} className={`${i === 0 ? '' : 'mt-6'} space-y-4`}>
              {block.steps.map((step, n) => (
                <li key={step} className="flex gap-4">
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-deep-teal text-base font-extrabold">
                    {n + 1}
                  </span>
                  <span className="min-w-0 pt-0.5 break-words">{step}</span>
                </li>
              ))}
            </ol>
          );
        if ('note' in block)
          return (
            <p key={i} className={`${i === 0 ? '' : 'mt-6'} rounded-xl border border-navy/12 bg-white p-5`}>
              {block.note}
            </p>
          );
        if ('link' in block) {
          const external = /^https?:\/\//.test(block.link.href);
          return (
            <p key={i} className={space}>
              <a
                href={block.link.href}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={textCta}
              >
                {block.link.text}
                <ArrowRight className="size-4 shrink-0" />
              </a>
            </p>
          );
        }
        if ('reminder' in block) return <RenewalReminder key={i} className={i === 0 ? '' : 'mt-8'} />;
        return null;
      })}
    </div>
  );
}
