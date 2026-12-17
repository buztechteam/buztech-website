import { useLang } from '../i18n/LanguageContext';
import { revealProps } from '../motion/reveal';
import { isNewsSlug, newsEntry, publishedNews, type NewsSlug } from '../news/manifest';
import { useNews } from '../news/NewsContext';
import type { NewsBlock, NewsCopy } from '../news/types';
import { newsPath } from '../routes';
import { ArrowRight } from './icons';
import { PageIntro } from './PageIntro';
import { cardArrow, cardLink, textCta } from './ui';

/** News: the list (/news/) or one article (/news/<slug>/). Only published articles are built or linked. */
export function NewsPage() {
  const { article } = useLang();
  return isNewsSlug(article) ? <NewsArticlePage slug={article} /> : <NewsList />;
}

/** "2026-11-18" in the page's language: "18 November 2026", "2026 წლის 18 ნოემბერი". */
function formatDate(iso: string, copy: NewsCopy): string {
  const [year, month, day] = iso.split('-').map(Number);
  return copy.date.replace('{day}', String(day)).replace('{month}', copy.months[month - 1]).replace('{year}', String(year));
}

/** One of an article's photos, 3:2, at 480 and 960 wide. The text column is at most 44rem. */
function NewsPhoto({ src, alt, caption, eager = false }: { src: string; alt: string; caption: string; eager?: boolean }) {
  return (
    // the cover opens the column (the section's padding is its space above); the others sit between answers
    <figure className={eager ? 'mb-10' : 'my-10'}>
      <img
        src={`${src}-960.webp`}
        srcSet={`${src}-480.webp 480w, ${src}-960.webp 960w`}
        sizes="(min-width: 768px) 44rem, 100vw"
        alt={alt}
        width={960}
        height={640}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="aspect-[3/2] h-auto w-full rounded-xl bg-navy/10 object-cover"
      />
      <figcaption className="mt-3 text-base text-navy/80">{caption}</figcaption>
    </figure>
  );
}

/**
 * The list: a link card per article, newest first, with its cover, date, title and summary. The newest is wide (photo
 * beside the text), so a list of one or two doesn't leave the page mostly empty; the rest follow in the grid.
 * The contact band follows (App).
 */
function NewsList() {
  const { lang } = useLang();
  const { copy, articles } = useNews();
  return (
    <>
      <PageIntro title={copy.title} lead={copy.lead} />
      <div className="surface-light bg-light py-16 text-navy lg:py-20">
        <ul className="container-x grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {publishedNews(lang).map((slug, i) => {
            const a = articles[slug];
            const entry = newsEntry(slug)!;
            const wide = i === 0;
            return (
              <li
                key={slug}
                {...revealProps(Math.min(i, 5))}
                className={`group relative flex flex-col overflow-hidden rounded-xl border border-navy/12 bg-white ${wide ? 'sm:col-span-2 md:flex-row lg:col-span-3' : ''} ${cardLink} hover:border-deep-teal has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-3 has-[a:focus-visible]:outline-deep-teal`}
              >
                <img
                  src={`${entry.cover}-480.webp`}
                  srcSet={`${entry.cover}-480.webp 480w, ${entry.cover}-960.webp 960w`}
                  sizes={wide ? '(min-width: 768px) 55vw, 100vw' : '(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw'}
                  alt={a.coverAlt}
                  width={wide ? 960 : 480}
                  height={wide ? 640 : 320}
                  loading={i < 3 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`aspect-[3/2] h-auto w-full bg-navy/10 object-cover ${wide ? 'md:w-[55%] md:shrink-0' : ''}`}
                />
                <div className={`flex flex-1 flex-col ${wide ? 'p-6 md:justify-center md:p-8 lg:p-10' : 'p-5'}`}>
                  {a.label && <p className="text-sm font-extrabold text-navy/80">{a.label}</p>}
                  <time dateTime={entry.date} className={`${a.label ? 'mt-1' : ''} text-sm text-navy/75`}>
                    {formatDate(entry.date, copy)}
                  </time>
                  <h2 className={`mt-2 leading-snug font-extrabold text-balance break-words ${wide ? 'text-xl lg:text-2xl' : 'text-lg'}`}>
                    <a href={newsPath(slug, lang)} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none">
                      {a.title}
                    </a>
                  </h2>
                  <p className={`mt-3 text-pretty text-navy/80 ${wide ? 'lg:text-lg' : 'flex-1'}`}>{a.summary}</p>
                  {/* the whole card is the link (the title's ::after); this only says so */}
                  <span aria-hidden="true" className="mt-5 inline-flex items-center gap-1.5 font-extrabold text-navy">
                    {copy.read}
                    <ArrowRight className={`size-5 shrink-0 text-deep-teal ${cardArrow}`} />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

/**
 * One article: the title as the h1, the date and where it first appeared, the cover, then the text: the publication's
 * own introduction, the questions in bold and the answers, with the other photos in between. The source again at
 * the end, and a link back to the list. Like Help, the text doesn't reveal on scroll: it is there at once, to be read.
 */
function NewsArticlePage({ slug }: { slug: NewsSlug }) {
  const { lang } = useLang();
  const { copy, articles } = useNews();
  const a = articles[slug];
  const entry = newsEntry(slug)!;
  const credit = a.source ? `${copy.photo} ${a.source.photoCredit}` : '';
  const sourceLink = (text: string, className: string) =>
    a.source && (
      <a href={a.source.href} target="_blank" rel="noopener noreferrer" className={className}>
        {text}
      </a>
    );
  return (
    <>
      <PageIntro title={a.title} longTitle>
        <p className="mt-4 flex flex-wrap items-center gap-x-2 text-sm text-light/85">
          <time dateTime={entry.date}>{formatDate(entry.date, copy)}</time>
          {a.source && (
            <>
              <span aria-hidden="true">·</span>
              {sourceLink(a.source.firstPublished, '-my-3 inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white')}
            </>
          )}
        </p>
      </PageIntro>
      <div className="surface-light bg-light py-12 text-navy sm:py-16">
        <div className="container-x lg:grid lg:grid-cols-[minmax(0,44rem)_minmax(0,17rem)] lg:justify-between lg:gap-12">
          <article className="max-w-[44rem]">
            <NewsPhoto src={entry.cover} alt={a.coverAlt} caption={[a.byline, credit].filter(Boolean).join('. ')} eager />
            <NewsBlocks slug={slug} blocks={a.body} credit={credit} />
            <footer className="mt-12 border-t border-navy/15 pt-8">
              {a.source && (
                <p className="text-lg lg:hidden">
                  {sourceLink(a.source.readOriginal, textCta)}
                </p>
              )}
              <p className="mt-4">
                <a href={newsPath(null, lang)} className={textCta}>
                  {copy.back}
                  <ArrowRight className="size-4 shrink-0" />
                </a>
              </p>
            </footer>
          </article>
          {/* wide screens: who is speaking and where it is from, beside the text as it scrolls (phones have it above and at the end) */}
          <aside className="max-lg:hidden">
            <div className="sticky top-28 rounded-xl border border-navy/12 bg-white p-6">
              {a.label && <p className="text-sm font-extrabold text-navy/80">{a.label}</p>}
              <p className="mt-2 font-extrabold text-pretty">{a.byline}</p>
              <p className="mt-1 text-sm text-navy/75">
                <time dateTime={entry.date}>{formatDate(entry.date, copy)}</time>
              </p>
              {a.source && <p className="mt-5 border-t border-navy/12 pt-4">{sourceLink(a.source.readOriginal, textCta)}</p>}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

/** An article's text. The questions are bold and stand apart; a photo or a pull quote sits between two answers, at full column width. */
function NewsBlocks({ slug, blocks, credit }: { slug: NewsSlug; blocks: NewsBlock[]; credit: string }) {
  const { lang } = useLang();
  const [open, close] = lang === 'ge' ? ['„', '“'] : ['“', '”'];
  return (
    <div className="text-lg leading-relaxed text-pretty">
      {blocks.map((block, i) => {
        if ('lead' in block)
          return (
            <p key={i} className={`${i === 0 ? '' : 'mt-5'} text-navy/85`}>
              {block.lead}
            </p>
          );
        if ('q' in block)
          return (
            // a question opens each part: larger, with the teal bar, so the eye finds where the next answer starts
            <p key={i} data-news-q className="mt-12 border-l-4 border-deep-teal pl-4 text-xl leading-snug font-extrabold text-balance">
              {block.q}
            </p>
          );
        if ('quote' in block)
          return (
            // it repeats a sentence of the answer above word for word, so screen readers skip it
            <blockquote key={i} aria-hidden="true" className="my-10 border-y border-navy/15 py-8">
              <p className="text-2xl leading-snug font-extrabold text-balance text-navy sm:text-3xl">
                <span aria-hidden="true" className="text-deep-teal">{open}</span>
                {block.quote}
                <span aria-hidden="true" className="text-deep-teal">{close}</span>
              </p>
            </blockquote>
          );
        if ('p' in block)
          return (
            <p key={i} className="mt-5">
              {block.p}
            </p>
          );
        if ('photo' in block) return <NewsPhoto key={i} src={`/news/${slug}/${block.photo.name}`} alt={block.photo.alt} caption={credit} />;
        return null;
      })}
    </div>
  );
}
