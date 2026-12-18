# Changelog

Dated notes on what changed on the site.

## 2026-10-23

- First deploy: a holding page at https://caydenauyang.github.io.
- Site skeleton: every section from the brief (Hero, Question, Summer, Work, Progress, People, Portfolio, Contact), with Cayden's copy and its source tags in `src/data/content.ts`.
- Neutral placeholder design tokens until the visual direction is chosen.
- Preview video component, tracked-change question component, Motion On/Off switch, 404 page, placeholder share image and favicon.
- Accessibility check (`npm run check:a11y`): 0 problems at phone and laptop sizes, motion on and reduced.
- The October question is final: the question section shows the tracked edits from May with numbered notes, and a May / Marked / October switch that works without JavaScript.
- Copy updates: footer email, Lawrence Iu's title confirmed, Portfolio as one paragraph, a new Civic AI Club line, "donor update emails" for CYLF.
- Fixed the lockfile so CI's clean install works on Linux.
- Datum design: chart and vellum palette with contrast ratios, Newsreader and Atkinson Hyperlegible Next, a sticky header with Pomfret and Hong Kong clocks and a phone Index sheet, the hero plate with ticks and latitude marks, the question as survey revision marks with margin notes, the ink footer, and a scattered-points 404.
- Snapshot mode for poster screenshots (`?snapshot`, the footer switch, and print).
- Project previews, the Summer archive, the Work plates and the Progress charts (built in parallel), plus a More work row.
- Placeholder point figure data committed; the figure joins the hero once its renderer matches Datum.
- The point figure joins the hero plate. It is built from Cayden's three photos (person segmentation for the outline, monocular depth for relief) and drawn as ink points that stream in from the Pomfret and Hong Kong ticks. Outline match against the photos (IoU): front 0.978, turned right 0.92, turned left 0.87. Only point data and stills rendered from the points are published.
- The plate's corner and latitude labels sit on a vellum backing so points never cut into them.
- The Progress lines draw left to right instead of jumping. The People heading drops the copy's trailing period.
- Preview clips: three desktop loops (1280x800, under 2 MB each), checked frame by frame for flagged claims, student names and emails.
- A share image in the Datum style (name, hero line, both coordinates and the point figure on a vellum plate), rendered once from the site's own fonts and figure still. The share-image script comes later.
- The point figure is cleaned up: hair falls as curtains from a thin center part, hidden surfaces are culled so no seams show at the jaw or collar, and the face interior is sparser. Outline match: front 0.978, turned right 0.936, turned left 0.880. The share image is re-rendered with it.

## 2026-10-24

- Night Signal replaces Datum (Cayden rejected Datum after seeing it live). Kept: the three preview videos, the More work row, the deploy pipeline, the accessibility check and the figure point data.
- Milestone 1: every section from the new concise copy on a static night gradient, Unbounded and Geist, tokens with measured contrast, the full-screen menu, More toggles with the long copy, and the May / Edits / October question panel.
- Milestone 2: the three.js harbour city (sky, Peak, procedural skyline with a shared window rule, harbour reflections) and the camera on scroll. Six draw calls.
- Milestone 3: the signal, up to 60,000 points moving between six states (city, figure, current, archive columns, star field, two lights), with the hero intro.
- Milestone 4: snapshot mode, measured text contrast over the scene, fallback stills, a night share image, focus rings, 44px targets, the 8px grid, no layout shift.
- Two rounds of fixes from independent checklist reviews: one clock for the intro, a snap skip, longer scroll for short morphs, pins that rebuild when a More panel opens, a no-skyline Contact view, a distinct first work stop, reflections baked per camera stop and counting side faces, a tapered Peak, caption scrims, the Contact scrim kept inside the page, Geist with no late swap.
- CI: the lockfile regained two Linux-only optional packages that a macOS install had dropped.
- Round 2, item A: Barlow Condensed and JetBrains Mono replace Unbounded and Geist; text colors by role (headlines in window amber, project names and subheads in cool, small labels in neon, meta in dim), each pairing measured against the scene; Summer becomes Experience (Civic Exchange, then the two Wisers summers); More work has two cards; 12,000 stars that twinkle and flash; the twelve archive columns sized by their real document counts, framed in clear sky.
- Round 2, spec 5.1: the figure of light is truly three-dimensional and turns: the pointer turns it up to 30 degrees each way and tilts it 5, through a spring; dragging turns it, on phones too; it sways when idle. One 3D point set is fitted to all three photo outlines (outline match: front 0.977, turned right 0.966, turned left 0.946, against 0.978, 0.936 and 0.880 before), each point carries a normal (figure data format CASG version 2, same size), and points facing away fade while the outline brightens. The Since May star field is sparser, so the real stars show.
- Round 2, 11b.1 signal pulse: the mouse is a soft spotlight on the windows; a click or tap on the sky, city or water sends a ring across the harbour and a wave of windows switching on, and nearby stars glint; a one-time hint in the hero. The renderer can no longer start a second frame loop when asked to draw from inside a frame. Phones get 6,500 stars so the first screen's sky is as dense as a laptop's.
- Round 2, 11b.2 neon ignition: the first time each section headline comes into view, its letters strike left to right like neon tubes and hold a faint amber glow; screen readers get the plain heading.
- Round 2, 11b.3 the archive as real data: hovering or tapping a column shows its notebook and document count ("Energy, 264 documents"); the same twelve counts are in a list for screen readers.
- Round 2, 11b.4 video light spill: while a project video plays, its average color tints the nearest windows and the harbour reflections, up to 20%.
- Round 2, 11b.5 question scrubber: a slider from May to October applies the edits one at a time (mouse, touch or arrow keys); May, Edits and October are presets.
- Round 2, 11b.6 lift indicator: an amber floor display on the right edge on laptops (G, 1 Question to 5 People, R Contact) shows where you are and jumps to any floor. Snapshot Experience is two screens so the chart stays clear; facts at line height 1.65; a solid phone header.
- Round 2, 11b.7 two cities, one arc: live local times for Pomfret and Hong Kong, an arc of light between the two lights, and a Copy email button.
- Round 2, 11b.8 shooting stars: one every 20 to 40 seconds, short and faint, and tapping a bright star sends one.
- Round 2, 11b.9 harbour light show: a Lights button (or the L key) starts 12 seconds of rooftop searchlights and windows pulsing in rhythm, a nod to the harbour's nightly show; any scroll stops it.
- Round 2, polish from the reviews: the figure's glowing rim follows its current outline at every turn (no bright cap on the crown, no soft band or inner line on the far side at 30 degrees), the neck's seams are broken up, Since May visibly lifts the city's light into the sky before it thins into the sparse field, and a slow seam no longer forms in the dissolving cloud. The no-WebGL stills and the share image are re-rendered from the new type and figure.
- v3, step 1: the figure of light is rebuilt from Cayden's turntable video (exact point sets per tier, loaded as is): the head turns fully while the shoulders follow at 0.85, hair, eyes and skin come from the video's own views, and it assembles ring by ring from the crown down. The photo-based figure data and its pipeline are removed. Also from the round 2 review: archive labels stay on screen and clear of text, People holds Since May's view, the Since May lift reads on phones, a sparser field in the shared view, a visible video spill, and portrait-tablet and deep-link layout fixes.
- v3, steps 2 to 8: bigger titles with per-word colors (each letter of the neon ignition in its word's color); the mission replaces the question (Previously, Edits, Now, defaulting to Now, with its slider; nav and lift say Mission); Wisers is one entry held on screen while the signal draws the 2024 feed, folds it into a running shoe, then draws the 2025 screen agent reading and clicking; a rooftop searchlight sweeps the sky in every section; the harbour light show runs on its own in Contact (no button or key); a laser-pointer cursor with a tail on desktop; the certificate line is gone from Contact.
- v3 revised, step 1: the figure of light is rebuilt again from Cayden's video (v3.2), as single-colour dots in #EEE9E1 like a classic portrait bust: dense scattered dots, hair as combed strands from his centre part, clear ears, brows and hairline, and a jaw shown by its shape and the shadow under it. It fills in as a scan from the crown down. The ring-lattice two-tone figure and its code are removed. It shows exactly #EEE9E1 (colour management had given it a beige cast), keeps the reference render's density on Retina screens, tilts up toward a pointer at the top of the window, and dragging it no longer selects the name. Also: the summer highlight in Wisers switches when the screen agent appears, with reduced motion the camera cuts together with the picture, and on phones the hero text fades before it reaches the figure.
- v3 revised, steps 2 to 10 and the checklist fixes: nothing is pink any more (small labels in cool, title words only in window, cool and text, aviation lights in a new red, a white laser cursor); the name fills the width on one line from 1024px up, with the figure centred in the sky above it and the city as a band along the bottom; section titles at the bigger v3.1 scale, and the mission text at lead size; titles keep flickering now and then after their ignition; Contact says Reach out. From the checklist review: the searchlight now shows at every stop and never lights the figure or the Wisers pictures, with straight shafts and the specified tilt wherever it can be seen; the figure hides the stars behind it; with reduced motion the Wisers block holds its frame so each picture gets its own stretch of scroll; the phone hero's small line sits on dark sky; the Wisers drawings and two morphs are cleaner; the laser's tail is one smooth line; the Pause button sits beside each recording instead of on it; no repeated Build/Apply/Reflect in snapshot; no blank page in print.
- v3 item 12: the hero goes back to its pre-v3 placement, the text in a column on the left and the figure in the right half of the sky, while the wider skyline and the camera stay as they are. The name is as large as the left column allows (two lines, about 205px at 1440, 40px clear of the figure); phones keep the figure above the name. The fallback stills and share image are re-rendered.

## 2026-10-25

- v3 step 11, the section 12 checklist at 390 and 1440 with motion on, reduced motion and snapshot: 37 confirmed problems, 28 fixed, 9 logged. The figure now leaves before THE MISSION reaches it in every mode, and with motion the camera dollies to the Mission view together with it (eased once, gentler than before). The searchlight is a soft shaft entering from the frame edge at the low stops (a vertex shader bug drew it edge-on as a hairline), is back on the phone hero, stays off the figure, the archive columns and the Wisers pictures, and fades out over 0.3 s when one of them appears instead of cutting. The Contact show is back to full brightness with tapering ends; aviation lights are solid red dots with visible masts; stars no longer brighten inside the keep-out boxes. The mission slider's handle stays under the pointer, and snapshot labels the panel. Print has no blank or near-empty pages, keeps each project's preview with its title and fills the cover on every paper shape; the no-WebGL still has soft edges at every window shape; the 404 page fits every size without scrolling. The Mission notes keep 4.5:1 over the landed current. The desktop still and share image are re-rendered.
- The Contact show's beams taper to nothing again (the final step 11 check found blunt tips).
- v4, steps 1 to 4 (V4.md sections 1 to 5): the twelve archive columns form over the first quarter of Experience, and on desktop Civic Exchange holds still for about 70vh while they stand; the Wisers pictures each hold before the next, and the feed starts once Wisers is pinned. Since May and People are cut (the lift is G, 1 Mission, 2 Experience, 3 Work, R Contact), the signal goes from Work straight to the two lights, and Lawrence Iu's line moves into Civic Exchange. The figure's dots are the windows' gold and blue, about 80/20. Titles are smaller (name up to 160px, section titles up to 104px, organisation and project names up to 60px), and the mission panel has no headline, lead or notes, 34rem wide. The fallback stills and share image show the gold figure; the phone still drops the searchlight, which the mirrored edges showed twice.
- v4, the rest (steps 5 to 8, V4.md sections 6 to 9). Three layouts defined once (stack for phones and upright iPads, short for phones sideways, wide), set before the first paint, with every section laid out for each. The canvas is 100lvh, so the iPhone toolbar never resizes the world; a turn or a width change rebuilds it once, without a reload. A sideways drag turns the figure and an up-down swipe scrolls; column labels open on tap; every control is at least 44px on touch. Phones draw 16,000 particles and tablets 30,000, both at 1.5x; the world steps down if frames run slow, runs at 30 fps on touch once still and pauses in a hidden tab; a lost WebGL context shows the still and rebuilds on restore. The intro module (the folding phone, the greeting card and the Worked with strip) follows the hero. Each work stop is 150vh with its video playing throughout; phones get 720px encodes, and a paused video beside a playing one shows as a still. `npm run check` (build, types, axe, a device check at 15 sizes, budgets) runs in CI.
- v4 step 8, the section 12 checklist: the current's light stays in the window as it rises into the archive columns (a lower, deeper path, finer and gentler curl, and the columns' brightness carried early); with reduced motion the columns cut in only once the Mission panel has gone up past them; a print made before scrolling includes the intro phone and the video posters, fetched once the world is up and its intro is over (never with Save-Data on, which now covers the hero stills too), so on a slow link they no longer hold the world back; if the world's code fails to load, the still shows instead of an empty sky; More work no longer forces a page break in print; a second print keeps the name on page 1, and a portrait print no longer leaves the hero text faded on screen; the logo strip's pause button no longer stays gold after a tap.

## 2026-10-26

- v5 (site-handoff/V5.md), from Cayden's review of v4:
  - The intro phone follows a drag live: it drew nothing while held (a held phone wasn't "busy"), so it jumped to the whole turn on release. Now the drag turns a target and the drawn phone chases it with a critically damped spring (it trails a steady drag by 60 ms), every frame while it moves, and coasts on from its own speed on release. A click or tap opens and closes it (a press under 4 px and 400 ms; a mouse drag starts at 4 px; the second click of a double click does nothing); double-click and double-tap toggles are gone. It arrives closed with "Click to open" or "Tap to open" under it, turns to a closed display pose, folds shut 6 s after the last input and whenever it leaves the screen, and is a button for assistive tech (aria-pressed, "Open the phone" or "Close the phone"). The no-WebGL still now shows it closed (`phone-closed.webp`).
  - Every dot in the windows' gold and blue: the signal's two colours and the Contact arc's now come from the palette's display values, like the figure's, instead of hex Colors that three converted to linear (they drew about #FF771B and #9FC4FF). The Wisers pictures, the current, the columns and the two Contact lights all change.
  - The mission has a title again: WHY I BUILD (WHY I in text, BUILD in window), a section title like the others, above the panel.
  - The "Worked with" logos are sized by area, not height, so wordmarks and compact marks read with even weight (28 to 52px tall on desktop). Silver Pillars is re-exported from Cayden's large original to stay sharp at its new size.
- The greeting card's second line is shorter: "I'm a student and civic tech builder." (content.md 1b, Oct 26).

## 2026-10-30

- Wisers: the title is now Data Intern, confirmed from Cayden's CV.
- Civic Exchange: a "Next summer" note in its More panel about the summer 2027 research internship.
- OurCityHealth: seven cities scored, not three, as the OurCityHealth README lists.

## 2026-11-01

- Where it started replaces Why I build, in the same place with the same camera stop and current: a short opening in Cayden's words, then a dated list from 2024 to October 2026, on the same glass panel. The Previously / Edits / Now slider and its code are gone. The nav and the lift say Origins.
- Civic Exchange: the title is now AI Consultant, as on Cayden's Common App.
- OurCityHealth: built to analyze 1,000+ cities, seven scored in the first run, and a View the code link. Its More now opens with a technical write-up from the OurCityHealth README (the problem, what was built, how it was built) before Measuring What Matters; with `?snapshot` the stop takes two screens at 1440 x 900, the second for that write-up.
- Wisers: a More with the technical write-up of both summers and how the screen agent works. It comes after the held block, so the three pictures keep their timing.
- AI Simply: "Free tools for charities and small businesses", the three case studies on aisimply.co (Changing Young Lives Foundation, Our Gallery, Civic Exchange) and a link to them.
- Civic AI Club: three tools delivered in October, student teams working with three local organizations, and a link to the club's GitHub. The line saying none of its tools calls an AI model is gone.
- GitHub is easier to find: beside the email on the intro card, under the section links in the menu, and on OurCityHealth and the club.
- More work has three cards, STORM first.

## 2026-11-05

- Where it started: the opening is in, on how AI Simply began with one automation for the Hong Kong children's charity where Cayden volunteered, and led to the Civic AI Club.
- Wisers and OurCityHealth: each More now ends with What I took away. With `?snapshot` at 1440 x 900, both write-ups still fit their screens. OurCityHealth's What I built no longer gives a 25,000 to 24 figure, which Cayden hadn't confirmed from a real run.
- Civic AI Club: its More says the club reached out to more than 50 local organizations, seven said they were interested, and student teams are working with three.

## 2026-11-07

- Where it started is drawn as two lines of light, the AI Simply line in window and the Wisers line in cool, each starting at the stop the rest grew from: the club and Civic Exchange are on the AI Simply line, OurCityHealth on the Wisers line. The first time the list comes into view the lines draw down row by row and each stop strikes like the titles' neon; after that a light runs down each line every 7 s. Pointing at a step brings its line forward. Reduced motion, snapshot and print show it drawn and still. Same footprint and height: still one screen with `?snapshot` at 1440 x 900.
- Its 2024 line now reads "AI Simply: first client solution delivered", and October 2026 "Several club tools delivered".

## 2026-11-20

- Where it started: a new opening, about Cayden. It starts from loving tech for what it can do for people, then volunteering as a kid at the Hong Kong children's charity (teaching English through magic), building them the automation that started AI Simply, which led to the Civic AI Club, and ends on being hooked on building, one project after another.
- To make room, the list's rows sit 2px tighter top and bottom side by side (6px, not 8). The panel still fits a 1280 x 720 screen, and Where it started is still one screen with `?snapshot` at 1440 x 900. Phones are unchanged apart from the longer opening.

## 2026-12-11

- The figure of light is rebuilt from the lantern photo already on the site (`tools/figure-photo/`): his real outline, square shoulders, neck, swept hair and face, with brows and smile shaded by the photo's own light. Same format and dot counts, so nothing else in the scene changed.
- Hero: the name's letters rise in one by one; CAYDEN glows hot to amber, AUYANG is a cool outline filled with lit windows that switch fully on near a mouse pointer; "hear people" and "build tools" are lit in the line; the small line is a row of two facts. No words changed.
- Where it started: the opening is a pull line (its first sentence) beside the rest; the steps sit under three outlined year numerals, with the AI Simply and Wisers lines running across the years. Same words and steps.

## 2026-12-14

- OurCityHealth: the section now describes the site as relaunched on December 13. It shows official statistics, local news coverage and searches side by side for 125 cities, in place of the news-only scores for seven cities. The three facts, the More write-up and the Measuring What Matters note are rewritten from the new README and the live site. The study note no longer says a sample was hand-coded, which the study's own README says did not happen.
- In OurCityHealth's More, "What I took away" keeps Cayden's words and now opens with "In the first version". The write-up is the same length as before.
- The OurCityHealth preview clip is recorded again from the live site (New York's page, December 14), with new 720px encodes. `tools/previews/record.mjs` records it by scrolling, and each clip can carry its own recording date.

## 2026-12-18

- OurCityHealth: the city counts now match the live site (139 cities with a page, 89 with search data).
