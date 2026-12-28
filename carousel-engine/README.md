# Hoormand carousel engine

One fixed template for every Hoormand Instagram carousel, so all posts look the same.
Never change `style.css` or `render.py` for a single post: only write a new post JSON.

## Use

```
python3 carousel-engine/render.py POST.json OUT_DIR
```

Needs `google-chrome` and Python Pillow. Writes `slide-01.jpg` … `slide-06.jpg` (1080x1350 JPEG) into OUT_DIR.
Fonts (Vazirmatn), the white logo and the phone-number image (`contact-mark.png`) are in this folder / `logo/`.

## Slide order (fixed, 6 slides)

1. hook: the sales rule or AI lesson as a bold headline (struck word + big lime word) + one sub line + evidence card with bars and a stamp
2. rule: the rule explained in 3 cards (common mistake / right way / example)
3. turn: «حالا هورمند همین کار رو برات انجام می‌ده» + real screenshot
4. how: three things Hoormand does + a cropped real screenshot
5. result: what changes for the business (3 ticks)
6. cta: teaser of the NEXT post (keeps people following) + save/share/follow + page, site, phone image and داخلی ۵۰۰ ON THE SLIDE. Captions must NOT contain the website, phone number or extension (owner's rule).

No comment-for-DM or checklist offers (owner's rule).

AI posts (even scenario numbers) teach ONLY Hoormand's own AI features (customer AI analysis, AI funnel analysis, sales coaching, scorecard, sales analysis, automatic sales analysis, AI minutes from text/voice, call-recording to text, smart support answer, AI access, togpt connection). Never teach or mention outside AI tools such as ChatGPT. For AI posts slides 1–2 teach how to use or read that Hoormand AI feature, slides 3–5 show it with real screens.

## Ramtin's rule from 2026-12-28: one story per post

Only story-01 of each post is published (one story per post, two a day). render_story.py may still write three files; only the first is used.

## Ramtin's rule from 2026-12-23: no messenger / Corect content in Hoormand posts

Smart Instagram Direct and connecting Telegram, Bale (بله), Rubika, Eitaa or a website chat belong to Corect (کارکت), a separate product, NOT to Hoormand. Never put these, the name Corect/کارکت, or the screenshot corect-channels.jpg in any Hoormand post, story, caption, alt text or teaser. Do not describe Hoormand as answering messages on any messenger. If a scenario row talks about them, skip that row.

## Ramtin's rule from 2026-12-17: all posts are AI + office automation

Every post (both daily posts) is now type `ai` and comes from `scenarios/ai-series.md`: Hoormand's AI and Hoormand as a complete office-automation system (letters, contracts, minutes, workflow, tasks, reports), not only a CRM. Post 1 uses `"theme": "light"`, post 2 `"theme": "dark"`, so the grid alternates. Captions: start every non-empty line with U+200F (right-to-left mark) and write «سی‌آرام» instead of «CRM» inside sentences; Latin words only in hashtags, so Instagram keeps lines right-to-left. First caption line: «هوش مصنوعی هورمند، شمارهٔ N 👇» (no «از ۵۰۰»).

## Hoormand robot (Ramtin's rule: use it everywhere)

The engine puts Hoormand's assistant robot (`mascot/hoormand-robot-<face>.png`) on the cover (standing on the evidence card), the result slide and the last slide, and the stories that reuse them. It shrinks itself to the free space and never covers text. The robot is composed from parts in `mascot/parts` (body, two arms, one head per face), so every post gets a DIFFERENT body pose, arm position, head tilt, lean, mirror and face (Ramtin's rule: always vary poses, faces, hands and body). Leave `robot` out and the engine picks a varied combination from the post number. To choose yourself, set `robot` per spot to a dict `{"pose": "cheer", "face": "love", "tilt": 9, "lean": 3, "flip": false}` or a string `pose-face`. Poses: stand, cheer, wave, wave-left, point, point-left, open, wide, up-out, half-up. Faces: normal, happy, wink, surprised, thinking, love, star, determined, sleepy. Tilt -9..9, lean -3..3. Pick the face that fits the slide (surprised or determined for a problem, star or love for a result, wink to say goodbye). Use the robot in every other Hoormand image too (reels covers, stories, ads).

## Post JSON

See `example-post.json`. Fields:

- `number`: scenario number (1–500), `type`: `sales` or `ai`
- `theme` (optional): `light` (off-white) or `dark` (black). Default: sales posts light, AI posts dark, so the profile grid alternates like the reels covers
- `icon`: one of bell, phone, chart, funnel, users, box, doc, calendar, gift, shield, money, chat, ai, target, lock, mic
- look (Ramtin's choice, Dec 2026): the «hook» look of the reels covers (video-engine/cover-hook.html): black or off-white background, lime accents, HOORMAND logo at the top, a big bold headline with a grey struck-out word and a big lime word, a glass card with bars where one lime bar wins, a tilted rubber stamp, a lime «ورق بزن» button and @hoormandcrm. All six slides and the three stories share it; all text uses Vazirmatn only
- text fields accept `<g>…</g>` lime accent, `<o>…</o>` the big lime word, `<s>…</s>` a grey struck-out word, `<b>…</b>` bold, `<em>…</em>` lime marker (stamps) and `<br>`
- `hook.title`: the reels-cover pattern, 2–3 short lines: «<s>wrong word</s> rest,<br><o>right word!</o>», e.g. «<s>حرف</s> نمی‌زنه،<br><o>می‌پرسه!</o>». The struck word and the lime word are the contrast of the lesson. Max ~3 words per line
- CLEAR WORDS (Ramtin's rule): every line on an image must be understood by a stranger in two seconds, read alone, without the caption. Say plainly who does what and what they get. Name the real thing («درصد احتمال خرید»، «پیش‌فاکتور»، «تماس بعدی»), never a vague word, riddle or metaphor that needs explaining. Bad: «همه یه‌جور نیستن، عدد دارن!» (what number?). Good: «کدوم مشتری<br><o>الان می‌خره؟</o>» with sub «هوش مصنوعی هورمند برای هر مشتری <b>درصد احتمال خرید</b> رو می‌گه». Use the struck word only when the contrast is obvious; otherwise leave `<s>` out
- `hook.kicker` (optional): a short lead-in above the headline, e.g. «فروشندهٔ خوب…»
- `hook.sub`: max ~18 words; may use `<b>` for 2–3 key words; may end with 👇
- `hook.card`: the evidence card on the cover: `title`, `stamp` (2–3 words, one inside `<em>`) and `bars`: 3–4 rows `[label, number, winner true/false, text in the bar]`; exactly one winner; label max 2 words, bar text max 4 words. Without it the engine builds the card from `result.points`
- do NOT start rule.title with «قانون» or turn.title with «حالا»
- `rule.title` short; `rule.cards`: exactly 3, each `t` max ~18 words
- `turn.shot`, `how.shot`: path inside this repo (use `ocean/…`), optional `crop` [left, top, right, bottom] in source pixels
- `how.steps`: exactly 3, each max ~10 words; `result.points`: exactly 3, each max ~9 words
- `cta.teaser`: the next scenario as a curiosity question (do NOT start with «پست بعدی»)

## Screens by feature (ocean/)

- «امروز من», follow-ups, stale deals: today-page.png, crm-today.jpg, crm-followups.jpg
- reminders: reminders.jpg, reminder-to-task.png
- customer file / history: customer-detail.jpg, customer-card-top.jpg, customer-calls-card.png, customer-notes-card.png
- call popup: call-popup-unknown.jpg, menu-calls.jpg
- pipeline / kanban: crm-pipeline.jpg, pipeline-stagebar.jpg, deal-multi.jpg, deal-new.jpg
- funnel and reports: crm-funnel-window.png, crm-funnel-bars.png, reports-funnel.png, crm-reports.jpg, reports-top.jpg, report-detail.png
- proforma / invoice: crm-proforma-list.png, invoice-print.png, invoice-list.png, proforma-send-networks.png
- warehouse / stock / prices: wh-stock.jpg, wh-products.jpg, wh-docs.jpg, crm-inventory.png, menu-warehouse.jpg
- customer club: crm-club.jpg; team targets: crm-team.jpg; calendar: crm-calendar.jpg
- SMS: sms-editor.png; marketing / campaigns: crm-marketing.png, campaign-detail.png
- import from Excel: customer-import.jpg, import-rules-page.png, import-same-name.png
- warranty: warranty-main.jpg, menu-warranty.jpg; support: support-main.jpg
- letters / signature: letter-editor.jpg, letters-internal.png, menu-letters.jpg
- tasks: task-modal.jpg, task-detail.jpg, menu-tasks.jpg; files: files-send.jpg, files-chat.jpg
- daily report: daily-report.jpg; leave: leave.jpg; announcements: announce.jpg; minutes: minutes.jpg
- permissions / admin: admin-permissions-new.png, perm-cards.png, admin-users.jpg
- Sepidar: sepidar-customers.jpg, sepidar-finance-debtor.jpg, sepidar-finance-goodpayer.jpg, sepidar-invoices.jpg
- workflow: wf-builder.png, wf-inbox.png; form design: admin-form-design.png
- social networks: customer-social-networks.png, social-report.jpg
- AI customer analysis: customer-ai-analysis.png
- AI funnel analysis: crm-funnel-ai-result.png, crm-funnel-ai-running.png
- AI sales coaching: sales-coaching.jpg, sales-coaching-spin.jpg; scorecard: sales-scorecard.jpg; sales analysis: sales-analysis.jpg
- AI minutes from voice: minutes-voice.png; AI settings / smart support answer: ai-settings.png; AI access: ai-access.png

Open a screenshot before using it and crop to the part that shows the feature.
