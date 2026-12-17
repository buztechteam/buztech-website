import type { AnswerValues, QuestionId, ReasonId } from '../quiz/plan';

/** Georgian (root), English, Azerbaijani, Russian. AZ and RU show the Baku office (officeFor in config/site.ts). */
export type Lang = 'ge' | 'en' | 'az' | 'ru';

/** Product pages, in menu order. Microsoft 365 always leads; the slug is the id. */
export type ProductPageId = 'microsoft-365' | 'it-equipment' | 'ideahub';
/**
 * notFound is built as 404.html, not as an address. which-plan is the plan quiz. help is the Help index and its
 * articles (/help/, /help/<slug>/), Georgian and English only, built only once published (src/help/manifest.ts). news is
 * the News list and its articles (/news/, /news/<slug>/), the same way (src/news/manifest.ts).
 */
export type PageId = 'home' | ProductPageId | 'which-plan' | 'services' | 'about' | 'contact' | 'privacy' | 'help' | 'news' | 'notFound';
/** Header menu entries; "products" opens the product page list; "help" and "news" show only where published. */
export type NavId = 'home' | 'products' | 'services' | 'about' | 'contact' | 'help' | 'news';
export type BusinessPlanId = 'business-basic' | 'business-standard' | 'business-premium';
/** Microsoft offers beyond the Business plans (Microsoft 365 page). */
export type MicrosoftExtraId = 'e3' | 'e5' | 'copilot' | 'windows-office';
export type EquipmentId = 'laptops' | 'servers' | 'networking' | 'printers';
/**
 * Everything the price-request form offers. Also the ?product= value of links that pre-select it
 * (inquireHref in routes.ts). 'm365' is "Microsoft 365, plan not chosen yet".
 */
export type ProductId =
  | 'm365'
  | BusinessPlanId
  | MicrosoftExtraId
  | 'azure'
  | 'entra'
  | 'dynamics'
  | 'audit'
  | EquipmentId
  | 'ideahub'
  | 'setup'
  | 'support'
  | 'documents';
export type ServiceId = 'setup' | 'support' | 'supply';
/** The About gallery's photos, in order (eventPhotos in config/site.ts). */
export type EventId = 'antalya' | 'conference' | 'club' | 'ekit-guests';
export type TeamId = 'irakli' | 'soso';
/** Caption and description of one real photo. */
export type PhotoCopy = { caption: string; alt: string };

type Item = { title: string; text: string };
/** Which icon an included item shows; keyed, so a language can drop an item (AZ/RU have no GEL invoice). */
export type IncludedIconId = 'invoice' | 'documents' | 'renewals' | 'support';
/** An included item can carry a link that asks for it (the tender documents). */
type IncludedItem = Item & { icon: IncludedIconId; action?: string };

export interface Dict {
  meta: { title: string; description: string };
  a11y: {
    skip: string;
    openMenu: string;
    closeMenu: string;
    language: string;
    close: string;
    mainNav: string;
    home: string;
    breadcrumb: string;
    /** Phone bar with call / WhatsApp / price request. */
    quickContact: string;
  };
  notFound: { title: string; lead: string };
  nav: Record<NavId, string>;
  /** Primary call to action. One wording, used everywhere. */
  cta: string;
  hero: {
    title: string;
    lead: string;
    points: string[];
    /** Link to the free licence audit. */
    secondary: string;
    stack: { top: string; mid: string; base: string };
  };
  /** Product pages: name in menus and links, one-line summary (menu, links, page lead). */
  pages: Record<ProductPageId, { label: string; summary: string }>;
  /** Option names in the price-request form. Microsoft names are the same in both languages. */
  products: Record<ProductId, string>;
  /** "Products" block that links the product pages. */
  productLinks: { heading: string };
  /** The price promise (being tested; the owner may revert it to a plain best-price line). */
  beat: { title: string; text: string };
  /** What every order includes (home, Microsoft 365 page, Contact). */
  included: { heading: string; items: IncludedItem[] };
  home: {
    /** Teaser rows: what is on the Microsoft 365 page. */
    m365: { heading: string; lead: string; compare: string; rows: { name: string; text: string }[] };
    onRequest: { heading: string; lead: string };
    /**
     * The owner's line ("we are friends after they buy from us"), beside the two people a client deals with, by name.
     * The lead asks visitors to contact those people directly (owner: "that's why we tell them to contact us").
     */
    friends: { heading: string; lead: string; people: Record<TeamId, { name: string; role: string }> };
    /** cspText says in plain words what being a Microsoft CSP partner means for the buyer. */
    /** since is a Georgian-company fact: absent in AZ and RU. */
    proof: { heading: string; credentials: string; partner: string; cspText: string; since?: string; countries: string };
  };
  m365: {
    lead: string;
    business: {
      heading: string;
      lead: string;
      plans: Record<BusinessPlanId, { who: string; includes: string[] }>;
      /** Heads the list of a bigger plan; {plan} is the plan before it. */
      plus: string;
    };
    extras: { heading: string; lead: string; items: Record<MicrosoftExtraId, string> };
    terms: { heading: string; items: { term: string; text: string }[] };
    cloud: { heading: string; lead: string; items: Record<'azure' | 'entra' | 'dynamics', { text: string; specs: string[] }> };
  };
  equipment: {
    lead: string;
    heading: string;
    items: Record<EquipmentId, string>;
    howHeading: string;
    how: Item[];
  };
  ideahub: {
    tagline: string;
    specs: string[];
    ask: string;
    photoAlt: string;
    /** Our own photos of a board set up in a client's office, under the product card. */
    installed: { heading: string; lead: string; photos: Record<'setup' | 'training', PhotoCopy> };
  };
  services: {
    heading: string;
    lead: string;
    audit: { title: string; text: string; points: string[]; cta: string };
    items: ({ id: ServiceId } & Item)[];
    /** What working with us looks like, in our own photos from client visits. Nobody is named. */
    inPerson: { heading: string; lead: string; photos: Record<'meeting' | 'setup' | 'team-training', PhotoCopy> };
    stepsHeading: string;
    steps: Item[];
  };
  /** No client is named: there is no approval yet. Sectors and countries only. */
  clients: {
    heading: string;
    /** Where we work and where the head office is. */
    lead: string;
    more: string;
    sectorsHeading: string;
    sectors: string[];
  };
  /**
   * About us: one gallery of the events we attended and one photo from our own Huawei eKit event (owner, 19 November
   * 2026: no separate eKit section). No person, organiser or sponsor is named. `place` is where and when, or for the
   * eKit photo what it shows.
   */
  events: {
    heading: string;
    lead: string;
    /** The arrow buttons under the photo row (heard, not seen). */
    previous: string;
    next: string;
    items: Record<EventId, { title: string; place: string; alt: string }>;
  };
  contact: {
    heading: string;
    lead: string;
    /** Heading of the teal price band that closes every page but Contact; its button keeps the one CTA wording. */
    bandHeading: string;
    /** Heading of the details column beside the form. */
    detailsTitle: string;
    entity: string;
    location: string;
    /** Office street address, written the local way for each language. */
    address: string;
    /** A second office shown on Contact (English only: the Baku office). */
    otherOffice?: { title: string; address: string };
    phone: string;
    /** Link text for the WhatsApp row. */
    whatsapp: string;
    email: string;
    /** Short labels for the call / WhatsApp row above the form on phones. */
    call: string;
    fields: { company: string; email: string; phone: string; product: string; quantity: string; message: string };
    /** After the label of every field that is not required. */
    optional: string;
    /** documents: the message placeholder when tender documents are chosen (no quantity field then). */
    placeholders: { company: string; email: string; quantity: string; message: string; documents: string };
    selectPlaceholder: string;
    /** Option groups in the product list. */
    groups: { microsoft: string; equipment: string; company: string };
    /** Under the form: what happens after sending, with no times. documentsSteps replace steps for tender documents. */
    next: { heading: string; steps: string[]; documentsSteps: string[] };
    other: string;
    required: string;
    invalidEmail: string;
    /** error: {email} marks where the office's address goes; it becomes a mail link. */
    status: { sending: string; mailto: string; error: string };
    /** Email subject per kind of request. Opened from a product link, the form shows it above the fields. */
    mailSubject: { price: string; audit: string; documents: string };
    /** The send button when "Company documents for a tender" is chosen. */
    documentsCta: string;
    /** The form's submit button for a price request (Georgian words differ from `cta`). */
    priceCta: string;
    /** The panel that replaces the form once a request is sent. No time promise. */
    thanks: { heading: string; text: string; urgent: string; again: string };
    privacyNote: string;
    privacyLink: string;
  };
  footer: {
    overview: string;
    /** Where the group is: head office and branch countries, as names (About). */
    presence: { hqLabel: string; hq: string; branchesLabel: string; branches: string[] };
    quickLinks: string;
    contactTitle: string;
    complianceTitle: string;
    rights: string;
    social: string;
    /** taxId and founded are Georgian-company facts: absent in AZ and RU (showsCompanyDetails in config/site.ts). */
    taxId?: string;
    /** Label and date written out: browsers can lack Georgian month names, so no Intl. */
    founded?: string;
    /** GE/EN only: they show the Georgian company, but the ISO certificates belong to the Baku one. */
    isoHolder?: string;
    privacy: string;
  };
  /**
   * The plan quiz (its own page, which-plan; the rule lives in src/quiz/plan.ts). label and lead also name it in the
   * Products menu; teaser is the quiet link to it beside the Microsoft 365 buttons. counter has {n} and {total}.
   */
  quiz: {
    label: string;
    title: string;
    lead: string;
    /** Without JavaScript the quiz cannot run: this line, then links to the plans and the quote form. */
    noScript: string;
    teaser: string;
    counter: string;
    back: string;
    restart: string;
    questions: Record<QuestionId, string>;
    /** A smaller line of examples under a question, where it needs one. */
    hints: Partial<Record<QuestionId, string>>;
    options: { [K in QuestionId]: Record<AnswerValues[K], string> };
    /** Above the suggested plan ("We suggest:"). */
    recommend: string;
    /** After the plan name when the visitor wants the AI assistant. */
    plusCopilot: string;
    /** One line per answer that decided the result, in the words of the plan descriptions. */
    reasons: Record<ReasonId, string>;
    mix: string;
    /** The link to the free licence audit under the result. */
    audit: string;
  };
  privacy: {
    title: string;
    intro: string;
    sections: { heading: string; body: string }[];
    analyticsOn: string;
    analyticsOff: string;
    updated: string;
  };
}
