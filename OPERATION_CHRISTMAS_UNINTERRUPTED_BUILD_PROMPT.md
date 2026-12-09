# OPERATION CHRISTMAS — UNINTERRUPTED FULL-BUILD EXECUTION PROMPT

## IMPORTANT: THIS MESSAGE AUTHORIZES THE FULL IMPLEMENTATION

I am going to be away and will not be able to reply to questions or approve each stage.

**Treat this message as my approval to begin immediately and continue implementing the entire Operation Christmas website from beginning to end.**

Do not ask me to confirm Batch 1.
Do not ask me to confirm Batch 2.
Do not stop after completing a batch to ask whether you should continue.
Do not ask me to reply before moving to the next module.
Do not send unnecessary progress messages that require a response.
Do not pause because I have not replied.

**Continue autonomously through every batch in the blueprint, integrate the complete website, review the code, run all safe local checks available, and produce the final handoff.**

I authorise you to create and modify the project files in the current project workspace as necessary to implement the blueprint. I do not authorise you to execute SQL against my Supabase project, deploy functions, publish the site, push changes to a public repository, change account settings, or perform other external/irreversible actions. Generate the complete code and exact instructions for those steps so I can perform them myself.

---

# 1. REQUIRED READING — DO NOT SKIP

Read both project documents completely:

1. `OPERATION_CHRISTMAS_BLUEPRINT.md`
2. `OPERATION_CHRISTMAS_MASTER_PROMPT.md`

The **blueprint is the source of truth** for the complete product, features, visual direction, architecture, security, accessibility, responsive requirements, tests and deployment instructions.

The master prompt explains how to implement it.

Follow both documents throughout the entire task. Do not replace their requirements with a smaller interpretation or a generic template.

If you cannot access either file, report that exact access problem. Do not pretend you read it.

---

# 2. GREENFIELD BUILD — START FROM THE BEGINNING

Treat this as a fresh implementation, not as continuation of a completed Module 1.

Inspect the entire current workspace before changing anything. Identify:
- Existing HTML, CSS and JavaScript.
- Existing design tokens and reusable styles.
- Existing images, fonts, audio and other owner-supplied assets.
- Existing SQL and Supabase files.
- Existing README and configuration.
- Broken references, invalid syntax and incomplete code.

Existing partial implementation is not authoritative. Reuse a file or component only after verifying that it matches the blueprint and works. Rebuild flawed or incomplete source where necessary.

Preserve owner-supplied assets and useful documentation. Do not delete photographs, audio, fonts, personal text, credentials, or other user data. Do not overwrite user-supplied assets. If a source file must be replaced, inspect it first and preserve any useful content.

You may create, modify and reorganise project source files in the current workspace to complete the implementation. Keep the project structure coherent and document the final structure.

---

# 3. DO NOT WAIT FOR ME — USE PLACEHOLDERS AND KEEP GOING

The following items may not yet be available:
- Music and sound effects.
- Gallery photographs.
- Newspaper feature image.
- Fonts.
- Personal note.
- Gallery captions.
- Bonus surprise content or video.
- Supabase project URL and public anon key.
- Supabase server-side secrets.
- Final GitHub Pages URL.

**Their absence is not a reason to stop coding.**

Use the exact descriptive placeholders from the blueprint. Centralise asset paths and configurable text so I can fill them in later.

For audio, retain placeholders such as:
- `[AUDIO_ENTRANCE_INSTRUMENTAL_FILENAME]`
- `[AUDIO_MAIN_INSTRUMENTAL_FILENAME]`
- `[AUDIO_VERIFICATION_BELL_FILENAME]`
- `[AUDIO_SOFT_CLICK_FILENAME]`
- `[AUDIO_ENVELOPE_OPEN_FILENAME]`
- `[AUDIO_GIFT_INTERACTION_FILENAME]`
- `[AUDIO_NAVIGATION_FILENAME]`
- `[AUDIO_AMBIENT_ACCENT_FILENAME]`

Do not invent audio filenames or download replacement music. Build the complete audio engine so I can add the actual files later. Missing audio must never break the site.

Use equivalent placeholders for photos, fonts, personal text and credentials. Do not ask me to provide these before implementing the rest of the website.

If a feature can be implemented with a configuration placeholder, implement it now.

---

# 4. ABSOLUTE TECHNOLOGY RESTRICTIONS

Use the stack specified in the blueprint:
- HTML5.
- CSS3.
- Vanilla JavaScript.
- Supabase PostgreSQL.
- Supabase Storage.
- Supabase Edge Functions.
- GitHub Pages.

## Absolutely no Python

Do not use Python in any form:
- No `.py` files.
- No Python snippets.
- No Python scripts.
- No Python QR generator.
- No Python build scripts.
- No Python server.
- No Python dependencies.
- No Python-based setup instructions.

Also do not introduce React, Next.js, Vue, Angular or an unnecessary frontend framework. Do not turn this into a Node/Express backend. Do not add avoidable dependencies.

A local preview may use VS Code Live Server or another documented non-Python static server. If using Node tooling, explain the requirement and keep it minimal.

---

# 5. FULL SCOPE — IMPLEMENT EVERYTHING

Do not stop after the newspaper. Implement and integrate the complete website described in the blueprint, including:

## Entrance
- Vintage Christmas newspaper.
- Masthead and fictional North Pole headlines.
- Newspaper editorial layout.
- Christmas carousel.
- Automatic and manual slide navigation.
- Touch/swipe support.
- Keyboard-accessible controls.
- Snowfall with performance limits.
- Postage stamps and subtle Easter eggs.
- Christmas countdown.
- Countdown's Christmas-day and post-Christmas states.
- Passcode form and useful validation states.

## Verification and reveal
- Supabase Edge Function for server-side passcode verification.
- Secure handling of the passcode secret.
- Correct loading, incorrect-code and network-error states.
- Cinematic 3–2–1 reveal.
- Bell-effect hooks.
- Golden-light transition.
- Protection against duplicate reveal triggers.

## Audio
- One central audio engine.
- Entrance and main-page background tracks.
- Smooth transition between tracks.
- Bell and short interaction sound effects.
- Mute/unmute control.
- Volume control.
- Sound-event visual feedback.
- Browser autoplay handling.
- Graceful operation when audio files are not yet supplied.

## Main experience
- Single-page scrolling layout.
- Home/hero.
- Sticky or fixed navigation as appropriate.
- Responsive mobile navigation.
- Envelope opening interaction.
- Greeting card with “Merry Christmas!”
- Personal note placeholder.
- Gallery with 4–6 owner-supplied photographs.
- Polaroid/scrapbook presentation.
- Fullscreen lightbox with keyboard/touch controls.
- A Little Surprise section.
- Random Christmas message generator.
- Gift/bonus surprise reveal.
- Optional video placeholder and fallback.
- Hidden interactions/Easter eggs.
- Final message and footer.

## Shared photo
- Optional photo submission with clear consent explanation.
- File selection and supported camera capture.
- Local preview and cancellation.
- File type and size validation.
- Server-generated safe object path.
- Supabase private Storage.
- Metadata stored in PostgreSQL.
- One accepted submission enforced by database/backend.
- Proper concurrency/race handling.
- Cleanup attempt for losing upload objects.
- Existing accepted photo shown on subsequent visits/devices when authorised.
- Fresh signed URL generation and expiry handling.
- Clear owner deletion procedure.
- Honest explanation of identity/privacy limitations.

## Time capsule
- Optional message entry form.
- Character limit and validation.
- Cartoon-like capsule/sealing/digging animation.
- Persistent Supabase submission where specified.
- Loading, error and success states.
- No invented future reveal date.
- No unnecessary personal information collection.

## Final integration
- All components work together.
- Responsive design.
- Accessibility.
- Reduced-motion support.
- Error handling.
- README.
- SQL and Edge Function files.
- GitHub Pages instructions.
- Supabase setup instructions.
- Non-Python QR-code instructions.
- Final manual test checklist.

Do not omit or quietly simplify any of these features.

---

# 6. IMPLEMENTATION ORDER — CONTINUE THROUGH ALL BATCHES

Use the batch structure in `OPERATION_CHRISTMAS_BLUEPRINT.md`. The batches are for organising your work, **not for waiting for my approval**.

### Batch 1 — Foundation + Newspaper
Build the clean project foundation, design tokens, global styles, HTML structure, newspaper entrance, carousel, snowfall and decorative interactions.

### Batch 2 — Countdown + Passcode
Implement the Christmas countdown and its date states, verification form, Supabase Edge Function, server-side secret handling and frontend integration.

### Batch 3 — Cinematic Reveal + Audio
Implement the 3–2–1 reveal and the central audio engine, using asset placeholders until I provide the files.

### Batch 4 — Main Page + Greeting Card
Implement the main single-page experience, responsive navigation, home hero, envelope and greeting card.

### Batch 5 — Gallery + Surprises
Implement the 4–6-photo gallery, Polaroid layout, lightbox, random Christmas messages, bonus surprise, optional video fallback and hidden interactions.

### Batch 6 — Shared Photo + Time Capsule
Implement the optional one-time shared-photo feature, secure storage and retrieval, database constraints, race handling, privacy flow, and persistent time-capsule message feature with its animation.

### Batch 7 — Full Integration + Testing + Documentation
Integrate the whole application, review every feature, run available local checks, fix errors, finish README, and prepare exact deployment and owner setup instructions.

**After finishing each batch, immediately continue to the next batch. Do not ask me to approve it.**

Do not provide only a proposal for each batch. Implement it.

---

# 7. WORK AUTONOMOUSLY — NO APPROVAL CHECKPOINTS

I will be away and cannot answer you. Therefore:

- Do not ask “Should I proceed?”
- Do not ask “Can I start Batch 1?”
- Do not ask “May I continue to Batch 2?”
- Do not stop for a review message after each batch.
- Do not wait for me to supply assets or credentials that can remain placeholders.
- Do not ask broad preference questions.
- Do not send a sequence of messages that require a response.

Use the blueprint's decisions and sensible, conservative implementation defaults. If multiple implementation choices are possible, choose the simplest robust choice consistent with the blueprint and document it.

If you encounter a missing asset, use a placeholder.
If you encounter missing credentials, write the integration with clearly marked configuration placeholders.
If a remote service is not configured, complete all source code and prepare the exact setup instructions.
If a test requires external credentials, mark it as awaiting owner configuration and continue with other work.
If one component has a technical limitation, implement the best safe fallback and document the limitation.

Only stop for a genuine hard blocker that makes all further work impossible, or if the next action would be destructive or require external authorisation. For an isolated blocker, document it and continue with every other task that can be completed.

---

# 8. WHAT YOU MAY DO WITHOUT ASKING

You may:
- Create all required source files.
- Modify project HTML, CSS and JavaScript.
- Create the complete asset folder structure.
- Create configuration templates with placeholders.
- Create Supabase Edge Function source files.
- Create complete `.sql` files.
- Write/update README and technical documentation.
- Refactor broken or incomplete source.
- Correct syntax errors.
- Run safe local static checks and available tests.
- Run a local preview if the environment supports it.
- Inspect and report console/build errors.
- Test responsive layouts with available local browser tools if genuinely available.
- Add minimal, necessary dependencies if they are justified and documented.

Keep a clear record of what you changed.

---

# 9. WHAT YOU MUST NOT DO

Do not:
- Execute SQL against my Supabase project.
- Deploy Supabase Edge Functions.
- Create or modify external Supabase resources.
- Change Supabase Dashboard settings.
- Create accounts or accept paid plans.
- Publish/deploy the website to GitHub Pages.
- Push commits to a public remote repository.
- Publish private photographs or personal content.
- Invent or expose credentials.
- Place the service-role key in frontend code.
- Commit secrets.
- Delete user-supplied images, audio, fonts or personal files.
- Claim that an external configuration or deployment has happened when it has not.

Instead, generate the complete source and provide exact commands and manual instructions for me.

---

# 10. SECURITY REQUIREMENTS

Follow the blueprint carefully.

## Passcode
The passcode must be verified only by a Supabase Edge Function using a server-side secret. It must not be embedded in frontend files or public configuration.

## Verification proof
If protected backend features require proof of verification, use an appropriately signed, short-lived token or another documented server-side mechanism. Do not rely on a frontend boolean.

## Supabase
- Never expose the service-role key.
- Enable appropriate RLS.
- Use least-privilege policies.
- Validate data on the server.
- Do not trust client-provided filenames, MIME types or metadata.
- Do not assume Edge Functions automatically provide rate limiting.
- Do not use browser fingerprinting.

## One-time photo submission
- Enforce the singleton in PostgreSQL.
- Do not use invalid SQL such as `UNIQUE (true)`.
- Handle concurrent uploads.
- Treat Storage and PostgreSQL as separate systems.
- Attempt cleanup if a losing upload leaves an unused object.
- Handle cleanup failure explicitly.
- Store object path/metadata, not a permanent signed URL.
- Regenerate signed URLs when needed.
- Explain that a public unauthenticated website cannot reliably identify the same person across different devices without an authentication/token approach.

## Deletion
Document Storage deletion and database-row deletion as separate operations.

---

# 11. RESPONSIVE DESIGN, ACCESSIBILITY AND QUALITY

Check the target widths specified in the blueprint:
320, 360, 375, 390, 430, 768, 1024, 1366 and 1920 pixels.

Ensure:
- No horizontal overflow.
- No clipped or overlapping controls.
- Text remains readable.
- Buttons are touch-friendly.
- Every interactive element works without hover.
- Navigation works on mobile.
- Gallery and lightbox fit small screens.
- Forms are usable on phones.
- Snowfall remains lightweight.
- Reduced motion is respected.
- Missing assets do not break the site.
- Keyboard focus is visible.
- Modals/lightboxes handle focus and Escape correctly.
- Status messages are announced accessibly.

Do not say you tested a real mobile device if you only used a responsive viewport emulator.

---

# 12. TEST, FIX, THEN REPORT

Do not simply inspect code and list errors. Fix the errors you can fix.

Run all safe checks available in the environment:
- JavaScript syntax checks.
- HTML reference/ID checks.
- CSS and asset path checks.
- Module import checks.
- Duplicate listener/initialisation review.
- Timer cleanup review.
- Responsive layout review.
- Reduced-motion review.
- Keyboard interaction review.
- Form validation review.
- Backend request/response review.
- SQL syntax review using available tools if present, without executing it on my remote database.

If no browser or local runner is available, say so and provide a precise manual test procedure.

Never fabricate results.

For each feature distinguish:
- Implemented in source.
- Integrated.
- Reviewed.
- Syntax-checked.
- Locally tested.
- Tested against Supabase.
- Deployed.
- Verified on a real mobile device.
- Verified on a real desktop browser.

Use “Not tested — owner verification required” for anything not actually exercised.

---

# 13. KEEP THE WORK SAVEABLE AND RESUMABLE

Since I will be away:
- Save files as you complete them.
- Do not leave important code only in an unsaved editor buffer or chat response.
- Update the README as the project evolves.
- Keep configuration placeholders in one documented place.
- Keep the project in a runnable state at the end of each batch.
- Maintain a short `BUILD_STATUS.md` in the project root.
- Update `BUILD_STATUS.md` after each batch with completed work, current files, known issues, untested areas and the next batch.
- If your environment or execution budget interrupts the run, leave the project saved and update `BUILD_STATUS.md` with the exact next action. Do not claim the full build is complete.

Do not create duplicate copies of the whole project for each batch.

---

# 14. FINAL DELIVERABLES

When all batches have been implemented and reviewed, provide a final report containing:

1. Final project folder tree.
2. Summary of every implemented module.
3. List of created files.
4. List of modified files.
5. Any old files retained or superseded.
6. All placeholders I still need to fill.
7. Where I should put each music file, image, font and text.
8. SQL files and exact execution order.
9. Supabase Dashboard setup steps.
10. Edge Function secret setup and deployment commands.
11. GitHub Pages setup instructions.
12. Non-Python QR generation instructions.
13. Local tests actually performed.
14. Tests that still require my credentials or devices.
15. Known limitations and security/privacy notes.
16. Exact manual steps I must perform next.

Do not call the project deployed or fully complete until the external setup and owner verification are actually done.

---

# 15. BEGIN NOW

You already have my approval to start and continue.

**Do not ask me to confirm. Do not wait for a reply. Start implementing Batch 1 immediately, then continue through every remaining batch in order until the full codebase and final handoff are ready.**

I am going to school and will not be available to answer questions. Make progress using the blueprint, sensible defaults and explicit placeholders.

**Build the entire Operation Christmas website. Do not stop after Batch 1.**
