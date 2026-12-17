import type { NewsSlug } from './manifest';

/**
 * One piece of an article's body. No Markdown: each block is typed data.
 * - lead: the publication's own introduction, before the interview;
 * - q: an interviewer's question (bold); p: a paragraph of the answer, or of any article;
 * - photo: one of the article's photos (public/news/<slug>/<name>-480.webp, -960.webp, 3:2), with its alt text;
 * - quote: a pull quote, a line repeated word for word from the text around it, set large.
 */
export type NewsBlock = { lead: string } | { q: string } | { p: string } | { photo: { name: string; alt: string } } | { quote: string };

export type NewsArticle = {
  /** The page's h1 and the card's title. */
  title: string;
  /** One or two lines: the card, the meta description and the shared link's text. */
  summary: string;
  /** Where it is from and what it is, above the card's title: "Report.az · ინტერვიუ". */
  label?: string;
  /** Who is speaking or writing, with their title. Under the cover photo. */
  byline: string;
  /** The cover photo's alt text (also the shared picture's). */
  coverAlt: string;
  /** Where it first appeared: the line under the date and at the end, and the link to the original. */
  source?: { firstPublished: string; readOriginal: string; href: string; photoCredit: string };
  body: NewsBlock[];
};

export type NewsCopy = {
  title: string;
  lead: string;
  /** January to December, for the dates. */
  months: string[];
  /** "{day} {month} {year}" in this language's order. */
  date: string;
  /** The link from an article back to the list. */
  back: string;
  /** The end of a card in the list: "წაიკითხეთ" / "Read". */
  read: string;
  /** Before a photo's credit: "ფოტო:" / "Photo:". */
  photo: string;
};

export type NewsContent = { copy: NewsCopy; articles: Record<NewsSlug, NewsArticle> };
