# OPERATION CHRISTMAS
## Master Website Blueprint & Full Technical Specification

**Document role:** Authoritative product, design, architecture and delivery specification  
**Project approach:** Greenfield build from the beginning  
**Target experience:** A polished, responsive Christmas website opened through a QR code  
**Christmas date used by the experience:** 25 December 2026  
**Visual identity:** Deep forest green, Christmas red/burgundy, antique gold and warm parchment  
**Writing tone:** Mysterious, festive, wholesome, playful and thoughtful  
**Frontend:** HTML, CSS and vanilla JavaScript  
**Backend:** Supabase (PostgreSQL, Storage and Edge Functions)  
**Hosting:** GitHub Pages  
**Implementation language restriction:** No Python in any part of this project

---

# 0. HOW TO USE THIS DOCUMENT

This file is the single source of truth for Operation Christmas.

Read the entire document before implementation. Follow the visitor journey, feature requirements, design system, technical rules, security model, asset placeholders, testing requirements and deployment instructions.

Do not treat this as a loose idea list. Treat it as the specification for the complete website.

## Project reset

Start as though the project is being built from the beginning. Do not assume that an earlier Module 1, existing code draft, previous architecture, or partially generated files are correct or reusable.

Inspect the working folder before writing anything so that user-supplied assets or unrelated files are not accidentally overwritten. Existing partial code is non-authoritative. Build a clean, coherent implementation from this specification. If existing work contains useful assets, identify them and ask before deleting or replacing them. Do not silently inherit flawed code simply because it exists.

## Non-negotiable rules

1. Build the complete experience described here. Do not silently drop features.
2. Use HTML5, CSS3 and vanilla JavaScript. Use Supabase only for the backend functions described here.
3. Do not use Python, `.py` files, Python snippets, Python QR generators, Python build scripts, or Python-based tooling.
4. Do not introduce React, Next.js, Vue, Angular or another frontend framework.
5. Do not invent credentials, asset names, photographs, captions, personal notes, private facts or supplied content.
6. Music filenames are placeholders until the owner supplies the actual audio files and names.
7. All recipient photographs and personal text will be supplied by the owner. Use placeholders until then.
8. Do not use copyrighted music or images without permission or an appropriate licence. Use owner-supplied, original, public-domain or properly licensed assets.
9. Do not claim that code, SQL, a browser, a device, a database, an Edge Function or a deployment has been tested unless it has actually been tested.
10. Do not expose secrets in frontend code, GitHub Pages files, browser storage, source maps or public repository history.
11. The owner will manually create/configure GitHub and Supabase resources and execute SQL scripts.
12. Explain where each action takes place: local project, terminal, GitHub, Supabase Dashboard or Supabase SQL Editor.
13. Preserve the complete mobile experience. Do not remove features to make mobile implementation easier.
14. Keep code understandable to a learner: clear naming, useful comments, concise explanations and complete setup instructions.
15. If a requirement has a real technical limitation, explain it and implement the safest practical alternative. Never pretend a limitation does not exist.

---

# 1. PROJECT OVERVIEW

## 1.1 Purpose

Operation Christmas is a small, carefully art-directed Christmas website. A QR code opens the experience. The visitor first encounters a mysterious vintage Christmas newspaper. The newspaper introduces the Christmas mystery, presents fictional North Pole headlines, shows a countdown and provides a passcode entry area.

After the correct passcode is verified by a server-side Supabase Edge Function, the newspaper transitions into a cinematic 3–2–1 reveal. The main page then opens as an elegant Christmas experience with a greeting, an interactive envelope/card, a gallery containing 4–6 owner-supplied photographs, a surprise area, an optional shared-photo submission, a Christmas time capsule and a final message.

The site should feel intentional, warm, polished and memorable. It should not look like a generic greeting-card template or a plain collection of HTML sections.

## 1.2 Recipient and tone

The recipient is a classmate/acquaintance. Keep the website:
- Friendly.
- Wholesome.
- Playful.
- Festive.
- Thoughtful.
- Respectful and low-pressure.

Do not use romantic declarations, possessive wording, manipulative emotional language, or wording that makes the recipient feel obligated to respond, upload a photo or submit a message.

## 1.3 Core experience at a glance

1. QR code is scanned.
2. Newspaper-style entrance loads.
3. A fictional Christmas newspaper masthead and headlines introduce the mystery.
4. A carousel presents short festive headlines.
5. Snowfall and small hidden interactions create atmosphere.
6. A Christmas countdown is displayed.
7. A fixed/prominent passcode panel is available on the entrance page.
8. The visitor enters the passcode.
9. The frontend sends it to a Supabase Edge Function over HTTPS.
10. Wrong code: show a friendly error without revealing the correct code.
11. Correct code: start the 3–2–1 cinematic reveal with bell sound effects when available.
12. The main Christmas page appears.
13. The visitor navigates or scrolls through the sections.
14. The visitor opens the envelope and reads the greeting card.
15. The visitor views the 4–6 supplied photographs.
16. The visitor explores surprises and hidden interactions.
17. The visitor may optionally submit one shared photo.
18. The visitor may optionally write a time-capsule message.
19. The visitor reaches the final message and footer.

The main page is one scrolling page, not a collection of separate route-based pages. The entrance and reveal are distinct visual states within the same website.

---

# 2. TECHNOLOGY AND ARCHITECTURE

## 2.1 Required stack

### Frontend
- HTML5.
- CSS3.
- Vanilla JavaScript.
- Native browser APIs where suitable.
- ES modules if the chosen static-hosting setup supports them cleanly.
- CSS custom properties for the design system.

### Backend
- Supabase PostgreSQL for persistent records and the single accepted shared-photo submission.
- Supabase Storage for the shared photo.
- Supabase Edge Functions for server-side passcode verification and privileged photo operations.
- Row Level Security (RLS) and Storage policies.

### Hosting and source control
- GitHub repository.
- GitHub Pages for the static frontend.
- Supabase for database, Storage and Edge Functions.

## 2.2 Explicit exclusions

- No Python of any kind.
- No `.py` files or Python scripts.
- No Python QR-generation instructions.
- No React, Next.js, Vue or Angular.
- No unnecessary bundler or framework.
- No traditional always-on web server.
- No client-side secret passcode.
- No Supabase service-role key in frontend files.
- No fake backend responses presented as real.
- No browser/device fingerprinting.
- No unlicensed music or imagery.

## 2.3 Third-party libraries

Prefer native browser capabilities. If a library is genuinely necessary:
- Explain why.
- Identify the exact feature it supports.
- Check its size and licence.
- Explain how the site behaves if it fails to load.
- Avoid adding multiple libraries for small visual effects.

The website should remain easy to maintain.

## 2.4 Separation of responsibilities

The frontend handles:
- Layout and presentation.
- Carousel interaction.
- Countdown display.
- Visual passcode form and response display.
- Cinematic transitions.
- Audio controls and sound effects.
- Main navigation.
- Card and gallery interactions.
- Local image preview before upload.
- Time-capsule form presentation.

Supabase handles:
- Passcode comparison using a server-side secret.
- Issuing/validating any short-lived proof required by protected operations.
- Enforcing the one-time shared-photo rule.
- Storing photo metadata and the private object path.
- Coordinating secure photo upload/retrieval/deletion.
- Persisting the submitted time-capsule message if persistence is enabled.

Do not treat a hidden section or JavaScript boolean as backend security.

---

# 3. VISUAL DIRECTION AND DESIGN SYSTEM

## 3.1 Overall art direction

The experience has two visually distinct phases.

### Phase A — Newspaper entrance
A mysterious vintage Christmas newspaper:
- Parchment/cream paper surface.
- Editorial serif typography.
- Dark ink.
- Thin borders and column rules.
- A Christmas masthead.
- Small red and gold editorial accents.
- Stamps, edition marks and decorative stars.
- A newspaper feature panel and carousel.

### Phase B — Main Christmas experience
An elegant Christmas atmosphere:
- Deep forest green as the dominant background.
- Burgundy/Christmas red accents.
- Muted antique gold for highlights.
- Warm cream cards and readable text surfaces.
- Soft decorative lights, stars and snowfall.
- Gentle festive atmosphere without visual clutter.

The transition between phases should feel intentional and cinematic.

## 3.2 Palette

Create central CSS variables. Suggested variable names:

```css
:root {
  --color-forest: /* deep forest green */;
  --color-forest-deep: /* darker forest green */;
  --color-red: /* Christmas red */;
  --color-burgundy: /* muted burgundy */;
  --color-gold: /* antique gold */;
  --color-gold-soft: /* soft gold highlight */;
  --color-parchment: /* warm paper */;
  --color-cream: /* light cream */;
  --color-ink: /* readable dark ink */;
  --color-ink-muted: /* secondary ink */;
  --color-snow: /* snow white */;
  --color-success: /* success state */;
  --color-error: /* error state */;
}
```

Choose final hex values that work together and meet contrast requirements. Do not make every component gold or use intense red/green on every surface.

## 3.3 Typography

Use a restrained type system:
- Editorial serif for the newspaper masthead and major headings.
- Highly readable body font for paragraphs.
- Handwritten/script font only for short card details, signatures or small accents.
- Small-cap or monospaced styling for edition labels, dates and tiny metadata.

Font placeholders:
- `[FONT_NEWSPAPER_SERIF_FILENAME]`
- `[FONT_BODY_FILENAME]`
- `[FONT_HANDWRITTEN_FILENAME]`

Provide fallback system fonts so missing font files never break the page.

## 3.4 Texture, illustration and decoration

Use restrained:
- Paper grain.
- Fine borders and dividers.
- Christmas postage stamps.
- Small stars and ornaments.
- Snowflakes.
- Festive line illustrations.
- Soft light accents.

CSS and lightweight SVG are preferred for simple decorations. Do not generate large numbers of image assets or oversized backgrounds for details that CSS can handle.

## 3.5 Motion language

Use motion purposefully:
- Short control feedback.
- Smooth scroll transitions.
- Controlled carousel movement.
- Gentle snowfall.
- A clear reveal sequence.
- Envelope opening animation.
- Lightbox fade/scale transitions.
- A playful time-capsule sealing/digging animation.

Avoid constant motion on every element. Respect `prefers-reduced-motion` and provide static/fade alternatives while keeping all information and controls available.

---

# 4. COMPLETE PAGE MAP — TOP TO BOTTOM

The rendered document should have the following high-level order. The existing implementation may choose more suitable wrapper elements, but all sections and states must exist.

```text
DOCUMENT
│
├── GLOBAL LAYERS
│   ├── Snowfall layer (decorative, non-interactive)
│   ├── Toast/status region (accessible announcements)
│   ├── Modal/lightbox root
│   └── Audio control (only when audio is available/initialised)
│
├── ENTRANCE: CHRISTMAS NEWSPAPER
│   ├── Newspaper masthead
│   ├── Edition/date metadata
│   ├── Main headline / feature story
│   ├── Secondary fictional headlines
│   ├── Christmas carousel
│   ├── Decorative stamps and small Easter eggs
│   ├── Christmas countdown
│   └── Prominent passcode verification panel
│
├── CINEMATIC REVEAL
│   ├── Fade/darken transition
│   ├── 3–2–1 countdown
│   ├── Bell effects (optional assets)
│   └── Golden light transition
│
└── MAIN CHRISTMAS EXPERIENCE
    ├── Header / navigation
    ├── HOME / hero
    ├── THE CARD / envelope and greeting
    ├── THE GALLERY / 4–6 supplied photos
    ├── A LITTLE SURPRISE
    │   ├── Surprise button / gift reveal
    │   ├── Random Christmas message generator
    │   ├── Hidden interactions
    │   └── Optional owner-supplied video/content
    ├── SHARED PHOTO
    │   ├── Optional explanation and consent
    │   ├── Photo picker / camera capture
    │   ├── Preview and confirmation
    │   ├── One-time upload state
    │   └── Existing-photo display state
    ├── CHRISTMAS TIME CAPSULE
    │   ├── Message form
    │   ├── Cartoon capsule / sealing interaction
    │   ├── Digging/placing animation
    │   └── Saved confirmation
    ├── FINAL MESSAGE
    └── FOOTER
```

The entrance is shown initially. The reveal and main experience are hidden/inactive until the server confirms the passcode and the reveal sequence completes.

---

# 5. GLOBAL COMPONENTS AND INTERACTION PATTERNS

Build these reusable components/patterns consistently:

1. **Primary button** — main action, clear hover/focus/pressed/disabled/loading states.
2. **Secondary button** — supporting action.
3. **Section heading** — title, optional eyebrow label and divider.
4. **Decorative divider** — thin line, ornament or small star.
5. **Newspaper headline** — editorial headline with metadata.
6. **Carousel slide** — headline/content with stable slide dimensions.
7. **Carousel controls** — previous, next and indicators.
8. **Countdown unit** — number and label.
9. **Form field** — label, input, helper text and error state.
10. **Status/toast message** — success, information and error.
11. **Navigation link** — active and focus states.
12. **Envelope/card** — closed, opening and open states.
13. **Photo tile/Polaroid** — image, optional caption and open action.
14. **Lightbox** — image, previous/next, close and keyboard handling.
15. **Surprise panel** — hidden/revealed states.
16. **Upload panel** — choose, preview, submit, progress and result states.
17. **Time-capsule form** — input, validation and saved/failed state.
18. **Footer stamp** — small branded closing detail.

Use simple functions and CSS classes. Do not create an elaborate custom component framework.

---

# 6. MODULE A — PROJECT FOUNDATION

Build the site from a clean foundation.

## 6.1 HTML foundation
- One `index.html`.
- Correct document language and metadata.
- Semantic header/main/nav/section/footer landmarks.
- Logical heading hierarchy.
- Stable, descriptive IDs.
- No duplicate IDs.
- No inline JavaScript event handlers.
- Accessible labels.
- Status region for asynchronous feedback.
- Hidden/inactive states implemented accessibly.

## 6.2 CSS foundation
- Global reset/normalisation.
- Central design tokens.
- Mobile-first responsive rules.
- Reusable buttons/forms/cards.
- Clear section spacing.
- Consistent focus styles.
- Reduced-motion styles.
- Print-friendly note/card treatment where practical.
- No horizontal overflow.

## 6.3 JavaScript foundation
- Initialise each feature once.
- Avoid duplicate event listeners.
- Avoid uncontrolled global variables.
- Use clear functions and modules.
- Handle rejected promises.
- Use one central error/status mechanism.
- Avoid creating multiple intervals for the same feature.
- Use event delegation only where it improves clarity.
- Keep backend configuration separate from UI code.

## 6.4 Suggested starting folder structure

Use this structure as the initial proposal. It can be adjusted if there is a clear technical reason, but document the final structure.

```text
<PROJECT_FOLDER>/
├── index.html
├── README.md
├── .gitignore
├── css/
│   ├── main.css
│   ├── newspaper.css
│   ├── countdown.css
│   ├── reveal.css
│   ├── navigation.css
│   ├── card.css
│   ├── gallery.css
│   ├── surprises.css
│   ├── upload.css
│   ├── time-capsule.css
│   └── animations.css
├── js/
│   ├── main.js
│   ├── carousel.js
│   ├── snowfall.js
│   ├── countdown.js
│   ├── verification.js
│   ├── reveal.js
│   ├── audio.js
│   ├── navigation.js
│   ├── card.js
│   ├── gallery.js
│   ├── surprises.js
│   ├── photo-upload.js
│   ├── time-capsule.js
│   └── supabase-client.js
├── assets/
│   ├── images/
│   │   ├── gallery/
│   │   ├── decorations/
│   │   └── backgrounds/
│   ├── audio/
│   ├── fonts/
│   └── icons/
└── supabase/
    ├── config.toml
    ├── functions/
    │   ├── verify-passcode/
    │   │   └── index.ts
    │   ├── submit-shared-photo/
    │   │   └── index.ts
    │   ├── get-shared-photo/
    │   │   └── index.ts
    │   └── submit-time-capsule/
    │       └── index.ts
    └── sql/
        ├── 001_initial_schema.sql
        ├── 002_rls_and_storage_policies.sql
        └── 003_optional_owner_operations.sql
```

Do not create empty files for features that are not yet implemented. The final folder tree should reflect actual files.

## 6.5 Configuration and Git hygiene
- Provide a `.gitignore`.
- Do not commit private environment files.
- Keep public frontend configuration limited to the Supabase URL and anon/public key, which are designed to be public and must still be protected by RLS and Edge Function validation.
- Keep server-only secrets in Supabase Edge Function secrets.
- Never put service-role credentials into the frontend.
- Clearly mark each placeholder.

---

# 7. MODULE B — NEWSPAPER ENTRANCE

## 7.1 First screen

This is the first visual contact after QR scanning. It should immediately communicate mystery and Christmas.

Create a convincing newspaper layout with:
- Large newspaper masthead.
- Fictional publication name, for example a North Pole-themed special edition.
- Edition number and issue label.
- Date.
- Main feature headline.
- Supporting headline columns.
- Fine editorial borders and separators.
- Small Christmas postage stamp/seal.
- A feature illustration/image placeholder.
- A clear path down to carousel, countdown and code input.

Possible fictional headline directions:
- “A Christmas Mystery Has Arrived”
- “A Special Delivery Awaits Its Reader”
- “North Pole Correspondent Reports Festive Activity”
- “One Particular Christmas Message Remains Unopened”

Use original short copy. Do not copy real newspaper branding or claim real information about the visitor.

## 7.2 Newspaper appearance

- Parchment paper texture.
- Editorial serif fonts.
- Dark ink.
- Thin rules and columns.
- Gold and burgundy accents.
- Slightly imperfect print details, kept subtle.
- Strong visual hierarchy.
- Responsive transformation into a compact mobile editorial layout.

The mobile newspaper should preserve its visual identity instead of shrinking a desktop newspaper until text becomes unreadable.

## 7.3 Carousel

Implement an editorial carousel within the newspaper.

Requirements:
- Several fictional Christmas/North Pole slides.
- Automatic progression at a readable pace.
- Manual previous/next controls.
- Indicators showing the active slide.
- Pause on hover and keyboard focus.
- Pause when the browser tab is hidden.
- Touch swipe support on supported touch devices.
- Keyboard-accessible buttons.
- Correct first/last wraparound behaviour.
- No layout jump between slides.
- Reduced-motion alternative.
- No rapid auto-advance that makes content impossible to read.

Use owner-editable slide data in one clear location rather than scattering headline text throughout event handlers.

## 7.4 Snowfall

Use a subtle interactive-looking snowfall effect:
- Variable flake size.
- Variable opacity.
- Variable falling speed.
- Gentle horizontal drift.
- Pointer-events disabled.
- Does not cover or obstruct text.
- Bounded number of particles.
- Pauses or reduces work when the tab is hidden where appropriate.
- Respects `prefers-reduced-motion`.

Use a bounded DOM particle system or canvas if justified. Explain the choice. Avoid hundreds of unnecessary nodes or expensive per-frame work.

## 7.5 Easter eggs and stamp interactions

Include a few small optional interactions:
- Click/tap a decorative star to reveal a tiny festive message.
- A postage stamp can respond with a subtle animation or label.
- One or two hidden messages in decorative details.

Do not make any essential information or navigation dependent on finding these interactions.

---

# 8. MODULE C — COUNTDOWN

## 8.1 Date and time rules

Christmas target:
**25 December 2026 at 00:00:00 in the visitor's local timezone.**

Countdown display:
- Days.
- Hours.
- Minutes.
- Seconds.

Requirements:
- Compute from the visitor's actual local system clock.
- Update once per second.
- Use one managed timer, not repeated timers.
- Clamp values so they never become negative.
- Recalculate when the tab becomes visible again.
- Avoid timer drift where practical.
- Use readable labels and tabular numerals.
- Make the layout responsive.

## 8.2 After the countdown

Do not show negative numbers.

Use these explicit states:
- Before 25 December 2026 local midnight: show countdown.
- On 25 December and 26 December 2026 in the visitor's local date: show a festive Christmas-state message such as “It's Christmas time!” rather than a negative countdown.
- From 27 December 2026 local date onward: show exactly **“Christmas is over... Until next time!”**

Document the boundary and use local date components consistently. Do not mix UTC and local-date comparisons accidentally.

---

# 9. MODULE D — PASSCODE VERIFICATION

## 9.1 Exact passcode

`[SERVER_SIDE_PASSCODE_VALUE — configure only in Supabase secrets]`

This is sensitive configuration for the site gate. It must not appear in frontend HTML, CSS, JavaScript, source maps, browser storage or public configuration.

## 9.2 Visitor interface

Create a prominent code panel on the entrance page. It should feel like a special invitation/verification panel integrated with the newspaper.

Include:
- Clearly labelled passcode field.
- Submit button.
- Enter-key submission.
- Empty-input validation.
- Incorrect-code response.
- Loading indicator.
- Network-error response.
- Disabled submit state while request is in flight.
- Accessible status text.
- No correct-code hint in error messages.
- Input cleared or retained according to a deliberate, documented choice.
- Mobile-friendly field and button.

## 9.3 Server validation

Use a Supabase Edge Function named `verify-passcode` or an equivalent clearly documented name.

The Edge Function must:
- Accept only the intended HTTP method.
- Validate content type and request structure.
- Reject missing, empty or malformed input.
- Read the expected passcode from a server-side secret.
- Compare the input safely.
- Never return the expected passcode.
- Never log the submitted passcode.
- Return simple success/failure responses.
- Use appropriate HTTP status codes.
- Handle unexpected errors without leaking secrets or stack traces.
- Configure CORS for the deployed frontend origin and documented local development origin.

The browser sends the entered code over HTTPS and waits for the function response. Only a successful server response triggers the reveal in the UI.

## 9.4 Access-token consideration

A frontend-only `verified = true` variable is a visual gate, not a security boundary. GitHub Pages assets and source files are public to anyone who obtains their URLs.

If backend features such as shared-photo upload/retrieval must only be available after verification, implement a short-lived, unforgeable verification proof/token issued by the Edge Function and validated by protected Edge Functions. Document its expiration, signing/verification method and limitations. Do not place signing secrets in frontend code.

Do not claim that the passcode gate makes static GitHub Pages assets private. If the owner requires the gallery images themselves to be private, store them in protected storage and serve them after backend authorisation rather than committing them as public static files.

## 9.5 Rate limiting

Do not assume Edge Functions automatically provide rate limiting. If a rate limit is implemented:
- Identify the storage mechanism.
- Explain how the limit is enforced.
- Consider concurrent requests.
- State what identifier is used and its limitations.
- Do not rely on user-agent, screen size or browser fingerprint.
- Do not claim strong abuse prevention from a simple in-memory counter that resets between function invocations.

---

# 10. MODULE E — CINEMATIC 3–2–1 REVEAL

After server-confirmed passcode success:

1. Prevent repeat submissions and duplicate reveal triggers.
2. Fade/darken the newspaper.
3. Present a clean, centred “3”.
4. Transition to “2”.
5. Transition to “1”.
6. Play a bell sound on each count if the audio file exists and playback is allowed.
7. Add a controlled golden-light / warm glow transition.
8. Hide/deactivate the newspaper.
9. Reveal the main Christmas experience.
10. Set the page scroll position to the intended main hero.
11. Ensure navigation and main content are active.
12. Ensure the sequence cannot be triggered twice by double-clicks or duplicate events.

Use timings that are cinematic but not unnecessarily slow. The site must work without sound and when reduced-motion is enabled.

The reveal is a visual experience. Do not treat the animation or a frontend state as authorisation for private backend data.

---

# 11. MODULE F — AUDIO ENGINE

**The owner is still collecting music and sound files. Build the audio system around placeholders. Do not invent filenames, download music or assume assets already exist. The owner will fill in the filenames and provide the files later.**

## 11.1 Audio placeholders

Use these exact placeholder labels until the owner supplies real asset names:

| Purpose | Placeholder |
|---|---|
| Quiet newspaper/entrance background instrumental | `[AUDIO_ENTRANCE_INSTRUMENTAL_FILENAME]` |
| Main Christmas-page background instrumental | `[AUDIO_MAIN_INSTRUMENTAL_FILENAME]` |
| Bell for 3–2–1 verification reveal | `[AUDIO_VERIFICATION_BELL_FILENAME]` |
| Soft click/button effect | `[AUDIO_SOFT_CLICK_FILENAME]` |
| Envelope opening effect | `[AUDIO_ENVELOPE_OPEN_FILENAME]` |
| Gift/surprise interaction effect | `[AUDIO_GIFT_INTERACTION_FILENAME]` |
| Navigation/section interaction effect | `[AUDIO_NAVIGATION_FILENAME]` |
| Optional ambient accent | `[AUDIO_AMBIENT_ACCENT_FILENAME]` |

Keep the filenames in one configuration area. Do not repeat path strings across many scripts.

## 11.2 Audio behaviour

- Entrance instrumental is quiet.
- Main instrumental is slightly louder after the reveal.
- Crossfade or transition smoothly between the entrance and main tracks.
- Provide a persistent mute/unmute control.
- Provide a volume control.
- Show the current mute state accessibly.
- Short sound effects should not overlap uncontrollably.
- Avoid duplicate playback from repeated events.
- Do not allow an interaction sound to interrupt the main instrumental.
- Handle missing or unsupported audio files gracefully.
- Audio failure must never block the website.
- Do not force audio on visitors.
- Do not assume autoplay is allowed.

## 11.3 Browser autoplay restrictions

Most browsers restrict audio playback before user interaction. Design the experience accordingly:
- Initialise audio only when needed.
- Start playback after a user gesture such as pressing submit or activating an audio control.
- Handle rejected `play()` promises.
- Display a subtle instruction/control if audio has not started.
- Never repeatedly retry in a way that annoys the visitor.

## 11.4 Sound-reactive interactions

The page may visually react to its own sound events:
- A small ornament pulses.
- A button gives a subtle glow.
- A star briefly brightens.
- A small visual accent animates when an SFX plays.

This is reaction to the website's own playback events. Do not request microphone permission, record ambient sound or analyse the visitor's environment.

---

# 12. MODULE G — MAIN EXPERIENCE, NAVIGATION AND HOME

## 12.1 Page architecture

After reveal, display a single-page scrolling experience with these main destinations:
- Home.
- The Card.
- The Gallery.
- A Little Surprise.
- Final Message.

The shared-photo and time-capsule features may be nested within “A Little Surprise” or placed in clearly labelled adjacent sections. Keep navigation compact and comprehensible.

## 12.2 Navigation

Requirements:
- Sticky or fixed navigation where suitable.
- Smooth section scrolling.
- Current-section indication.
- Mobile menu.
- Keyboard operation.
- Touch-friendly target sizes.
- Close mobile menu after selection.
- Do not cover content with a permanently open mobile menu.
- Respect reduced motion.
- Maintain correct scroll offset beneath sticky navigation.

## 12.3 Home / hero

Create a festive main-page hero:
- Clear Christmas greeting.
- Short introductory copy.
- Elegant Christmas decoration.
- Small visual invitation to open the card or explore the sections.
- Dark forest-green / burgundy / gold / cream identity.
- Gentle movement, not visual clutter.

Use text placeholders where personal copy is not yet supplied:
- `[HOME_GREETING_TEXT]`
- `[HOME_INTRO_TEXT]`

Do not invent personal stories or imply knowledge the owner has not provided.

---

# 13. MODULE H — GREETING ENVELOPE AND CARD

Create a visual envelope that the visitor can open.

## 13.1 Interaction states

1. Closed envelope visible.
2. Visitor taps/clicks the envelope or clear open button.
3. Envelope flap opens.
4. Greeting card moves/reveals.
5. Card displays “Merry Christmas!”
6. Personal note text becomes readable.
7. Visitor can close or return to the closed state if suitable.

The interaction should be smooth, simple and understandable. Do not make the text inaccessible to keyboard or screen-reader users.

## 13.2 Content placeholders

- Main greeting: `Merry Christmas!`
- Personal note: `[PERSONAL_NOTE_TEXT_TO_BE_SUPPLIED_BY_OWNER]`
- Optional signature: `[SIGNATURE_TEXT_TO_BE_SUPPLIED_BY_OWNER]`

The owner may also print the same note physically. The digital note must use the owner's approved wording exactly. Do not rewrite or embellish the personal note without permission.

Use a handwritten font only for limited decorative text. Main note body copy must remain easy to read.

Provide a reduced-motion version of the envelope interaction.

---

# 14. MODULE I — PHOTO GALLERY

The owner will supply 4–6 real photographs for the recipient. Do not generate substitute photographs or invent details.

## 14.1 Photo placeholders

- `[GALLERY_PHOTO_01_FILENAME]`
- `[GALLERY_PHOTO_02_FILENAME]`
- `[GALLERY_PHOTO_03_FILENAME]`
- `[GALLERY_PHOTO_04_FILENAME]`
- `[GALLERY_PHOTO_05_FILENAME]`
- `[GALLERY_PHOTO_06_FILENAME]`

Each photo may have:
- `[GALLERY_PHOTO_01_ALT_TEXT]`
- `[GALLERY_PHOTO_01_CAPTION]`
- and corresponding fields for the remaining images.

Do not invent captions. Use neutral placeholder text until the owner supplies them.

## 14.2 Visual treatment

Use a Polaroid / scrapbook-inspired layout:
- Light cream photo cards.
- Very subtle individual rotation variation.
- Gentle shadows.
- Small tape/sticker details where suitable.
- Responsive grid/collage.
- No clutter that makes images difficult to view.

## 14.3 Interaction

- Hover/tap visual feedback.
- Click/tap opens a lightbox/fullscreen viewer.
- Previous/next controls.
- Close button.
- Escape-key close.
- Keyboard navigation.
- Touch-friendly navigation.
- Proper focus handling.
- Alt text for every image.
- Preserve natural aspect ratios.
- Do not stretch/crop unexpectedly.
- Lazy-load non-critical images.

## 14.4 Privacy note

Images committed to a public GitHub Pages repository are publicly retrievable by URL. Hiding them behind the passcode screen does not make them private. Explain this clearly to the owner.

If private access is required, use private Supabase Storage and a server-side authorised retrieval flow. Do not silently publish personal photos as public assets.

---

# 15. MODULE J — A LITTLE SURPRISE

Build a small collection of optional, friendly interactions.

## 15.1 Random Christmas message generator

A button displays one message from a curated set of short, friendly, festive messages.

Requirements:
- Keep messages wholesome and light.
- Avoid romantic wording.
- Avoid personal claims.
- Avoid showing the exact same message repeatedly when possible.
- Accessible output region.
- Optional subtle sound effect.
- No network call required.

Messages should be stored in one easy-to-edit JavaScript data array.

## 15.2 Gift / surprise reveal

A gift or surprise button opens a prepared content area with a simple reveal animation.

Content placeholder:
- `[BONUS_SURPRISE_CONTENT]`

Optional video:
- `[BONUS_VIDEO_FILENAME_OR_URL]`

Do not invent a video or assume one has been supplied. If no video is present, the section should display a sensible static fallback rather than a broken player.

## 15.3 Hidden interactions

Include a few optional Easter eggs:
- Clickable stars.
- A small hidden note.
- A subtle stamp response.
- One or two unexpected festive details.

They must be optional and must not block navigation or main content.

---

# 16. MODULE K — OPTIONAL SHARED PHOTO SUBMISSION

The planned experience includes an optional photo submission, potentially allowing the recipient to add a photo of both people. No shared photo currently exists, so this is a chance to add one if the recipient chooses.

This feature must be optional, respectful and clear. Never pressure the recipient to submit a photo.

## 16.1 Visitor-facing copy and consent

Explain:
- Submitting a photo is optional.
- What the photo will be used for on the website.
- Whether it will be viewable by anyone who can access the site.
- That the project accepts one successful photo submission.
- How the owner can remove it.

Use a placeholder for final wording:
`[SHARED_PHOTO_PRIVACY_AND_CONSENT_COPY]`

Do not claim the photo is private unless the actual backend access policy makes it private.

## 16.2 Visitor flow

1. Visitor reads the explanation.
2. Visitor chooses a photo file or uses a supported device camera.
3. A local preview is displayed.
4. Visitor can cancel/change the selection before submitting.
5. Visitor explicitly confirms upload.
6. File validation occurs.
7. Upload request begins.
8. Display progress/loading state.
9. Display success or useful error.
10. If another submission already exists, display the existing accepted photo according to the access policy.
11. On later visits/devices, show the accepted photo if the visitor is authorised to view it.

The camera option should use a standard file input with `accept="image/*"` and `capture` where supported. Do not promise that every browser will offer a camera interface.

## 16.3 Validation

- Allow only approved image formats (JPEG, PNG and WebP are reasonable defaults).
- Enforce a clear maximum file size stored in one configuration constant.
- Validate claimed MIME type and inspect file signature where practical.
- Do not trust a client-provided filename.
- Generate a safe server-side object name.
- Reject unsupported or malformed files.
- Provide clear feedback.
- Do not upload before explicit confirmation.

## 16.4 One-time rule: database enforced

The “one accepted photo” rule must be enforced by PostgreSQL/backend logic, not just by hiding the upload button.

Use a valid singleton-row design, for example:
- A fixed singleton ID as primary key.
- A `CHECK` constraint restricting the key to the one allowed value.
- One row representing the accepted shared-photo submission.
- Appropriate constraints on object path and metadata.

Do not use invalid SQL such as `UNIQUE (true)`.

Review every SQL script for PostgreSQL correctness before providing it.

## 16.5 Upload sequence and race handling

Supabase Storage and PostgreSQL are separate services. Do not claim a database transaction automatically rolls back a Storage upload.

Use a safe, documented process:
1. Verify the request and the short-lived authorisation proof.
2. Validate file type and size server-side.
3. Check if an accepted photo already exists.
4. Upload to a private Storage bucket using a generated object path.
5. Insert the singleton metadata row.
6. If the insert loses a race due to another accepted submission, attempt to delete the losing object.
7. Return the already accepted submission where the caller is authorised to view it.
8. Handle failed cleanup explicitly. Do not hide orphaned-object risk.
9. Provide an owner cleanup/reconciliation procedure.

The database constraint is the final authority when requests arrive concurrently.

## 16.6 Retrieval and signed URLs

- Keep the bucket private unless the owner explicitly chooses otherwise.
- Store the object path and metadata in PostgreSQL.
- Do not store an expiring signed URL as a permanent database field.
- Generate a fresh signed URL when the photo is requested.
- Regenerate when a URL expires.
- Require the appropriate verification proof/authentication for retrieval.
- Do not expose storage service credentials to the browser.

## 16.7 Cross-device and identity limitations

A public unauthenticated website cannot reliably identify the same visitor across different devices just from localStorage or a browser session.

Do not use device fingerprinting.

If strict identity or submission permission is needed, use a secure one-time token or an authentication method. Explain how the owner provisions it and what it does. The global database singleton prevents multiple accepted submissions, but it does not establish the real-world identity of the submitter.

The owner must understand that anyone with the passcode or an authorised token may be able to attempt the action.

## 16.8 Deletion

Storage deletion and PostgreSQL deletion are separate actions.

Document an owner-controlled deletion procedure:
1. Read the accepted record and object path.
2. Delete the object from private Storage using an authorised server-side action.
3. Confirm the object deletion result.
4. Delete the corresponding database row.
5. Handle partial failure and retry safely.

Do not imply that SQL `DELETE` alone removes the Storage object.

---

# 17. MODULE L — CHRISTMAS TIME CAPSULE

## 17.1 Concept

A visitor can write a short message for the coming year and seal it in a playful Christmas time capsule.

The animation can feel cartoonish and charming:
- A capsule/container appears.
- The message is placed inside.
- A small sealing animation plays.
- The capsule is visually buried/placed.
- A digging/placing animation may show the capsule being secured.
- A confirmation message appears.

The animation should remain optional and respect reduced-motion settings.

## 17.2 Form

Include:
- Clearly labelled text area.
- Sensible character limit.
- Remaining-character indicator.
- Submit/seal button.
- Loading state.
- Error state.
- Success state.
- No unnecessary personal-information fields.

Do not ask for address, phone number, school details or other sensitive information.

## 17.3 Persistence

Persist the message in Supabase if the cross-device/persistent time-capsule feature is enabled.

Possible minimal data:
- Generated record ID.
- Message text.
- Created timestamp.
- Optional status/metadata only if genuinely needed.

Use RLS and/or an Edge Function to control insertion and retrieval.

Do not store only in localStorage if the experience is supposed to persist across devices.

## 17.4 Retrieval date

No final reveal date has been supplied. Do not invent one.

Use placeholder:
`[TIME_CAPSULE_REVEAL_DATE_OR_POLICY]`

Until the owner chooses a retrieval policy, the interface may simply confirm that the message has been sealed. Do not claim that an automated future reminder or reveal will occur unless that system is actually implemented.

---

# 18. MODULE M — FINAL MESSAGE AND FOOTER

## 18.1 Final message

Create a warm, simple closing section.

Text placeholder:
`[FINAL_MESSAGE_TEXT_TO_BE_SUPPLIED_BY_OWNER]`

Keep it friendly, celebratory and low-pressure. Do not add invented personal details.

## 18.2 Footer

Include:
- Small Christmas postage-stamp or North Pole dispatch identity.
- A brief closing line.
- Optional small date/edition detail.
- No unnecessary personal information.
- No links to private accounts or contact information unless the owner supplies and explicitly wants them.

The footer should feel like the final page of a small Christmas keepsake.

---

# 19. AUDIO, IMAGE AND PERSONAL-CONTENT REGISTER

All assets must be easy to replace without editing many code files.

## 19.1 Audio placeholders

```text
[AUDIO_ENTRANCE_INSTRUMENTAL_FILENAME]
[AUDIO_MAIN_INSTRUMENTAL_FILENAME]
[AUDIO_VERIFICATION_BELL_FILENAME]
[AUDIO_SOFT_CLICK_FILENAME]
[AUDIO_ENVELOPE_OPEN_FILENAME]
[AUDIO_GIFT_INTERACTION_FILENAME]
[AUDIO_NAVIGATION_FILENAME]
[AUDIO_AMBIENT_ACCENT_FILENAME]
```

The owner will supply actual names/files later. Keep the audio paths centralised in one configuration section.

## 19.2 Image placeholders

```text
[NEWSPAPER_FEATURE_IMAGE_FILENAME]
[GALLERY_PHOTO_01_FILENAME]
[GALLERY_PHOTO_02_FILENAME]
[GALLERY_PHOTO_03_FILENAME]
[GALLERY_PHOTO_04_FILENAME]
[GALLERY_PHOTO_05_FILENAME]
[GALLERY_PHOTO_06_FILENAME]
[BONUS_IMAGE_FILENAME]
```

## 19.3 Font placeholders

```text
[FONT_NEWSPAPER_SERIF_FILENAME]
[FONT_BODY_FILENAME]
[FONT_HANDWRITTEN_FILENAME]
```

## 19.4 Personal text placeholders

```text
[HOME_GREETING_TEXT]
[HOME_INTRO_TEXT]
[PERSONAL_NOTE_TEXT_TO_BE_SUPPLIED_BY_OWNER]
[SIGNATURE_TEXT_TO_BE_SUPPLIED_BY_OWNER]
[GALLERY_PHOTO_01_ALT_TEXT]
[GALLERY_PHOTO_01_CAPTION]
[GALLERY_PHOTO_02_ALT_TEXT]
[GALLERY_PHOTO_02_CAPTION]
[GALLERY_PHOTO_03_ALT_TEXT]
[GALLERY_PHOTO_03_CAPTION]
[GALLERY_PHOTO_04_ALT_TEXT]
[GALLERY_PHOTO_04_CAPTION]
[GALLERY_PHOTO_05_ALT_TEXT]
[GALLERY_PHOTO_05_CAPTION]
[GALLERY_PHOTO_06_ALT_TEXT]
[GALLERY_PHOTO_06_CAPTION]
[SHARED_PHOTO_PRIVACY_AND_CONSENT_COPY]
[BONUS_SURPRISE_CONTENT]
[BONUS_VIDEO_FILENAME_OR_URL]
[TIME_CAPSULE_REVEAL_DATE_OR_POLICY]
[FINAL_MESSAGE_TEXT_TO_BE_SUPPLIED_BY_OWNER]
```

Do not replace placeholders with invented content. Make them easy for the owner to find and edit.

---

# 20. SUPABASE DATABASE AND SECURITY DESIGN

## 20.1 Required backend responsibilities

At minimum, the design may need:
- One singleton record for the accepted shared photo.
- A table for time-capsule messages.
- Storage bucket for shared photo files.
- Edge Function(s) for passcode validation.
- Edge Function(s) for upload and retrieval coordination.
- Edge Function for time-capsule submissions if direct RLS-protected insertion is not suitable.

Only create tables and functions that the implemented features actually need. Keep the schema minimal.

## 20.2 SQL deliverables

Provide complete SQL files, for example:
- `001_initial_schema.sql`
- `002_rls_and_storage_policies.sql`
- `003_optional_owner_operations.sql`

For each file explain:
- Purpose.
- Prerequisites.
- Exact execution order.
- Expected result.
- Whether it is safe to rerun.
- Any manual Dashboard step required before/after it.

The owner will execute the SQL manually:

**Supabase Dashboard → SQL Editor → New Query → paste the complete file contents → review → Run.**

Do not claim that the SQL has been executed.

## 20.3 RLS

- Enable RLS on tables exposed through the Supabase API.
- Use least-privilege policies.
- Do not give anonymous clients broad table read/write access.
- Prefer Edge Functions for privileged operations.
- Do not place service-role credentials in browser files.
- Explain any table that is intentionally public and why.

## 20.4 Edge Functions

Provide full source code, not pseudocode, for each required function.

For every function document:
- Request method.
- Request body schema.
- Authentication/verification requirements.
- Response schema.
- HTTP status codes.
- CORS behaviour.
- Required secrets.
- Failure behaviour.
- Exact deployment command.

Use placeholders for:
- `[SUPABASE_PROJECT_URL]`
- `[SUPABASE_ANON_PUBLIC_KEY]`
- `[SUPABASE_FUNCTION_ENDPOINT]`
- `[SUPABASE_STORAGE_BUCKET_NAME]`
- `[SUPABASE_ALLOWED_FRONTEND_ORIGIN]`
- `[SERVER_SIDE_PASSCODE_SECRET]`
- Any additional server-only signing secret if genuinely required.

Never invent their values.

## 20.5 Rate limiting and abuse considerations

If rate limiting is implemented, specify a real server-side storage and enforcement method. Do not use in-memory counters as if they were durable across serverless invocations. State limitations, including the fact that IP-based controls are imperfect and may affect shared networks.

Do not claim complete abuse prevention unless the system actually supports it.

---

# 21. RESPONSIVE DESIGN AND DEVICE SUPPORT

The design must work across phone, tablet and desktop.

Use these viewport widths as a review matrix:
- 320px
- 360px
- 375px
- 390px
- 430px
- 768px
- 1024px
- 1366px
- 1920px

At each width check:
- No horizontal overflow.
- No clipped text.
- No overlapping elements.
- Readable typography and line lengths.
- Touch-friendly controls.
- Countdown fits.
- Carousel controls remain usable.
- Newspaper layout remains legible.
- Navigation adapts cleanly.
- Envelope/card remains understandable.
- Gallery becomes an appropriate compact grid.
- Lightbox fits the screen.
- Upload form remains usable.
- Time-capsule form remains usable.
- Footer does not overflow.

Use responsive layout changes, not just scaled-down desktop dimensions.

Do not claim actual device testing unless a real device was used. Browser responsive emulation is not the same as physical-device verification.

---

# 22. ACCESSIBILITY AND USER EXPERIENCE

Required:
- Semantic HTML.
- Logical heading structure.
- Keyboard-accessible interactive elements.
- Visible focus indicators.
- Labels for form inputs.
- Helpful error text.
- `aria-live` for async status feedback where appropriate.
- Meaningful alt text.
- Escape closes lightbox/modal.
- Focus is managed when modal opens and closes.
- Colour is not the only way to communicate status.
- Adequate contrast.
- Reduced-motion support.
- Buttons have clear labels.
- Audio controls announce mute/unmute state.
- No flashing effects.
- Do not trap keyboard users.

---

# 23. ERROR HANDLING AND RELIABILITY

Plan for:
- No network connection.
- Supabase function unavailable.
- Wrong passcode.
- Empty passcode.
- Missing audio.
- Audio playback blocked by browser.
- Missing image asset.
- Unsupported image format.
- File too large.
- Photo already submitted.
- Concurrent upload attempt.
- Upload succeeds but database insert fails.
- Database insert loses a race.
- Cleanup of losing uploaded object fails.
- Signed URL expires.
- Time-capsule submission fails.
- User refreshes during a transition.
- Browser tab becomes hidden.
- Reduced-motion preference is enabled.

Never leave a permanent loading spinner after failure. Provide a recoverable state and clear message.

Do not use fake success responses when Supabase has not been configured.

---

# 24. README AND OWNER INSTRUCTIONS

The final README must include:
1. Project overview.
2. Technology stack.
3. Folder structure.
4. Local preview instructions that do not require Python.
5. Where to place images, fonts and audio.
6. How to update the asset placeholders.
7. Supabase setup.
8. SQL execution order.
9. Storage bucket configuration.
10. Edge Function secrets.
11. Edge Function deployment.
12. GitHub repository setup.
13. GitHub Pages setup.
14. QR code creation using a non-Python method.
15. Testing checklist.
16. Known limitations.
17. Privacy and deletion instructions.

For local preview, use a normal editor preview or a simple static development server that does not require Python. If suggesting an editor extension or command-line tool, identify it and explain setup.

---

# 25. GITHUB PAGES AND QR DEPLOYMENT

## 25.1 GitHub Pages

The frontend is static. GitHub Pages does not run a traditional backend server.

Document:
- Creating the repository.
- Adding the project files.
- Committing and pushing.
- Enabling GitHub Pages.
- Selecting the correct branch/folder.
- Finding the published URL.
- Configuring the deployed origin in Supabase CORS.
- Handling repository subpaths in asset URLs.
- Testing every asset path after deployment.

Prefer relative paths that work under a GitHub Pages project subpath. Do not assume the site is hosted at the root domain.

## 25.2 QR code

The owner will generate the QR code after the deployed URL is verified.

Provide instructions using a reputable external QR-code generator or a non-Python method. Do not create a Python QR-generation script. Explain that the QR must encode the final deployed URL, not a local `file://` path or localhost URL.

Test the QR with a phone after deployment. Do not claim the QR works until scanned and verified.

---

# 26. IMPLEMENTATION PLAN — BATCHES OF TWO

Implement in manageable batches. Two modules per batch is the standard pace. A third module is acceptable only when tightly coupled and necessary to finish a coherent feature.

## Batch 1 — Foundation + Newspaper
- Project foundation.
- Design tokens and global layout.
- Newspaper entrance.
- Carousel.
- Snowfall.
- Decorative stamp/Easter egg interactions.

## Batch 2 — Countdown + Passcode
- Local-time countdown.
- Post-Christmas states.
- Verification form.
- Supabase Edge Function for passcode checking.
- Secure response handling.

## Batch 3 — Reveal + Audio
- Cinematic 3–2–1 reveal.
- Central audio manager.
- Placeholder asset configuration.
- Mute/volume controls.
- Sound effects and visual response to the site's own sound events.

## Batch 4 — Main Page + Card
- Main hero.
- Navigation.
- Single-page scrolling structure.
- Envelope and greeting card.
- Personal text placeholders.

## Batch 5 — Gallery + Surprises
- 4–6 photo gallery.
- Polaroid design.
- Lightbox.
- Random message generator.
- Surprise/gift reveal.
- Hidden interactions.
- Optional video placeholder.

## Batch 6 — Shared Photo + Time Capsule
- Optional shared-photo UI.
- Secure one-time photo submission.
- Private storage/retrieval.
- Time-capsule form and animation.
- Supabase tables and policies required by these features.

## Batch 7 — Integration + Deployment
- Full integration review.
- Responsive checks.
- Accessibility review.
- Functional test plan.
- Supabase deployment instructions.
- GitHub Pages instructions.
- QR-generation instructions.
- Final README and handoff.

The owner may direct a different grouping. Do not continue into another batch without their review and instruction.

---

# 27. REQUIRED DELIVERABLES FOR EVERY BATCH

For each batch, provide:

1. A short summary of what will be implemented.
2. A list of files created and modified.
3. Exact path for every file.
4. Complete file contents for new files and any file being replaced.
5. Exact, targeted instructions for small edits to existing files.
6. Explanation of how each feature connects to the rest of the site.
7. Required owner-supplied placeholders/assets.
8. SQL files in complete executable form where required.
9. Edge Function source where required.
10. Manual configuration instructions.
11. Code review findings and corrections.
12. A test checklist.
13. A completion report with honest status labels.

Never say “paste this somewhere.” Identify the exact file and exact location.

Do not omit HTML/CSS/JS dependencies needed for a feature to work.

---

# 28. TESTING STATUS — BE PRECISE

Distinguish these states:

- **Generated:** code has been written.
- **Reviewed:** code has been inspected.
- **Syntax-checked:** syntax has been checked by an actual tool.
- **Integrated:** files and functions are connected.
- **Locally tested:** the feature was actually run locally.
- **Backend tested:** the deployed/configured Supabase service was actually exercised.
- **Deployed:** the code was actually deployed.
- **Verified on mobile:** a real mobile device/browser was used.
- **Verified on desktop:** a real desktop browser was used.

If the AI cannot perform a test, mark it **Not tested — owner verification required**. Never claim that a browser/device, Supabase project, SQL script, Edge Function or GitHub Pages deployment was tested when it was not.

---

# 29. FINAL DEFINITION OF DONE

The website is complete only when all of the following are true:

- Newspaper entrance is polished and functional.
- Carousel works automatically and manually.
- Snowfall works without blocking interaction or harming performance.
- Decorative Easter eggs work.
- Countdown handles all defined date states.
- Passcode is verified server-side.
- Correct code triggers the reveal.
- Reveal works with and without audio.
- Main page is a single-page scrolling experience.
- Navigation works on mobile and desktop.
- Greeting envelope/card opens accessibly.
- Owner-supplied note is displayed accurately.
- 4–6 owner-supplied photos display in the gallery.
- Lightbox works with keyboard and touch.
- Surprise generator and bonus reveal work.
- Optional video fallback works.
- Audio engine works once owner supplies files and does not break the site if files are missing.
- Shared photo can be optionally submitted.
- One-time submission is enforced by backend/database constraints.
- Shared photo can be retrieved across devices under the stated access policy.
- Storage/DB race and cleanup cases are handled.
- Time-capsule message can be submitted and persisted.
- Responsive layout has been reviewed at all target widths.
- Accessibility and reduced-motion requirements are checked.
- Supabase setup and security are documented.
- GitHub Pages deployment instructions are complete.
- QR code points to the final deployed website and has been physically scanned and verified by the owner.

**Do not mark the project complete just because all files have been generated.**

---

# 30. OWNER-SUPPLIED VALUES CHECKLIST

These are intentionally left blank until the owner supplies them:

| Item | Value |
|---|---|
| Project folder/repository name | `[PROJECT_FOLDER_NAME]` |
| Newspaper masthead title | `[NEWSPAPER_TITLE]` |
| Entrance instrumental filename | `[AUDIO_ENTRANCE_INSTRUMENTAL_FILENAME]` |
| Main instrumental filename | `[AUDIO_MAIN_INSTRUMENTAL_FILENAME]` |
| Verification bell filename | `[AUDIO_VERIFICATION_BELL_FILENAME]` |
| Soft click filename | `[AUDIO_SOFT_CLICK_FILENAME]` |
| Envelope sound filename | `[AUDIO_ENVELOPE_OPEN_FILENAME]` |
| Gift sound filename | `[AUDIO_GIFT_INTERACTION_FILENAME]` |
| Navigation sound filename | `[AUDIO_NAVIGATION_FILENAME]` |
| Ambient sound filename | `[AUDIO_AMBIENT_ACCENT_FILENAME]` |
| Newspaper feature image | `[NEWSPAPER_FEATURE_IMAGE_FILENAME]` |
| Gallery photos (4–6) | `[GALLERY_PHOTO_01_FILENAME]` through `[GALLERY_PHOTO_06_FILENAME]` |
| Gallery captions | `[GALLERY_CAPTIONS]` |
| Personal note | `[PERSONAL_NOTE_TEXT_TO_BE_SUPPLIED_BY_OWNER]` |
| Signature | `[SIGNATURE_TEXT_TO_BE_SUPPLIED_BY_OWNER]` |
| Bonus surprise | `[BONUS_SURPRISE_CONTENT]` |
| Optional bonus video | `[BONUS_VIDEO_FILENAME_OR_URL]` |
| Final message | `[FINAL_MESSAGE_TEXT_TO_BE_SUPPLIED_BY_OWNER]` |
| Supabase project URL | `[SUPABASE_PROJECT_URL]` |
| Supabase anon/public key | `[SUPABASE_ANON_PUBLIC_KEY]` |
| Storage bucket | `[SUPABASE_STORAGE_BUCKET_NAME]` |
| Allowed frontend origin | `[SUPABASE_ALLOWED_FRONTEND_ORIGIN]` |
| Server-side passcode secret | `[SERVER_SIDE_PASSCODE_SECRET]` |

Do not ask for all these values at the start. Use placeholders and continue building. Ask for each missing asset only when the relevant implementation genuinely needs it.

---

**END OF MASTER BLUEPRINT — OPERATION CHRISTMAS**
