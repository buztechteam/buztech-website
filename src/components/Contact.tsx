import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { offices, officeFor, productGroups, showsCompanyDetails, site } from '../config/site';
import { useLang } from '../i18n/LanguageContext';
import type { ProductId } from '../i18n/types';
import { pagePath } from '../routes';
import { Building, Check, Mail, Phone, Pin, WhatsApp } from './icons';
import { IncludedList } from './Included';
import { Credentials } from './TrustStrip';
import { btn, textCta } from './ui';

type Status = 'idle' | 'sending' | 'success' | 'mailto' | 'error';
interface Errors {
  company?: string;
  email?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* Field limits. maxLength stops typing and pasting past them; the submit handler re-checks. */
const MAX_COMPANY = 120;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 2000;
const MAX_PHONE = 40;
const MAX_QUANTITY = 60;
/* The counter appears from here, so the limit is seen before maxLength cuts anything off. */
const MESSAGE_COUNT_FROM = 1800;
/* The email app takes a moment to open: this pause stops a double click from opening two drafts. */
const MAILTO_PAUSE = 3000;

const productIds: ProductId[] = productGroups.flatMap((group) => group.products);

/*
  Inside the Microsoft group the "Microsoft 365 " prefix is implied, and dropping it keeps names like
  "Business Premium" whole on a phone. "Microsoft 365 - not sure which plan" keeps it. Emails still get the full name.
*/
const optionLabel = (group: string, name: string) => (group === 'microsoft' ? name.replace(/^Microsoft 365 (?=[A-Z])/, '') : name);
const isProductId = (value: string): value is ProductId => (productIds as string[]).includes(value);

type Selection = ProductId | 'other' | '';
type RequestKind = 'price' | 'audit' | 'documents';
/* The free audit and tender documents are not price requests: they get their own button, subject and line. */
const kindOf = (product: Selection): RequestKind => (product === 'audit' || product === 'documents' ? product : 'price');

/* The error text marks the office's address with {email}; it becomes a mail link. */
function withEmail(text: string, email: string) {
  const [before, after = ''] = text.split('{email}');
  return (
    <>
      {before}
      <a href={`mailto:${email}`} className="underline decoration-deep-teal decoration-2 underline-offset-4">
        {email}
      </a>
      {after}
    </>
  );
}

/*
  Outlines at Navy/50: 3.1:1 on the Light form, 3.4:1 against the white fill (WCAG 1.4.11 asks 3:1).
  Placeholders at Navy/70 on white: 6:1, above the 4.5:1 that text needs.
*/
const fieldClass =
  'mt-2 w-full rounded-lg border border-navy/50 bg-white px-4 py-3 text-base text-navy placeholder:text-navy/70 aria-invalid:border-2 aria-invalid:border-navy';

/* A tinted strip with the mark: the palette has no red, so an error stands out by shape and weight. */
function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-center gap-2 rounded-md bg-navy/8 px-3 py-2 text-sm font-extrabold text-navy">
      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-navy text-xs text-white">
        !
      </span>
      {children}
    </p>
  );
}

/* Company and email are required. Only the phone field says it is optional (owner's choice, 2026-11-11). */
function Optional() {
  const { t } = useLang();
  return <span className="font-medium text-navy/70">({t.contact.optional})</span>;
}

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-white/8 text-brand-teal">{icon}</span>
      <div className="min-w-0">
        <dt className="text-sm text-light/75">{label}</dt>
        <dd className="text-lg font-extrabold text-white">{children}</dd>
      </div>
    </div>
  );
}

/* py + the same negative my: a taller tap target on phones without moving the text. */
const linkOnDark =
  'inline-block -my-2 py-2 underline decoration-brand-teal decoration-2 underline-offset-4 transition-colors hover:text-brand-teal';

/**
 * Contact page body (its h1 and lead sit in the PageIntro). The form comes first: on phones only a
 * call / WhatsApp row sits above it; the details, credentials and what every order includes go beside
 * it on wide screens and below it on phones.
 */
export function Contact() {
  const { t, lang } = useLang();
  const office = officeFor(lang);
  /* AZ/RU requests still reach the Tbilisi inbox; the tag tells the team to pass them to Baku. */
  const langTag = lang === 'az' || lang === 'ru' ? ` [${lang.toUpperCase()}]` : '';
  const c = t.contact;
  const formRef = useRef<HTMLFormElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [product, setProduct] = useState<Selection>('');
  /* True when a price link brought the visitor here (?product): the form then says what is being requested. */
  const [fromLink, setFromLink] = useState(false);
  /*
    What the last request said, for the thank-you panel (null after the honeypot). The email and phone are shown
    back too, so a mistyped address can still be noticed and corrected by phone or WhatsApp.
  */
  const [sent, setSent] = useState<{ company: string; email: string; phone: string; product: string; quantity: string } | null>(null);
  const [again, setAgain] = useState(0);
  const kind = kindOf(product);
  /* Tender documents are not counted: no quantity field, their own placeholder, hint and next steps. */
  const documents = kind === 'documents';
  const documentsHint = t.included.items.find((item) => item.icon === 'documents')?.text;
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [messageLength, setMessageLength] = useState(0);
  const [mailtoPause, setMailtoPause] = useState(false);

  /* An error clears as soon as its field is filled in correctly, not only on the next submit. */
  const revalidate = (field: keyof Errors, value: string) => {
    if (!errors[field]) return;
    const v = value.trim();
    const valid = field === 'company' ? v !== '' : v.length <= MAX_EMAIL && EMAIL_PATTERN.test(v);
    if (valid) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  /*
    Price buttons link here with ?product=<id>; pre-select it when it is a known option. The plan quiz can add
    Copilot to a plan (&add=copilot): it goes in the message, where the visitor sees it and can change it.
  */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('product');
    if (requested && isProductId(requested)) {
      setProduct(requested);
      setFromLink(true);
      const box = messageRef.current;
      if (params.get('add') === 'copilot' && box && !box.value) {
        box.value = `+ ${t.products.copilot}`;
        setMessageLength(box.value.length);
      }
    }
  }, []);

  /* The thank-you panel replaces the form: focus its heading so it is read out. */
  useEffect(() => {
    if (status === 'success') thanksRef.current?.focus();
  }, [status]);

  /* "Send another request" brings back an empty form, ready to type in. */
  useEffect(() => {
    if (again > 0) companyRef.current?.focus();
  }, [again]);

  const startAgain = () => {
    setProduct('');
    setFromLink(false);
    setMessageLength(0);
    setErrors({});
    setSent(null);
    setStatus('idle');
    setAgain((n) => n + 1);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);

    /* Honeypot: real visitors never see or fill this field. */
    if (String(data.get('website') ?? '') !== '') {
      setSent(null);
      setStatus('success');
      return;
    }

    /* A new try starts clean: an old error or email-app note goes, even if a field check stops this one. */
    setStatus('idle');

    const company = String(data.get('company') ?? '').trim().slice(0, MAX_COMPANY);
    const email = String(data.get('email') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim().slice(0, MAX_PHONE);
    // The quantity field stays in the form (hidden) for tender documents, so its text survives a change of choice; it isn't sent then.
    const quantity = documents ? '' : String(data.get('quantity') ?? '').trim().slice(0, MAX_QUANTITY);
    const message = String(data.get('message') ?? '').trim().slice(0, MAX_MESSAGE);
    const productName = product === 'other' ? c.other : product ? t.products[product] : '';

    const next: Errors = {};
    if (!company) next.company = c.required;
    if (!email) next.email = c.required;
    else if (email.length > MAX_EMAIL || !EMAIL_PATTERN.test(email)) next.email = c.invalidEmail;
    setErrors(next);
    if (next.company) {
      companyRef.current?.focus();
      return;
    }
    if (next.email) {
      emailRef.current?.focus();
      return;
    }

    const subject = `${c.mailSubject[kind]} - ${company}${langTag}`;
    const endpoint = site.web3formsKey ? 'https://api.web3forms.com/submit' : site.formEndpoint;
    if (endpoint) {
      setStatus('sending');
      try {
        const payload = site.web3formsKey
          ? {
              access_key: site.web3formsKey,
              subject,
              from_name: `${site.name} website`,
              replyto: email,
              company,
              email,
              phone: phone || '-',
              product: productName || '-',
              quantity: quantity || '-',
              message: message || '-',
              language: lang,
              botcheck: '',
            }
          : { company, email, phone, product: productName, quantity, message, language: lang };
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        /* Web3Forms can answer 200 with { success: false } (a bad key, a failed check): thank only a confirmed request. */
        const reply: { success?: boolean } = await res.json().catch(() => ({}));
        if (!res.ok || reply.success === false) throw new Error(`HTTP ${res.status}`);
        setSent({ company, email, phone, product: productName, quantity });
        setStatus('success');
      } catch {
        setStatus('error');
      }
      return;
    }

    /* No endpoint configured: hand the request to the visitor's email app. */
    const body = [`${c.fields.company}: ${company}`, `${c.fields.email}: ${email}`, `${c.fields.phone}: ${phone || '-'}`, `${c.fields.product}: ${productName || '-'}`, `${c.fields.quantity}: ${quantity || '-'}`, '', message].join('\n');
    window.location.href = `mailto:${office.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('mailto');
    setMailtoPause(true);
    window.setTimeout(() => setMailtoPause(false), MAILTO_PAUSE);
  };

  return (
    <section id="contact" className="bg-navy py-10 text-light sm:py-16 lg:py-20">
      <div className="container-x grid gap-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-14">
        <div>
          {/* Phones: one tap to call or write, right above the form. Wide screens show the details beside it. */}
          <div className="mb-6 grid grid-cols-2 gap-3 lg:hidden">
            <a href={office.phoneHref} className={`${btn('ghostOnDark')} gap-2`}>
              <Phone className="size-5" />
              {c.call}
            </a>
            <a href={office.whatsappHref} target="_blank" rel="noopener noreferrer" className={`${btn('ghostOnDark')} gap-2`}>
              <WhatsApp className="size-5" />
              WhatsApp
            </a>
          </div>

          {status === 'success' ? (
            <div id="price-form" className="surface-light scroll-mt-24 rounded-[1.25rem] bg-light p-5 text-navy sm:p-8">
              <h2 ref={thanksRef} tabIndex={-1} className="flex items-start gap-3 text-2xl leading-tight font-extrabold outline-none">
                {/* One quiet success cue: a Deep Teal check, still. */}
                <span aria-hidden="true" data-sent-mark className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-deep-teal">
                  <Check className="size-5" strokeWidth={3} />
                </span>
                <span className="min-w-0 self-center text-balance">{c.thanks.heading}</span>
              </h2>
              <p className="mt-3 text-pretty text-navy/80">{c.thanks.text}</p>
              {sent && (
                <dl className="mt-6 space-y-3 border-t border-navy/15 pt-6">
                  {[
                    [c.fields.company, sent.company],
                    [c.fields.email, sent.email],
                    [c.fields.phone, sent.phone],
                    [c.fields.product, sent.product],
                    [c.fields.quantity, sent.quantity],
                  ]
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-sm text-navy/75">{label}</dt>
                        <dd className="font-extrabold break-words">{value}</dd>
                      </div>
                    ))}
                </dl>
              )}
              <p className="mt-6 font-extrabold">{c.thanks.urgent}</p>
              {/* Phones already have call and WhatsApp right above the card. */}
              <div className="mt-3 hidden flex-wrap gap-3 lg:flex">
                <a href={office.phoneHref} className={`${btn('outlineOnLight')} gap-2`}>
                  <Phone className="size-5" />
                  {c.call}
                </a>
                <a href={office.whatsappHref} target="_blank" rel="noopener noreferrer" className={`${btn('outlineOnLight')} gap-2`}>
                  <WhatsApp className="size-5" />
                  WhatsApp
                </a>
              </div>
              <button type="button" onClick={startAgain} className={`${textCta} mt-6`}>
                {c.thanks.again}
              </button>
            </div>
          ) : (
          <form
            id="price-form"
            method="post"
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            className="surface-light scroll-mt-24 rounded-[1.25rem] bg-light p-5 text-navy sm:p-8"
          >
            {/* The general Microsoft 365 link (hero, Home panel, About) gets no line: "not sure which plan" would label every visitor. */}
            {fromLink && product && product !== 'other' && product !== 'm365' && (
              <p className="mb-6 border-b border-navy/15 pb-5 text-xl leading-snug font-extrabold text-balance">
                {kind === 'price' ? `${c.mailSubject.price}: ${t.products[product]}` : c.mailSubject[kind]}
              </p>
            )}
            <div>
              <label htmlFor="company" className="font-extrabold">
                {c.fields.company}
              </label>
              <input
                ref={companyRef}
                id="company"
                name="company"
                type="text"
                autoComplete="organization"
                maxLength={MAX_COMPANY}
                required
                placeholder={c.placeholders.company}
                aria-invalid={errors.company ? true : undefined}
                aria-describedby={errors.company ? 'company-error' : undefined}
                onInput={(e) => revalidate('company', e.currentTarget.value)}
                className={fieldClass}
              />
              {errors.company && <FieldError id="company-error">{errors.company}</FieldError>}
            </div>

            {/* The two ways we reply, side by side: "What happens next" promises a call or an email. */}
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className="font-extrabold">
                  {c.fields.email}
                </label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={MAX_EMAIL}
                  required
                  placeholder={c.placeholders.email}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  onInput={(e) => revalidate('email', e.currentTarget.value)}
                  className={fieldClass}
                />
                {errors.email && <FieldError id="email-error">{errors.email}</FieldError>}
              </div>

              <div>
                <label htmlFor="phone" className="font-extrabold">
                  {c.fields.phone} <Optional />
                </label>
                <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={MAX_PHONE} className={fieldClass} />
              </div>
            </div>

            {/* What and how many: the two facts a quote starts from. Neither is required. Side by side only
                where the longest choice ("Microsoft 365 - not sure which plan") still fits. Tender documents
                are not counted, so the quantity field goes and the hint says which documents there are. */}
            <div className={`mt-5 grid gap-5 ${documents ? '' : 'xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'}`}>
              <div>
              <label htmlFor="product" className="font-extrabold">
                {c.fields.product}
              </label>
              {/* h-12.5: a select ignores line-height, so it is held at the 50px of the text fields beside it. */}
              <select
                id="product"
                name="product"
                value={product}
                onChange={(e) => setProduct(e.target.value as Selection)}
                aria-describedby={documents && documentsHint ? 'documents-hint' : undefined}
                className={`${fieldClass} h-12.5`}
              >
                <option value="">{c.selectPlaceholder}</option>
                {productGroups.map((group) => (
                  <optgroup key={group.id} label={c.groups[group.id]}>
                    {group.products.map((id) => (
                      <option key={id} value={id}>
                        {optionLabel(group.id, t.products[id])}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <option value="other">{c.other}</option>
              </select>
              {documents && documentsHint && (
                <p id="documents-hint" className="mt-2 text-sm text-pretty text-navy/80">
                  {documentsHint}
                </p>
              )}
              </div>
              <div hidden={documents}>
                <label htmlFor="quantity" className="font-extrabold">
                  {c.fields.quantity}
                </label>
                <input id="quantity" name="quantity" type="text" maxLength={MAX_QUANTITY} placeholder={c.placeholders.quantity} className={fieldClass} />
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="message" className="font-extrabold">
                {c.fields.message}
              </label>
              <textarea
                ref={messageRef}
                id="message"
                name="message"
                rows={4}
                maxLength={MAX_MESSAGE}
                placeholder={documents ? c.placeholders.documents : c.placeholders.message}
                aria-describedby={messageLength >= MESSAGE_COUNT_FROM ? 'message-count' : undefined}
                onInput={(e) => setMessageLength(e.currentTarget.value.length)}
                className={`${fieldClass} resize-y`}
              />
              {messageLength >= MESSAGE_COUNT_FROM && (
                <p id="message-count" className={`mt-1 text-right text-sm text-navy/80 ${messageLength >= MAX_MESSAGE ? 'font-extrabold' : ''}`}>
                  {messageLength} / {MAX_MESSAGE}
                </p>
              )}
            </div>

            {/* honeypot */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <p className="mt-5 text-sm text-navy/80">
              {c.privacyNote}{' '}
              <a href={pagePath('privacy', lang)} className="inline-block -my-3 py-3 font-extrabold underline decoration-deep-teal decoration-2 underline-offset-4">
                {c.privacyLink}
              </a>
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={status === 'sending' || mailtoPause}
                className={`${btn('primaryOnLight')} disabled:opacity-60 max-sm:w-full text-center max-sm:whitespace-normal`}
              >
                {status === 'sending' ? c.status.sending : kind === 'audit' ? t.services.audit.cta : kind === 'documents' ? c.documentsCta : c.priceCta}
              </button>
              {/* Without JavaScript the form cannot send, so the email address takes the button's place. */}
              <noscript>
                <style>{'#price-form button[type=submit]{display:none}'}</style>
                <a href={`mailto:${office.email}`} className={`${btn('primaryOnLight')} max-sm:w-full`}>
                  {office.email}
                </a>
              </noscript>
              <p role="status" aria-live="polite" className="min-h-6 flex-1 font-extrabold">
                {status === 'mailto' && c.status.mailto}
                {status === 'error' && withEmail(c.status.error, office.email)}
              </p>
            </div>
          </form>
          )}

          {/* What happens after sending, without a time promise. Tender documents get no offer or invoice. */}
          <div className="mt-8">
            <h2 className="text-lg font-extrabold text-white">{c.next.heading}</h2>
            <ol className="mt-3 space-y-2">
              {(documents ? c.next.documentsSteps : c.next.steps).map((step, i) => (
                <li key={step} className="flex gap-3 text-light/85">
                  <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-white/10 text-sm font-extrabold text-brand-teal">
                    {i + 1}
                  </span>
                  <span className="text-pretty">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <aside className="space-y-12">
          <div>
            <h2 className="text-2xl leading-tight font-extrabold text-white">{c.detailsTitle}</h2>
            <dl className="mt-6 space-y-5">
              <InfoRow icon={<Phone className="size-5" />} label={c.phone}>
                <a href={office.phoneHref} className={linkOnDark}>
                  {office.phone}
                </a>
              </InfoRow>
              <InfoRow icon={<WhatsApp className="size-5" />} label="WhatsApp">
                <a href={office.whatsappHref} target="_blank" rel="noopener noreferrer" className={linkOnDark}>
                  {c.whatsapp}
                </a>
              </InfoRow>
              <InfoRow icon={<Mail className="size-5" />} label={c.email}>
                <a href={`mailto:${office.email}`} className={`${linkOnDark} break-all`}>
                  {office.email}
                </a>
              </InfoRow>
              <InfoRow icon={<Pin className="size-5" />} label={c.location}>
                <a href={office.mapsHref} target="_blank" rel="noopener noreferrer" className={linkOnDark}>
                  {c.address}
                </a>
              </InfoRow>
              {showsCompanyDetails(lang) && (
                <InfoRow icon={<Building className="size-5" />} label={c.entity}>
                  {site.legalName}
                </InfoRow>
              )}
            </dl>
            {/* English only: the Baku office too, for visitors from Azerbaijan reading in English. */}
            {c.otherOffice && (
              <>
                <h3 className="mt-10 text-xl leading-tight font-extrabold text-white">{c.otherOffice.title}</h3>
                <dl className="mt-5 space-y-5">
                  <InfoRow icon={<Phone className="size-5" />} label={c.phone}>
                    <a href={offices.baku.phoneHref} className={linkOnDark}>
                      {offices.baku.phone}
                    </a>
                  </InfoRow>
                  <InfoRow icon={<Mail className="size-5" />} label={c.email}>
                    <a href={`mailto:${offices.baku.email}`} className={`${linkOnDark} break-all`}>
                      {offices.baku.email}
                    </a>
                  </InfoRow>
                  <InfoRow icon={<Pin className="size-5" />} label={c.location}>
                    <a href={offices.baku.mapsHref} target="_blank" rel="noopener noreferrer" className={linkOnDark}>
                      {c.otherOffice.address}
                    </a>
                  </InfoRow>
                </dl>
              </>
            )}
          </div>

          <div className="border-t border-white/12 pt-10">
            <h2 className="text-2xl leading-tight font-extrabold text-white">{t.home.proof.credentials}</h2>
            <div className="mt-6">
              <Credentials />
            </div>
          </div>
        </aside>

        {/* Full width below both columns, so the form and the details end at about the same height. */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl leading-tight font-extrabold text-white">{t.included.heading}</h2>
          <IncludedList dark className="mt-6 sm:grid-cols-2 lg:grid-cols-4" />
        </div>
      </div>
    </section>
  );
}
