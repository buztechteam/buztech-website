/**
 * The renewal reminder (Help, licence-expiry): a renewal date becomes an all-day calendar event 30 days before it,
 * as an .ics file (Outlook, iPhone, most calendar apps) and as a link to Google Calendar's own event form.
 * Nothing is stored or sent anywhere: both are made in the visitor's browser.
 *
 * Dates are 'YYYY-MM-DD' strings, worked out in UTC so the visitor's time zone can't move a day.
 * No runtime imports: Node imports this file directly in tests/help.test.mjs.
 */

export type RenewalInput = {
  /** The renewal date the visitor picked. */
  renewal: string;
  /** The visitor's own today (their calendar day, not UTC's). */
  today: string;
  /** When the file is made, for its DTSTAMP. */
  now: Date;
  title: string;
  details: string;
};

export type RenewalEvent =
  | { ok: true; remindOn: string; ics: string; googleHref: string }
  | { ok: false; reason: 'invalid' | 'past' };

const DAY = 86_400_000;
const LEAD_DAYS = 30;

/** Milliseconds at UTC midnight of a real calendar date, or null ('2027-02-30' is not one). */
function parseDate(value: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const time = Date.UTC(y, mo - 1, d);
  const date = new Date(time);
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d ? time : null;
}

const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);
const icsDate = (time: number) => isoDate(time).replaceAll('-', '');

/** iCalendar TEXT escaping (RFC 5545 3.3.11). */
const escapeText = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

const utf8Length = (char: string) => {
  const code = char.codePointAt(0) ?? 0;
  return code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
};

/**
 * Folds a content line at 75 octets (RFC 5545 3.1), never inside a character: Georgian letters are 3 bytes each.
 * A continuation line starts with one space, which counts towards its 75.
 */
function fold(line: string): string {
  const lines: string[] = [];
  let current = '';
  let bytes = 0;
  for (const char of line) {
    const size = utf8Length(char);
    const limit = lines.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      lines.push(current);
      current = '';
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  lines.push(current);
  return lines.join('\r\n ');
}

export function renewalEvent({ renewal, today, now, title, details }: RenewalInput): RenewalEvent {
  const renewalTime = parseDate(renewal);
  const todayTime = parseDate(today);
  if (renewalTime === null || todayTime === null) return { ok: false, reason: 'invalid' };
  if (renewalTime < todayTime) return { ok: false, reason: 'past' };

  // 30 days before; a renewal sooner than that reminds today
  const remind = Math.max(renewalTime - LEAD_DAYS * DAY, todayTime);
  const start = icsDate(remind);
  const end = icsDate(remind + DAY);
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//BUZ Tech//Renewal reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:renewal-${icsDate(renewalTime)}@buztech.ge`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${escapeText(title)}`,
    `DESCRIPTION:${escapeText(details)}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeText(title)}`,
    // 9:00 on the reminder day (an all-day event starts at midnight)
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .map(fold)
    .join('\r\n')
    .concat('\r\n');

  const params = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${start}/${end}`, details });
  return { ok: true, remindOn: isoDate(remind), ics, googleHref: `https://calendar.google.com/calendar/render?${params}` };
}
