# Hoormand video engine

Makes vertical Instagram clips (1080×1920, 30 fps) for Hoormand in one fixed style, so every clip looks like part of the same series.

The style is taken from a reference reel (frames: `style/reference-frames.jpg`):

- the top half is a light panel with rounded bottom corners, and the bottom half is an ocean-blue gradient
- graphics enter with rise, fade and pop motion
- captions show 2–4 words at a time on a navy pill on the panel's edge, with key words in yellow (`*word*`)
- the clip ends on a dark card with the logo, the website and the Instagram handle

## The rule

**Clear words (Ramtin's rule for ALL content: posts, stories, reels covers, clip overlays and captions on screen).** Every line on an image or video must be understood by a stranger in two seconds, read alone, without the post caption. Say plainly who does what and what they get. Name the real thing («درصد احتمال خرید»، «پیش‌فاکتور»، «تماس بعدی»), never a vague word, riddle or metaphor that needs explaining. Bad: «همه یه‌جور نیستن، عدد دارن!» (what number?). Good: «کدوم مشتری الان می‌خره؟». Reread every on-screen line before rendering and rewrite any that a stranger would not get at once.

**Whenever a clip says what Hoormand does, the real app screens from this repo must be on screen.**

- `catalog.json` maps every feature (letters, files, tasks, CRM, AI, reports …) to its screenshots in `../v1.53.2/ocean/`, with a zoom point for each one.
- A `feature` scene shows the whole screen in a browser card, with a yellow box marking the zoomed part. Below that, a large zoom lens moves slowly across the same part.
- `render.mjs` checks every script before rendering. If a non-screen scene mentions a feature keyword (نامه، فایل، وظیفه، مشتری، گزارش، هوش مصنوعی …), the render stops and names the feature scene to use instead.

## Run

```bash
node render.mjs scripts/hoormand-intro.json                 # -> ../clips/hoormand-intro.mp4
node render.mjs scripts/x.json --stills 2,8,15               # quick preview frames -> ../clips/stills/
node render.mjs scripts/x.json --audio voice.mp3             # add a voice-over (music drops to 35%)
node render.mjs scripts/x.json --no-music
```

Needs Node, Playwright with Chromium, ffmpeg, and Python with numpy and scipy (used for the music).

## Script format (`scripts/*.json`)

```json
{ "scenes": [
  {"type":"hook","dur":3.6,"big":"۱ سامانه","sub":"به جای *ده نرم‌افزار* جدا","captions":["…","فقط *یک سامانه*"]},
  {"type":"modules","dur":5,"title":"هورمند چه می‌کند؟","items":["letters","files","tasks","crm"],"captions":["…"]},
  {"type":"feature","dur":4.6,"feature":"letters","screens":[0,1],"tags":["سربرگ رسمی"],"zoomLabel":"از داخل برنامه","captions":["…"]},
  {"type":"stat","dur":4,"count":75,"suffix":"٪","sub":"…","captions":["…"]},
  {"type":"end","dur":4,"line":"اتوماسیون اداری *هوشمند*","captions":["…"]}
]}
```

Each scene type works like this:

- `hook`: a big text with a sub line, and the logo on a white card below.
- `modules`: switches turn on one after another, while each module's screenshot slides in below.
- `feature`: the app screens with zoom. `screens` takes indexes or file names from the catalog, split evenly over the scene. Set `focus` to override the zoom point: `{"x":0.5,"y":0.4,"s":1.8}`.
- `stat`: a number counts up, with growing bars. It cannot be used to describe features.
- `end`: the brand card. Website and Instagram handle come from `brand.json`.

Captions are spread evenly over the scene. You can also give a caption its own timing: `{"text":"…","at":1.2,"dur":1.5}`.

## Adding new app pictures

1. Put new screenshots in a new version folder.
2. Point `imageRoot` in `catalog.json` at that folder.
3. Add or adjust the entries in `catalog.json`.

The music is generated from scratch by `music.py`, so it is royalty-free. The font is Vazirmatn (OFL licence, in `fonts/`).

## Presenter clips (Ramtin on camera)

The recording fills the frame. When a graphic is due, a light panel drops from the top, Ramtin's video slides down so his face stays in view, and the captions move up to the edge of the panel.

1. **Prepare the recording.** `python3 presenter_prep.py raw.mp4 <prep_dir>`
   - cuts long pauses into jump cuts
   - applies a light colour grade and normalises the voice
   - writes JPEG frames, `voice.wav` and `cuts.json`
2. **Get word timings.** `python3 -I transcribe.py <whisper-small-dir> audio16k.wav words.json` uses faster-whisper.
   - The Whisper-small CTranslate2 model can be downloaded from npm: `@skillninja/shortmovie-telop-model-p0`…`p3`. Join the four `model.bin.part*` files and check the result against `model.sha256`.
   - Correct the wording against the teleprompter text.
3. **Write the script.** Write `scripts/epNN-*.json`, using times from the original recording; the renderer maps them across the cuts.
   - `presenter.prep`: the prep folder.
   - `captions`: `[start, "text with *keyword*", optional end]`.
   - `overlays`: graphics on the panel, each with `t0` and `t1`. The types are:
     - `word`: a big word that gets erased.
     - `list`: a call list, with an optional `questionAt`.
     - `thermo`: a "still warm" lead.
     - `steps`: three cards, with dates, owners and a struck-through note.
     - `feature`: real app screens with a zoom `focus` sequence.
     - `teaser`: the next episode, with a hidden number and its title.
     - `follow`: the Instagram follow button being tapped.
     - `share`: sending to friends.
     - `num` (kinetic number, after Ramtin's kinetic-typography references): a `lead` line builds word by word, then the big orange `value` counts up from `from` (default 0) with fast ticks, lands with an impact, a punch and a ray burst, then `unit`, `sub` and dashed selection-box `tags` hit in one by one. Options: `prefix`, `suffix` (e.g. «٪»), `countDur`, `numberAt`, `numTop`, `stars:false`.
     - `kinetic`: kinetic typography. `lines` build word by word with a blur-rise; the last line is big and heavy, `*word*` gets a yellow marker sweep. A line can be `{text, big, size, w, color, at}`. `shape: "arc"` draws a sweeping arc instead of the floating stars.
   - **Every number is written on screen.** Write numbers in captions as digits (۱۰ دقیقه، ۱٫۵ میلیون). Any caption with digits that no overlay covers gets an automatic `num` overlay (lead = words before the number, unit = the two words after it). Set `"autoNumbers": false` to turn this off. Spelled-out number words (صد، هزار، میلیون، درصد…) without digits print a warning.
   - **Action sounds.** `sfx.py` has an action set: `impact`, `hit`, `whip`, `tick`, `suck`, `shimmer`. `num` and `kinetic` use them automatically, and the panel lands with a `hit`.
   - `endCard`: the closing brand card.
4. **Render.** `node render.mjs scripts/epNN-*.json` puts the clip in `../clips/`. Voice and music are mixed, with the music kept low under the voice.

The check still applies: a caption that mentions «هورمند» must be covered by a `feature` overlay, so the app screens are always on screen there.

## Voice-only clips (Ramtin sends audio, no video)

1. **Prepare the audio.** `python3 presenter_prep.py voice.m4a <prep_dir> --audio-only --noise=-35dB --min-silence 0.25 --keep-gap 0.24`
   - cuts the long pauses, including dead air
   - runs a studio voice chain: rumble cut, denoise, less mud, more presence and air, de-ess, gentle compression, broadcast loudness
   - writes `voice.wav` and `cuts.json` (no frames)
2. **Transcribe** the cut `voice.wav` and write the script with `"presenter": {"prep": …, "times": "cut", "host": {"name": …, "role": …}}`, so the times are on the cut timeline.
3. **Render** as usual. In place of the recording, an animated ocean stage shows the Hoormand badge with rings and a waveform that move with his voice, plus his name and role.

Overlays made for episode 5 can be reused:
- `dying`: a deal whose heartbeat goes flat
- `week`: seven day tiles, then the answer
- `flow`: sales stages, with a win/lose fork or a stuck deal and a day counter
- `team`: everyone thinks someone else is following up, and the customer leaves
- `timer`: ten minutes a week, a fixed weekly slot and the stale-only filter
- `decide`: a next step with a date, or close it with a reason
- `crowd`: a funnel full of dead deals, stamped «امنیتِ دروغ»

## Reels cover

**With the robot (Ramtin's rule, Dec 2026: Hoormand's robot goes on every cover):** `python3 cover_robot.py scripts/<name>.json` renders a `"style": "hook"` cover with the robot standing beside a narrower evidence card. Add `"robot": {"pose": "point", "face": "star", "tilt": 6}` to the cover block (poses and faces as in carousel-engine/README.md) and pick a different pose for each cover. Example: scripts/cover-unhappy-to-loyal.json, scripts/cover-manager-and-it.json.

`node cover.mjs scripts/epNN-*.json` makes `../clips/epNN-*-cover.jpg` from the script's `cover` block.

The default is `"style": "agency"`, after Ramtin's Pinterest reference. It uses no photo and no Nastaliq, and it has these parts:

- a black (`"theme": "dark"`) or off-white (`"theme": "light"`) background with lime accents
- the HOORMAND logo, with small `meta` lines
- a big bold headline in `lines`; the last line is lime
- a small `sub` text
- a 3D-looking object that fits the topic, set in `object`. The types so far are `bell` (follow-ups), `megaphone` (advertising), `phone` (incoming call), `bubble` (speech bubble), `monitor` (customer card on a screen) and `idcard` (customer ID card), `tags` (two price tags that disagree), `ledger` (a sheet of logged prices) and `calendar` (a desk calendar with a big day count); they take an optional `badge`, and `name` and `note` where text shows. More can be added in `OBJ`. Extra cover options go in `coverVariants`; render one with `node cover.mjs script.json --variant N`.
- floating icon or text `chips`, an optional `timeline` (step cards joined by a dashed line; one can be `on`), and an optional `toast` notification card
- a glowing lime sweep line and a dot grid
- a lime arrow button with «ادامه‌ش توی ریلز», and @hoormandcrm

Alternate the dark and light themes between episodes so the profile grid looks like the reference.

`"style": "noir"` follows an earlier Pinterest reference. It has these parts:

- his cut-out photo in dark, high-contrast black and white
- a charcoal studio background
- a big neon-teal Nastaliq word in `neon`, with a glowing ring arc around it
- a small spaced `sub` line underneath; it may contain `*teal*` words and `<br>`
- a thin line with a dot above «قسمت N», set with `badge`
- HOORMAND in spaced serif letters, with @hoormandcrm under it

The photo's place is set with `pw`, `px` and `py`, and `dim` sets its brightness (default 0.52). The ring is set with `ringY`, `ringR`, `ringFrom` and `ringTo`. The fonts are Noto Nastaliq Urdu and Cormorant Garamond (both OFL, in `fonts/`).

`"style": "note"` follows another Pinterest reference. It has these parts:

- a dark backdrop with grain and scratches
- a yellow handwritten Nastaliq line in `kicker`, for example «یادت باشه:»
- a big Naskh headline in `headline`; it may contain `*yellow*` words and `<br>`
- Ramtin's relit cut-out with a thick yellow sticker outline (`outline.py`)
- a white bottom bar that reads «تماشای ریلز ←»

Layout is set with `kickTop`, `headTop`, `headSize`, `pw`, `px` and `py`.

`"style": "hero"` is also built from a photo Ramtin takes of himself.

1. **Cut out the person.** Run `npm i @imgly/background-removal-node` in a separate folder (its models come bundled), then remove the background from the photo.
2. **Relight the cut-out.** `python3 -I relight.py cut.png relit.png --key left|right [--alpha-fix] [--erase x0,y0,x1,y1]` gives it a cinema-style look:
   - a warm key light on one side, with a gentle fill
   - a cool rim light on the edges
   - a filmic contrast curve
   - teal-and-orange tones
   - light skin smoothing
3. **Lay out the cover.** `cover-hero.html` places the relit photo on a layout like this:
   - a blurred blue office behind him
   - white curved corners
   - a blue side panel with «هورمند» and a yellow pill that shows the episode
   - a headline box: a big yellow `num`, followed by `line1` and `line2`
   - the @hoormandcrm handle

   The photo's place is set with `pw`, `px`, `py` and `flip`. `fadeRight` softens a photo edge that is cut off straight. `pillFront` puts the pill in front of the photo when a hand would cover it.

   Ramtin wants himself in the background, not the focus. Use `"dim": 0.45` and `"fadeSides": 12`: these turn the photo into a dark blue duotone behind the panel and soften its sides.

Ramtin's raw photos are not kept in the repo.

The illustrated `"style": "card"` builds the cover from the episode's content and uses no photo. It has these parts:

- a blue sky with clouds
- a white headline in `title`
- a big dark number or rule in `big`
- a notepad in `pad`, with a `title` and `items`; each item has `text`, `note` and `done`
- an info card in `card`, with `head`, three `rows` (each with `n` and `label`), `foot` and `highlight`
- the Hoormand pill with @hoormandcrm
- an optional `badge`, for example «قسمت ۱»

The older `"style": "photo"` uses a frame of the recording and takes these settings:

- `frame`: a frame number from the prep frames, or use `photo` to give a picture's path instead
- `dy` and `scale`: where the photo sits
- `badge`, for example «قسمت ۱»
- `title`: may contain `*keyword*` and `<br>`
- `chip`, `chipTop`
- `sticker`, `stickerX`, `stickerY`

Keep the title inside y 240–1680, because the Instagram grid shows only that middle 3:4.
