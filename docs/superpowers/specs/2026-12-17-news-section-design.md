# News section - design (short)

Approved by the owner on 17 December 2026 ("Go ahead"). The brief is the owner's prompt,
`../Marketing/Posts/2026/December/2026-12_reportaz-interview_website-prompt.md`.

## Intent

Report.az published an interview with Ramil Zeynalov, BUZ Tech's Chief Commercial Officer (CCO), on 18 November 2026, in Russian
only. The Facebook and LinkedIn posts about it must link to the full interview on buztech.ge, in the reader's
language. More articles will follow (press, events, longer posts), so this is a section, not a one-off page.

## Goals

- `/news/` and `/en/news/`: the list, newest first; a card per article with cover photo, date, title and summary.
- `/news/<slug>/` and `/en/news/<slug>/`: one article. The first is `report-az-interview`.
- The next article is its text (`src/news/ge.ts`, `en.ts`), a manifest line and its photos. No new code.
- Each article has its own og:title, og:description and og:image, so a shared link previews properly.

## Non-goals

- No Russian or Azerbaijani News (the Russian original lives on Report.az; /az/ and /ru/ are noindex anyway).
- No News link in the desktop header bar (it is full: Help only fits from 1150px).
- No comments, tags, pagination or RSS.

## Anti-goals

- Never "BUZ Group", never a long dash, never a price or reply-time promise, in the article or the UI.
- No claim beyond what Ramil said in the interview.

## Constraints

- Same pattern as Help: typed data per language, a manifest with a published flag per language, pre-rendered pages,
  sitemap, and the text is a chunk of its own downloaded only on News pages.
- Georgian reads as written in Georgian; "ლიცენზია/ლიცენზიები", never "გამოწერა"; a Latin word with a Georgian ending
  takes U+2011.
- His title is the original's, CCO: "Chief Commercial Officer (CCO)" / "კომერციული დირექტორი (CCO)" / "kommersiya direktoru (CCO)" (owner, 17 December 2026; first published as "regional director").
- The interview text is a quote. It keeps his claims ("the largest Microsoft partner in the region") and the vendor names
  he gave (HPE, Dell, Fortinet, Sophos). The site's "only Microsoft and Huawei" check skips only the News text.
- The photos are Report.az's, used with permission; each is credited "Photo: Report.az".

## Approaches

1. **Mirror Help in `src/news/` (picked).** Its own manifest, types, text per language and page component; the routes,
   pre-render and nav learn one more section. Matches the owner's brief and the code he already knows.
2. Generalise Help into one "articles" engine for both. Less repeated code, but it reworks the live Help section, and the
   two differ (Help: groups, checked month, reminder; News: date, photos, questions, source).
3. Markdown files per article. Easiest to write, but the site keeps text as typed data ("No Markdown"), and it adds a
   parser.

## Decided

- Links: the footer page list (after About) and the phone menu, which is where Help goes below 1150px.
- Article page: the title as h1, the date and "First published by Report.az" (linked) under it, the cover photo, the
  Report.az lead, then questions (bold) and answers, two more photos inside the text, and the source link again at the
  end. A link back to the News list. The normal contact band follows.
- Share image: the cover photo cropped to 1200x630 (JPEG), not the 4:5 social post image, which link previews would crop.
- Photos as WebP at 480 and 960 wide, like the site's other photos.

## Left to the builder

Exact class names and spacing (inside the buz-tech-design rules), the photo positions in the text, the English
translation's wording.
