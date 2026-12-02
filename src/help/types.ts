import type { HelpGroup, HelpSlug } from './manifest';

/**
 * One piece of an article's body. No Markdown: each block is typed data.
 * - p: a paragraph; steps: a numbered list; note: a short aside in a white card;
 * - link: a plain link (Microsoft's own page for a rule, or a page of this site);
 * - reminder: the renewal reminder (licence-expiry only).
 */
export type Block =
  | { p: string }
  | { steps: string[] }
  | { note: string }
  | { link: { href: string; text: string } }
  | { reminder: true };

export type HelpArticle = {
  /** The question, as the page's h1 and the index card's title. */
  title: string;
  /** A one-line answer: the index card and the page's meta description. */
  summary: string;
  /** The month the text was last checked against Microsoft's pages, 'YYYY-MM'. */
  checked: string;
  body: Block[];
  /** Two or three other articles, linked at the end. */
  related: HelpSlug[];
};

export type HelpCopy = {
  title: string;
  lead: string;
  groups: Record<HelpGroup, string>;
  /** "Checked: {month} {year}", with the month written out from `months`. */
  checked: string;
  /** January to December, as `checked` uses them. */
  months: string[];
  /** Before the contact buttons at the end of an article. */
  stuck: string;
  /** Heading of the related articles. */
  related: string;
  reminder: {
    title: string;
    dateLabel: string;
    google: string;
    download: string;
    /** Under the buttons: when the reminder comes, and that nothing is stored. */
    note: string;
    /** Shown instead of the buttons for a date in the past. */
    past: string;
    /** The calendar event's title; {date} is the renewal date. */
    eventTitle: string;
    /** The event's details; {phone}, {whatsapp}, {email} and {contact} are the Tbilisi office's. */
    eventDetails: string;
  };
};

export type HelpContent = { copy: HelpCopy; articles: Record<HelpSlug, HelpArticle> };
