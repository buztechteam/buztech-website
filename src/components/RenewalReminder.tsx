import { useEffect, useState } from 'react';
import { officeFor } from '../config/site';
import { useHelp } from '../help/HelpContext';
import { renewalEvent } from '../help/renewalEvent';
import { useLang } from '../i18n/LanguageContext';
import { pagePath } from '../routes';
import { Bell } from './icons';
import { btn } from './ui';

/**
 * The visitor's own calendar day as 'YYYY-MM-DD' (UTC's day can differ late at night or early in the morning):
 * the clock moved by the time-zone offset, read as UTC. (No getFullYear: the footer-year test bans it in the bundle.)
 */
const localToday = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

/* Long Georgian labels wrap on a phone instead of running off the card. */
const action = 'gap-2 text-center max-sm:w-full max-sm:whitespace-normal';
/* A button that can't be pressed yet: the small outline's shape, quieter, and nothing moves on hover. Small, so the
   two long Georgian labels share one row in the article's column. */
const waiting =
  'inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-lg border border-navy/25 px-5 py-2.5 text-sm leading-tight font-extrabold whitespace-nowrap text-navy/55';

/**
 * The renewal reminder (licence-expiry): pick the renewal date, then add an all-day reminder 30 days before it to
 * Google Calendar or download it for Outlook or an iPhone. Both are made in the browser from `renewalEvent`; the
 * date is never sent or stored. Nothing can be pressed until a date is picked; a past date says so instead.
 */
export function RenewalReminder({ className = '' }: { className?: string }) {
  const { lang } = useLang();
  const { copy } = useHelp();
  const r = copy.reminder;
  const [date, setDate] = useState('');
  /* Set after hydration: the server doesn't know the visitor's day, and the first render must match its HTML. */
  const [today, setToday] = useState('');
  useEffect(() => setToday(localToday()), []);

  const office = officeFor(lang);
  const [year, month, day] = date.split('-').map(Number);
  const event =
    date && today
      ? renewalEvent({
          renewal: date,
          today,
          now: new Date(),
          title: r.eventTitle.replace('{date}', `${day} ${copy.months[month - 1]} ${year}`),
          details: r.eventDetails
            .replace('{phone}', office.phone)
            .replace('{whatsapp}', office.whatsappHref)
            .replace('{email}', office.email)
            .replace('{contact}', `${window.location.origin}${pagePath('contact', lang)}`),
        })
      : null;
  const ready = event?.ok ? event : null;
  const past = event?.ok === false && event.reason === 'past';

  const download = () => {
    if (!ready) return;
    const url = URL.createObjectURL(new Blob([ready.ics], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `microsoft-365-renewal-${date}.ics`;
    document.body.append(link);
    link.click();
    link.remove();
    // iPhones hand the file to Calendar after a pause: release it only after a minute (FileSaver.js waits 40 s)
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return (
    <section data-renewal-reminder aria-labelledby="renewal-title" className={`rounded-xl border border-navy/12 bg-white p-5 sm:p-6 ${className}`}>
      <h2 id="renewal-title" className="flex items-center gap-3 text-xl leading-snug font-extrabold text-balance">
        <Bell className="size-6 shrink-0 text-deep-teal" />
        {r.title}
      </h2>
      <label htmlFor="renewal-date" className="mt-5 block text-base font-extrabold">
        {r.dateLabel}
      </label>
      <input
        id="renewal-date"
        type="date"
        value={date}
        min={today || undefined}
        onChange={(e) => setDate(e.currentTarget.value)}
        aria-describedby="renewal-note renewal-past"
        className="mt-2 block w-full max-w-xs rounded-lg border border-navy/50 bg-white px-4 py-3 text-base text-navy"
      />
      {/* In the page from the start, so a screen reader announces the message when it appears. */}
      <p id="renewal-past" role="status" className="text-base font-extrabold">
        {past && <span className="mt-3 block">{r.past}</span>}
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        {ready ? (
          <a href={ready.googleHref} target="_blank" rel="noopener noreferrer" className={`${btn('outlineOnLight', 'sm')} ${action}`}>
            {r.google}
          </a>
        ) : (
          <button type="button" disabled className={`${waiting} ${action}`}>
            {r.google}
          </button>
        )}
        <button type="button" disabled={!ready} onClick={download} className={`${ready ? btn('outlineOnLight', 'sm') : waiting} ${action}`}>
          {r.download}
        </button>
      </div>
      <p id="renewal-note" className="mt-4 text-sm text-navy/80">
        {r.note}
      </p>
    </section>
  );
}
