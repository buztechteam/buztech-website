# BUZ Tech website: Help articles, plan quiz and renewal reminder

Date: 2026-11-24 · Status: draft for the owner's approval

## 1. Intent

Today the site has one job, which is to win quote requests. A company visits once, asks for a quote, and has no reason to come back. The owner wants people to *use* the site, so they return and BUZ Tech stays in mind.

Customers already come back to BUZ Tech at three moments, by phone (owner, 24 November 2026):
- a licence is about to run out (BUZ Tech usually calls first, but most inbound calls are about this);
- something about Microsoft licensing is confusing or broken;
- they don't know how to set up a piece of equipment.

The site should help with those moments and be where people look first. Each answer still ends at BUZ Tech: call, WhatsApp, email or a quote.

This adds three things:
- **A. Help** ("დახმარება"): short Georgian (and English) answers to the questions customers phone about.
- **B. Renewal reminder**: inside the "licence runs out" article, a visitor picks their renewal date and adds a reminder to their own calendar.
- **C. Plan quiz**: its own page, "Which Microsoft 365 plan do you need?", five questions at most, one plan as the answer and a quote button with that plan already chosen.

**Success:**
- Someone searching in Georgian for a Microsoft 365 how-to lands on a buztech.ge Help article.
- A customer stuck on a licence or setup question finds the answer on the site, or calls BUZ Tech from the article.
- A visitor who doesn't know which plan to take leaves the quiz on the quote form with a plan chosen.
- Renewal-time customers come back through their calendar reminder.

## 2. Goals, non-goals, anti-goals

**Goals:**
- A Help index page and ten article pages, in Georgian and English, each its own address that Google can list.
- A plan quiz page in all four languages.
- A renewal reminder inside one article that adds an event to Google Calendar, Outlook or a phone calendar.
- Entry points: Help in the header; the quiz in the Products menu, in the Microsoft 365 panel on Home and on the Microsoft 365 page.

**Non-goals:**
- A customer login or account area, or anything showing a customer's own licences.
- A newsletter, comments, ratings or search inside Help (ten articles fit on one list).
- Help in Azerbaijani and Russian (later, if the owner asks).
- Sending emails or storing anything a visitor types.
- New tracking. Cloudflare Web Analytics page views are enough to see whether Help and the quiz get used.

**Anti-goals (a failure even if it works):**
- Help that reads like an advert. Each article answers the question first; the contact line comes at the end, once.
- A quiz that always says "Premium". It must give the plan BUZ Tech would give on the phone, including Basic.
- A wrong Microsoft fact. Every article is checked by the owner before it goes live.
- Text that sounds machine-written or translated. Georgian is written as Georgian, in the owner's wording.
- Anything that breaks the site's rules (section 4).

## 3. Approaches

**What to build** (owner's pick, 24 November 2026):

| | Idea | Trade-off | Decision |
| --- | --- | --- | --- |
| A | Help articles | Brings people back at every problem and brings new ones from Georgian search; costs writing and checking | **Yes** |
| B | Renewal reminder in the visitor's calendar | Small; nothing stored | **Yes**, inside the "licence runs out" article |
| C | Plan quiz | Useful once per visitor, but ends on the quote form with a plan chosen | **Yes**, as its own page (owner: "its own section, separate") |
| - | Customer login with own licences | Needs a server and a link to the distributor's systems | No |

**How to build Help** (my call; the owner handed over the how):
- **Chosen: one page per article** (`/help/<slug>/`, `/en/help/<slug>/`). Each article gets its own title and description, so Google can show it for its own question. This needs two-part addresses, which the site doesn't have yet (section 6).
- Rejected: one long Help page with anchors. Simpler, but Google sees one page and one title for ten different questions.
- Rejected: a separate help platform or CMS. A new service to run and pay for, and it wouldn't look like the site.

**How to build the reminder** (my call):
- **Chosen: a calendar link and a calendar file made in the browser.** "Add to Google Calendar" is a link to Google's own event form; "Download for Outlook / iPhone" saves a small `.ics` file. Nothing reaches BUZ Tech and nothing is stored.
- Rejected: an email reminder service. It needs storage, scheduled sending and a privacy-page change, for the same result.

## 4. Constraints

All of the site's existing rules apply (`.claude/skills/buz-tech-design/SKILL.md`, `PRODUCT.md`, `npm test`). The ones that matter most here:

- **Names:** only Microsoft and Huawei are named. Equipment help covers the Huawei IdeaHub and Windows/Microsoft topics; no laptop, printer or router brands.
- **No prices, no "from" prices, no reply or delivery times.** Microsoft's own rules (for example how long an expired subscription keeps working) may be stated as Microsoft's rules, with a link to Microsoft's page, and are checked by the owner.
- **Copy:** a plain hyphen, never an em dash. "BUZ Tech", never "BUZ Group". "მაგ." takes no comma. No Russian letters in Georgian words. The owner's Georgian wording wins over anything drafted.
- **One CTA wording:** the quote button is `t.cta` ("შეთავაზების მიღება"); the quiz result's button may name the plan ("Business Premium: შეთავაზების მიღება") but keeps that wording.
- **Look and motion:** six colour tokens, weights 500 and 800, Inter and Noto Sans Georgian, B+ motion (`ease-soft`, the duration tokens, nothing loops). Existing recipes first (`PageIntro`, `btn`, `cardLink`, `SpecList`, `revealProps`, `ContactActions`).
- **Hydration:** server markup equals the first client render.
- **No JavaScript:** every page still shows all its content. Help articles are plain HTML. The quiz page without JavaScript shows its intro and links to the plan comparison and the quote form (a quiz cannot run without it).
- **Download size:** pages other than Help and the quiz must not download the articles' text or the quiz code.
- **Languages:** Georgian and English are indexed; Azerbaijani and Russian stay noindex. Help exists only in Georgian and English.
- **Privacy:** no new data collected; the Privacy page needs no change.
- **Phone (375px) and desktop (1280px):** no horizontal overflow; long Georgian words must not break the layout.
- The visual design session works in the same folder: fetch and check status before starting, and stage specific files.

## 5. What it looks like

### A. Help

**Index page** (`/help/`, `/en/help/`):

```
დახმარება
კითხვები, რომლებსაც ყველაზე ხშირად გვისვამენ

Microsoft 365                          ტექნიკა
› რა ხდება, როცა ლიცენზიას ვადა გასდის?   › Huawei IdeaHub: ლეპტოპთან და
› ახალი თანამშრომლის დამატება               Teams-თან დაკავშირება
› თანამშრომელი წავიდა: რა ვუყოთ მის      › ახალი ლეპტოპის პირველი ჩართვა
  ლიცენზიას და ფოსტას?                     სამსახურის ანგარიშით
› Basic, Standard თუ Premium?            › სამსახურის ფოსტა ტელეფონზე
› ლიცენზიების რაოდენობის შეცვლა
› Copilot: რა არის და ვის სჭირდება
› ორსაფეხურიანი შესვლის ჩართვა

[ContactBand]
```

Each item is a link card with its question and a one-line answer preview. Two columns on desktop, one on phones.

**The ten articles** (titles are drafts; the owner's wording wins):

| Group | Slug | Question |
| --- | --- | --- |
| Microsoft 365 | `licence-expiry` | What happens when a Microsoft 365 licence runs out? (+ the renewal reminder) |
| Microsoft 365 | `add-employee` | How do I add a new employee and give them a licence? |
| Microsoft 365 | `employee-leaves` | An employee left: what do we do with their licence, mail and files? |
| Microsoft 365 | `which-business-plan` | Business Basic, Standard or Premium: what is the difference? (+ link to the quiz) |
| Microsoft 365 | `change-licence-count` | How do we add or remove licences? |
| Microsoft 365 | `copilot` | What is Copilot and who needs it? |
| Microsoft 365 | `two-step-sign-in` | How do we turn on two-step sign-in? |
| Equipment | `ideahub-connect` | Huawei IdeaHub: connecting a laptop and joining Teams meetings |
| Equipment | `new-laptop-work-account` | Starting a new Windows laptop with a work account |
| Equipment | `work-mail-on-phone` | Setting up work mail on a phone (Outlook) |

**Article page** (`/help/<slug>/`):

```
‹ დახმარება                                   (breadcrumb, like PageIntro's)
რა ხდება, როცა Microsoft 365-ის ლიცენზიას ვადა გასდის?
შემოწმებულია: 2026 წლის ნოემბერი

[short answer: two or three sentences]
[numbered steps or short sections, where there are steps]
[Microsoft's own page: a plain link, for the rule itself]

[the renewal reminder, in licence-expiry only]

ვერ გაარკვიეთ? დაგვირეკეთ, მოგვწერეთ WhatsApp-ზე ან ელფოსტით.
[ContactActions onLight mail]

სხვა კითხვები: [two or three related articles]
```

- **Length:** about a minute of reading. Answer first, then steps.
- **"Checked" date:** each article shows the month it was last checked, because Microsoft changes its screens and rules.
- **Content storage:** articles live as typed data per language (title, summary, group, checked date, body blocks: paragraph, numbered steps, note, link). No Markdown library.
- **Drafts:** an article marked `draft` is left out of the build, so the code can ship before every article is approved. While a language has no approved article, its Help link, index page and sitemap entries don't appear either: no link ever leads to an empty page.
- **Who writes:** Claude drafts Georgian and English. The owner reads each article's text in the conversation, a few at a time, and its `draft` flag comes off only after the owner's OK.

### B. Renewal reminder (inside `licence-expiry`)

```
შეგახსენოთ განახლება?
განახლების თარიღი: [ date ]
[ Google Calendar-ში დამატება ]   [ ჩამოტვირთვა Outlook / iPhone-ისთვის ]
შეხსენება მოვა განახლებამდე 30 დღით ადრე. თქვენი თარიღი არსად ინახება.
```

- **The event:** all day, 30 days before the renewal date. Title "Microsoft 365: licence renewal in 30 days". Details: renewal date, BUZ Tech's phone, WhatsApp, email and the Contact page link. The `.ics` file also carries an alarm on that day.
- **The office:** in Georgian and English it is the Tbilisi office's details (Help has no Azerbaijani or Russian version).
- **Where to find the date:** the article says where the renewal date is shown in the Microsoft 365 admin center, and that BUZ Tech customers can simply ask.
- **Checks:** the buttons stay disabled until a date is picked. A date in the past says so instead of making an event.

### C. Plan quiz (its own page)

```
რომელი Microsoft 365 გეგმა გჭირდებათ?
უპასუხეთ რამდენიმე კითხვას - შეგირჩევთ შესაფერის გეგმას.

კითხვა 2 / 5
თანამშრომლებს სჭირდებათ Word და Excel კომპიუტერზე,
თუ ბრაუზერი და ტელეფონი საკმარისია?

[ კომპიუტერზე სჭირდებათ ]   [ ბრაუზერი საკმარისია ]
                                           ‹ უკან
```

**Address:** `/which-plan/` (and `/en/`, `/az/`, `/ru/`). All four languages; indexed in Georgian and English like every page.

**Questions** (answers are buttons; one question per screen):
1. How many people will use Microsoft 365? - *1 to 300* / *more than 300*
2. Do they need Word, Excel and Outlook installed on their computers, or are the browser and phone enough? - *installed* / *browser and phone*
3. Do you want to protect and manage company laptops and phones from one place (lock or wipe a lost laptop, security rules)? - *yes* / *not now*
4. Do you work with sensitive data or follow strict rules (finance, health, public sector, tenders with security requirements)? - *yes* / *no*
5. Are you interested in an AI assistant in Word, Excel, Outlook and Teams? - *yes* / *maybe later*

**Logic** (my call; the owner: "no one definitive answer"):
- More than 300 people: **E5** if question 4 is yes, otherwise **E3**. Questions 2 and 3 are skipped (Business plans stop at 300 users; E3 and E5 include the installed apps and device management).
- 300 or fewer, and question 3 or 4 is yes: **Business Premium**.
- Otherwise, installed apps: **Business Standard**.
- Otherwise: **Business Basic**.
- Question 5 yes: the result adds **Copilot**, sold on top of the plan.
- A question whose answer cannot change the result is skipped, and the counter shows the real total ("2 / 3").

**Result:**

```
გირჩევთ: Microsoft 365 Business Premium (+ Copilot)
› [reason from answer 1]
› [reason from answer 3 or 4]
› [reason from answer 5]
შესაძლებელია გეგმების შერევაც: მაგ. Basic ოფისის გარეთ მომუშავეებისთვის, Premium დანარჩენებისთვის.

[ შეთავაზების მიღება ]  (Contact, with this plan chosen in the form)
არ ხართ დარწმუნებული? ლიცენზიების უფასო აუდიტი ›
[ თავიდან დაწყება ]
```

- **Reasons:** three short lines built from the visitor's own answers, in the words of the plan descriptions the site already uses (`t.m365`). The owner checks the result texts with the first articles (Microsoft changes what E3 and E5 include, so their lines reuse the site's existing E3 and E5 text).
- **Quote link:** `inquireHref(plan, lang)`. With Copilot, the form's message field may say "+ Copilot" (the form already accepts `?product=`; adding a prefilled message is the builder's call if it is small).
- **No prices**, and no claim that one plan "saves" money.
- **Motion:** each question arrives like the menus (fade and a short slide, `--dur-menu`); reduced motion swaps instantly. Focus moves to the new question's heading, so keyboard and screen-reader users follow along.
- **Back:** the "back" button returns to the previous question with its answer kept. The browser's Back button leaves the page (no fake history).

### Entry points

- **Header:** a direct link "დახმარება" / "Help" after Services, in Georgian and English only. Azerbaijani and Russian headers stay as they are. It must fit at `lg` (1024px) in Georgian; if it doesn't, the builder stops and asks instead of shrinking the nav.
- **Products menu:** the quiz as a highlighted item under Microsoft 365, in all four languages.
- **Home:** a quiet link in the Microsoft 365 panel under its two buttons: "Not sure which plan? Answer a few questions ›".
- **Microsoft 365 page:** the same link next to the plan comparison.
- **Footer:** Help and the quiz join the footer's page links.
- **Language menu on a Help page:** offers Georgian and English; Azerbaijani and Russian go to their own home page.

## 6. What it touches

- **Routing** (`src/routes.ts`): today every address has one part (`/services/`). Help articles need two (`/help/<slug>/`). `matchPath`, `pagePath`, `pageMeta` and the page list grow to know Help articles. A Help page that doesn't exist in a language is a 404.
- **Pre-render** (`scripts/prerender.mjs`): writes Help pages for Georgian and English only, the quiz in all four; adds them to `sitemap.xml` and hreflang (Georgian and English).
- **Header, Footer, Home, Microsoft 365 page:** the entry points above.
- **Dictionaries** (`src/i18n/*.ts`, `types.ts`): Help labels, quiz questions, answers, reasons and result text in four languages (Help labels in two).
- **New:** a Help content folder (one file per language), Help index and article components, the quiz component, the reminder component, and two small pure functions with tests: `recommendPlan(answers)` and `renewalEvent(date, office, lang)` (`.ics` text and the Google Calendar link).
- **Tests** (`tests/site.test.mjs`): every branch of `recommendPlan`; the `.ics` text (date 30 days before, alarm, office details); Help pages exist in Georgian and English and not in Azerbaijani or Russian; the sitemap lists them; no `draft` article is built; no em dash, price or other brand in Help text; the quiz page names no price.
- **Design skill** (`.claude/skills/buz-tech-design/SKILL.md`): recipes for a Help article and the quiz step.

## 7. Left to the builder

- Component structure, file names and the exact data shape of an article.
- How the Help text loads only on Help pages (for example a per-language chunk loaded before hydration).
- The exact Georgian and English wording of labels, within the copy rules; the owner reviews it with the articles.
- Whether the quote form gets "+ Copilot" prefilled, if it is small.
- Order of delivery. A sensible order: the quiz first (self-contained), then the Help framework with one approved article, then the rest of the articles and the reminder.

## 8. Calls made without the owner (to check while reading)

- Help in Georgian and English only.
- One page per Help article, with two-part addresses.
- The quiz logic in section 5.C.
- Quiz address `/which-plan/`, and its entry points: Products menu, a link in the Home Microsoft 365 panel and on the Microsoft 365 page (not a new Home section).
- The reminder 30 days before renewal, by calendar link and file, nothing stored.
- A "checked" month on every article.
- Articles reviewed by the owner in the conversation, and Help hidden until its first article is approved.
