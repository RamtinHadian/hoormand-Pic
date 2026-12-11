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

1. hook: the sales rule or AI lesson as a bold headline + one sub line + icon
2. rule: the rule explained in 3 cards (common mistake / right way / example)
3. turn: «حالا هورمند همین کار رو برات انجام می‌ده» + real screenshot
4. how: three things Hoormand does + a cropped real screenshot
5. result: what changes for the business (3 ticks)
6. cta: teaser of the NEXT post (keeps people following) + save/share/follow + page, site, phone image and داخلی ۵۰۰ ON THE SLIDE. Captions must NOT contain the website, phone number or extension (owner's rule).

No comment-for-DM or checklist offers (owner's rule).

AI posts (even scenario numbers) teach ONLY Hoormand's own AI features (customer AI analysis, AI funnel analysis, sales coaching, scorecard, sales analysis, automatic sales analysis, AI minutes from text/voice, call-recording to text, smart support answer, AI access, togpt connection, smart Instagram Direct). Never teach or mention outside AI tools such as ChatGPT. For AI posts slides 1–2 teach how to use or read that Hoormand AI feature, slides 3–5 show it with real screens.

## Post JSON

See `example-post.json`. Fields:

- `number`: scenario number (1–500), `type`: `sales` or `ai`
- `icon`: one of bell, phone, chart, funnel, users, box, doc, calendar, gift, shield, money, chat, ai, target, lock, mic
- text fields accept `<g>…</g>` for the blue accent, `<o>…</o>` for ONE short word inside the hand-drawn oval (hook title only) and `<br>` for a line break
- look: blue brand poster style (cover slide and last slide dark blue, slides 2–5 light with a blue card), a small blue label word above each light-slide title is added by the engine; all text uses Vazirmatn only; do NOT start rule.title with «قانون» or turn.title with «حالا»
- `hook.title` max ~6 words per line, 2 lines; `hook.sub` max ~20 words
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
- Instagram/messenger channels: corect-channels.jpg

Open a screenshot before using it and crop to the part that shows the feature.
