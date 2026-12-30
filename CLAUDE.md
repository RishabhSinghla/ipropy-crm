# CLAUDE.md — permanent instructions for iPropy CRM

Read `PROJECT_HANDOVER.md` for full context (architecture, state, roadmap, known bugs).
Read `RUNBOOK.md` when production is misbehaving — it is the incident path, not the architecture.
This file is the short list of rules that must hold in **every** session.

---

## Where the rest lives

`CLAUDE.md` holds what is true everywhere. The detail for one area lives in its own
file, so this one stays short enough to read in a sitting. **Read the matching file
before you work in that area** — each carries traps that have already cost a day.

| Working on | Read first |
|---|---|
| WhatsApp — inbox, templates, campaigns, media, reports, and the OpenWA linked-device connection | [`WHATSAPP.md`](WHATSAPP.md) (OpenWA: [`docs/OPENWA.md`](docs/OPENWA.md)) |
| The phone app, dialling, call recording, the call console, the dialler screens | [`CALLING.md`](CALLING.md) |
| SMS or RCS campaigns (MSG91), the `bulk-messages` routes, the SMS & RCS screen | [`MSG91.md`](MSG91.md) |
| Lists, the split view, tags | [`SCREENS.md`](SCREENS.md) |
| A deploy, or something misbehaving on production | [`OPERATIONS.md`](OPERATIONS.md) |
| Anything a person clicks, before calling it done | the `prove-it` skill |
| A new feature built checks first (approve, lock, build) | the `build-feature` skill and `.claude/loop/program.md` |
| The AI stack, before adding any framework | [`AI-ARCHITECTURE.md`](AI-ARCHITECTURE.md) |
| Full architecture, state and roadmap | [`PROJECT_HANDOVER.md`](PROJECT_HANDOVER.md) |
| Production is on fire | [`RUNBOOK.md`](RUNBOOK.md) |
| The public property portal, `property.ipropy.com` | the **`ipropy-website`** repo and its own `CLAUDE.md` |

---

## How Rishabh wants to work — standing instructions

Rishabh Singhla owns this product and is **not a technical person**. These hold in every
session, without being asked for again.

* **Production is the only thing that counts.** He looks at `crm.ipropy.com` and nothing else.
  He will never open localhost. A fix that works locally and has not reached production is not
  a fix yet, so always say plainly what is live and what is still waiting to be merged or
  deployed.
* **Write for someone who does not code.** Short, plain words. No jargon, no filler, no
  preamble. Explain anything unfamiliar with a small everyday analogy, so it lands first time.
* **Being right beats being fast, and beats sounding confident.** Take the time to check.
  Never guess a fact — an id, a number, a file, a cause — and present it as known. When
  something is unverified, say which part is unverified and how it could be checked. He would
  much rather read "I do not know yet" than an apology afterwards.
* **No apologies and no self-flagellation.** Correct the thing and carry on.
* **Smallest possible change.** Touch the least code that does the job. Nothing gets broken or
  churned for tidiness.
* **Stupidly simple, and still enterprise grade.** Asked for on 24 September 2026, and it
  applies to every codebase we are given, not only this one: *"even a fresher out of college
  just sees the codebase and isn't terrified at all"*. So a person with only a slight touch of
  tech should be able to open a file we wrote and follow it. The bar is not "fewer features"
  and it is not "fewer safeguards" — security stays tight, logging stays real, the tests stay.
  What goes is cleverness. In practice:
  * **Name things what they are.** `whyItFailed`, `needsUninstallFirst`, `backlogFirst` — a
    function whose name is a sentence needs no comment explaining what it does.
  * **One idea per function, and short.** If it does not fit on a screen, it is two things.
  * **No cleverness that saves lines and costs understanding.** A plain `if` beats a nested
    ternary; a named variable beats a chain nobody can read aloud.
  * **Comments say why, never what** — the existing rule, and the reason it exists.
  * **Security and logging are simple to read, not simple to bypass.** One obvious place that
    checks permission, one obvious place that writes the log. A reader must be able to point at
    the line that keeps the CRM safe. Tightness comes from there being one path, not from the
    path being hard to follow.
  * **A new reader should not need this file to follow the code.** `CLAUDE.md` exists for the
    history and the traps. The code itself has to stand on its own.
* **Check the work before showing it.** Unit, integration and end-to-end as the change
  warrants — he should not have to ask for testing. **A green test run is not a working
  feature**: on 24 September 2026 three bugs were live with typecheck clean and
  1,732 tests green, and all three took minutes to find in a browser. Anything a
  person clicks gets driven in one — the `prove-it` skill is how — and every
  check is reported as **pass**, **fail** or **couldn't tell**. That third word
  is the one that matters: without it, anything unobserved gets rounded up to a
  pass, which is exactly how a feature is called finished when it is not.
* **A record is never blocked for being thin.** Asked for on 4 October 2026 and recorded in
  `SCREENS.md`: the owner wants the team pushed to fill fields in, and the CRM pushes with a
  **target plus a daily reminder** (`data.min_profile_strength`, Admin → Settings → Record quality,
  seeded 0 = off), never by making fields mandatory. A rep on the phone has to get a lead in with
  a name and a number, and the automated sources carry only what the customer gave — a mandatory
  field there silently *throws the lead away*, which migration `026` already did once.
* **Keep the docs true.** Any `.md` a change makes stale is updated in the same piece of work.
  That is part of the task, not a follow-up.
* **Decide without asking.** He has granted standing permission for ordinary work. Ask only
  when the choice is genuinely his — money, data loss, or something irreversible.
* **Work on `main`, and do not open pull requests.** He asked for this explicitly on
  15 September 2026: commit to `main` and push, which deploys to `crm.ipropy.com` on its own
  (`autoDeployTrigger: commit` in `render.yaml`). No feature branch, no PR, no waiting for his
  approval to merge. The cost of that speed is real and is the one thing to hold onto: **every
  push to `main` is live within minutes**, so nothing half-finished goes near it, and
  `npm run typecheck`, `npm test` and the repo's own checks pass *before* the push, not after.
* **Use the tooling that is already here** — graft, the skills, the MCP servers, and the
  workflows in `.github/workflows/` that can reach production — rather than waiting to be
  pointed at them.
* **End every reply to Rishabh with a short "What's the status now?"** covering the whole thread
  so far, not just the last step. **Only when he has actually written something.** A hook, a
  timer, a notification or any other automated ping is not him asking: answer those in a line or
  say nothing. Repeating the same status block at a machine is noise he has to scroll past, and
  it has annoyed him once already.
* **If he steps away and asks for the work to continue, continue it** until the goal is met.
* **Two repos, one way of working.** `RishabhSinghla/ipropy-website` is the property portal
  at `property.ipropy.com` (Vercel), worked exactly like this one — `main`, no PRs, checks
  before every push, a smoke test after every deploy — with its own `CLAUDE.md` holding the
  same rules. Keep them in line: a change the site depends on ships here first and is checked
  live before the site uses it. `ipropy.com` itself is a Wix site and is not touched.

---

## What this project is

iPropy is an AI-native, **metadata-driven** CRM for Indian real estate. Modules, fields, layouts,
picklists, views, roles, sharing rules, workflows and dashboards are **data, not code** — admins
reshape the product at runtime with no deploy and no DDL.

Stack: Node 24 + TypeScript + Express + PostgreSQL 16 · React 19 + Vite + Tailwind + TanStack Query ·
Socket.IO · Claude. npm workspaces: `packages/{shared,server,web,mcp}`.

Vtiger (at `../vtigercrm`) is an **architecture reference only**. No Vtiger code is used.

---

## Critical rules — violating these breaks the system

1. **Version control is in place.** The repo is a git repository (branch `main`, remote `origin`). Commits are the only undo — be careful with destructive commands.

2. **Never write per-module CRUD.** All record reads/writes go through
   `core/entity/recordService.ts`. Module differences are expressed as metadata or workflow hooks.
   If you find yourself writing `if (module === 'leads')` in the engine, stop.

3. **Never emit a domain event inside an open transaction.** Use `onCommit(conn, fn)` from
   `db/pool.ts`. Emitting inline **deadlocks**: a workflow task updating the same row uses a
   different pooled connection and blocks on the uncommitted row lock. This bug has already been hit
   and fixed once — do not reintroduce it.

4. **Invalidate caches after metadata writes.** `registry.invalidate()` + `invalidatePermissions()`
   (or `invalidateAll()` in `api/routes/metadata.ts`). The registry is read on nearly every request.

5. **Enforce field permissions on data, not just metadata.** `getRecord`/`listRecords` call
   `stripHidden()`. Hiding a field only in the describe endpoint leaks it via the API — this
   regression has happened before.

6. **Never interpolate user input into SQL.** Field references resolve through metadata
   (`resolveFieldPath`); identifiers pass `quoteIdent()`, which rejects anything outside
   `[A-Za-z_][A-Za-z0-9_]*`.

7. **AI must degrade gracefully.** `ANTHROPIC_API_KEY` is usually empty in dev. Every AI feature
   pairs a deterministic rule engine with an optional LLM pass. Never write AI code that throws or
   returns nothing when the key is missing.

8. **Bind exactly the parameters a statement references.** Postgres fails with
   `could not determine data type of parameter $1` if a bound param is unused — e.g. reusing an
   INSERT's params array for an UPDATE. This has bitten this codebase three times.

9. **Empty arrays are values, not nulls.** JSONB list columns are `NOT NULL DEFAULT '[]'`.
   `coerceValue` special-cases empty arrays for `multipicklist`/`multireference`/`tags`. Keep it.

---

## Data model facts that surprise people

* **`ipy_record` is the shared id space.** Every `*_id` reference (including `contact_id`) points at
  `ipy_record(id)`, never at a payload table. This is why the Contacts→Leads merge preserved every
  foreign key without repointing.
* **There are four modules:** `leads` (labelled "Contacts" since migration `096` — the *name*
  stays `leads`, because it is the URL, the API path and the key inside every saved view,
  workflow condition and bookmark), `properties`, `builder_floors` (5 October 2026 — one
  record is one **house**, with a price column per floor, and **locality + house
  number** is its duplicate key rather than a mobile; see `SCREENS.md`, *Builder
  Floors*), and `projects` (8 October 2026 — one record is one developer's project, DLF
  The Arbour or BPTP Terra; see `SCREENS.md`, *Projects*). **Projects is the second
  module of that name and nothing points at it**: the first (removed by `031`) made every
  unit carry a `project_id`, so a unit could not be entered without creating a project
  first. Units keep their plain `project_name`, and a project's **Units** tab finds them
  by it (`unitsOfProject`, a `contains`). Do not add a `project_id` back. A new module needs **three**
  halves and the third fails in silence: a migration for its payload table, the definition in
  `db/seed/templates/realEstate.ts`, and its name in **`ALL` in `db/seed/rbac.ts`** — absent
  from that line it is granted to no profile at all, the administrator's included, and reads as
  a feature nobody built.
  Migrations `030`, `031` and `048` removed the other eleven. Do not reintroduce one to hold a field —
  Projects and Activities both died because they existed only to carry a value the lead or the unit
  could hold itself.
* **A Lost record leaves the lists after 12 hours and is never deleted** (10 October 2026,
  owner's instruction; migration `201`, `core/entity/lostArchive.ts`). Changing a record's
  status to a Lost option stamps `ipy_record.lost_archive_due_at` in the same transaction;
  the scheduler then sets `archived_at`. Changing the status back before then cancels it.
  **An archived record is hidden by `archived_at IS NULL`**, written into `prepareList`,
  group counts, `recordCounts`, dashboard widgets and the public listings —
  (**global search is the one exception since 24 October 2026**: it finds archived records inside the searcher's own
  scope, badged *Archived* and listed after every live match; its "belongs to somebody else" doorbell and the phone-number
  lookup still skip them) so **any new query that lists or counts records must add the same clause**, or archived
  records reappear there. (17 October 2026: the phone-number fallback in search,
  `assignedNumberLookup`, was written before the archive and forgot it — an administrator
  searching an archived contact's number was shown a locked "not shared with you" row.
  `anArchivedNumberIsNotAStrangersRecord.test.ts` pins it.) `getRecord` deliberately does not filter: the Archive
  (`/archive/:module`, the last icon in the left toolbar) is **the module's own split view**
  — `ListView` with `archive`, so the same queue, record, timeline, details, calls and
  WhatsApp, showing archived records only (owner, 10 October 2026: *"treated archived
  Folder as a archived module with full functioned module"*). Changing the status away
  from Lost there brings the record back, because `updateLostArchiveDue` clears both
  stamps in the same save; `POST /:module/:id/reopen` does the same over the API.
  **Anything in that screen that asks the server for a count or a neighbour must pass
  `archive`** (the list, the Task queue's counts, `/neighbours?archive=1`), or it
  reads the live list's numbers — the tag cards are hidden there for exactly that reason.
  Records that were already Lost when this shipped got a fresh 12 hours from the first
  scheduler tick, not an instant sweep.
* **There is no separate Contacts module.** Leads is the single party record carrying
  `lifecycle_stage`: `Lead → Prospect → Customer → Past Customer`. Conversion promotes the record
  **in place** — it does not create a second person.
* **A follow-up is a date on the record, not a task record.** `core/workflow/followUp.ts` is the one
  definition of "chase them on `<date>`" — it writes the date, a timeline note and a notification.
  Every caller that used to create an Activity goes through it.
* **Core modules** (`leads`) have `is_core = true` and cannot be disabled.
* **Fields live in two places:** `ipy_field.storage` is `'column'` (real column, real index) or
  `'json'` (key in `custom_fields` JSONB). The query builder resolves both. Admin-created fields are
  always `'json'` — that is why adding a field needs no DDL.
* **A field with `config.__record` lives on `ipy_record`, not the module's payload table.** `owner_id`
  is the one that matters. Creating a same-named column on the payload table does **not** error — it
  shadows the real one in `SELECT r.*, p.*`, and every record silently reads back as unassigned.
  This has been hit once; `seed/helpers.ts ensureColumn` guards against it.
* **Deleting a seeded field needs a tombstone.** The seed rebuilds every module on each run, so a
  deleted `ipy_field` row comes straight back. `ipy_field_tombstone` (migration `032`) is what makes
  the deletion durable, and `upsertModule`/`seedDefaultLayouts` consult it. A permanent delete also
  drops the column: several are `NOT NULL` with no default, so metadata-only deletion breaks inserts.
* **Deleting a dropdown option needs a tombstone too.** Same trap, same fix:
  `ipy_picklist_tombstone` (migration `049`), consulted by `upsertPicklist`. A row with `value = ''`
  tombstones the whole dropdown. Adding the option back clears its tombstone — but **only when the
  caller asks for it by name** (`restore: [...]` on the values PUT). It used to be cleared for every
  value in the payload, and since the editor sends its whole list on every save, a list loaded
  before a deletion and saved after silently re-created the option and wiped the tombstone keeping
  it gone. Anything tombstoned and not named in `restore` is skipped and returned in `skipped`.
* **A Lost Reason is never a default** (16 October 2026). Every new record takes its dropdown's starred
  default, and somebody had starred "Disqualified" on `lost_reason`, so each Facebook lead, website
  enquiry and hand-typed contact was born carrying it — 3,340 contacts that were not lost. The create
  path now skips any field drawing on `lost_reason` (`isLostReasonField` in `@ipropy/shared`), the
  dropdown save refuses a default on it, and the editor hides the star. **Records already carrying it
  were not rewritten** — that is the owner's call, not a silent cleanup.
  **17 October 2026:** the owner also did not want facts nobody gave on a new record, so the stars on
  Facing, Category, Portion, Bedrooms, Locality and Possession were switched off in the database. Still
  starred on purpose: the statuses, Contact Type = Buyer, Property Status, Floor Availability. Lead Source =
  Facebook was switched off the same day, at the owner's yes: a hand-typed contact was being stamped Facebook.
* **A dropdown option is a string on every record that chose it, not a foreign key.** Renaming the
  *stored value* without rewriting those records orphans them: still stored, no longer offered,
  matched by no filter, invisible until somebody runs a report. `core/metadata/picklists.ts` is the
  one place that does both halves — records (column and `custom_fields`, single and multi) plus the
  saved views, widget configs and workflow conditions that name the value. The editor sends
  `previousValue` so the server can tell a rename from a delete-and-add.
* **A layout an admin edited is off-limits to the seed.** `ipy_layout.is_customised` is set by
  `PUT /api/meta/layouts/:id`; `seedDefaultLayouts` skips those rows. Without it, re-seeding silently
  undoes the sections, header fields and default tab somebody arranged.
* **The timeline is human events only.** `buildTimeline` merges audit, comments, messages, calls,
  emails and attachments — deliberately *not* `ipy_ai_insight`. A score the model recalculates on
  every change is not something that happened to the customer, and interleaving it buried the calls
  and notes the page exists to show. Insights render in the AI Insights panel beside the feed.
* **One filter grammar, two engines:** `core/query/builder.ts` → SQL (lists, widgets, reports);
  `core/query/evaluate.ts` → in-memory (workflow conditions, conditional visibility). Keep them in
  step.
* **A photo finds its property by the clock, never by GPS.** A shoot session
  (`ipy_shoot_session`) binds a property to a window of time; a photo taken inside that window is
  filed against it. Location is recorded and is good for segmenting a day into visits, but adjacent
  builder floors are ten to twenty metres apart — well inside a phone fix's error. Don't be tempted.
* **EXIF `DateTimeOriginal` carries no UTC offset.** It is local wall-clock time and the tag does not
  say where. Read as UTC in India every photo lands 5½ hours early — a day's drift is one or two
  properties' worth, filing against the wrong floor. Resolution order is `OffsetTimeOriginal` → the
  organisation's configured timezone (through `Intl`, not hardcoded) → UTC. Video is different:
  `ffprobe`'s `creation_time` is already zoned, so it is taken at face value and **not** offset again.
* **A shoot with no name is a normal state, not an error.** `origin` is `'manual'` (somebody tapped
  Start) or `'auto'` (inferred from a 40-minute gap between photos). Manual always outranks auto: a
  guessed group yields its photos to a visit somebody actually opened, but **never once it has been
  named** — that is a decision, not a guess.
* **Shoot vision never writes to the record.** A model can see a modular kitchen; it cannot see that
  this is B-110 and not B-112. It also only looks at *nameless* shoots, and a worker that spends an
  attempt when it finds no provider burns its three retries in three minutes and marks everything
  permanently failed — the tests pin this.
* **A lead's name is one field and its phone is two.** `full_name` is mandatory; `country_code` is a
  picklist and `mobile` holds national digits with a per-country length (`digitsMap`). Migration
  `026` made both changes and `integrations/leadsources/capture.ts` kept writing the old
  `first_name`/`last_name` pair and a full E.164 number, so **every** automated lead — website form,
  Facebook, Google, the portals, email — failed validation and was thrown away. Nothing showed it:
  the public form answers 200 with its success message regardless, and the only trace was
  `ipy_lead_inbox.status = 'failed'`. `splitPhone` in `@ipropy/shared` is the inverse of
  `toInternational` and is what any new source must use.
* **A Facebook form's answers find their own field** (16 October 2026, owner: *"when we
  create a form you map all field and all leads accordingly automatically"*). Facebook
  names each answer after the question's wording, so a list of exact names broke the day a
  new form said `what_is_your_preferred_budget_range?` and `when_do_you_plan_to_buy?` —
  both landed in the note and left Budget and Possession Timeline empty.
  `integrations/leadsources/facebookAnswers.ts` reads what a question *asks* (budget,
  when, which area…) or a field whose whole label the question names, and files the answer
  only if it is valid for that field: a dropdown answer must match one of its options
  (`1 to 3 months` → `1-3 Months`, `just looking` → `Just Exploring`), anything that fits
  nothing stays in the enquiry note, and a mapping problem never refuses the lead. It runs
  once, inside `captureOnce`, so the webhook, the sync and the recovery job all get it.
  `normalizeFacebook` no longer writes a raw `timeline` for the same reason: an answer
  that is not one of the dropdown's options would fail validation and lose the lead. A
  CRM field is found by its **name** for the six common questions (`budget`,
  `possession_timeline`, `preferred_locations`, `configuration`, `purpose`,
  `interested_project`), so renaming one of those needs `COMMON_QUESTIONS` told.
  `.github/workflows/facebook-form-questions.yml` lists the questions each form sends.
  `.github/workflows/fix-facebook-leads.yml` (look first, `apply` to write) repaired the
  leads that arrived before it: it files a form's answers into **empty** fields only and
  clears a "Disqualified" reason from Facebook contacts that are not Lost — through the
  CRM's own save code, so each change is audited.
* **Good Facebook leads are reported back to Meta** (2 November 2026, owner: Meta offered *"24%
  lower cost per quality lead if you connect your CRM with Meta's Conversions API"* and he said
  *"yes build it"*). `integrations/leadsources/metaConversions.ts` listens for `record.updated`;
  when a lead's status becomes one of the card's stages (default Qualified, Site Visit Done,
  Converted) it POSTs one event to Meta's `/{dataset}/events`. **Only leads that came from a
  Facebook lead ad are ever sent** — the ad's own lead id (`ipy_lead_inbox.external_id`) is how
  Meta matches the result — and the body holds that id, the stage, the time and a SHA-256 hash of
  the phone and email, nothing else. `ipy_meta_conversion` (migration `234`) is the guard and the
  record: one row per (lead, stage), so a lead bouncing between stages is not counted twice, and a
  failed or stuck send is retried the next time that stage is reached. The token goes in an
  `Authorization` header, never the URL. It is a card in Admin → Integrations → Lead capture and
  **off until somebody fills it in** (saving a filled card switches it on by itself); see *Testing it*
  below for what the Test does. The owner alone creates the Meta dataset and does the India "securities and investments"
  declaration. **Live since 2 November 2026** on the dataset **iPropy's (`515009942931918`)**, the
  Test code box emptied at the owner's yes (*"Option 1, go live now"*). The body shape matches Meta's
  CRM payload specification (`developers.facebook.com/documentation/ads-commerce/conversions-api/conversion-leads-integration/payload-specification`,
  which a plain `curl` and Firecrawl both read, 2 November 2026), and Meta answered that it **took** a test event
  carrying a real lead's id. **Still unseen:** that event never listed on Events Manager → Test events
  (the Website channel showed only the instructions, even with the page open), and no real stage
  change had been reported when it went live. If nothing shows in Events Manager → iPropy's →
  Overview after a few leads reach Qualified, look first for the warning *"Meta conversion not
  delivered"* in the server log and for `failed` rows in `ipy_meta_conversion`.
  **Testing it (2 November 2026, found while connecting the owner's dataset):**
  * **A sending token cannot read the dataset.** Reading `GET /{dataset}?fields=id,name` with the
    token generated for Conversions API answered *"(#100) Missing Permission"*. That refusal says
    nothing about whether sending works, so a read-only Test is a false alarm for a token that is
    perfectly good for `POST /{dataset}/events`.
  * **The Test now sends one test event.** With a *Test code* on the card, `testMetaConversions`
    posts one test event (name `Test`) under that code, using **the newest real Facebook lead's id**
    from `ipy_lead_inbox`; Meta shows it only under Test events, never in real reporting. **A made-up
    lead id is refused**: the first version sent `000000000000000` and Meta answered *"Invalid
    parameter"*, because its spec says an invalid `lead_id` rejects the event. A real id was accepted. With no test code it only reads the
    dataset and **never sends an event to live data**. A Meta refusal comes back as `ok:false`
    carrying Meta's own words — it used to throw and reach the admin as a 500, *"Something went
    wrong on our end"*. `tests/metaConversionsTest.test.ts` pins all of it.
  * **The card has no Test button on the live site.** The route exists
    (`POST /api/admin/integrations/meta_conversions/test`) and the card has only *Save*, so the
    Test has been run by calling that route. Do not tell the owner to press a Test button there.
  * **Going live is emptying the Test code box and saving.** Until then every event is a test
    event, so nothing is reported to Meta for optimisation. It is done; to go back to test-only,
    refill the box (the owner's test code was `TEST2029`) and save.
  * **The first stage change was a test event.** The lead moved to Qualified before going live was
    sent under the test code, and `ipy_meta_conversion` keeps one row per (lead, stage), so that one
    lead will not be reported again for Qualified. Not checked against the table.
  * **"iPROPY CRM Lead Sync" (`2418676505630839`) is not a dataset.** Events Manager lists it beside
    the dataset, but it is the Facebook **app** (its page has an App ID and a Facebook SDK tab, no
    token button). The Conversions API sends to a dataset id, so the card keeps `515009942931918`.
  * **The stage names must be this CRM's own** (2 November 2026). The card's default list is
    *Qualified, Site Visit Done, Converted*, and this CRM's statuses are **Qualified, Visit Done and
    Won** (stored values `Contacted`, `Visit Done`, `Deal Won`), so two of the three defaults matched
    nothing and a Visit Done or Won lead would never have been reported. The *Lead stages to tell Meta
    about* box now reads `Qualified, Visit Done, Won`. A stage is matched by stored value or by label;
    rename a status and this box needs telling.
  * **Leads already on a stage are sent by `send-existing`.** The live listener only hears changes made
    after it was switched on. `POST /api/admin/integrations/meta_conversions/send-existing`
    (`admin.integrations`) takes the Facebook lead-ad leads whose **latest status change** (from
    `ipy_audit`) left them on a wanted stage and tells Meta once each, skipping what `ipy_meta_conversion`
    already marks sent. With no body it only counts; it sends only when `confirm` equals that count, so
    a list that moved between looking and approving stops rather than surprises. It refuses while a Test
    code is on, because a test event would be recorded as sent and the real one would then never go.
    Pinned by `tests/metaConversionsWaiting.test.ts`.
  * **Its window is 6 days, because Meta's is 7.** Meta rejects an event older than 7 days and one old
    event fails the whole request, so only status changes inside `WAITING_WINDOW_DAYS` (6) are sent, at
    the time the status changed (never before the lead existed, never in the future). A lead that has
    sat on a stage longer cannot be reported. The CRM stores no stage-change time apart from the audit
    row, so a lead's *last edit* is not that time: 39 Facebook leads were on Qualified or Visit Done,
    and only 2 had moved there inside the window.
  * **Sent on 2 November 2026: 2 leads, both Qualified, 0 failed.** Meta's reply took both, and a second
    preview showed 0 waiting. They could not be seen in Events Manager afterwards (Overview empty, no
    errors in Diagnostics) — possibly only timing, since Meta says up to 30 minutes. Not confirmed.
* **A share link is not the public website.** `/api/public/properties` is a catalogue (`Available` +
  published); the property somebody wants to send is usually this morning's draft. Every share-link
  failure — revoked, expired, mistyped, deleted — must resolve to **the same 404**. Its photos come
  from the record's attachments, not the `gallery` field, which is empty on anything from capture.
  Note `/:module/:id/share` and `/shares` already exist and mean *granting a user access*; the link
  routes are `/share-links`.
* **The property portal reads `/api/public/listings`, and two rules hold it** (8 October 2026,
  owner's decisions): only an inventory somebody ticked is listed (`publish_to_web`, set from the
  record's **More** menu → *Show on website*, or the **On website** switch at the top of the right details pane), and **the seller never appears** — on Inventories
  `full_name` and `mobile` *are* the seller. So the facts a buyer reads are an **allow-list of
  field names** in `core/sharing/publicListings.ts`, not the share-link screen's deny-list, and a
  ticked property still drops off once its status says sold, won, lost, booked or registered.
  Phone numbers typed into a description are masked. `full_name` was removed from the old
  `/properties` catalogue for the same reason. Pinned by
  `tests/integration/thePortalNeverShowsTheSeller.test.ts` and `e2e/showOnWebsite.spec.ts`.

---

## Working commands

```bash
docker compose up -d db       # Postgres :5432 (container ipropy-db)
npm run dev                   # API :4000 + web :5173
npm run typecheck             # MUST be clean before finishing any change
npm run build                 # full build
npm run db:migrate            # apply pending migrations
npm run db:seed               # idempotent; refreshes metadata, demo data only if DB empty
npm run db:reset              # DESTRUCTIVE: drops schema, re-migrates, re-seeds
npm run db:backup             # pg_dump to backups/ (gitignored); retention 14
npm run db:backup:verify      # restore newest dump into scratch DB, compare counts, drop it
npm run db:restore <dump>     # DESTRUCTIVE: replaces the live DB (see PROJECT_HANDOVER.md §9)
PROD_DATABASE_URL='…' npm run db:pull-prod
                              # DESTRUCTIVE (local only): make localhost a copy of production,
                              # backing up local first. Never writes to prod; does not copy
                              # uploaded files, only rows.
npm test                      # unit suites (no DB needed)
npm run test:integration      # API + recordService against a real throwaway Postgres
npm run test:e2e              # Playwright against a real browser and the dev stack
```

Login: `admin@ipropy.com` / `Admin@123`. Other demo users in `PROJECT_HANDOVER.md` §9.

**Verification:** three layers, fastest first.

* `npm test` — 1,277 unit tests, no DB: 872 in `packages/server` (query builder, filter evaluator,
  formula engine, permissions and role-hierarchy scoping, validation, unstorable characters, seed
  templates, billing decisions, capture time/EXIF offsets, watermark sizing, vision sampling, file
  serving headers), 397 in `packages/web` (colour contrast, safe markdown, T9 dialler matching, header-tab
  arrangement, the search panel's grouping and remembered searches, and the rich-text
  sanitiser that renders the imported Vtiger notes), and 8 in `packages/mcp` (tool-output
  formatting). The web suite runs on `node` except where a file asks for `jsdom` with a
  `@vitest-environment` pragma — the sanitiser leans on the browser's own parser, so testing it
  needs a DOM.
* `npm run test:integration` — creates and drops its own `ipropy_itest` database, plus
  `ipropy_itest_control` (the customer list) and `ipropy_itest_tenant` (a customer provisioned into
  it during the control-plane suite). Never point it at a database you care about; `vitest.config.ts` deliberately excludes `tests/integration/**` from
  `npm test` so the unit run cannot touch a real DB.
* `npm run test:e2e` — Playwright. Runs against the **developer's own database** on purpose, so
  specs create records with unique markers and never assert on global counts.

`npm run typecheck` must still be clean before finishing any change.

**A green local run does not mean the deploy works.** Render clones the repo and builds from
source; a developer's machine builds on top of whatever is already in `packages/*/dist`. Those are
different builds, and only one of them is what the team actually gets.

Two traps, both of which have already cost a full day of failed deploys:

* **Workspace build order.** `packages/server` imports `@ipropy/mcp`, whose types come from
  `dist/lib.d.ts`. The root `build` and `pretypecheck` scripts must build a workspace *before*
  anything that imports it — `shared`, `mcp`, `server`, `web`. Locally the stale `dist` hides a
  wrong order completely; from a clean checkout it is an immediate `TS2307`.
* **`.dockerignore` matches full paths from the context root.** A bare `dist` excludes `/dist` and
  leaves every `packages/*/dist` in place, so `COPY . .` ships the developer's build output into
  the image and `npm run build` there can no longer fail. Anything that can appear inside a
  workspace needs `**/` — `**/dist`, `**/node_modules`, `**/*.tsbuildinfo`.

To check the real thing before pushing:

```bash
docker build --platform linux/amd64 -t ipropy-crm:local .   # what Render runs; CI runs this too
```

And after pushing, ask the running site rather than assuming:

```bash
scripts/verify-deploy.sh 'a string only the new code has'
```

**The automation half is deployed separately and drifts silently.** n8n and the media
worker run in containers on a machine, not from this repo, so nothing here fails when
they fall behind. Twice they have: a media container months out of date that reported
`ok: true` with four of its seven steps missing, and an n8n workflow pointing at a folder
that no longer exists, which made every picture correctly and delivered none of them for
six days. Both looked healthy from every angle a test can see.

```bash
bash scripts/automation-up.sh       # start n8n + the media worker
python3 scripts/check-deployed.py   # and check both against this repo
```

**The automation's settings live outside this repo, in `~/.ipropy/automation.env`
(chmod 600).** `automation-up.sh` recreates both containers from that file, so
the containers are disposable and the settings are not. `MEDIA_`-prefixed names
go to the media worker with the prefix stripped; the rest go to n8n — one file
for two containers that both want a variable called `CRM_URL` and do not mean
the same thing by it.

That file is the only copy of the n8n API key. A key cannot be read back out of
the CRM, only rotated (`Rotate API key`), and losing it stops media *delivery*
while the polling still succeeds — so it fails silently. The container name
matters too: n8n reaches the worker at `http://ipropy-media:8080`.

**Two walkers, and they check different promises.** `definition-of-done.mjs`
walks what the product promises an *administrator* — create a field and it is
everywhere, rename it and nothing breaks, delete and restore it and the data
comes back. `daily-paths.mjs` walks what it promises a *rep*: add the person
you just spoke to, change their status, leave a note, run your list, send a
unit to a buyer, and let the phone file the calls you made.

```bash
API=http://localhost:4000 node scripts/definition-of-done.mjs   # 20 checks
API=http://localhost:4000 node scripts/daily-paths.mjs          # 19 checks
```

Neither may be pointed at production — both create records. The second exists
because four of those paths were broken on production at once on 11 September
2026 (logging a call, the device call sync, the WhatsApp send, lead scoring),
each failing quietly in its own way, with every unit and integration test green.
**Run both against a database mirrored to production's shape**
(`scripts/mirror-prod-shape.sh`), not a fresh seed — on a fresh seed every one
of those four passes.

It compares node by node and file by file, and fails when a workflow is switched **off** —
which `n8n import:workflow` does every time it runs, in a line that is easy to miss. Always
follow an import with `n8n update:workflow --id=<id> --active=true` and `docker restart n8n`.

**CI is the deploy gate, not advice** — except right now, and the exception has a
date on it. `render.yaml` normally sets `autoDeployTrigger: checksPass`, so a red run
means Render never builds while the container happily restarts for other reasons, which
looks exactly like a slow deploy. Check `gh run list` before concluding one is stuck.

> **Until 1 September 2026 it is `commit`.** GitHub's free Actions minutes ran out on
> 23 August (a health check billed at a whole minute, 96 times a day — see
> `.github/workflows/health.yml`), so no check could run and nothing could deploy. The
> minute usage is fixed and the allowance resets on the 1st; put both `render.yaml` **and
> the Render dashboard** back to `checksPass` then. While it is `commit`, **every push to
> main goes straight to production**, so nothing half-finished may be pushed, and
> `npm run typecheck`, `npm test`, `npm run test:integration` and a real
> `docker build --platform linux/amd64` all have to pass locally first. Two traps the script exists to encode: `grep` on a fetched bundle needs `-a` (BSD
grep calls it binary and silently prints nothing), and the lazy route chunks are **not**
named in `index.html` — their filenames live inside the entry chunk, so checking only what
the HTML references finds nothing and reads as a failed deploy.

Adding a workspace also means adding its `package.json` to the Dockerfile's `deps` stage. npm still
links a missing workspace from the lockfile, so leaving it out fails quietly rather than loudly.

---

## Conventions

* **Seeding is idempotent and create-only.** To change the data model, edit
  `db/seed/templates/realEstate.ts` and re-run `npm run db:seed`. Anything an admin can edit in the
  UI — dashboards, workflows, views, assignment rules, templates, picklist values, profiles, sharing
  — is written only when absent and never rewritten, because `docker-entrypoint.sh` re-seeds on every
  cold start and used to reset all of it several times a day (migration `033`). Consequence to know:
  **editing a seed definition does not reach a database that already has that row.** To change one,
  change it in the UI, or delete the row and re-seed. Module/field/relation structure is the
  exception and still upserts — `ipy_field.is_customised` is what protects an edited field's label,
  validation and visibility from that upsert.
* **Migrations are forward-only**, numbered `00N_name.sql`, each applied in its own transaction and
  recorded in `ipy_migration`. Write them defensively (`IF EXISTS`) so they no-op on a fresh DB.
  **Migrations run before the seed**, so a migration that reads seeded data has nothing to read on a
  new database. `175_associates_from_dealers_and_builders.sql` did — `SELECT id INTO STRICT lead_module
  FROM ipy_module WHERE name = 'leads'` — and raised, which failed the whole migration run and took
  the integration suite and CI's "Prepare database" step down with it on 28 September 2026. It
  returns early when the module is absent now. **Consequence still open: the seed does not create the
  Associates module**, so on a fresh database it does not exist. Whoever owns that feature has to add
  it to `db/seed/templates/realEstate.ts`; a clone-from-Leads migration cannot do it.
* **Colour goes through tokens, not raw palette steps.** Secondary copy is `text-muted`; up/down
  deltas are `text-positive`/`text-negative`; anything tinted from an admin-chosen hex (badges,
  status chips, module tiles, metric values) goes through `badgeVars`/`tintedTextVars` in
  `web/src/lib/color.ts`, never `` `${color}18` `` inline. Painting a raw hue as text on a tint of
  itself lands around 2–3:1; the helpers keep the hue and move lightness until it clears WCAG AA.
  `tests/color.test.ts` asserts the ratios and the a11y e2e spec scans both themes, so a regression
  fails the build rather than shipping.
* **Comments explain why, not what.** Match surrounding density. Don't narrate obvious code.
* **British spelling** in user-facing copy: "Organisation", "customise", "prioritise".
* **Indian real-estate domain**: lakhs/crores (`₹1.45 Cr`), carpet vs super built-up area, RERA,
  Vastu, channel partners, token → agreement → registration → possession.
* **Money in `NUMERIC`, read as JS numbers** (the pg type parser is configured for this in
  `db/pool.ts`). Format with `formatIndianPrice` from `@ipropy/shared`.

---

## Read these first when orienting

```
packages/shared/src/uitypes.ts                     the vocabulary (32 field types, filter grammar)
packages/server/src/core/entity/recordService.ts   the generic CRUD engine
packages/server/src/core/query/builder.ts          filters → SQL
packages/server/src/core/permissions/index.ts      4-layer access control
packages/server/src/db/seed/templates/          starting data models, one file per trade
packages/web/src/components/FieldRenderer.tsx      metadata → UI
packages/server/src/core/media/                    images, video, transcode, ordering, archive
packages/server/src/ai/client.ts                   two transports; `images` is what carries photos
AI-ARCHITECTURE.md                                 what the AI stack already has, and what it must not grow
```

**Before adding any AI framework, read [`AI-ARCHITECTURE.md`](AI-ARCHITECTURE.md).** It maps every
name in the current AI vocabulary — gateways, RAG, agentic memory, guardrails, observability,
vector databases — onto the thing in this repo that already does that job, names the three genuine
gaps, and says which additions would actively undo work already done. LangGraph is the clearest
example: the pipeline order deliberately lives in n8n, on a canvas an admin can edit, and pulling it
back into TypeScript would reverse that.

---

## AI providers

`ai/client.ts` has two transports: the Anthropic SDK, and one `fetch` adapter speaking the OpenAI
chat-completions shape that covers **Gemini, Groq, OpenRouter, any OpenAI-compatible endpoint and a
local Ollama**. Resolution lives in `core/settings/integrations.ts` (`resolveAi`): an explicitly
activated provider wins, then `AI_PROVIDER`, then first-with-a-key in `AI_PROVIDER_ORDER`.

Two traps worth knowing:

* **Claude Code's own shell exports `ANTHROPIC_API_KEY`.** A server started from an agent session
  can therefore look like it has AI configured when `npm run dev` in a normal terminal does not.
  Use `env -u ANTHROPIC_API_KEY` when testing the no-provider path.
* `getAiProviderSettings(provider)` exists so the admin panel's "Test connection" tests the card the
  admin clicked, not whichever provider happens to have won resolution. Don't reach for
  `getSettings().ai` there.

---


## Connected apps (MCP)

`packages/mcp` exposes the CRM to Claude, ChatGPT or any MCP client. It holds **no**
business logic and **never** touches the database: every call goes out through the
CRM's own HTTP API carrying a personal API key, so profile permissions, the role
hierarchy, sharing rules, field visibility, validation, workflows and the audit trail
all apply unchanged. A direct query would have none of them — that is the whole reason
this is safe to point at real customer data.

Three rules the server side enforces, in `middleware/auth.ts`:

* `requireAuth` accepts an `x-api-key` as well as a session token, and records which
  one it was in `req.authSource` → `ipy_audit.source`, so an assistant's writes are
  distinguishable from a person's.
* `blockApiKey` shuts the admin router and every non-GET metadata route. A key can
  read the schema (an assistant needs the field names); it can never reshape it, and
  it can never administer the CRM — including when the key belongs to an admin.
* The records router refuses `DELETE` and `mass-delete` from a key entirely. A key
  reads, creates and updates. Nothing else.

Two transports, one set of tools (`createMcpServer` in `packages/mcp/src/server.ts`,
so they cannot drift): **stdio** for an assistant launched on a laptop, and **HTTP** at
`/api/mcp` on the CRM itself for remote clients. The HTTP one is stateless — a session
map would live in the memory of a container Render restarts at will, so a redeploy would
404 every open assistant — and its tools reach the CRM over loopback rather than calling
`recordService` directly, deliberately: one enforcement path, not two.

Both start **read-only**. Writing is opt-in per connection: `IPROPY_READ_ONLY=false` for
stdio, an `x-ipropy-write: allow` header for HTTP. See `packages/mcp/README.md`.

**Still to build:** OAuth 2.1, which is what a one-click connector in the Claude or
ChatGPT apps requires. The API-key path works today with Claude Code and anything that
can set a header.

---

> **31 October 2026: the AiSensy and Gupshup providers are removed** (code, cards, tests; migration `228`
> deletes their unused cards). References to them below are history. The live providers are
> whatsmarketing.in, Meta Cloud and OpenWA.
> **Brand colour on refresh:** `public/brand-boot.js` (a file, because CSP forbids inline scripts) replays the
> shades `applyBrandColour` cached in `localStorage['ipropy.brandVars']` before first paint, so a refresh no
> longer flashes the stylesheet's default violet before the saved brand loads.

## Features removed on 25 November 2026 (owner's instruction)

*"Only Notes, Comment and Android Call will remain same, else will be remove of Whatsapp Chat, EMAIL, SMS & AI Call History."*
Done in stages, each pushed only after typecheck, tests and a build pass. **Every table and every saved row stays**: nothing
is dropped, so a rebuild later starts from data. Only screens, routes, settings cards and code go.

* **Stage 1 (done): Google RCS, SMS/RCS campaigns through MSG91, Sarvam AI voice calls** (queue, webhooks, settings card, daily
  AI-calling schedule, the AI-call filter/panel/buttons and the `ai_call_*` filter fields). Old AI-call rows in `ipy_call`
  (`source = 'sarvam'`) are hidden from the Calls page and timeline, not deleted. Migrations `240`-`242` delete the three settings
  cards and any saved list, tile or report that named an `ai_*` filter field.
* **Stage 2 (done): Email.** Compose window, the Email buttons on records, Admin -> Email Templates, the mailbox (IMAP) reader and
  its settings card (migration `243`), the open-tracking pixel, the `send_email` workflow step (it now fails with a clear message in
  the run log, as `send_whatsapp` did) and email in the timeline. **SMTP sending stays**: password-reset and alert emails use it.
  Old emails stay in `ipy_email_log`, hidden.
* **Stage 3 (done): AI Summary.** The "Summarise with AI" menu item and its summary window (record page and split view), the call
  "Summarise" button, `POST /api/ai/summarise` and the `summarise_record` workflow action. Lead scoring and the AI Insights panel
  stay, because only the summary was named.
* **Stage 4 (done): Dealer Groups and the EMI / car-loan calculators.** The `/market` feed, the Jev reading of group posts, the
  introductions and call sheet, `/api/market`, the Associates "deal tables" and their Layout Designer sections, the agent's
  `search_market` tool, and `/tools`. The `ipy_market_*` tables, Associates records and the Jev settings card are untouched.
* **Stage 5 (done): WhatsApp, all of it.** Chats, the business API (Meta Cloud, WhatsMarketing), OpenWA linked numbers, drip,
  templates, campaigns, the lookup, the WhatsApp tab and buttons on every record, the live message cards, the WhatsApp reports,
  the `/api/comms` inbox, and the wa.me / SMS / mailto share buttons. Migration `245` deletes the three WhatsApp settings cards.
  `matchContact` (phone number to contact) moved to `integrations/telephony/matchContact.ts` because Android call matching uses it.
  Kept on purpose: the `whatsapp_number` and `whatsapp_name` fields on contacts (they are data), every `ipy_conversation`,
  `ipy_message`, `ipy_wa_*` and campaign table, and the capabilities `whatsapp.send` / `whatsapp.templates` (stored on profiles).
  **Reports** now has its own entry in the left toolbar, since it used to live inside the WhatsApp page.
* **Stage 6 (done): Meta Lead Capture and the Conversions API.** The Facebook lead webhook, the sync, the recovery job, the form-answer
  mapping, the assignment screen, the Meta Conversions sender and both settings cards (migration `246`). **New Facebook leads no
  longer arrive.** Leads already captured, `ipy_lead_inbox`, `ipy_facebook_*` and `ipy_meta_conversion` stay in the database. The
  five `.github/workflows` that read Meta's API were deleted with it. Website, Google Ads, Zapier and portal capture are unchanged.
* **Stage 7 (done, 25 November 2026): Matching, and the Files tab.** Owner: *"Keep Changes history and remove Files tab, Matching
  Leads/Inventory Tab too, also … from backend and Admin Panel."* Gone: the Matching tab on contacts and units (web and phone),
  the shared-matches page `/m/:token` and its public routes, `ai/matching.ts` (the scorer), `/api/ai/match*`, `buyers-for`,
  the saved-matching and feedback routes, the `match_properties` / `match_buyers` workflow actions and the seeded buyer-alert
  workflows, and Admin -> Matching Setup. **Kept:** `core/settings/matching.ts` and its seeded mapping, because the price field and
  the property folder names read it; the Matching screen to edit it is gone, so it holds its last saved values. The **Files tab**
  is removed from the screens only. **Files backend, 25 November 2026 (owner: "go head"):** only the Files tab's own route is gone, `GET /api/records/:id/archive` (download everything as a zip) and `api.archiveUrl`. **The upload, view, rename, delete, list and reorder routes (`/api/files`, `/api/records/:id/files`) stay on purpose**: the same rows serve the property photos on the public website, shared links, contact avatars, the brand logo, site capture and image fields, so removing them would break those. Nothing stored was deleted.
  Saved layouts that still name `matching` or `files` simply drop them. Tables and rows are untouched.
* **Stage 8 (25 November 2026, owner's list of eight):** **The Archive is gone and this supersedes the "Lost leaves the lists after 12 hours" paragraph above.** Migration `247` puts every archived record back in its own module's list with its history and clears the 12-hour timers; `core/entity/lostArchive.ts`, the Archive page and its `/archive/:module` routes (old links redirect to the module), `POST /:module/:id/reopen` and the `archive` list option are deleted. The `archived_at IS NULL` clauses stay (harmless, and the column stays). **Also removed:** the Visits filter and the planned-visit chip (the admin-made "visit planned" field itself is not touched, and **the owner said on 25 Nov 2026: never delete it**), the Tag button in the middle header (tag cards now sit in the left toolbar after Favourites), the favourite item in *More* (now a star beside Call), Team map (screen and `/api/admin/team/locations*`; phones may still upload positions, the "Where the team is" card is kept so it can be switched off), and Capture on site (page, routes, buttons). **The status ribbon is single-choice.**
* **Stage 9 (25 November 2026):** the ribbon's Tags chips are replaced by a **Lost reason** chip (one reason at a time, counts inside its dropdown); the call-log chip shows no count; the tag icon is back in the middle header; Builder Floors opens on *All Builder Floors* (migration `248`); a **List** dropdown in the ribbon manages saved lists, and *Set as default* now stores a per-person default (`POST /api/views/:module/:id/default`, read back by `GET /api/views/:module`). **"Plan Postponed" was removed from Lost Reason on 25 November 2026 at the owner's yes: 2,000 records (1,881 contacts, 92 associates, 27 inventories) were left blank and their ids are kept in `ipy_cleared_picklist_value`, so it can be undone** (`npm run picklists:remove -w @ipropy/server -- <picklist> "<value>" [--apply]`, `.github/workflows/remove-plan-postponed.yml`). Those records are Lost with no reason, so the next edit of one asks for a reason again.
* WHATSAPP.md, docs/OPENWA.md and the long WhatsApp / Facebook / Meta sections below are history, not a description of the running CRM.

---

## WhatsApp is gone. Do not rebuild it without being asked.

**Removed on 2026-09-17, on the owner's instruction:** *"whatever whatsapp thing we have
in our codebase and over in crm.ipropy.com just completely rip it off and I will later on
begin working at it after a fresh start some time later."*

All three doors are now shut. What went: the Meta Cloud API provider and service, the
`wa.me` hand-off and its `ipy_device_send` queue, the auto-reply, the broadcast engine,
the new-lead greeting, the WhatsApp Web accounts, the record's WhatsApp Chat tab, the
compose modal's WhatsApp side, the template editor's WhatsApp tab, the `meta_whatsapp`
integration card and guide, the `send_whatsapp` workflow step, the `whatsapp.*` settings
and the `WHATSAPP_*` environment variables. `.github/workflows/remove-whatsapp.yml` is the
production half — seeding is create-only, so the live rows had to be deleted by hand,
and it copies everything to `*_removed` tables before it does.

**What deliberately stayed, and why:**

* **`ipy_conversation` / `ipy_message` rows on channel `whatsapp`.** Real conversations
  with real customers. The Inbox still reads them; it just cannot send on that channel.
  `Channel` in `shared/src/types.ts` therefore still lists `'whatsapp'`.
* **`ipy_channel_optout` rows on channel `whatsapp`.** Somebody asked not to be messaged.
  That request outlives the integration, and `ConsentChannel` keeps the value.
* **The capabilities `whatsapp.send` and `whatsapp.templates`.** They gate SMS, RCS and
  email templates too, and they are stored on live profile rows — renaming the keys would
  mean rewriting those rows to keep the team's access. The *labels* say "Send messages"
  and "Manage message templates" now.
* **The `whatsapp_number` field on leads**, and the "WhatsApp" options in Lead Source and
  Activity Type. Those are a phone number and two business facts, not the integration.
  Deleting a seeded field drops its column; deleting a dropdown option orphans every
  record that chose it.
* **`wa.me` share buttons** — Share Links, the matching tab, the shared-matches page and
  the mobile swipe. Those are a link a *person* taps to send a property from their own
  phone; nothing in the CRM sends anything. Say so before removing them, because that is
  how a unit reaches a buyer today.
* **Every table.** No migration drops anything, so a rebuild later starts from data.

**A door was already removed once before, on 2026-08-18 (migration `060`).** A linked phone,
the WhatsApp Web mechanism, run through a `wa-bridge/` process: the rep's own number, no
approval, no fee, against WhatsApp's terms. It worked, and working is what killed it —
pointed at a real handset it imported 821 chats, which is a person's private life in a
business database. Scoping them per-user (migration `056`) hid them from colleagues, and
holding them was still the wrong thing.

Removed with it: `ipy_wa_link`, `wa_link_id`/`claimed_at`/`priority`/`message_id` on the
queue, `private_to_user_id` on conversations, the bridge endpoints, the WhatsApp sidebar
page and the `whatsapp_linked` provider. The owner asked for a clean slate so it can be
rebuilt deliberately later.

### The QR-code road was built, and then removed

**2026-09-17:** the owner sent a specification for *Agent Linked WhatsApp* — each rep
links their own number by scanning a QR code, sends and receives inside the CRM. It was
built, under `integrations/whatsapp/agent/`, with a Baileys socket per agent, the linked
device's keys in the database, a history policy, and a Chats screen.

**2026-09-19 it was removed, on the owner's instruction:** *"remove that whatsapp agent
base QR code scan connection that is there in settings there is tab just completely rip
that off, and there is chats dropdown ... remove that chats thing too."* The reason it
could never have stayed is the one already written down when the first version went in
2026-08-18: QR-linking a personal account is WhatsApp's linked-device mechanism, it is
against their terms, and it risks the rep's own number. **The official business route
below is the only WhatsApp road now.** Do not build the QR one a third time.

What went: `integrations/whatsapp/agent/` (authState, claim, historyPolicy, service,
session, store), `api/routes/whatsappAgent.ts` and its `/api/whatsapp` prefix, the boot
hooks in `index.ts`, `web/src/components/WhatsAppLink.tsx` and the Settings → WhatsApp
tab it lived on, `web/src/pages/Chats.tsx`, every `api.whatsapp*` client call, and the
`@whiskeysockets/baileys` and `qrcode` dependencies.

**One file survived the deletion and matters: `integrations/whatsapp/matchContact.ts`.**
It was `agent/matchContact.ts`, and `business/thread.ts`, `business/inbound.ts` and
`business/send.ts` all import it — matching a number to a contact by its last ten digits
is the official road's job too. It moved up a directory rather than being deleted with
its neighbours.

**What deliberately stayed:**

* **Every table**, including `ipy_wa_account` and the messages the agent road wrote.
  No migration drops anything. `ipy_message.route` still reads `'agent'` on those rows,
  and the contact's WhatsApp tab still says which phone each one went through.
* **WhatsApp templates** — asked for by name (*"whatsapp template to keep"*). Admin →
  WhatsApp Templates is untouched and belongs to the official route anyway.
* **`/chats`**, which now renders `BusinessChats` — the official number's shared inbox.
  It is no longer a header tab and no longer in the drawer; the WhatsApp icon beside a
  phone number is the way in, and the page says so itself when no provider is connected.

**`HeaderTab['kind']` no longer has `'chats'`, and production's saved arrangement still
names it.** `arrangeHeaderTabs` therefore drops any kind this build does not have, rather
than rendering a tab that goes nowhere — pinned by `tests/headerTabs.test.ts`. Anything
fixed *added* to that header later still needs its own append line, for the opposite
reason: an arrangement saved before a page existed cannot have meant to leave it out.

**Two WhatsApp controls, and they deliberately go to different places** — the owner asked
for this on 17 September. The small **icon beside a number** stays inside the CRM: the
composer over the record where there is one, `/chats?to=…` otherwise, where a manager can
read the thread and the timeline records it. The labelled **button on the record header**
leaves: `https://api.whatsapp.com/send/?phone=…` through `openExternal`, so the rep writes
in WhatsApp itself. Only that button leaves. `openExternal` and not a plain link, because
`window.open` returns null inside the phone app and the tap does nothing at all.

**A destination that lives only in the header's module switcher is invisible on most
screens** — the switcher is `lg:block`, so below 1024px it is not on the screen at all.
Anything a rep needs on a laptop or a phone goes in the drawer too.

## The official WhatsApp Business route, through a BSP

**18 September 2026, the owner:** *"The feature of Personal whatsapp Agent wise not use to
me, i need Bussiness API Integration."* So the CRM now has both, and the official one is
what the business will use. The agent-linked route is **not** deleted — his own §13 asks
for the two to stay separate with the route recorded on every message, and `ipy_message.route`
('business' | 'agent', migration `158`) is that record.

**One contract, four adapters, and nothing hard-coded to a vendor**
(`integrations/whatsapp/business/`). `WhatsAppBusinessProvider` extends the same
`WhatsAppProvider` contract in `providers/types.ts`, which outlived the agent route that
first needed it: a provider asked for a capability it lacks throws `NotSupportedError`
rather than returning quietly, because a send that silently does nothing is the failure
mode that let 40,000 birthday messages queue unnoticed.
Moving from AiSensy to Gupshup is an admin switching an integration card; no conversation
moves, because the history was never the vendor's to hold — provider ids sit *beside* the
CRM's own ids, never instead of them.

**What each adapter can do is what its own live documentation says, checked on the day:**

* **Meta Cloud API** — `POST /{phone-number-id}/messages`, text, media, templates, status
  webhooks, mark-read. The graph version and base URL are **settings, not constants**:
  Meta retires versions on a schedule, and a hard-coded one is a dead integration on a date
  nobody has in their calendar. Written from knowledge and **not yet checked line by line against
  Meta's live reference**. That page *was* unreachable from the remote container this was written
  in, but **`developers.facebook.com` is reachable now** (2 November 2026: plain `curl` from the
  developer's Mac answered 200, and Firecrawl reads it too), so the check can be done rather than
  assumed; the Test Connection button is still what proves it against the real account.
* **AiSensy** — `POST https://backend.aisensy.com/campaign/t1/api/v2`, which sends an
  **approved template and nothing else**. So its adapter declares `templates` and *not*
  `text`, and a rep typing a free reply is told before they press send rather than after.
* **Gupshup** — `POST https://api.gupshup.io/wa/api/v1/msg`, form-encoded, key in an
  `apikey` header: text, media and templates, and a template list to sync.
* **whatsmarketing.in** — **the one the business actually bought**, and it has a real
  adapter now (`business/whatsMarketing.ts`), written from their own API documentation
  v1.0, which the owner sent on 19 September 2026. Until then it was the Cloud-API-shaped
  guess, and **the guess was wrong in four ways**: the token goes in the form body as
  `apiToken` rather than a Bearer header, requests are form-encoded rather than JSON, the
  paths are `/whatsapp/send` and friends rather than `/{version}/{phone-number-id}/messages`,
  and — the expensive one — **a refused message answers HTTP 200** with `{"status":"0"}`.
  An adapter that trusts `res.ok` records every refusal as a send, and a rep watches a tick
  appear for a message the customer never got. `tests/whatsMarketing.test.ts` opens on that
  case for exactly that reason.

  **Their replies are polled, not pushed** (`business/pollInbound.ts`, every
  scheduler tick). This is not a nicety: the CRM works the 24-hour window out
  from its own record of the last inbound message, so with nothing ever
  arriving `window_expires_at` is never set, every conversation reads as
  permanently shut, and **a rep cannot reply to a customer who has just
  written** — the composer offers templates only and `sendOnBusinessNumber`
  refuses the send. That was found the moment the owner connected it and tried.
  The poller reads `/whatsapp/subscriber/list` (ordered by most recent) then
  `/whatsapp/get/conversation`, and hands each message to `receiveInbound` —
  **the same function the webhook calls**, so there is one place that matches a
  contact, opens the window and notifies an agent, and so re-reading a thread
  is free. Two things in it are pinned by `tests/whatsMarketingPoll.test.ts`
  because they fail silently: a row from `sender: 'bot'` must never be replayed
  as something the customer said, and **identity decides what is stored, never
  the clock**.

  That second one cost 20 September 2026 and is the rule to keep. The poller
  remembered when it last looked and skipped anything stamped earlier — correct
  only if a message becomes readable the moment it is stamped, and
  WhatsMarketing's does not. The owner's "hey" was stamped 07:27:30 UTC, was
  still invisible to a visit at 07:45, and first appeared at 07:48. By then the
  watermark was past it, so it was skipped, and would have been skipped for
  ever. **The poller reported success every single minute throughout.**

  Widening the window was tried twice — fifteen minutes, then forty-five — and
  both are the same bug with a longer fuse: any window is a bet on somebody
  else's worst lag, and losing it is silent. So the window is gone. Every visit
  offers everything it can see and `receiveInbound`'s unique insert on the
  provider message id decides what is new. Identity is a fact; a timestamp is a
  guess about another company's clock. Two bounds keep it cheap rather than
  honest-but-expensive: `HISTORY_FLOOR_DAYS` (a *floor*, measured from now and
  a week back, so it can never creep past something unseen — it exists only so
  a vendor returning a year of history does not import a year) and a `seen`
  set seeded once per process from `ipy_wa_webhook_event`, which makes both the
  repeat visit and the restart free. `seen` is an optimisation and never the
  guarantee.

  **Store everything, announce what is fresh.** `ANNOUNCE_WITHIN_MS` in
  `business/inbound.ts` is six hours: a message older than that is written to
  the inbox, the record and the timeline, and rings nobody. Without it the
  first visit after a vendor is connected — or after its lag catches up — buzzes
  the team's phones about conversations from Tuesday, and a team that switches
  notifications off is how the useful ones get lost.

  **What a customer actually sends, read from their live API on 20 September
  2026 rather than from anybody's documentation:** WhatsMarketing store the
  *entire Meta webhook envelope* against an inbound row —
  `{object:'whatsapp_business_account', entry:[{changes:[{value:{messages:[…]}}]}]}`
  — and a small `{messaging_product, to, text}` against an outbound one. A
  customer's row says `sender: "user"`; ours says `sender: "bot"` with the
  agent id in `agent_name`. Their PDF says none of this, which is why six of
  the owner's messages read as unreadable while the poller reported success
  every minute. The envelope goes to `metaCloudProvider.parseWebhook`, the
  parser the CRM already has for exactly that shape — **one parser, so the
  webhook door and the polling door learn a new message type together.** A
  copy would drift, and the way it drifts is that one of them quietly stops
  understanding a customer.

  **`handle` is a matching key and must never be a destination.** Every
  free-text reply this CRM ever attempted failed on that, and the error said
  something else entirely. `ipy_conversation.handle` is the last ten digits on
  purpose — it is what matches a contact whose mobile might be stored as
  `9891222206`, `+919891222206` or `0 9891 222206` — and `sendOnBusinessNumber`
  was handing it to the provider as the number to send to. WhatsApp read ten
  digits as a different person from the `919891222206` who had just written in,
  found no session for them, and refused with *"Sending message outside 24 hour
  window is not allowed. You can only send template message to this user."*
  Which reads exactly like a window bug and is not one: read off production on
  20 September 2026, `window_expires_at` was the following morning and the send
  was refused anyway.
  Migration `163` adds `ipy_conversation.wa_id`, WhatsApp's own id, written from
  every inbound message so threads that predate it heal themselves the first
  time their customer writes again. `dialableNumber` in `business/send.ts`
  prefers it, then a number the caller already gave in full, then the record's
  `country_code` + `mobile` through `toInternational` — and **refuses rather
  than assuming +91**, because a silent Indian default sends an NRI buyer's
  message to a stranger and cannot be taken back.
  The two sends that did work, on 18 September, went to handles that happened
  to be longer than ten digits. That is the whole reason this looked
  intermittent.

  **The same rows carry delivery receipts for what *we* sent**, also
  undocumented: `message_status`, `delivery_status_updated_at`, `read_time`
  and `failed_reason` on a `sender: "bot"` row. `readOutboundStatus` hands
  them to `applyStatus` — the webhook's own function, which only moves a
  status forward and claims each one once, so re-reading a thread every minute
  is free. Without this the CRM knows only that it handed a message over, and
  **a campaign report could count attempts and never arrivals** — "sent 900"
  meaning nothing at all.

  **Their template listing contains a live Meta access token**, in
  `template_json` and `raw_data`, and on 20 September it reached a GitHub
  Actions run log before anybody noticed. That log was deleted and the token
  must be treated as exposed. `test-whatsmarketing.yml` now pipes every
  response through a `redact` filter — the credential-bearing fields by name,
  plus Meta's `EAA…` prefix generically. **A vendor's response is not ours to
  trust with a log**, and this is the second time a third party's payload has
  carried something it should not; assume the next one does too.

  **The diagnosis came from the poller's own report, not from the vendor.**
  `whatsapp.last_poll` carries the handle the newest visible message came from,
  how many were already held, and what was dropped, by cause. Before that,
  "stored 0" covered five different failures. The raw-thread probe was tried
  first and cannot work: it needs a repository secret that is not set, and the
  live key exists only encrypted inside the CRM — printing a credential to
  fetch a diagnosis is the wrong trade.

  **A template row carries two ids and their documentation names neither as
  the one to send with.** `template_id` is Meta's long id
  (`1574812586925817`); `id` is their own row (`340813`). The adapter sent
  Meta's, on the strength of the send parameter sharing its name, and on
  20 September their API answered *"Message template not found."* about a
  template that had synced from them minutes earlier — a red bubble in front
  of the owner. Both are kept now (`otherId`), and `sendTemplate` retries with
  the other one **once, only on that exact refusal**: a blanket retry would
  double every real failure, and this one is narrow enough that the worst case
  is a second refusal nobody sees. When it works the log says which id did it
  — `whatsmarketing accepted the other template id` — and **that is the line
  to come back and write down here**, because it is the only way this stops
  being a guess.

  **`org.country_code` (migration `164`) is the other half of the dialling
  rule.** Refusing a number with no country code is right — `toE164` assumes
  India, and an unseen Indian default sends an NRI buyer's message to a
  stranger — but on 20 September the owner met the other end of it: most of
  the 22,988 contacts were imported with a ten-digit mobile and no
  `country_code`, so **every one of them was unreachable**, refused before the
  provider was called. What the warning is about is a default *nobody can
  see*. This is a row with a label in Admin → Settings, seeded `91`, and a
  contact carrying its own code still wins over it.

  **And the refusal after that one is not ours, which is the point of writing
  it down.** The owner sent the same template twice on 20 September: 10:52 UTC
  answered *"Message template not found."*, and 11:00 UTC reached Meta and came
  back *"(Error Code : 131049 )In order to maintain a healthy ecosystem
  engagement, the message failed to be delivered."* — read off production, not
  from the screen. **131049 is Meta limiting how many marketing messages one
  person may receive**, and nothing on this side lifts it: the customer writing
  in first (which opens the 24-hour window) or a utility-category template are
  the only two ways past it. What changed between the two attempts is **not
  established** — either the template-id retry reaching production or a sync
  refreshing the minute-long `templateCache` would produce it, and both are
  possible in that gap.

  `business/whyItFailed.ts` puts a plain sentence in front of the codes we
  recognise and **keeps the provider's own words after it**, because the
  original is what a support conversation with the vendor is about and an
  unrecognised code must stay readable. An unknown code is passed through
  untouched rather than guessed at (`tests/whyWhatsAppRefused.test.ts`).

  **Their `category` is useless for this and it looks useful.** All ten synced
  templates read `general` — WhatsMarketing's own word, from `check_wp_type` —
  so the CRM cannot tell a marketing template from a utility one, which is
  exactly the fact 131049 turns on. Do not read that column as Meta's category.

  Two more things worth knowing before touching it. Their templates are addressed by a
  numeric `template_id` from their dashboard, so a name is resolved through their list
  endpoint first and a miss is refused *naming the template* rather than posting a blank id.
  And **their documentation has no inbound webhook section at all** — §17 says delivery
  webhooks need their support team. So `parseWebhook` reads the two shapes it can recognise
  without inventing one, and **logs the body** of anything else rather than dropping it:
  an unrecognised delivery has to become a fact somebody can read, not a customer's message
  that quietly never arrived. Until they enable a callback, replies do not reach the CRM.

  `cloudCompatibleProvider` stays in `resellers.ts` — it is still the right answer for the
  next reseller that genuinely does proxy the Cloud API.

**The webhook is `/api/webhooks/whatsapp/:slug`, one door per provider**, and every delivery
is verified by the adapter that owns it — Meta's `hub.challenge` handshake and an app-secret
signature over the **raw** body (re-serialising the parsed JSON changes the bytes and reads
exactly like a wrong secret), a constant-time shared token for the resellers. It answers 200
first and works second, because every provider retries anything it does not hear a prompt
200 for.

**Three rules the inbound path is built on**, all pinned by
`tests/integration/whatsappBusinessWebhook.test.ts`:

* **Seen once.** `ipy_wa_webhook_event` claims a delivery by unique insert — the insert *is*
  the check, because a SELECT-then-INSERT lets two racing deliveries both through. Meta
  retries for days; without this the agent is notified twice for one sentence.
* **Never a silent duplicate contact.** An unknown number opens a thread with no record
  attached and waits for create / link / ignore.
* **A status only moves forward.** Providers deliver them out of order, and a late "sent"
  would otherwise un-read a message the customer has plainly read.

**One trap this cost a test run to find, and it is rule 8's cousin:** a parameter used both
as a timestamp and as the left side of `+ interval` deduces two types and Postgres refuses
the whole statement — *"inconsistent types deduced for parameter $2"*, at runtime, with a
customer's message in hand. Every position is `$2::timestamptz` now.

**Built so far:** the provider layer, the four adapters, the webhook (verify, dedupe,
inbound, status), sending text and templates with the 24-hour window and opt-out enforced
*before* the provider is called, the four integration cards with their secrets encrypted,
and `GET /api/whatsapp-business/status` so a screen can ask what the live provider can
actually do before offering a control.

**A seeded integration card with no `PROVIDER_FIELDS` entry is a card nobody can fill
in.** The four rows in `db/seed/automation.ts` existed for a day while
`admin/IntegrationsAdmin.tsx` had no fields and no guide for them, so the Integrations tab
showed four WhatsApp cards with nothing to type into — which reads exactly like the
feature not being there, and is how the owner reported it. Both halves are in now, and
every key named is one the adapter actually reads (`metaCloud.ts`, `resellers.ts`): a
field the server never asks for is worse than a missing one, because somebody fills it in,
presses Test, and the failure says nothing about why.

**The Chats screen and the contact tab are on this route now** (`pages/BusinessChats.tsx`).
Three columns: the queue, the conversation, and the CRM contact **linked rather than
copied** — a lead's budget repeated on this screen is a second copy to keep in step, and the
first time the two disagree nobody knows which is true. `/chats` **is** the business inbox now — the per-agent
screen it used to fall back to was removed on 19 September 2026. It is no longer a header
tab; the WhatsApp icon beside a phone number is the way in.

**It wears the split view's clothes, and that was an instruction.** 20 September 2026,
against a screenshot of the leads page: *"you've got this page and the beauty of this page
right, similar beauty and type I want for my whatsapp module page also"*. So the queue row
**is** the split view's row rather than something like it — the open one marked by a `span`
and not a `border-l` (two `border-*` utilities on one row let Tailwind's stylesheet order
pick the colour, and the marker came out slate on slate once), a bold name, the last
message under it, and the time above one chip on the right. Two lines each side; two chips
on two lines with two different right edges is what makes a queue look ragged.

The conversation header is the record header: avatar, one name line that truncates rather
than wraps, a fact strip under it that never wraps, and the actions as the same grey
circles that fill with their own colour on hover. It was five bordered buttons and two
dropdowns wrapping onto a second row, which is what he was looking at when he asked.
`ACTION_BASE` / `ACTION_REST` / `ACTION_CIRCLE` moved out of `IpropyWorkspace.tsx` into
**`lib/actionCircle.ts`** for the reason this repo keeps re-learning: a second copy of
three class strings is a second thing to keep in step, and the first time they disagree
the same button looks different depending on which page you arrived from. The `*_REST`
string stays separate from the shape because a button that is *on* needs its own
background, and a later `bg-*` in the same class list does not win.

**The whole contact sits beside the conversation now, and one set of
components draws it everywhere.** 20 September 2026, the owner: *"I don't
need it there instead all those details … I do not want to switch screen
during whatsapp chat and then and there I want all info of that record
everything in the right pane."* The pane used to hold two summary cards and a
link, so answering "what is their budget" meant leaving the chat and coming
back to two new messages.

Three pieces came out of `IpropyWorkspace.tsx` rather than being copied, which
is the whole point:

* **`lib/recordPanes.ts` — `useRecordPanes(module)`** decides which fields a
  record's header strip and field cards show: Admin → Split View first, the
  Layout Designer second, the module's own flags last. **No screen names a
  field.** A copy of this reasoning would drift, and the way it drifts is that
  one screen learns about a new Split View setting and the other does not, so
  the same record reads differently depending on where you came from.
* **`components/RecordBlocks.tsx` — `FieldBlock`, `NotesPanel`,
  `HeaderFieldStrip`.** The strip owns its own `ResizeObserver` and the
  count-what-fits rule (invisible rather than unmounted, or the measurement
  that produced the count stops being true). `data-testid="header-fields"` is
  still on it, so `e2e/splitViewHeader.spec.ts` measures the same element.
* **`components/ChatRecordPane.tsx`** puts those cards in the Chats right
  column, on **the same query keys** the record page and the split view use —
  so an edit made in the chat invalidates the record page, and opening one
  warms the other.

The chat header carries the same strip (`ChatHeaderFields`), which is a
component of its own only because `useRecordPanes` is a hook and the header
renders inside a conditional.

**Unproven in a browser**, like everything else on this screen: the Chats
pane only renders when a provider is connected and none is on a developer's
database. What is proved is that the split view is unchanged — typecheck,
967 unit tests and the full build are green, and its specs still find the
strip they measure.

**The inbox is shared, and who sees what is the rule that matters.** An admin sees every
thread; everybody else sees their own and the unassigned queue, and **not** one another rep
is working — two people answering one customer is what a shared inbox exists to prevent.
A manager who needs to read it uses the contact's WhatsApp tab, where the CRM's ordinary
record permissions decide, as everywhere else. Take / assign / transfer / mark unread /
open / pending / resolved are all there, a hand-over tells the person losing the thread, and
the header shows who else is looking (in memory, 45 seconds, because it is true for half a
minute and nobody wants to read it tomorrow).

**Rule 8 again, the fifth time, and an integration test caught it rather than production.**
The inbox list bound the user id even for an admin, whose visibility clause is `TRUE` and
names no parameter — Postgres refuses the whole statement with *"could not determine data
type of parameter $1"*, which on screen is an empty inbox for admins only. The clause and
its parameters travel together now (`visibility()` in `business/inbox.ts`).

**The record's WhatsApp tab finds its thread by number, not only by link.**
`matchContact` attaches a conversation to a record when a message arrives,
which is the right moment to *try* and the wrong moment to depend on: the
contact may not exist yet, two records may share the number, or it may sit in
a field the matcher does not read (it reads `uitype = 'phone'` **and**
`storage = 'column'`, so an admin-created phone field — always `json` — is
invisible to it). On production, 20 September 2026, a thread from 9000010000
sat unlinked beside a contact holding that exact number, and the tab showed
nothing, which reads as WhatsApp being broken. The route now matches
`c.record_id = $1 OR c.handle = ANY($2)`, the handles coming off the record
`getRecord` has already authorised — so nobody reads a thread whose contact
they cannot open, and linking becomes tidiness for the shared inbox rather
than the thing the tab depends on. The empty-array guard matters: an unguarded
`= ANY('{}')` is not an error, it simply matches nothing, and the day somebody
inverts that condition it would match everything.
**And sending from a record takes the link** (`conversationFor` in
`business/send.ts`): a person pressing Send is the one moment all three
failure cases are settled, and `COALESCE` means it never steals a thread that
already belongs to another record.

**The contact's WhatsApp tab shows both roads in one column**, with a line saying which
number each message went through: one customer had one conversation even if it reached them
two ways.

**Approved templates and what fills their blanks** (`business/templates.ts`, Admin →
WhatsApp Templates). Meta approves the wording and freezes it, so the only CRM decision is
what goes in each `{{n}}` — and that is **metadata, not code**: a mapping names a field
through the same Field Manager every screen reads, checked against the module when it is
saved rather than when a customer is waiting. The other three sources are the agent
sending it, the business name (`org.name`, the one the header reads) and a literal.

Three rules, pinned by `tests/integration/whatsappTemplateMapping.test.ts`:

* **A sync never touches a mapping.** The provider owns the wording, status and category;
  the CRM owns the blanks. `ON CONFLICT DO UPDATE` deliberately omits `variable_map`,
  because syncing to pick up one new template must not empty the other twelve.
* **A picklist fills with its label**, never its stored value — those two have drifted on
  this database before, and the customer would read the wrong one.
* **An empty blank is named, not sent.** WhatsApp refuses the message anyway, and "failed"
  sends a rep hunting; `{{2}} field:email is empty on this record` is fixable in ten
  seconds. The composer previews the filled text before it goes, because a positional
  template is unreadable in the abstract.

**The nine templates seeded before the removal are still in the database**, and they map in
the *old* vocabulary (`contact.first_name`). `resolveTemplate` reports those as "needs
setting again" rather than slicing the prefix off blindly — which would have produced
nonsense, looked up nothing and sent a blank. Their wording is still useful, so they are
listed for re-mapping rather than deleted.

Parameters are filled **server-side** through `recordService`: a screen that posted them
back could send a customer a budget its user is not allowed to read.

**The icon beside a number is a composer now** (`components/WhatsAppComposer.tsx`). The
Chats screen is the right place to *work* an inbox and the wrong place to answer one
question about the person already on screen, so with a record in view the icon opens a
small dialog over it: the last few lines of the thread, a box, Send. Provided by
`WhatsAppComposerProvider` beside `CallDispositionProvider` on the record page and the
split view, so it knows which record the number belongs to.

Four rules it holds to:

* **Nothing is offered that WhatsApp would refuse.** `composerMode()` in `lib/whatsapp.ts`
  needs both halves — inside the 24-hour window *and* a provider that can send free text.
  AiSensy can never, window or no window, so there the box is replaced by the template
  list with the finished wording shown first.
* **Looking writes nothing** (`business/thread.ts`, `GET /threads/by-number`). A
  conversation created on a glance would put an empty thread in the team's shared queue
  for every number anybody hovered over. `sendOnBusinessNumber` creates it, on the first
  message that actually goes.
* **The record is the gate, not the thread.** Messages come back only when the caller
  names a record and `recordService.getRecord` allows it — the same rule as the contact's
  WhatsApp tab. Without one the answer still carries the window state: enough to choose a
  control, nothing to read.
* **With no provider switched on, nothing changes.** `WhatsAppComposerProvider` supplies
  no context until `status.connected`, so the icon stays the link to Chats it is today
  rather than opening a dialog that can only apologise. `e2e/whatsappComposer.spec.ts`
  pins that fallback, because it is what production is running right now and it is easy to
  lose while adding the thing that replaces it.

**The composer itself has never been opened in a browser** — no provider is connected
anywhere this can be tested, so what is proved is the thread lookup
(`tests/integration/whatsappComposerThread.test.ts`), the mode decision
(`tests/whatsappComposer.test.ts`) and the fallback.

`waDigits` moved from `components/WhatsAppButton.tsx` to `lib/whatsapp.ts` for a reason
worth repeating: a component that imports the app's store cannot be loaded by a `node`
test at all, because the store reads `localStorage` as it is constructed. Importing one
helper out of a component pulled the whole store in and broke an unrelated suite.

### Three bugs the owner found in an hour, 20 September

All three were live, and two of them had never run at all.

* **Moving a record between the modules had never once worked.** *"Bug in Move to Lead"* —
  the dialog answered "Lead Status is required" and the record stayed where it was.
  `moveRecord` deliberately drops both modules' stage values (*"Available" is not a thing a
  person can be*) and left the destination to "apply its own mandatory default".
  **Neither module's stage field has a default**: both are mandatory with an empty
  `default_value`, so every move in both directions failed validation, silently, since the
  day it was written. It now sets the destination's **first dropdown option**, read off the
  picklist rather than the word "New" written into the file — a hardcoded value is a move
  that breaks the day somebody edits a dropdown. The stage field is also found by name *or
  column* now, the same `lead_status`/`status` drift as everywhere else.
  `tests/integration/moveBetweenModules.test.ts` moves one each way.
* **Every WhatsApp send died on the opt-out check.** *"Unknown field referenced in the
  request"* is the error handler's wording for Postgres 42703, and the cause was
  `SELECT id FROM ipy_channel_optout` — a table keyed on `(handle, channel)` that **has no
  `id` column and never has**. It is `SELECT 1` now.
  **Why it survived is the part worth keeping:** nothing had ever run it. The composer has
  never been opened against a live provider, and every test that calls
  `sendOnBusinessNumber` expects it to refuse *earlier*, at "no provider is switched on" —
  so the first thing to reach that line was a customer waiting for a message.
  `tests/integration/whatsappSendReachesTheProvider.test.ts` switches a provider on for
  exactly that reason: it is the only way to make those queries execute.
  **The lesson generalises.** A guard that every test trips over is a guard that hides
  everything behind it. Where a path is gated on configuration this CRM does not have in a
  test database, the test has to supply the configuration, not accept the refusal.
* **Click-to-call is not broken.** *"Your phone did not pick that up"* is the documented
  behaviour when the paired handset does not answer, and the desk hand-off it falls back to
  worked — the Log call dialog opened. The real cause is almost certainly the one already
  written down: **every installed copy of the app predates `placeCall`** and will until
  somebody rebuilds and re-installs it, which cannot be done from this container (there is
  a JDK and no Android SDK). The message says that now rather than asking whether the phone
  is switched on, which sends a rep checking a phone that is working perfectly.

### What is actually proved, read off production on 20 September 2026

The owner asked whether the foundation is strong and whether he can stop
opening WhatsMarketing, and said he doubted it. `.github/workflows/whatsapp-audit.yml`
is the answer: read-only, one promise at a time, **and it prints the zeros**,
because a feature that has never once run is invisible from every screen.

What the numbers said:

| promise | evidence |
|---|---|
| a customer's message arrives | inbound rows through to 10:25 that morning |
| a rep replies inside 24 hours | 4 outbound, all `read` |
| the CRM learns what arrived | 4 delivered and 4 read stamps, from the poller |
| a thread finds its contact | 5 of the 6 business threads linked |
| the inbox stays clean | 6 business threads, **0** odd handles |
| a template reaches somebody | **2 attempts, 0 arrived — never once** |
| a photo or document moves | **0 files kept**; nothing has ever gone either way |
| a campaign runs | **0 campaigns have ever existed** |

**The 120 imported personal-WhatsApp threads are correctly invisible.** They
carry group ids (`+120363…`) and malformed handles, and every one of them has
a `wa_account_id`, which is exactly what `listConversations` filters on. Worth
knowing because it looks alarming in the table and is the filter working.

**The ten synced templates genuinely have no blanks** — wording is 119 to 617
characters and not one contains `{{n}}`, so "0 mapped" is correct rather than
unfinished. Checked with `length(body_text)`, since empty wording and wording
with no placeholders both read as zero blanks and mean opposite things.

**Two conversations hold no messages at all.** A send that fails creates the
thread and then throws, so the empty row stays in the team's queue reading
"No messages yet" — the owner saw two of them. Cosmetic, and still a promise
broken: `business/thread.ts` says looking writes nothing.

**Three things still need WhatsMarketing's own dashboard**, so the answer to
*"never open it again"* is **not yet**: a template can only be **read** here,
never written and submitted for Meta's approval; their inbound webhook is
switched off, so replies are polled rather than pushed; and the account itself
— business profile, display name, credit — is theirs.

### Opened in a browser with a provider connected, 20 September 2026

Every line in this file that said *"never opened in a browser"* about WhatsApp
was true until this. A provider **was** connected — Meta Cloud pointed at a
local stub through its own `baseUrl` config, which is why that field being a
setting rather than a constant paid for itself — a customer's message was put
through the real webhook, a reply was sent, receipts came back, templates
synced, and a campaign ran. Six faults came out of it, and **all six were
invisible to 812 unit tests, 661 integration tests and a clean typecheck**,
because every one of them lives past the "no provider is switched on" guard.

* **Every fact in the chat header was invisible.** `HeaderFieldStrip` measured
  with `child.offsetLeft`, which is relative to the nearest *positioned*
  ancestor rather than to the strip. In the split view the two happen to agree;
  in the Chats header the strip sits 390px in, so every field computed as "does
  not fit", all of them went `invisible`, and the header showed a lone `…`. It
  measures from `getBoundingClientRect()` now. **A latent bug the split view
  could never have shown.**
* **The contact's name read "Riya …".** Sharing a row with the assignment box
  and the last-message line, `min-w-0 truncate` made the name give way first —
  three characters of the one thing on that screen that has to be readable. The
  name floors at `9rem`; the last-message line yields instead, and the queue row
  beside it already says the same thing.
* **The strip repeated the two biggest things on the screen.** "Full Name" is
  the heading and "Mobile" is the line under it, and between them they ate the
  whole strip. Both are dropped through metadata — `labelFields` and the phone
  field `useRecordPanes` already finds — never by naming a field.
* **A refused message said "Something went wrong on our end."** The server knew
  exactly why (`whyItFailed` was already writing the reason onto the row); it
  rethrew the raw error, which became an unhandled 500, which the client can
  only render as that sentence. `sendOnBusinessNumber` throws a
  `BadRequestError` carrying the same words now, and the screen refreshes on
  failure so the rep's own message stays in the thread marked NOT delivered with
  the reason under it — which is what WhatsApp does and what the bubble was
  already built to draw. **Before this a failed message vanished off the
  screen entirely.**
* **Two providers implemented template sync and never declared it.** Meta's
  `listTemplates` reads `GET /{waba-id}/message_templates` — the reason the
  setup guide asks for a WABA id — and Gupshup's reads their own list, but
  neither had `templateSync` in its capability set, so the Sync button answered
  *"whatsapp_meta does not hand its template list back"*. It does.
  Pinned in `tests/whatsappProvider.test.ts`.
* **"Reached the phone" counted the customer's own messages.** An inbound row
  is stored `delivered` the moment it arrives, and the Health tile counted every
  status rather than outbound ones — so it read **17 against 8 sent**. A
  delivery receipt is about a message we sent.
* **And the Health page named WhatsMarketing whichever provider was connected.**
  It reads the connected card's own name now.

**The one that would have cost money: a campaign previewed as "Send to 84" with
all 84 rows reading "Will be skipped".** An unmapped blank is unfilled for
*everybody* — WhatsApp refuses a template with a hole in it — and `reachable`
cannot see it, because it counts who has a number. So the approver is shown a
number, approves it, and not one message goes. That is precisely the failure
this whole feature exists to prevent, wearing the feature's own clothes.
`previewCampaign` answers `unmapped` separately now, the dialog says *"Nobody
would get this"* above the sample names rather than below them, and the Send
button is disabled until the blanks are mapped.
`tests/integration/whatsappCampaigns.test.ts` pins both halves — an unmapped
blank is named, a mapped field that is empty on one record is still an ordinary
per-person skip.

**What the walk proved works, first time, end to end:** a customer's message
through the real webhook opens a thread, matches the contact by number, writes
`wa_id` and opens the 24-hour window; a free-text reply reaches the provider and
shows as sent; delivered and read receipts arrive signature-verified and move
the status forward only; a template syncs from the provider and its blanks fill
per recipient; a campaign freezes its audience at approval and sends **exactly
ten a minute** (measured — an earlier "nothing is sending" was the dev server
restarting on every edit and resetting the timer, not a bug); and the messaging
report counts real outbound traffic for the first time.

**The familiarity half, which was the other thing asked for.** The conversation
sits on a tinted canvas so a white incoming bubble reads as a bubble; the date
is one chip down the middle (`dayLabel` in `lib/whatsapp.ts`) instead of a full
date on all forty bubbles from one afternoon, and the bubble keeps the clock
alone. `tests/whatsappDayLabel.test.ts` pins that it compares **calendar days,
not hours elapsed** — 11pm and 1am are different days however close they are.

**How to do this again, because it is the only way these are found.** Point
Meta Cloud's `baseUrl` at a local stub that answers the Cloud API's shapes,
switch the card on, and post to `/api/webhooks/whatsapp/meta`. A guard that
every test trips over is a guard that hides everything behind it; the test has
to supply the configuration, not accept the refusal.

### The Health page was an empty grey box, and the guard is why

**20 September 2026, the owner, against two screenshots** — `/whatsapp/health`
and `/admin/whatsapp`, both showing nothing but a grey rectangle: *"whats wrong
in here dude"*.

Two faults, and the second is the one worth keeping.

* **`whatsAppOverview` counted templates with `body LIKE '%{{%'`.** The column
  on `ipy_whatsapp_template` is **`body_text`**; `body` has never existed. So
  Postgres refused the whole statement (42703), `/overview` answered 500, and
  the screen had nothing to draw. This is rule 8's neighbour — the SQL is a
  string, so typecheck cannot see a wrong column and a unit test with a mocked
  `db.query` accepts any statement at all.
* **A failed request is not a loading one.** The page guarded with
  `if (isLoading || !data)`, and on an error `isLoading` is false while `data`
  stays undefined — so it held its loading skeleton **for ever**. That is why
  the report could only be "what's wrong in here": an empty grey box names
  nothing. It now renders the error, says the rest of WhatsApp is unaffected,
  and prints the reason. **Any screen written as `isLoading || !data` has this
  bug waiting**; the pattern is the finding, not the one page.
  `admin/SharingAdmin.tsx` and `admin/MatchingSetupAdmin.tsx` still carry it —
  left alone because neither has been reported and neither could be checked
  against a failing request from here, but they are the next two to meet it.

`tests/integration/whatsappOverviewLoads.test.ts` runs every query in that
function against a real database and was checked both ways: it fails with
*column "body" does not exist* on the old code and passes on the fix. It
asserts no business meaning on purpose — what broke was whether Postgres would
accept the statement at all.

**And a trap that cost a run on the way in: a SQL comment inside a template
literal may not contain a backtick.** `` -- `body_text` is the column `` ends
the string, and esbuild fails with *Expected ")"* pointing at the next word,
which reads like a broken query rather than a broken quote.

## Campaigns: one template, many people, once each

**19 September 2026, the owner: "now start campaigns"** — the next thing in his own order
after the inbox.

**This feature exists under one rule, and the rule is this repo's own history.** On 13 and
16 September a *daily* workflow whose condition list had emptied itself queued 40,515
WhatsApp messages — 20,209 people holding two each — and nobody received one only because
no provider was connected. Luck, not a safeguard. A campaign is deliberately "message many
people", so "refuse to match everybody" cannot be the protection. These are, and each one
is tested:

* **Nothing sends until a person approves a number they have been shown.** The screen has
  no Send button until the preview has run; the button then *carries that number*, approval
  passes it back, and the server refuses a mismatch — so an audience that moved between
  reading it and approving it stops rather than surprises. `audienceVerdict` is pure and
  exported for exactly that reason (`tests/campaignCeiling.test.ts` walks every threshold).
* **The audience is frozen at approval.** One row per recipient in `ipy_campaign_recipient`,
  written then. A saved view widened afterwards cannot grow a running campaign, because
  nothing re-reads the view. Pinned by `tests/integration/whatsappCampaigns.test.ts`, which
  approves, then adds a matching contact, then checks the campaign is still the size it was.
* **Once each**, by a unique index on `(campaign_id, record_id)` rather than by whoever is
  careful — and **once per number**, not per record: two contacts on one husband-and-wife
  handset are one person. Worth knowing that `createRecord` already refuses a second record
  with the same *mobile*, so the way this really happens is an `alternate_phone` matching
  somebody else's mobile, or an import, which bypasses the duplicate check.
* **A ceiling.** Over 500 needs an explicit second confirmation; over 5,000 is refused
  outright. Twenty thousand has been queued by accident here once already, and splitting a
  genuine large campaign costs an afternoon rather than a reputation.
* **Every refusal is a row somebody can read** — opted out, no number, a blank the template
  needed. The birthday messages were invisible until somebody thought to count the queue.
* **Opt-out and the 24-hour window are not re-implemented.** Every message goes through
  `sendOnBusinessNumber`, the one send path, which already refuses both. A refusal marks
  that recipient and the campaign carries on: one person who opted out must not stop the
  other three hundred. An opt-out or a shut window reads as `skipped` (the customer's
  answer); anything else is `failed` (something to look at).
* **Ten a minute, on its own clock** (`startCampaignSending`). Not a throughput decision: a
  campaign approved by mistake has a minute in which somebody can press Pause and only ten
  people have heard about it.

**A campaign sends an approved template and nothing else.** Outside WhatsApp's 24-hour
window nothing else may go, and a campaign by definition reaches people who are not in an
open conversation. The blanks are filled per recipient by `resolveTemplate`, **read as the
person who approved it** — so a campaign cannot put a value in front of a customer that the
approver was not allowed to see. A template with an unfilled blank is skipped and named,
never sent with a hole in it.

**Deliberately absent: a schedule.** A campaign that fires itself at nine in the morning is
precisely the shape of the rule that caused all this. A person approves it, with the count
in front of them. Building one is `whatsapp.send`; **approving one is
`whatsapp.templates`** — writing a campaign and deciding it goes to nine hundred people are
not the same decision.

Migration `161`. Admin → Campaigns. **Never exercised against a real provider**, like
everything else on this route: what is proved is the ceiling, the freeze, the
once-per-number rule, the skip reasons, and the screen refusing to offer a Send button
before a preview (`e2e/campaigns.spec.ts`). Reports followed on 20 September — see
**Reports** below.

## Photos, documents and voice notes

**The rule this phase exists for is one line of his specification: the CRM's history must
never depend on the provider's dashboard.** A webhook hands over a media id that expires,
or a URL that needs the account's own token. A CRM that stores either has a photo album
that empties itself — the picture a customer sent is gone the day the business changes
vendor, silently, with nothing that looks like an error until somebody opens an old chat
and finds a broken square.

So an inbound file is fetched **once, now**, and stored as an ordinary `ipy_attachment`
with `category = 'whatsapp'` — the same row a file dragged onto the record gets. It
appears on the contact's Files tab, it gets the image pipeline's derivatives, and it
survives every vendor decision made afterwards. The provider's own id stays *beside* the
CRM's in `ipy_message.media`, never instead of it: it is what a support conversation with
the vendor is about, and it costs one key.

`keepInboundMedia` runs **after** the message row is committed and never throws
(`business/media.ts`). Collecting a 15MB video is a round trip to the vendor, and a
provider that does not hear a prompt 200 sends the whole delivery again — so a fetch that
fails leaves the message and its caption standing rather than losing both and earning a
retry that delivers the conversation twice. Pinned by
`tests/integration/whatsappMedia.test.ts`.

**Going out, the two halves of the world disagree and neither is a choice:**

* **Meta takes an upload.** `uploadMedia` posts the bytes as multipart, Meta answers with
  its own id, and `sendMediaById` sends that. Nothing of the customer's is published. Two
  traps: the part must be a real `Blob` with a name (a bare Buffer is sent as a plain
  field and answered 400), and the lookaside URL Meta hands back for a *download* still
  needs the Authorization header — fetching it without one answers 401, which reads
  exactly like a wrong access token rather than a missing header.
* **Every reseller fetches a link** and none of them offers an upload. So the CRM has to
  publish the file where they can reach it: `GET /api/public/whatsapp-media/:id`, signed
  with an HMAC over the id **and** the expiry so neither can be edited, valid fifteen
  minutes, `Cache-Control: private, no-store`, and through `applyFileSecurityHeaders` like
  every other byte-serving route. Not a row in a table — there is nothing to look up later
  and nothing to revoke that expiry does not already cover. It is a real exposure for that
  window, it is the vendors' design rather than this one's, and it is the strongest
  argument for Meta direct of the four.

**A file is named by attachment id, never by URL.** `POST /send` takes `attachmentId`;
a caller who could name any link could make the CRM fetch and republish whatever it can
reach. The sender must also be able to *view* the record the file hangs on
(`assertMaySendFile`), which is what stops a rep forwarding a document off a lead they
cannot see.

**WhatsApp's ceilings are lower than people expect** and are checked before the provider
is called: 5MB an image, 16MB audio or video, 100MB a document. A file over them is
refused with its real size named — "will not carry a video over 16MB, and this one is
90MB" — rather than failing two minutes later as a vendor error code. The limits are from
knowledge, not yet checked against Meta's page (reachable as of 2 November 2026, see the Meta
Cloud API note above), and being slightly low is the cheap direction to be wrong in.

**One renderer for all three screens** (`components/WhatsAppMedia.tsx`): the Chats inbox,
the contact's WhatsApp tab and the composer. Three copies drift, and the way they drift is
that one keeps rendering the vendor's expiring URL while the others moved to the CRM's
copy — a photo that shows on one screen and is broken on another, months later, for
reasons nobody can reconstruct. `readMessageMedia` (in `lib/whatsapp.ts`, so a `node` test
can reach it without the store) returns null without an `attachmentId` for the same
reason: a row carrying only the vendor's id renders as nothing rather than as a link that
works today.

**Never built and worth knowing:** nothing here has been exercised against a real
provider, because none is connected. What is proved is the storing, the signing, the size
refusal and both transports against a stub
(`tests/integration/whatsappMedia.test.ts`, 8 tests).

## Sending a unit from the chat, and chasing them about it

**Both halves already existed and neither is reimplemented** (`business/share.ts`). A share
link is `core/sharing/shareLinks.ts`, which mints a fresh token every time on purpose so a
view count means something and revoking one buyer's link does not revoke another's. A
follow-up is `core/workflow/followUp.ts`, the one definition of "chase them on `<date>`" —
the date on the record, a note in the timeline, a notification to whoever owns the lead. A
chat is not a reason to grow a second of either.

What is new is the join, and the rules in it:

* **The message is composed on the server, never in the browser.** The facts come off the
  property through `recordService`, so a rep who cannot open a unit cannot send it and a
  screen cannot post a link to a floor its user was never shown. `shareMessage` is
  exported and tested because the wording *is* the product here: the rep's own line, the
  unit, then only the facts somebody decides on — configuration, locality, size, price,
  status — and the link **last and alone**, because WhatsApp previews a link it can see
  the end of and nobody taps one buried mid-sentence. It also has to still say something
  when a property has almost nothing filled in, which is what both live properties look
  like today.
* **A send that fails revokes the link it minted.** This is the ordinary path, not a rare
  one: outside WhatsApp's 24-hour window a free-text message cannot go at all, so without
  the cleanup every refused attempt would leave a working link to this morning's draft
  floor behind it. `tests/integration/whatsappShareProperty.test.ts` is mostly about this.
* **The link is labelled with who it went to** (`WhatsApp · <contact>`). The label never
  reaches the visitor; it is what makes the property's Share tab readable a month later,
  because eleven links with view counts and no names is a list nobody can act on.
* **A follow-up needs a record.** A number nobody has claimed has nothing to put a date
  on, and the route says so rather than quietly doing nothing. It also needs *edit*, not
  view: a follow-up writes to the record.

**The picker offers this contact's own matches first** (`components/SharePropertyDialog.tsx`),
through the matching that already exists, with search for the unit somebody has in mind
anyway. The control is a plain date input in the conversation header rather than a dialog —
deciding to chase somebody on Tuesday has to take one tap, and anything longer gets skipped
mid-conversation, which is how follow-ups stop happening.

**Never opened in a browser**, for the same reason as the composer: the business Chats
screen only renders when a provider is connected, and none is. Proved instead against a
real database — the wording, the label, the revoke-on-failure, the permission refusal and
both follow-up guards (7 tests).

**His order for this route is done:** the inbox, templates, media, sharing a unit,
campaigns, and reports.

**The avatar on the row stayed, and a percentage chip that replaced it was rolled back the
same day** (18 September). The owner asked for the chip, saw it on production, and asked for
it back the way it was — so the row leads with the face and its ring again, and the number
rides in the ring's corner. `StrengthChip` was removed with it rather than left behind
unused. Worth knowing before proposing it again: the request and the reversal are both his,
hours apart, and the second is the one that stands.

**The list's pinned quick-actions column is gone** (17 September, owner's instruction), and
with it `e2e/quickActions.spec.ts`. It was one hover-only Call button in a column pinned to
the right of every row. The name column is pinned to the *left* instead — a wide grid
scrolled right left every row anonymous, because the column saying who this is scrolled
away with the rest. `.list-stick-select` / `.list-stick-first` in `styles.css`, pinned by
`e2e/stickyName.spec.ts`.

**The pinned name column was never broken, and the spec that said so was
measuring a different scroller.** 21 September 2026: `stickyName.spec.ts`
walked up from the table until it found *any* ancestor with something to
scroll. The table is `table-fixed w-full`, so with the shipped column widths
the columns shrink to fit and its own container has nothing to scroll — the
walk sailed past it, landed on an unrelated scroller, scrolled that, and the
whole table moved with the pinned cell inside it. Read as a live bug for a
day, including here.
Two halves to the fix, and the second is the rule: it takes the table's **own**
horizontal scroller (nearest ancestor whose `overflow-x` is auto or scroll),
and it **makes the grid wide** by writing column widths into
`ipropy.colwidths.leads` before the page loads, rather than hoping this
browser's saved layout overflows. A skipped assertion proves nothing, and
whether a grid scrolls sideways is a fact about the machine it ran on — the
same rule as the unique markers, applied to a saved layout. Before concluding
a browser is at fault, note that a sticky `<td>` in a `border-collapse` table
was checked directly in this container's Chromium and works.

**And the trap that was hiding in plain sight: `.list-head` says `sticky top-0`, and the
header cell also carried Tailwind's `relative`.** A utility wins on source order, so every
column heading in the CRM was `position: relative` and the whole header row scrolled away
with its rows — reported as "the menu bar is movable". `relative` is gone from the cell (a
sticky cell is a positioned cell, so the resize handle still anchors), and the two pinned
header cells state `position: sticky` themselves under two class names. Both halves are
pinned by two specs: `e2e/listHeaderStaysPut.spec.ts` walks **every** header cell on both
modules — measuring `.first()` was how the bug hid, since the checkbox column was the one
column still pinned — and `e2e/stickyName.spec.ts` covers the two columns frozen to the
left. Both assert the computed style *and* measure that nothing moves; a class that is
present while the cell still slides is exactly the bug.

**If it is rebuilt, the things that cost a night to learn:** history arrives exactly once
during the handshake after a scan and cannot be re-requested; Baileys must be on the
`latest` dist-tag, since a year-old client is refused the moment it asks for a full sync
(presenting as an endless 428 with no QR); history must never be replayed through
`handleInbound`, which would auto-reply to every customer about something they said months
ago; and pacing belongs in the CRM, never in a laptop script that forgets on restart. It
must also decide, up front, that a business CRM has no business storing a rep's personal
chats.


## WhatsApp is one destination now

**20 September 2026, the owner:** *"why don't we get most of its things
(whatsmarketing) … inside our CRM to that max … so maybe never ever in this life
I would be required to open whatsmarketing"* — a mixture of their dashboard and
the WhatsApp Web everybody already knows.

Until then WhatsApp lived in four places and three were inside **Admin**, where a
rep never goes: the inbox at `/chats`, plus health, templates and campaigns each
on their own admin tab. Nobody thinks *"I need the campaigns admin page"*; they
think *"I want to do WhatsApp"*. `/whatsapp` is one destination with four tabs in
the order a day runs — **Chats · Campaigns · Templates · Health**.

**Nothing there is a new screen.** Each tab renders the component that already
existed and every old address still works: `/chats` in particular, because that
is what the WhatsApp icon beside a phone number opens. This moved the door, not
the room — a second copy of the inbox would drift from the first, which is the
mistake this repo keeps finding months later.

Two decisions the owner made when asked, both on the day:

* **Everybody sees Chats**, so that tab carries no capability. The inbox already
  decides *what* each person sees — their own threads and the unassigned queue,
  an admin everything — so gating the tab as well would hide the screen from the
  very people whose conversations it holds. Campaigns is `whatsapp.send`,
  Templates `whatsapp.templates`, Health `admin.integrations`.
* **Chats and the record are both the daily driver**, so neither is demoted.

**`HeaderTab['kind']` gains `'whatsapp'`, and the append line matters more than
the tab does.** Every arrangement saved on production predates this page, so an
arrangement that does not name it has not decided against it — without the line
in `arrangeHeaderTabs` it is the one screen nobody can reach, exactly as Chats
was. It is in the drawer too, because the switcher is `lg:block` and does not
exist below 1024px. `tests/headerTabs.test.ts` pins both.

**WhatsApp is a green button on the bar now, not a line in the switcher.**
20 September 2026: *"bring this module right into the top header where that
dropdown of leads and all is there … give it some tacky color maybe green or
something else to highlight to team that this is whatsapp chat system here."*
So `ModuleSwitcher` returns `[]` for the `whatsapp` kind and `Layout` renders
its own `NavLink` beside it, in WhatsApp's own green. It is deliberately **not**
`lg:` like the switcher: the rule this repo already wrote down is that a
destination living only in the switcher is invisible below 1024px, and this is
the screen a rep lives in.

> **1 October 2026: the switcher is gone and this button is phone-only.** The
> left toolbar (`WorkspaceDock`, in `Layout.tsx`, on every page from `lg` up)
> carries WhatsApp, the modules, Calls, Tasks and Campaigns, on the owner's
> instruction — *"delete those leads dropdown sections and whatsapp tab as we
> know they came to left toolbar"*. The green button stays below `lg`, where
> there is no toolbar. Ask AI left the bar too: it is `AiBubble`, a circle that
> can be dragged anywhere. See `SCREENS.md`, *1 October 2026*. **2 October 2026:** the social
> icons are gone from the header and from Admin → Brand, and the toolbar has no Settings gear or
> account circle at its foot — see `SCREENS.md`, *Fourteen more*.
> **1 October 2026, evening:** the toolbar folds too; a Lost status needs a Lost
> Reason again on every module (reversing migration `176`); the Hot chip replaced
> the call-outcome chip — see `SCREENS.md`, *Five more and a fold*.
> **3 October 2026:** the right pane folds away, its top rows are all the Layout
> Designer's (`rightPane`), and deleting a comment is admins only unless a profile
> holds `comments.delete` — see `SCREENS.md`, *Eleven more*.
> **3 October 2026, evening:** the Hot chip left the queue toolbar and the two
> pills that stay say their own names again; tags left the list picker; the
> completeness bar is three quarters the width in red/amber/green by percentage;
> the email circle moved into the menu bar's *More* and Call moved under the name
> — see `SCREENS.md`, *Nine more, the same evening*.
> **3 October 2026, later:** Call sits after the record number; the Quick & Live
> Filters panel has a tag section (its master is Admin → Quick Filters, already
> there); **unread is removed from the whole CRM** — the list on every module,
> the badges, the endpoints and the `unread` filter field, with migration `184`
> deleting every saved view, tile and report that named it — see `SCREENS.md`,
> *Six more, and unread is gone from the CRM*.

**Reports is folded into that page, on the same instruction** — *"merge this
reports module into this whatsapp module only"*. It is the same `Reports`
component, still carrying its own Records / Messaging split, and `/reports`
still answers so nothing bookmarked breaks. `reports` is out of `KINDS` in
`arrangeHeaderTabs`, so production's saved arrangement — which names it —
drops it rather than rendering a tab beside a button that goes to the same
place. Worth knowing before moving it back: the Records half counts contacts
and units, which has nothing to do with WhatsApp, so "contacts by source" now
lives under a WhatsApp heading. That is his call, recorded rather than argued
with.

**A rep with only Chats sees no tab strip**: one tab is not a choice, and a row
of one reads as something missing. The fallback route goes to the first tab that
person may open rather than a fixed one, so a rep is never bounced to a page they
cannot see.

## What WhatsMarketing's API can and cannot do — probed, not assumed

**20 September 2026, the owner:** *"do things so as much as possible things be
done/come from whatsmarketing to here CRM and we need very less or never to open
whatsmarketing ever in life."*

`.github/workflows/discover-whatsmarketing.yml` asked their live API which of
twenty-five candidate endpoints exist. **Every guess 404'd except one.** What
their API actually answers, in full:

| endpoint | what it gives |
|---|---|
| `whatsapp/send`, `/send/file`, `/send/template` | sending |
| `whatsapp/upload/media` | a media id |
| `whatsapp/get/template/list` | the approved templates, **read only** |
| `whatsapp/subscriber/list`, `whatsapp/get/conversation` | inbound, which the poller reads |
| `whatsapp/get/message-status` | delivery receipts |
| `user/package/list` | answers *"You do not have any Team Role yet"* — no plan data |
| `users/team-member/list` | exists, answers `[]` |
| `whatsapp/catalog/list` | exists, answers `[]` |

Everything else tried — phone-number lists, bots, campaigns, broadcasts, tags,
attributes, opt-ins, business profile, wallet, balance, flows, analytics,
reports — returns their 404 page.

**The conclusion is that there is nothing left to pull in.** Every endpoint of
theirs that carries data is already read by this CRM, and the three that are
not — package, team members, catalogue — answer with nothing for this account.
So the module is not unfinished for want of effort; it is at the ceiling their
API sets. Anyone asked to "bring more across" should read this table first
rather than start guessing endpoint names again.

**So "never open WhatsMarketing again" has a hard ceiling, and it is worth
stating plainly rather than being discovered later: a template can only be
*read* through their API, never written.** Creating one and submitting it for
Meta's approval happens on their site. The same goes for the account itself and
for switching their inbound webhook on. Everything that is *about a
conversation* can live in the CRM; everything that is *about the account*
cannot.

The probe reads only. No create, update or delete endpoint was tried, on
purpose: one that existed would have written to the business's real account,
which is not a thing to find out by accident. So this is evidence that the
plausible names are absent, **not** proof that no such endpoint exists under a
name nobody guessed — their own documentation is the authority, and the copy
the owner sent has no create-template section.

## Reports

**20 September 2026, the owner: "now start reports"** — the last item in his own
order for this phase, after campaigns.

**A report is a saved `WidgetConfig`, and that is the whole design.** The engine to
answer one already existed: `core/analytics/widgets.ts` runs a config against any
module, through the same permission-scoped SQL every list uses, and that is what a
dashboard tile is. What was missing was somewhere to *keep* a question away from a
dashboard's grid. A second query engine for reporting would have drifted from the
first the day somebody deleted a field.

* **Nothing is cached, deliberately.** `ipy_report` (migration `162`) stores the
  question; running it is a live query **as the person asking**. A shared report
  opened by a manager and by a rep is one question over two different sets of
  records — which is what "shared" has to mean in a CRM with a role hierarchy. A
  stored total would be one number for everybody, which is a permissions leak
  wearing a chart. `tests/integration/reports.test.ts` proves the two answers differ.
* **Sharing is the same decision as sharing a dashboard**, so it is the same
  capability (`dashboards.share`) rather than a new one. A new capability is held
  by nobody until an admin ticks it on every profile, so on the day it shipped the
  feature would read as broken.
* **The export is the answer, not the records behind it.** "Contacts by source"
  exports as five lines. Exporting the records is what the list's own export is
  for, and that is gated on `records.export`; this is not a way round it, because
  a count of records is not the records. Values are prefixed against spreadsheet
  formula injection and the file carries a BOM, or Excel reads a Devanagari name
  as mojibake and the file looks corrupt.
* **The screen is one sentence:** *how many / total of / average of — contacts —
  grouped by — status — this month*, then a shape (bars, pie, over time, table,
  one number). It answers **before** anybody configures it: a report page that
  opens empty asking for four choices is one nobody uses.

**`ChartFrame`, `SeriesSummary` and `formatValue` moved out of `Dashboard.tsx`**
into `components/ChartFrame.tsx`. Copying them would have been quicker and is the
mistake this repo keeps finding months later — the accessibility handling in
`ChartFrame` is subtle (recharts renders unlabelled `<path role="img">` and
re-adds `tabindex` on every resize), and a second copy would drift from it in
silence.

**Reports had to be appended to the header arrangement, and that line is the one
the Chats note predicted.** Production's saved arrangement was written before this
page existed, so without `arrangeHeaderTabs` appending a `reports` entry it would
have been the one screen nobody could reach — invisible in exactly the way Chats
was. It is in the drawer too, because the switcher is `lg:block` and does not exist
below 1024px.

### The WhatsApp half of it

The second tab answers the three questions somebody actually asks of the business
number: how much came in and went out per day, what happened to the messages sent
(delivered, read, failed), and how each campaign ended.

* **Counted from the CRM's own rows, never a vendor dashboard** — the rule this
  whole phase was built on, and why the numbers survive changing provider.
* **Who may count is who may read.** `visibility()` in `business/inbox.ts` is
  exported and reused rather than copied: an admin counts every thread, everybody
  else counts their own and the unassigned queue. A report that counted everything
  would tell a rep exactly how many conversations their colleagues are having,
  which is the thing the shared inbox deliberately does not show. Campaigns are an
  admin-only block for the same reason.
* Rule 8's cousin again: the day window is `($n::text || ' days')::interval`, cast
  at the point of use, because a bare parameter beside `interval` deduces two types
  and Postgres refuses the whole statement.

Proved by `tests/integration/reports.test.ts` (5), `e2e/reports.spec.ts` (4,
including that the page is reachable from the navigation rather than only by URL)
and an a11y scan of both tabs in both themes. **What has never been seen is a
messaging report with real outbound traffic**, because nothing has ever been sent
on the business number — the tab reads from two inbound days on a developer's
database.

## Tags: what they count, where they show, and which module they belong to

**19 September 2026, three reports in one message**, plus two more an hour later.
All of them are about the same thing: a tag is shared vocabulary, and every screen
has to agree about it.

* **The number beside a tag counted links, not records.** A tag whose list says
  `2 of 2 records` read **229**, because `COUNT(ipy_tag_link)` survives both
  things that take a record off a list: a delete only flags the row, and a tag
  offered on both modules carries links to the other one. The count joins
  `ipy_record` now, excludes `is_deleted`, and narrows to the module being asked
  about. Pinned in `tagsBelongToAModule.test.ts` — against the old query it read 3
  where it should read 1.
* **There is no "shared tags" split any more.** Every tag name is unique across
  the CRM and everybody can read every tag, so "mine" only ever meant who typed
  the name first. One flat **Tags** section in the picker. Lists keep their split,
  because a list somebody else built genuinely is a different thing.
* **A record's tags are chips in the header of every view, before the icons.**
  `TagChips` in `components/TagButton.tsx`, on the record page (which is what the
  table and the kanban open) and in the split view's action strip. It replaced two
  different hand-rolled chips that disagreed: the record page capped at three and
  painted a raw hex behind white text, the split view capped at two and painted
  everything brand blue. Colour goes through `Badge`, so an admin's own tag
  colour is what shows and `lib/color.ts` still guarantees AA in both themes.
* **A tag narrowed to one module must not appear on the other — and could.**
  `sale` showed on a contact although the tag is not offered on Contacts.
  Migration `154` narrowed the *picker*; it did not narrow the links already
  written, and `POST /records/:module/:id/tags` never checked. Both ends are
  closed now: the write refuses a tag this module is not offered, and both reads
  (`getRecord` and `listRecords`) filter to `cardinality(modules) = 0 OR modules @> ARRAY[module]`.
  Empty `modules` still means everywhere.

**A dialog sharing a query key with something always on screen reads a stale
list.** The tag dialog used to be the only thing asking for `['tags', module]`,
so it always fetched fresh; the chips ask for it the moment a record opens, so
by the time somebody opens the dialog the answer has been cached for a minute
and **a tag created in the meantime is not offered**, with nothing on screen to
say why. The dialog refetches on open for that reason. `splitViewHeader.spec.ts`
caught it, because it creates a tag through the API and then looks for it.

**The two dropdowns above the list read like fine print, and now do not.**
The stage breakdown (`StatusBreakdown.tsx`) and the list/tag picker
(`ListPicker.tsx`) are one size up, counts sit in chips, and the chosen row is
filled and ringed rather than half-tinted — `CHOSEN`, exported from
`StatusBreakdown.tsx` so the two cannot drift. **The per-stage percentages are
gone on the owner's instruction**: the count is the fact, and a share of an
already-filtered list is a second number to read past.

## Three panes, and the prototype that set them

**27 September 2026, the owner**, with a screenshot and a `code.html`:
*"currently we have to split window, now we are going to split it in three
Split window and call deck merge in to Note/Comment pane/Box and the Recored
View of Middle Pane completely change … we want exactly same as prototype,
Also reset All key Fields, and Keys Name as per given files, and Resigns all
padding, colour code, Font size, font name, Hover style, Box Style, Chip
style, card style."*

**It is a token swap plus one layout, not a repaint of every screen** — the
same way the Sovereign Financial design landed, and the only way it could be
done at all. Colour, type and shape resolve through `styles.css` variables →
`tailwind.config.js` tokens → the `.card` / `.key-tile` / `.key-label` /
`.panel-head` classes every module is built from, so changing that layer moved
the whole product at once.

* **The typeface is Plus Jakarta Sans**, self-hosted from npm. Not Google's
  CDN, for the reason already written down here: `securityPolicy` in `app.ts`
  says `style-src 'self'` and names no font host, so a `<link>` to
  fonts.googleapis.com is refused and the CRM silently falls back to the
  system face. It replaces the Geist/Space Grotesk pairing; `fontFamily.display`
  still *exists* and points at the same family, because `h1..h3` and
  `.font-display` are written across the CRM and deleting the name would have
  been a hundred-file change for no visible gain.
* **The brand scale is the prototype's violet** (`#7c3aed` at 500). It is
  still the admin's to overwrite from Brand settings — these are defaults, not
  constants. Dark mode needed its own correction again, exactly as plum did:
  only the steps used as *text* (300, 400) are lifted, because 500 and 600 are
  fills and white has to keep its ratio on them. `tests/color.test.ts` reads
  the stylesheet rather than holding hexes, so it moved with the palette and
  still proves every pair.
* **`--app-bg` is `#f2f4f2`** and the two new soft voices are `sage` and
  `cream` — the record hero's gradient and the comment cards. Variables like
  everything else.
* **`shadow-xs` and `shadow-2xs` are real now.** The prototype uses them
  everywhere and Tailwind 3 ships neither, so in JSX they were quietly nothing
  and inside `@apply` they were an outright build error. Defining them was the
  only way to have them mean the same thing in both places.

### The three panes

`IpropyWorkspace` is the queue, the record and **the call-and-comments pane**,
each a white card on the canvas with its own scroll. Below `xl` they stack, and
only the queue's divider drags — the third pane is a fixed `w-96`, as drawn.

* **Left — the queue.** A card per record: the name with the module's own type
  flag beside it (a notched clip-path, so it reads as a tag rather than as the
  round stage chip at the other end of the row), the subtitle line, then price
  and size under a hairline. The open one is a ringed violet card with a bar
  down its left edge — **an element, not a border**, which is the rule this
  repo keeps re-learning: two `border-*` utilities on one row let Tailwind's
  own stylesheet order pick the colour, and the marker came out slate on slate
  once. The stage chip keeps the corner it was given that morning, in the slot
  the prototype leaves open at the end of the bottom row.
* **Middle — the record.** A hero on a sage-to-cream gradient: where this
  record sits in the queue and who owns it on one line, the face inside its own
  completeness ring in the middle, the controls either side, and the facts a
  call changes along the bottom. Then the tabs, then the Layout Designer's own
  blocks as cards of labelled tiles.
* **Right — the call and what was said.** *"call deck merge in to
  Note/Comment pane/Box."* The deck renders **only while a call is up on this
  very record**; the notes composer and the activity stream are always there.
  That is the half that used to be taken away every time somebody pressed Call
  — the deck stood in the notes box's place and the team's comments went with
  it.

**Two note boxes, and they are not the same box.** The deck's is saved *with
the call*; the pane's posts a comment on the record. They had one placeholder
between them for an hour and that is how a rep types the wrong thing into the
wrong one, so they say different things now.

**One measuring rule, two looks.** `HeaderFieldStrip` gained
`variant="chips"` for the hero's bottom row and keeps `variant="columns"` for
the WhatsApp chat header. A second copy of the count-what-fits logic is how one
header learns about a new field and the other does not. In the chip variant an
empty field is **skipped**: a chip carries the fact and not its name, so an
empty one is a bordered dash saying nothing, and two of them are the row.

### Admin → Split View is gone

*"You can completely remove master of Split view, bcoz we need to design i.
future by my self of all key fields."* It was a third source that outranked
the Layout Designer and the module's own flags, and with the new middle pane it
had nothing left to arrange. Removed: the admin screen, its route, the
`ui.split_view` reader on the server, `SplitViewLayout` in shared, the
`chosen` argument to `withQueueSubtitle`, and `e2e/splitViewAdmin.spec.ts`.

**No migration drops the row.** `ui.split_view` is still in the database with
whatever was arranged before today; it is simply no longer read, so bringing it
back is code and not data recovery. What decides a record's fields now is the
**Layout Designer** (blocks and header) and the Field Manager's
`config.listSubtitle` flag — which is what he means by designing the key fields
himself.

### Nine more on the middle pane, the same evening

He worked the new record pane and sent a close-up of the ring he wants, with
nine changes. All of them are on Contacts and Inventories alike.

* **A record has a photo now** (`components/RecordAvatar.tsx`) — *"In the avtar
  we can add, Edit remove avtar Picture."* It is an **ordinary attachment**
  under `category = 'avatar'`, not a new column and not a new table, so there
  is no migration behind it: it lives with the record's other files, inherits
  the image pipeline's thumbnails, obeys the same permissions and shows on the
  Files tab where somebody would look for it. Replacing one uploads a second
  and leaves the first on that tab rather than destroying it behind somebody's
  back; the newest wins.
  **The trap, and only a browser could have caught it:**
  `GET /api/records/:id/files` hands back **no URL** — every byte in this CRM
  comes through the one permission-checked `/api/files/:id` route, which is
  also what puts the token in the query string for an `<img>` that cannot send
  a header. The first build read a `url` that was never there, so it showed
  *"Photo updated"* and went on drawing initials. `e2e/recordAvatar.spec.ts`
  puts a real PNG on a record in both modules and asserts the `<img>`, not the
  toast.
  Second trap, smaller: `Dropdown` puts its own relatively-positioned box
  between a caller and its trigger, so a button positioned `absolute` against
  "its parent" lands against that box. The camera ended up sitting on the face.
  The wrapper is positioned now, not the button.
* **The ring is thin, and there are four of them**, outside in: the pale track,
  the green arc on it, a full hairline, and a dashed one hugging the photo. The
  percentage rides in a pill at the top — *"Percentage Text move to top of
  circle"* — and is printed from the same number the arc is drawn from, so a
  pill and a ring that disagree is not expressible.
* **Every control is on the right now**, WhatsApp and Call beside Tag, Star and
  the menu. The hero is a three-column grid rather than `justify-between`, so
  the face stays in the middle of the panel however many controls sit beside
  it.
* **The number moved on to the name line**, divided by a hairline, and is
  dropped from the chip strip below — saying it twice two inches apart is what
  the strip was already being trimmed of elsewhere.
* **The chips are the five he named** — stage, lost reason, source, chase date,
  contact type — and `useRecordPanes` finds each by **the picklist the field is
  bound to**, never by the field's own name: a name is what an admin renames on
  a Tuesday, and production's stage field has been `status` with picklist
  `lead_status` since one such rename. Inventories has no contact type and no
  source, so it shows two chips fewer rather than two empty ones.
  `DEMOTED_FROM_HEADER` is empty again: Lost Reason was taken off this header
  on 19 September and asked back on 27th.
* **A picklist already drew itself as a solid coloured chip** (`Badge`) — the
  white bordered box the chip variant wrapped it in is what was hiding it. Only
  a plain value still gets a box drawn round it. That is the whole of
  *"editable Beautiful solid multi colour rounded chips"*: the colours were
  already there.
* **The chase date wears the queue's own chip** — Today / Tomorrow / Pending /
  Overdue with `1D`, `3M`, `1Y` — **and stays editable**, which is one control
  rather than two: `EditableField` gained a `render` prop so the chip is the
  read state and clicking it opens the ordinary date editor.
  `FollowUpBadge` moved out of `IpropyWorkspace` into
  `components/FollowUpChip.tsx` for that, because the queue row and the header
  now draw it and four colour strings in two files is two things to keep in
  step.
* **The tabs are compact** so six of them fit the middle pane without a
  scroller, the rule under the name is gone, and the assignment reads as a
  small face and a name — *"Only Agent name and Avtar show there in Small
  Font"*; the word "Assigned:" and the pill around it were two-thirds of what
  that corner said.
* **The Loss Rule panel left Admin → Dropdowns**, on his instruction. Only the
  screen is gone: it wrote an ordinary picklist dependency, **any rule already
  saved keeps working**, nothing was deleted from the database, and a rule can
  still be removed through the API. Putting the panel back is a revert, not a
  rebuild.

### The note chips are a dropdown

The prototype drew three canned phrases under the notes box — *"+ Price
negotiable"*, *"+ Wants 3BHK park facing"*, *"+ Follow-up tomorrow 4 PM"*. The
first build left them out and said why: they are business vocabulary, and
writing three phrases into a component is the one thing this CRM is built to
avoid. The owner's answer, the same evening: *"yes make those chips editable
from a dropdown."*

So `note_snippet` is an ordinary picklist — Admin → Dropdowns, beside Lead
Source and Call Disposition — and `lib/noteSnippets.ts` reads it. Eight
starting phrases are seeded; seeding is create-only, so **editing that list in
`db/seed/picklists.ts` does not reach a database that already has the row**.
Change it in the UI.

* **No compiled-in fallback, deliberately**, and this is the one place it
  differs from `useCallDispositions`. That one keeps the constant because a rep
  must never be stopped from recording what happened on a call by a dropdown
  that has not loaded. These are a convenience, and inventing phrases when the
  list is unreachable would put words this business never chose in front of a
  customer's record. An empty list shows no chips at all.
* **`appendSnippet` is pure and node-tested**, because each of its three rules
  is something a rep would otherwise undo by hand: a phrase goes on its own
  line, an empty note starts with the phrase rather than a blank line, and
  **tapping the same phrase twice adds nothing** — a note repeating itself is
  slower than not using the chips at all.
* `e2e/noteSnippets.spec.ts` adds a phrase through the API the admin screen
  posts to and then looks for it on the record: an option Settings can add and
  the record does not offer is Settings editing a list nobody can use.

## Lists open on the split view

> **27 September 2026: the split view is the only view.** The table, the board, and
> Admin → List Views / Table View / Header Tabs are gone — see `SCREENS.md`, *The split
> view is the only view*. What follows is the history of choosing between them.

**18 September 2026, the owner's instruction:** it is the default for everybody in both
modules, and anybody may switch for themselves. `lib/listMode.ts` ranks the three sources
in one place — **this person's own choice on this module, then a saved view that
explicitly names kanban or ipropy, then the split view**. A view that says `table` is
treated as never having chosen, because every saved view predates it and says that by
default; the only way to get the table is to click it, and clicking it is remembered.

Remembered in the browser rather than on the record: it changes several times a day, it is
nobody else's business, and a per-user setting that needs a round trip to say which way you
like your list is slow at exactly the wrong moment.

**It was called the iPROPY desk until 19 September**, when the owner renamed it: *"Please
change the name of IPROPY view to split view."* The *stored* value is still `ipropy` and
must stay that way — it is the key in every saved view, in every browser that has
remembered a choice and in `e2e/auth.setup.ts`, so renaming it would make all of them read
as "never chosen" and move the whole team back to the default. Same rule as the `leads`
module still being called `leads` while the screen says Contacts.

### Everything happens in it, and nothing leaves it

**19 September 2026, the owner, at length:** *"this split view is made so that life becomes
easy and fast of the team, so no clicking of edit button, no opening of any other sort of
things, just write then and there… Never need to open any sort of page in the split view."*

So the Edit button is gone, the dialog it opened is gone, and the button beside Delete that
opened the record's own page is gone. What replaced them:

* **The whole record is fetched by id**, on the same query key the record page uses. A list
  row carries only the values the *list* asked for, so every field that is not a column
  read back blank — which is exactly why Contact Type was missing and why the card looked
  emptier than the record page. The row still stands in while the record loads, so the pane
  never blanks between two selections.
* **`surface` is `record`, not `list`.** The "editing from a list" setting exists because
  turning a value into an edit box under a cursor *on a list* is how a live mobile number
  gets changed by somebody who only meant to read it. This pane is not that: the record was
  picked out of the queue on purpose. Gating it on that setting — which ships **off** — is
  what put an Edit button there in the first place.
* **The whole cell is the click target.** `EditableField` takes the click on its own box,
  which is only as wide as the value, so on an empty field that box is a dash in the middle
  of a wide cell and a click anywhere else hits nothing. The cell forwards to the field's
  own "Change …" control, so there is still exactly one thing that opens an editor.
* **The header is the record page's header**, read from the same `layout.headerFields` an
  admin arranged, every value editable in place, plus four appended: phone, follow-up,
  status, and the module's own identifying field. The assignment field is deliberately not
  among them — it sits on the name line, between the name and when the record was last
  touched.
* **The Overview renders the layout's blocks**, so Property Information and Unit Details
  appear here exactly as they do on the record page rather than as one flat card.

**The header said "Unassigned" on every record however it was assigned**, and the cause is
worth keeping: `RecordEnvelope.ownerName` is populated by **nothing** except the phone
app's caller lookup (`assignedNumberLookup`) and global search. Neither `listRecords` nor
`getRecord` fills it in, so `active.ownerName ?? 'Unassigned'` could only ever print the
fallback. The assignment field is drawn the way the record page draws it — found by
uitype through `assignmentField`, shown by its display value, edited in place.

**The queue's second line is the module's own fact, not an id.** *"I don't need the ID
there"* — a contact's **Type**, a unit's **Unit Number** (`queueSubtitleField`). An id
identifies a row to a database and nothing to a person. `withQueueSubtitle` adds that field
to the list's requested columns while the split view is showing, because otherwise the line
is blank on any view whose columns do not happen to include it — which reads as the feature
not working rather than as a column being absent.

**The divider drags** (`SplitHandle`), pointer events so a finger on a tablet works, with
the pointer captured so a fast drag does not let go halfway across the screen, and arrow
keys for anyone not using a mouse. The width is per browser like the view choice itself, and
clamped — a queue narrower than 240px is unreadable and one wider than 620px is a list with
a keyhole beside it. Below `xl` the panes stack and the width is ignored entirely; the
handle is `xl:block`, because a divider you cannot see is not one you can drag.

**The WhatsApp and Call buttons are icons here** (`iconOnly`), and only here. The words cost
a third of the header strip for two buttons everybody recognises by shape; the record page
keeps its labels, where there is room.

**Every spec in `e2e/` that is about the table signs in with `table` already stored**
(`auth.setup.ts`), because they are about the table. `e2e/listDefaultView.spec.ts` is the
one place the real default is proved, and it clears the key by loading, removing and
reloading — an init script clears it on the reload too, which reads exactly like the
preference failing to stick and cost a debugging round to see. It also pins the three
things above: a value typed in where it stands and read back after a reload, neither
removed button present, and the divider moving and being remembered. **The inline editor
floats in a portal on `body`**, so a locator rooted in the workspace finds nothing at all —
that cost a round too.

### Two panes, a face and a bar

**19 September 2026, the owner, against a screenshot of his own.** Ten changes, all of them
inside the split view and in both modules. What each one is, and the one thing in it worth
knowing:

* **Notes moved in beside Basic Information**, and the third pane and its divider went with
  them: *"we work only in two split panes in future"*. A note is written about what is on
  screen, so it belongs next to it rather than in a column competing for width. Beside from
  `xl` up; below that it stacks, like everything else here.
* **The header is sticky.** The name, the assignment and the tabs stay put while the fields
  scroll under them — each pane scrolls inside itself now rather than the page scrolling as
  one.
* **The white gap under the queue is gone, and the cause was a guess.** The panes were
  `calc(100vh - 13rem)`, a stand-in for whatever toolbar sits above, and it was about a
  hundred pixels out — so the queue stopped short and the page kept going. The shell now
  measures its own distance from the top of the page and takes the rest, which is exact and
  stays exact when the toolbar above grows a row.
* **The score ring became an avatar and a bar** (`StrengthBar`). The face identifies the
  person; how complete the record is is a different question and now reads as a proportion
  at a glance. **It is on the record only** — he asked for it off the queue hours later, and
  he is right about which side it belongs to: it is a fact about the *record*, and the queue
  is about the people in it.
* **The chevron at the end of every queue row is gone** — *"it been irritating"*. It pointed
  at nothing: the record opens in the pane already on screen.
* **The date and the status share one column** on the right of each queue row, the status
  under the date and ending where it ends. Two chips on two lines with two different right
  edges is what makes a queue look ragged. A row with no follow-up prints a dash in the
  date's place, so the status stays on its own line rather than jumping up one.
  **Which field that status is, is `pipelineFieldOf` and nothing else** — Lead Status on a
  contact, Property Status on a unit, found by name *or column* because production's leads
  module says `status` and has called that field `lead_status` since a rename. It briefly
  fell back to "the first field whose name contains status", and both modules carry others
  — `kyc_status` on a contact, `possession_status` on a unit, each empty on nearly every
  record. A guess that lands on one of those shows a queue of blanks, which reads as the
  feature being broken rather than as the wrong field being read. There is no fallback now:
  a module with no pipeline field has no stage to show.
  Its value is requested as a column too (`withQueueSubtitle`), for the same reason the
  subtitle is — a row carries only what the list asked for.
  **And it is a `Badge`, not a tint computed in this file.** It used to paint the admin's
  raw hex as text on a 12% wash of itself, which is the pattern the Conventions section
  names: that lands around 2–3:1, so how readable a status came out depended entirely on
  which colour somebody had picked for it. `Badge` fills the chip and `lib/color.ts`
  guarantees the pair clears AA in both themes.
  **What is not established:** the owner reported the chip missing from production on
  19 September, and it could not be reproduced here — a local database reshaped to
  production's exact field naming still drew it. So the fixes above are the two things that
  *could* produce a blank (the wrong field, or an unrequested column) rather than a
  diagnosis of what did.
* **A checkbox beside the module's name** ticks everything on the page, which is what the
  bulk-edit bar the list already carries needs in order to appear. There was no way to make
  a selection from this view at all.
* **The bare word STATUS in that header became one sorting menu** — name, the module's own
  facts, status, task soonest first. It drives `ListView`'s own `sortBy`/`sortDir`, **not a
  second ordering of its own**, or the screen and an export would disagree about what the
  list is. It briefly also chose *which* follow-ups to show and that half is gone: the
  toolbar above already has that control, and two ways to ask one question is how they come
  to disagree.
* **Assignment moved onto the name line**, between the name and *Updated …*, still edited in
  place.
* **The action icons are plain circles at the end of the name's own line** (`ACTION_CIRCLE`,
  and `round` on `WhatsAppButton` and `CallButton`). **This is the one his words and his
  screenshot disagreed about, and the screenshot won on the second pass.** They were built
  above the name, left-aligned, because that is what he wrote; he sent the screenshot back
  the same day. So: when the two disagree here, build the screenshot.
  They are one weight of grey, not one colour each — four tinted circles in a row read as
  four warnings rather than four ordinary controls.
  Two mechanical notes, both of which cost a test run. `ml-auto` inside a `flex-wrap` row
  puts them on a line of *their own* the moment that row wraps, so they are a sibling of the
  whole name block rather than the last thing in it. And `page.locator('main')` matches the
  app shell's `<main>` as well as this pane's, whose first heading is not the record's name.

* **The queue's second line is `config.listSubtitle`, and it is a *list* of fields.** It used
  to be `contact_type ?? unit_number` named in `lib/fields.ts`, which could only ever show
  one; `subtitleFieldsOf` already existed, already ordered them, and is what the table and
  the phone cards read. So a contact reads `Buyer — 304` and a unit reads its Unit Number
  without either name appearing in the code. **If a fact does not show there, the field is
  unflagged rather than the feature broken** — `probe-prod-schema.yml` prints which fields
  each module flags, and production's answer on 19 September was `contact_type` then
  `unit_no` on leads, `contact_type` then `unit_number` on properties. Only 2,476 of 22,988
  contacts hold a unit number, so most of that queue still reads `Buyer` alone: that is the
  data, not the screen.
* **The toolbar counts the page as well as the total** — `25 of 22,970 records`. The total
  alone says nothing about how much of it is on screen. It counts rows delivered, not the
  page size, so the last page says 20 rather than 25.
  **That wording is load-bearing in eleven spec files**: `/^[\d,]+ records$/` is how nine
  of them wait for a list to finish loading, so changing it turned twenty-seven passing
  tests red at once with no bug behind any of them. Anything that edits that line edits
  those specs in the same commit.

Pinned by five more tests in `e2e/listDefaultView.spec.ts`: the completeness bar **off** the
queue and still on the record, the missing chevron, the actions **measured** onto the name's
line, the select-all and the sorting menu with no follow-up section in it, and the notes
**measured** to be beside the fields rather than read off a class name — a class that is
present while the card still sits underneath is exactly the bug.

### The header is one line, and the actions beside it

**19 September 2026, the owner:** *"In the Head Tab Mobile, Budget, Next Followup, Status,
Unit Number etc. are shown in two row Please set all in one row, so that we can see narrow
header and wide Timeline etc view. If more then line should make it in dash … so that we can
choose only option from master as i need in a single line."*

* **The field strip never wraps.** It is one row, and a `…` appears at its end when
  something is out of sight — which is the cue to go and shorten the list in Admin → Split
  View rather than a silent loss. Measured with a `ResizeObserver` on the strip itself: a
  window listener is not enough, because the strip also narrows when the queue's divider is
  dragged and that moves no window.
  **It counts what fits rather than only clipping.** Clipping alone cut the last field
  through the middle of a word — "Budg…" — which reads as a broken screen rather than as a
  full line. The ones that do not fit are made **invisible rather than unmounted**: they keep
  their space, so the measurement that produced the count stays true and the count cannot
  oscillate between two answers on every frame.
  **And it sits below the whole row, not inside the name's column**, so it runs the header's
  full width and uses the space under the action icons. Nested beside them it stopped where
  they began and a third of the line was empty on every record — three fields fitting where
  six do now.
* **The name line stopped wrapping too**, which is where most of the height was going: a long
  name pushed *Updated …* onto a second row, so the header grew by a line for nothing. The
  name gives way first (`truncate`) and everything beside it holds its width.
* **The delete circle is gone.** Delete is in the three-dot menu a few pixels away, and one
  destructive action offered twice, a thumb's width from Call, is one more chance to hit it
  by accident than it is worth.
* **The favourite star saved and did not move**, which is the whole of *"favourite icon does
  not work properly in split view"*. `invalidateRecordQueries` was called without the
  record's id, so the lists refreshed and `['record', module, id]` — which is what this
  header reads — did not. The press looked like it had done nothing.
  **A mutation in this pane passes the id**, always: the header shows the fetched record, not
  the list row.
* **The action circles fill with their own colour on hover** and are grey at rest — his
  instruction, and the right way round: four tinted circles at rest read as four warnings,
  while one filling under the cursor says what it is exactly when that matters.
  `ACTION_BASE` and `ACTION_REST` are separate strings for a reason worth keeping: the
  starred state needs its own background, and `bg-amber-500` written after `bg-slate-50` in
  one class list **does not win** — Tailwind decides between two `bg-*` utilities by where
  they sit in its own stylesheet, not by the order they are typed. That is the same rule that
  made every column header in the CRM scroll away once. A state swaps the string out rather
  than trying to beat it.
* **The open record's row is marked by an element, not a border.** It was `border-l-4
  border-l-brand-600` on a row that also says `border-b border-slate-100`, and which of those
  decides the left edge's colour is the same stylesheet-order lottery as above — so the
  marker could come out slate on slate and the row looked no different from its neighbours.
  A `span` competes with nothing.
* **The header is tighter**: smaller avatar, smaller name, 8px circles, less padding above
  and below the tabs. *"Now it is comfortable, but try compact in split view."*
* **The tag icon works now** (`components/TagButton.tsx`) — *"give an operational tag icon,
  which is missing from header"*. **One component, used by the record page and the split
  view.** The cheap answer was a second copy of the record page's dialog, and two copies of
  one dialog drift: one learns about a new colour, or stops going through
  `invalidateRecordQueries`, and the same action behaves differently depending on which
  screen you were on. Moving it out of `RecordDetail.tsx` removed four pieces of state and a
  modal from the largest file in the repo.

**Two test traps this round, both of which made a spec pass while doing nothing:**

* **The token is `localStorage['ipropy.token']`, a bare string.** Two specs read
  `JSON.parse(localStorage['ipropy.auth']).token`, which is undefined, so every API call they
  made was unauthenticated — and `fetch` does not throw on a 401. `splitViewAdmin.spec.ts`'s
  `afterAll` therefore never restored the global setting it changes, and the header spec's
  tag was never created, which presented as a dialog that did not list it. `e2e/helpers.ts`
  has had the right key all along.
* **`hasText` matches a descendant's text**, so `header.locator('span', { hasText: /:$/ })`
  also caught the *name line's* "Assigned To:" — a line above by design — and the one-line
  assertion failed against correct markup. The strip carries `data-testid="header-fields"`
  and the spec measures its direct children.

### One split view for the whole team

**19 September 2026, the owner:** *"can you create a master in admin for Split view, so that
we can set key and key value for Left pane and Right pane for header and form as we had used
in table view."*

**Admin → Split View**, beside Table View and built the same way: one arrangement for
everybody, stored in `ui.split_view` as `{ module: { queue, header, form } }`, three ordered
lists of field names.

* **queue** — the line under each name in the left pane, joined with a hyphen.
* **header** — the strip beside the open record's name.
* **form** — the fields below it, in one card called Details.

**Every list left empty keeps exactly what the CRM shipped**, and that fallback is the whole
safety of the setting: the queue falls back to the fields flagged `config.listSubtitle`, and
the header and the form to the Layout Designer's arrangement. A module nobody has arranged
looks as it did before the screen existed, and clearing a list gives the fallback back
rather than a blank pane. The row is seeded `{}` for that reason — it changes nothing on the
day it lands.

Three things this cost, all worth keeping:

* **A brand-new settings key lands in the wrong category, and the symptom is a page that
  saves and reads back empty.** `PUT /api/admin/settings` inserts a key it has never seen
  with no category, so it goes to `general`; the admin screen asks for `ui` and never sees
  it again. Migration `160` creates the row under `ui` up front. **Any new `ui.*` setting
  needs the same line.**
* **A settings response that arrives after the first paint wipes what was ticked in the
  gap** — no error, nothing on screen, and it reads exactly like a checkbox that does not
  work. `SplitViewAdmin` renders nothing until the saved arrangement has loaded.
  `TableViewAdmin` has the same shape and has never been reported; it is the same bug
  waiting.
* **The queue's fields have to be asked for.** A list row carries only the columns the list
  requested, so `withQueueSubtitle` now appends the admin's own queue list when there is one
  — otherwise the line is blank on any view whose columns do not happen to include it, which
  reads as the setting not working.

Pinned by `tests/listColumns.test.ts` (`readSplitView`: an unsaved list reads as empty
rather than refusing the module, and a module with nothing chosen anywhere is dropped) and
`e2e/splitViewAdmin.spec.ts`, which does the round trip against a real browser — choose a
field, save, see it in the queue, clear it, see the shipped answer come back. That spec
writes a **global** setting, so it restores it in `afterAll` whatever happens.

## Pressing Call at a desk rings the rep's own phone

**18 September 2026, the owner's report:** clicking Call on a Mac showed Chrome's
*"Open Phone? https://crm.ipropy.com wants to open this application"* — the `tel:`
hand-off asking which app should take the number. A laptop cannot place a phone call, so
the CRM asks the paired handset instead.

* `POST /api/telephony/dial` queues a `dial` command on `ipy_device_command` (migration
  `157`) against the signed-in user's most recently synced active phone, and emits
  `device:dial` to `user:<id>`. Picking "most recent" is safe **here and nowhere else** —
  every device considered belongs to the same person, so the worst case is their spare
  handset. The WhatsApp rebuild carries the same shape as a warning, because there the
  accounts were different people's.
* **The command expires in ninety seconds** (`expires_at`, swept on the next queue). A
  phone back from a flat battery must never ring a customer for a button pressed the
  night before. That rule is the reason this is a queue with a clock and not a push.
* The app's own webview holds the socket, so the instruction arrives in the same second
  and `CallSync.placeCall` fires `ACTION_CALL` — `CALL_PHONE` is asked for the first time
  somebody presses Call, never at pairing. The result is posted back with the **device**
  token, which only the native side holds; a browser session cannot speak for a handset.
* **The CRM waits for that result before claiming anything.** Five seconds of polling
  `GET /api/telephony/dial/:id`; anything other than `done` says so and falls back to the
  desk hand-off. The two ordinary ways it goes quiet are a phone that is off and **an app
  one version behind that has never heard of `placeCall`** — which is every installed
  copy until somebody rebuilds and re-installs it.
* **The Android half is written and has never been compiled here.** There is a JDK but no
  Android SDK in this container, so `placeCall`, the manifest permission and the result
  post are unproven against a real handset. `tests/integration/dialFromTheCrm.test.ts`
  covers the server end — queue, expiry, the phone closing a command, and one handset
  being unable to close another's.
* **And the desk fallback froze the page, which is how it was found.** When the paired
  phone does not take the call the CRM hands the number to the browser, and a browser with
  no application registered for `tel:` starts that navigation, aborts it, and from then on
  delivers **no mouse events to the page at all** — so the outcome form that has just
  opened cannot be saved and every button on the record is dead until a reload. A hidden
  iframe behaves identically; it is the navigation, not where it starts. `dial()` hands it
  to a new tab on the web now and keeps `location.href` for the app, where a webview always
  has a dialler. The symptom to recognise: a click that Playwright reports as successful
  while no `pointerdown` or `click` reaches the document, and a programmatic
  `dispatchEvent('click')` on the same button working perfectly. `e2e/callOutcome.spec.ts`
  had been failing on exactly this since the dial feature landed.

### It had never once worked, and the database said so

**20 September 2026, the owner: "Call Not going."** Read off production rather than
guessed (`.github/workflows/why-the-phone-did-not-ring.yml`, read-only): **130 dial
instructions, 122 expired and 8 still queued, `delivered_at` null on every single row.**
Not one has ever been collected by a phone, by anybody, since the feature landed. Pairing
itself is fine — two handsets uploaded calls the same week.

The cause is one line of design that nothing wrote down: **the instruction reaches the
phone only over the app's own socket, into its webview** (`device:dial` in
`lib/realtime.ts`). There is no endpoint a phone polls for waiting commands. So the app
has to be **open and signed in** for a desk Call to ring it — and even then, every
installed copy predates `placeCall`, the plugin call fails, and nothing closes the
command out.

Two changes, both of which work with the app exactly as it is installed today:

* **The webview hands the number to the phone's own dialler when the plugin cannot.**
  A webview always has one, so an old build now dials with the digits filled in and the
  rep presses the green button. Without this the instruction was simply never collected.
* **The app closes its own command through the session** (`POST /api/telephony/dial/:id/result`),
  because the device-token route needs a credential only the native plugin holds. A
  person may close their own dial instruction and nobody else's. The desk is told
  *which* happened — `via: 'app'` rang on its own, `via: 'dialler'` needs the green
  button — and says so, rather than claiming a call that is still waiting for a tap.

**The failure message names the thing a rep can act on**: open the app on the phone. It
used to say the app needed updating, which is true and is not something a rep can do.

### Is the phone reachable, and has it allowed anything?

Two questions the CRM could not answer about a handset, so "Call not going" had no
diagnosis on either side of it.

**Reachability** (migration `165`, `lib/phoneStatus.ts`, `components/PhoneStatus.tsx`).
`last_sync_at` was the only fact there was and **it is not liveness**: `SyncWorker` wakes
every fifteen minutes and returns *without contacting the CRM* when there are no new
calls, so a perfectly healthy phone on a quiet morning looks identical to one switched
off. `ipy_device` now carries `last_seen_at` (stamped by `authenticateDevice`, so every
device-token request counts) and `app_open_at` (a 60-second heartbeat from
`lib/appPresence.ts` while the app is open and visible). Settings → Phones reads them as
**App open · Idle · Offline · Never**, beside how the last Call ended — `expired` being
the exact failure the owner kept meeting. Only "App open" means pressing Call will ring
it, because the instruction travels over the app's own connection.

**The phone now looks for a waiting call on its own timer** (`lib/dialWatch.ts`, every
five seconds while visible). `/dial/pending` existed and **nothing on a schedule ever
called it** — only the socket event and a reconnect did, so a phone whose socket was
asleep collected nothing, for ever. `takePendingDial` lives in that file and is imported
by `realtime.ts` rather than copied: the socket is the fast path, the timer is the one
that works when there is no socket at all, and two copies of the claim would eventually
disagree about how a command is closed out.

**The claim is one statement** — `FOR UPDATE SKIP LOCKED` inside a CTE that updates in
the same breath — because the socket and the timer both look, and both being handed the
same command rings the customer twice.
`tests/integration/thePhoneIsReachable.test.ts` races two callers at it. **It has to
clear the account's other queued commands first**: another suite dialling from the same
admin leaves a row behind, two callers then each legitimately claim a *different*
command, and the test fails while the thing it is about works perfectly. Same rule as the
dashboard specs — a test that depends on what is already in the database reports the
machine it ran on.

### Android asks for nothing at install time

**20 September 2026, the owner:** *"if APK need any permission please ask before install
app, make the working structure."*

Installing an APK grants it **nothing**. Every permission is asked for later, from inside
the app, by the code that needs it — so a handset can be installed, signed into, and
still unable to ring anybody, with nothing on screen saying which answer is missing. That
is precisely what production was doing.

`lib/phonePermissions.ts` is the checklist as **data** (pure, node-tested) and
`components/PhoneSetup.tsx` draws it: pair, Phone, Call logs, Notifications, and Location
only once somebody has switched location on. It is on the app's **You** tab whenever
something required is outstanding — not only in Settings, because a rep who has just
installed the app has no reason to go hunting for a permission nobody told them about —
and on the browser's download card as *what the phone will ask you to allow*, before
anybody installs it.

Three rules in it:

* **A row is redrawn from the plugin's own answer, never from the fact a button was
  pressed.** After two refusals Android stops showing the dialog at all and answers
  "denied" without one; a tick there is a lie the rep then acts on.
* **"While using the app" is not location granted.** `backgroundLocationGranted` is the
  test, because foreground-only reports nothing once the screen goes off — a map that
  quietly stops moving rather than one that says it is off. Android will not grant "all
  the time" from a pop-up either, so that row asks for what it can and then opens the
  app's own settings page.
* **It lives in the web bundle**, which is the half that updates itself from production.
  So it reaches every installed handset with no APK rebuild — which is just as well,
  since this container has a JDK and no Android SDK.

**Still true and still not buildable here:** `placeCall` itself — the ACTION_CALL path
that needs no tap — is Android code that has never been compiled, because this container
has a JDK and no Android SDK.

What is **not** possible, whatever a CRM claims: hearing a call as it happens. Android
closed third-party call recording in Android 10 and no permission reopens it. What works
is what `RecordingFinder` already does — the OEM recorder's file, read from a folder the
rep grants once, uploaded **after** the call ends and matched on the last ten digits plus
a time window. The player with play/pause is already in the timeline and the Calls tab.

### "Phone call was not confirmed" about a call that rang

**20 September 2026, the owner, against a record showing a one-minute outbound
call he had just finished:** *"cool, the call is landed, but this msg coming
unnecessarily."*

The desk watched `GET /api/telephony/dial/:id` for five seconds and accepted
**only `done`**. But the phone collects the instruction in well under a second
(`delivered`) and closes it out only once the rep has taken the handset out of
their pocket and pressed the green button — which is a minute later, not five
seconds. So the ordinary successful path ended in a red toast telling somebody
to go and install the app, while the call they had just made was already in the
timeline.

`delivered` is now the answer to *"did it reach the phone"*, which is the only
question the desk can honestly ask in those five seconds; `done` still says
*how* when it arrives in time. A red message is kept for the two states that
really are failures — `expired` (nothing ever collected it) and `failed`.
`tests/integration/thePhoneIsReachable.test.ts` pins that a claimed command
reads `delivered` with no `via` yet, which is the state that was being called a
failure.

**The general shape, and it has now cost two reports:** a screen that waits a
fixed few seconds for somebody else's slowest step will call the normal path
broken. Wait for the fact you can actually establish in that time.

## The calling system, and what it still needs

**20 September 2026, the owner sent a twenty-point specification** for a NeoDove-style
Android calling app wired into this CRM. His own §20 says: inspect what exists, reuse it,
do not rebuild working functionality, and build in phases. So the first answer is an
inventory, because **most of the server half already exists** and was built over several
sessions:

| His ask | What is already here |
|---|---|
| §1 dialler, §3 mobile→web sync | `packages/app` + `CallSyncPlugin.kt`: pairing, call-log upload, `POST /api/device/calls` with dedupe |
| §2 click-to-call | `POST /api/telephony/dial` → socket + `/dial/pending` poll → the phone's dialler |
| §4 contact matching | `matchContact.ts`, last ten digits, refuses to choose between two people |
| §6 timeline | calls already merge into `buildTimeline` |
| §7 recording | `POST /api/device/recordings`, signed playback, OEM-recorder file only |
| §8 post-call screen | `CallDispositionProvider` on the web, `/calls/:id/disposition`, follow-up written through `followUp.ts` |
| §10 agents/devices | `ipy_device`, per-user tokens, pairing screen |
| §15 security | JWT + refresh rotation, device tokens, capability gates, signed recording URLs |

**Added 20 September:**

* **`GET /api/telephony/lookup?phone=`** (§4, §9, §17) — the caller card. One question, one
  answer, for both the phone (before it rings) and the CRM (after a call ends). It reads
  the record **as the person asking**, so a rep outside a lead's scope is told the number
  belongs to somebody and *whose* — enough to pass it on, nothing about the customer. It
  never guesses between two people; `matchContact` already refuses, and the screen offers
  the candidates.
* **A Calls page** (§5) — every call with direction, picked-up-or-not, outcome, date range
  and "only mine", the record link, and a recording that loads only when somebody presses
  play. Nothing re-derives a call: it is the same endpoint the record's Calls tab reads.
* **The list's filters and its count.** The count rides in **`X-Total-Count`, not in a
  wrapped body** — this endpoint answers a bare array, an integration test pins that in
  those words, and changing the shape to add one number broke four tests before the header
  was used instead. A response shape with readers is a contract.

**What cannot be built here, and it is not a scheduling problem.** Everything in §1, §11,
§12 and most of §16 — the default dialler, `InCallService`, `ROLE_DIALER`,
`CallScreeningService`, multi-SIM, the Room offline queue, FCM — is Android code, and this
container has a JDK and **no Android SDK**. It cannot be compiled, let alone run on a
handset. The repo already carries the cost of ignoring that: `placeCall` was written here,
never compiled, and every installed copy of the app still cannot place a call — 130 dial
instructions, none ever collected. **Writing more unproven Android code makes that worse,
not better.** That half needs a machine with Android Studio and a real phone.

What *is* worth doing from here, in his order: the server and web halves of each phase —
the lookup and the Calls list (done), then the live-call panel and the call reports, which
need the phone to report state and are therefore only worth building once something can.

## The call side, walked as a paired handset — 20 September 2026

Same method as the WhatsApp walk: a real handset paired against the running
stack, and every route it uses driven for real. **What the installed app can do
today works**, and three faults came out of the parts nobody had exercised.

What was proved end to end, against a live server: pairing and `/ping`; a call
log uploaded, both directions read correctly from Android's `type`, both
matched to a contact on the last ten digits; **a replay of the same
`externalId` deduped** (`created: 0, duplicates: 1`); a recording uploaded from
the phone, stored, and played back with range support; a dial queued, expiring
in ninety seconds, and closed by the handset — and **only** by that handset.

* **A call recording was served without the file security headers.** The route
  set `Content-Type` and `nosniff` and stopped there: no Content-Disposition,
  no CSP, with a mime type that arrived with an upload. This is the same
  omission the public file routes produced once, and the repo already has a
  rule about it. `applyFileSecurityHeaders` is called **before the range
  branch**, because a 206 returns bytes too and the seeking player is the one
  that asks. Pinned in `tests/publicFileHeaders.test.ts`, which now also
  asserts that order.
* **"The desk is told which happened" was not true, and this file said it was.**
  `via: 'app'` versus `via: 'dialler'` is the difference between a phone that
  is ringing and a phone with the number typed in waiting for a green button.
  The session route recorded it; the **device-token route — the native
  plugin's, so the good path — did not**, and `phoneTookIt` on the desk threw
  the field away and returned a boolean. So a rep was told "Ringing from your
  phone" either way. Both ends fixed;
  `tests/integration/dialFromTheCrm.test.ts` pins the plugin path saying
  `app`.
* **`POST /api/device/calls` takes `entries`, not `calls`.** Not a bug — worth
  writing down because the obvious guess answers a validation error and looks
  like a broken endpoint.

**What is still not provable from here, and is the honest limit:** `placeCall`
itself is Android code and this container has a JDK and no Android SDK, so the
native path has never been compiled. Everything above tests the server's half
of it. And the installed copies of the app still predate `placeCall`, so until
somebody rebuilds and re-installs, the dialler fallback is the *only* path a
desk Call can take — which is exactly why the `via` fix matters now rather than
later.

## "The app is not working" — what a phone can and cannot tell you

**20 September 2026, the owner: "please update android app also, app not working."**
No screenshot, and from a phone there was nothing to read. So the first job was
to make the invisible visible rather than to change anything.

**Everything the app asks production for is healthy**, read by
`.github/workflows/what-the-app-sees.yml` (read-only, public endpoints only):
the server answers, **both webview origins are accepted** (`https://localhost`
and `capacitor://localhost` — the CORS trap this file already warns about is
not the cause), a bundle is on offer, and `bundle.zip` really is a zip, 878 KB.
An APK is published and downloads: **2.1.0, built 13:41 UTC that day** by the
other developer's session.

**The published APK was opened and read rather than trusted.** `placeCall` is
in `classes2.dex`, and the binary manifest declares `CALL_PHONE` and
`READ_CALL_LOG`. So installing 2.1.0 is a real fix for the desk-Call path, not
a hope — that had never been checked before. The manifest is **UTF-16 binary
XML**: `grep CALL_PHONE AndroidManifest.xml` answers "not found" on an APK that
declares it, which is how a wrong conclusion gets drawn in one line. Read the
bytes (`perm.encode('utf-16-le') in data`), never a plain grep.

**The app is two halves and they update two different ways.** The **screens**
are the same React bundle the website serves and update themselves on the next
launch (`lib/liveUpdate.ts` + `/api/public/app/bundle`), so they are nearly
always current. The **native half** — the dialler, the call-log reader — is
frozen in the installed APK. Every handset in this business had a build that
predates `placeCall`, and **nothing on the phone said so**: `callSyncStatus()`
has carried `BuildConfig.VERSION_NAME` all along and no screen showed it.

So Settings, *inside the app only*, now says which build this phone is running,
what the latest is, and offers Update when it is behind (`ThisPhonesApp`, with
`lib/appVersion.ts` deciding). **An unreadable version counts as behind**, which
is the case that matters rather than an edge: a build too old to name itself is
by definition older than the one on offer, and answering "up to date" there
would hide exactly the phones that cannot place a call
(`tests/appVersion.test.ts`).

**What remains unknown, and was said plainly rather than guessed:** which of the
several possible faults the owner actually met. A phone with no version on
screen and no error message cannot be diagnosed from here, which is the whole
reason that card now exists.

## The call console

**21 September 2026, the owner, with a design of his own:** *"can you redesign
this UI/UX of click-to-call popup form and next-to-call dialler with fully
functional features, editable key values as per given screenshot."* What it
replaced asked for an outcome, a duration and a date.

`components/CallConsole.tsx` draws it; `lib/callConsole.ts` holds the decisions,
pure, so a `node` test can read them without dragging the store in. The console
renders inside the ordinary `Modal` — which gained an optional `header` and
`bodyClassName` for it, rather than growing a second focus trap, Escape handler
and scroll lock to keep in step.

* **No screen names a field.** The key values in the bar under the header are
  whatever Admin → Split View says this module's header shows, through the same
  `useRecordPanes` the record page and the chat pane read, and they are edited
  where they stand with `EditableField`. So Budget appearing there is an admin's
  decision, made once, and every screen agrees.
* **The outcome cards are the admin's picklist**, through `useCallDispositions`,
  never a list of six written here. `outcomeCard` gives each value an icon, a
  hint and a corner chip, and **reads an outcome nobody has described by its
  words** rather than dropping it — an admin who adds "Site Visit Fixed" gets a
  card, because the alternative is a rep who cannot record what happened.
  `aria-label` is the outcome itself: without it a screen reader announces the
  chip first ("Priority Interested High priority buyer").
* **The chip and the schedule cannot disagree.** "In 2 hours" is printed from
  `followUpInHours` on the same card the save reads, so a card promising two
  hours and a follow-up landing tomorrow is not expressible. It **never
  overwrites a date already in the future** — the header lets a rep book
  Saturday's site visit mid-call, and a card quietly replacing it is the bug
  that would follow.
* **Mute, hold and End are drawn and dead on purpose.** Android only lets the
  handset's **default phone app** touch a call that is already running; iPropy
  hands a number to the dialler and reads the call log afterwards. A red End
  button that ends nothing is the exact failure this repo keeps writing down, so
  they carry the reason in their `title` and light up on their own when
  `mayControlLiveCall` says the app can (it cannot today, and that needs the
  `InCallService`/`ROLE_DIALER` work, which is Android code and needs an SDK).
  The e2e spec asserts they are **disabled**, so nobody quietly enables one.
* **The timer counts what can honestly be counted** — time since Call was
  pressed, not time the two people have been talking, which no browser knows.
* **Hot / Warm / Cold is on the call, not the record.** The obvious home looks
  like `leads.rating` and is the wrong one: that field is read-only because the
  scorer owns it, and when it was editable an edit was accepted, audited, and
  overwritten moments later — the rep saw Hot and the database kept Warm.
  Migration `166` adds `ipy_call.intent`, checked to the three words.
* **The WhatsApp follow-up is offered only when it could actually go**: a
  provider connected, an approved template, and its blanks filling for *this*
  person through the existing `/templates/:id/preview`, which resolves as the
  person asking. A template with a hole in it shows the reason with the switch
  dead. A refused send never loses the call that was just written.
* **Save & dial next** reads `GET /records/:module/:id/neighbours` — the same
  order the list is in — and then *navigates* to that record with `?dial=1`
  rather than swapping the person underneath the console. The provider belongs
  to whichever record is open, which is what makes the queue behave identically
  from the split view, the table and a record's own page. The flag is stripped
  on arrival, so a refresh cannot re-ring somebody already called.
* **The draft is this browser's**, every five seconds, cleared on save. A server
  write per keystroke against a call that does not exist yet is a row per
  keystroke.

### Ending the call from the computer, and the three rows

**21 September 2026, the owner:** *"I need to end call from popup … only call
icon button make call from android default dialler, if agent click on number
then the call should be transfer to action for mac/window dialler, live call
bar also be there."* Then, against the first build: *"the form too big, please
make it small as actual screenshot, and also the header first row, second row,
third row should be same as per screenshot."*

**The expensive assumption was mine, and reading Android's own reference killed
it.** "Hang up from the desk" was written down here as needing the
**default-dialler role** — `InCallService`, `ROLE_DIALER`, an in-call screen of
our own, and every call on the rep's phone going through iPropy. It does not.
`TelecomManager.endCall()` (API 28) requires **`ANSWER_PHONE_CALLS` and nothing
else**: one permission dialog, and the rep keeps the phone app they already
use. Deprecated in API 29 and still documented and still present — deprecated
is not removed — and it cannot end an emergency call, which is Android's
decision and the right one. **Check the live reference before pricing a feature
in someone else's UI.**

* **`ipy_device.can_end_call`** (migration `167`) is what the desk reads.
  Reported by the app every minute on the same heartbeat as `app_open_at`,
  never inferred from a version: a build can carry the code while the rep has
  taken the permission back in Android's settings, and the End button follows
  that within the minute.
* **A hang-up lives twenty seconds**, against a dial's ninety. A late dial
  rings somebody who was going to be rung anyway; a late hang-up cuts off the
  *next* conversation, and there is no undoing that.
* **One queue, one claim.** `/dial/pending` hands over any kind now, not only
  a dial, so the socket path and the five-second timer still cannot both be
  given the same command. A hang-up carries no number on purpose — the phone
  ends the call it is on, and a number there would invite ending the wrong one.
* **`POST /hangup` refuses rather than queueing** for a phone that cannot act,
  and the screen prints the reason. Pinned by
  `tests/integration/hangUpFromTheDesk.test.ts`, which also had to clear the
  account's other queued commands first — the same lesson as the reachability
  suite, met again.

**Two buttons, two diallers, and that split is the instruction.** The **Call
icon** rings the rep's Android phone, as it always has. **The number itself**
now hands off to whatever this computer uses for `tel:` — a softphone on a Mac
or a Windows machine — through `startCall(number, 'desk')`, which opens the
console and asks no handset at all. Somebody on a headset should not have to
pick up a phone; somebody in the field should not have their laptop try. In
the app there is one dialler and `startCall` knows it.

**The live call bar** (`LiveCallBar`): Close used to throw the call away —
notes, outcome, clock. It **minimises** now, into a bar with the person, the
timer, End where the phone allows it, and the way back in with everything still
typed. *Did not call* is the one way out that forgets. The pulse and the
three-bar equaliser are the only things on the page that move, which is the
point.

**The header is three rows, and which field lands on which is metadata.**
Row one is who, the live pill, the agent and the controls; row two is the
number, Copy, and **two facts a rep says out loud** — an empty one is skipped,
because "Email: —" on a call header is noise and two of them is the row; row
three is what the call *changes*, the stage and the chase date first
(`statusField`/`followUpField`, found by uitype, never by name), editable where
they stand. The record's own name is dropped from both (`module.labelFields`),
since it is the heading.

**Six outcome cards, not thirteen.** The picklist has thirteen and that is
three rows and a scroll after every call, so `splitOutcomes` shows the six a
rep uses all day — **in a fixed order, good first and gone last**, because a
row hit a hundred times a day should be muscle memory and an option renamed in
Settings must not move "Interested" under somebody's thumb. The rest are one
tap behind *"N more outcomes"*, which is also where an outcome an admin adds
appears — the e2e spec taps it, because Settings editing a list nobody can
reach is the bug that would replace the old one. **The chosen outcome is always
in the first six**, or picking one from "more" makes it vanish off the row
showing it as chosen.

`e2e/callOutcome.spec.ts` was rewritten around the cards and still proves the
same four promises (the list is the admin's, a save reaches the Calls tab, there
is no free-text path, an option added in Settings appears), plus the key-value
bar and the disabled End button. An a11y scan covers the console in both themes
and **creates its own lead with a number** — the first row in the list may have
none, and a spec that depends on what is already in the database reports the
machine it ran on.

**One fact worth keeping: `No Answer` is not one of this CRM's outcomes.**
`CALL_DISPOSITIONS` has thirteen and that is not among them, so the first cut of
the cards described an outcome the server refuses — caught by
`tests/integration/callConsoleSaves.test.ts`, which is the only layer that runs
the picklist check. It has a card anyway, for the admin who adds it.

## The Sovereign Financial design, and where it lives

**26 September 2026, the owner, with three prototype files** (a screenshot, a
Tailwind `code.html`, and a `DESIGN.md` of tokens): *"kindly redesign all CRM
according to given three prototypes … reset all key fields and key names as per
given files … padding, colour code, font size, font name, hover style, box
style, chip style, card style … and all functionality should work very smooth."*

**It is a token swap, not a repaint of every screen, and that is the only way
it could be done at all.** Colour, type and shape already resolve through
`styles.css` variables → `tailwind.config.js` tokens → the `.card` / `.btn-*` /
`.input` / `.badge` component classes every module is built from. Changing that
layer moved every screen at once; a per-screen pass would have been hundreds of
files and would have drifted the first time somebody added a panel.

* **The palette.** `--brand-*` is the design's plum (`#701a75` at 600, white on
  it at 10:1), and three voices the old palette had no names for arrived as
  their own tokens: `--accent` (indigo, operational states and entity links),
  `--positive-soft` / `--negative-soft` and their `-on-` pairs. The canvas is
  `#f5f6fa` with `#f2f3ff` as the recessed tone under table headers and field
  tiles.
* **Dark mode needed its own correction and the scan is what found it.** Plum's
  mid-steps are not indigo's: `dark:text-brand-400` landed at **3.3:1** on a
  panel, so every brand-coloured link in dark mode failed — caught by the
  contrast scan on `/settings`, not by anything else. Only the steps used as
  *text* are lifted in `.dark` (300, 400); 500 and 600 stay, because they are
  fills and white on brand-600 must stay at 10:1.
* **The fonts are self-hosted** (`@fontsource-variable/space-grotesk`,
  `@fontsource-variable/geist`), imported at the top of `styles.css`. Not
  Google's CDN: `securityPolicy` in `app.ts` says `style-src 'self'` and names
  no font host, so a `<link>` to fonts.googleapis.com is refused and the CRM
  silently falls back to the system face — the Team-map tile trap in a new
  costume. Space Grotesk carries names, figures and headings (`h1..h3` and
  `.font-display`); Geist carries everything else.
* **`.key-label` / `.key-value` / `.key-tile`** are the design's structural
  flag, the fact under it, and the recessed square it sits in. One class each,
  so a row of keys reads as a ledger rather than as five sentences.
* **The header strip is columns now, not a sentence.** It read
  `Mobile: … Email: … Budget: …` on one line, where label and fact carried the
  same weight; it stacks each pair with a hairline between them.
  `data-testid="header-fields"` and the count-what-fits rule are unchanged, so
  `e2e/splitViewHeader.spec.ts` still measures the same element.
* **The queue card leads with the name and one chip.** The first of the
  module's own subtitle fields becomes a chip beside the name; the rest stay on
  the line under it. Which field that is remains
  `subtitleFields` — Admin → Split View, then the module's flags — so **no
  screen names a field**, and a module that flags nothing shows no chip.

**And the test that was guarding the palette had stopped guarding it.**
`tests/color.test.ts` held the hexes as constants, so when every value in
`styles.css` moved, all six assertions passed against colours the CRM no longer
used. It reads the stylesheet now and derives the surfaces from it too — the
drift rule this repo applies to components, applied to a constant. It also pins
white-on-brand-600 and the three soft/on-soft pairs in both themes.

**The dossier panels came next, and the whole of it went through two more
classes rather than through each screen.** `.panel-head` is a panel's own
section heading — "Property Information", "Notes" — on the same two tokens as
the table header, because the record page and the split view had each drawn
that strip themselves in slightly different greys. `.key-tile` is the recessed
square a value sits in, and `.key-label` the small flag above or beside it.
Converted: `FieldBlock` and `NotesPanel` (so the split view and the Chats pane
move together), the record page's own block fields, and the five table headers
that had never joined `.list-head` — Reports and Unit Master among them.

**The record page keeps its label *beside* the box, not above it**, and that is
deliberate rather than an oversight: it is the owner's own instruction from #67,
*"keep key name in left side from the box… box is too big"*. The prototype
stacks them; only the typography and the tones moved, so his earlier decision
stands. Anyone changing that should get it from him, not from the mock-up.

**The queue card's three frozen hexes are tokens now** (`#701a75`, `#e2e8f0`,
`#fae8ff` → `brand-600`, `var(--border)`, `brand-100`). They were written the
day the design landed and were right that day; an admin changing the Brand
colour would have moved every other screen and left the queue behind.

**And a spec that had quietly become a measurement of this machine.**
`splitViewHeader.spec.ts` set the window to 900px and asserted the header
strip ran out of room. Columns are tighter than the sentence they replaced, so
six fields now fit where four did — nothing broke, and the spec failed. It
narrows the window until something is genuinely hidden and *then* asserts the
promise (hidden whole, never cut, and the line says so), which is the same
rule this repo already applies to tests that lean on the data in front of them.

**The app frame came next, and one of them was a real miss.** `Layout.tsx`
painted `bg-slate-50` across the whole shell, which sits *over* `--app-bg` on
`body` — so the design's canvas (`#f5f6fa`) was never once on screen. The
shell reads the token now, and the header, the drawer, the phone's bottom bar,
the list toolbar, its mobile footer and the kanban columns take `var(--border)`
rather than `border-slate-200` with a hand-written dark twin beside it.

**`.popover` is the floating panel** — a dropdown's list, an inline editor, a
small menu. Seven files wrote the same eight utilities for it, each with its
own radius and its own dark-mode border, so the same menu looked slightly
different depending on which control opened it. Size and position stay with
the caller; what a floating panel *is* lives in one place.

**The three view buttons above a list are one control**, and the chosen one is
the brand. The split-view button was emerald while the other two were slate —
a third colour the palette does not name, from before there was a palette.

**The WhatsApp screens are on the tokens too.** The conversation's tinted
canvas and the contact column are `--surface-muted` rather than `slate-50`,
which matters more here than elsewhere: the tint is what makes a white
incoming bubble read as a bubble, so it has to move with the theme.

**What is still not converted:** the import and integration screens' inner
rows, and the dashboard's own drill markup below the widget frame.

**Both content choices were already made, and the dry run is what caught it.**
On 26 September the owner asked for the header's five facts and the "House
No." label to be set for him. A dry run against production first — because a
job that writes to a live settings row should never be the thing that
discovers what is in it — found **both already done**, and done more fully
than the prototype named: the labels read `House No.` with `is_customised`
set, and `ui.split_view` held seven header fields per module plus `queue` and
`form` lists somebody had chosen field by field. His own message that day
listed *"Mobile, House No., Portion, Next Follow Up, Lost Reason"*, which is
that live arrangement rather than the prototype's five — he was describing
what he already had.

**The first version of `set-the-header-keys.yml` would have destroyed it.** It
passed a whole object and let `ON CONFLICT DO UPDATE SET value = EXCLUDED`
replace the row, which would have emptied every `queue` and `form` list in it.
It merges now — `jsonb_set` on one module's `header` key, every other key and
every other module left exactly as found — and takes the fields as an input
rather than carrying them in the file, so it cannot go stale against a
decision made in the CRM. Proved both ways against a real database (a module
already present, and one absent) before it was allowed near production. The
general rule, which this repo keeps re-learning in new clothes: **a settings
row is somebody's work, and a job that rewrites one wholesale cannot tell a
value nobody chose from a value somebody spent an afternoon on.**

**The prototype's *content* choices are data, and nobody should write them
into code.** Which five facts sit in the header — Mobile, Contact Type,
House No., Budget, Locality — and what a field is *called* are
**Admin → Split View** and the Field Manager. `ui.split_view` reads `{}` on a
development database — the shipped fallback, and correct until somebody
chooses; production's own row has not been read from here, since this
container can no longer reach the site. Writing those names into a component is the exact thing
`useRecordPanes` exists to prevent: the first admin to add a field would find
the header could not learn about it.

## The call deck moved into the pane, and four things beside it

**26 September 2026, the owner**, with a design of his own and five requests
in one message. His own safety line came with them — *"if you cant do new
work then Please mind in my work do not stopped by this processor, i am happy
with old, but want to New UI/UX"* — so nothing underneath any of this changed.

**The deck takes the notes box's place while a call is up**
(`components/CallDeckPanel.tsx`): *"We want to Create in UI/UX in the
replacement of current note section in the right pane, the size should be same
as per note section/Box … the Existing Functionality and Feature are work
Perfect."* Top to bottom as he drew it — where this record sits in the queue
and who is next, who is on the call, the clock with the live controls, the
note, the outcome, the chase date, and the three ways out.

**Two renderings, one state, and that is the whole of the design.** The
floating bar is what makes a call follow a rep to the dashboard or the Calls
page; the panel is where a call is actually *worked*. Both read
`useCallDeckState`, pulled out of `LiveCallDeck` rather than copied — a second
copy drifts, and the way it drifts is that one of them learns a new rule about
the chase date and the other does not, so the same call saves differently
depending on which control the rep happened to press. **They are never both on
screen**: `liveCall.inPane` is set by the panel while it is mounted and the bar
stands down, which also stops the bar sitting over the very header it docks
beside. That flag is a fact about a *screen*, not about the call, so it is
deliberately not remembered across a reload and is cleared by `finish()` —
without that the next call started from the dashboard would have no bar at
all. `tests/callDeckInPane.test.ts` pins both.

**Six outcomes, not seventeen.** `splitOutcomes` already existed for exactly
this and the panel reuses it: this database carries seventeen, and three rows
and a scroll after every call is how a rep stops recording outcomes at all.

**Two pills beside the name** (`components/HeaderPills.tsx`), immediately left
of the star, on both modules: the record's stage in the colour the admin chose
for it, and a dark-purple call pill. *"colour Picked from Leads/Inventory
Status Dropdown Colour … Colour Always Fix With Dark Purple as theme button."*
The fixed colour on the second is also the right call — two coloured pills side
by side leave neither saying anything, and the stage is the one carrying
meaning in its colour. **No screen names a field**: which field is the stage
and which the chase date is `useRecordPanes`'s decision, the same one the
record header and the chat pane read, and the option colours come off the
field's own metadata through `badgeVars` rather than a hex written here.
Choosing an outcome on the call pill writes a call through the same `logCall`
the deck saves with, and lets the outcome set the chase date through
`followUpFor` — which still never overwrites a date somebody has already put
in the future.

**The queue card's second line is size first now.** *"Accommodation/
Configuration then portion then catagory then Locality i.e 3 BHK, Single,
Builder Floor, Greenfields Colony."* It led with the portion and glued the
bedrooms to the category as one phrase — "Single, 3 BHK Builder Floor" — so
the fact a buyer names first came second and two separate facts read as one.
One function, so Contacts and Inventories cannot drift into two formats, which
is what he asked for. The icon is a home rather than an office block.

**The header key strip is a band now, not a line of text.** It runs to the
panel's own edges (`-mx-4 … sm:-mx-5`, with the band's own padding putting the
first field back under the name), has room above and below, and sits on
`--surface-subtle` — a step lighter again than a field tile, because across a
whole header the recessed tone reads as a second panel, which is what he was
looking at. The Chats header carries the same band, since it is the same
component.

**And the open record in the queue is tinted, not only ringed.** A ring on a
white card among white cards is easy to lose at a glance down a long list.

**Then he worked the screen and asked for four changes to it**, the same
evening, and two of them reverse decisions written above.

* **The stage chip is the solid variant now** — the admin's hue as the fill
  rather than as a wash of itself — *"Normal editable Rounded chip in dark
  color as we picked from Master Dropdown colors, Its shold be very bold and
  highlighted."* `lib/color.ts` already computed both beside each other, and
  picks black or white on top so the pair still clears AA; a hue nobody has
  chosen falls back to the brand rather than to an invented one.
* **Neither pill has a chevron.** They are still the same controls — the whole
  chip opens the list — and an arrow on a chip that size ate a third of the
  word inside it.
* **Every outcome is on screen at once, in 11px.** This showed six with the
  rest behind *"N more outcomes"*, on the reasoning that three rows and a
  scroll after every call is how a rep stops recording them. He has now worked
  the screen: *"decrease all deposition font size. so that we can see all call
  otcome in a screen."* He is right, and the reason is worth keeping — **a
  hidden option is worse than a small one**, because a rep who cannot see what
  happened picks the nearest thing they can see, and that is a wrong outcome
  in a report rather than a slow one. `splitOutcomes` still decides the
  *order*, so the six used all day stay first and a renamed option cannot move
  "Interested" under somebody's thumb; it simply no longer hides the tail.
  Measured: the whole deck is 768px in a 1050px window with seventeen
  outcomes.

**Two sessions answered this message at once, and the merge is worth writing
down.** A parallel session shipped read-only chips for the same two pills and
its own treatment of the queue row, hours apart. What survived, and why: the
**dropdown pills** here, because his own message asks for *"a Drop-down Hint
arrow also"* on each and the chips could not be opened, and because the second
chip read a record field called `call_disposition` which **neither module has
on production** — an outcome lives on `ipy_call`, so that chip would have been
invisible there whatever anybody typed into it. The other session's **queue
row** survived instead of the card tint written here: it already answers
*"colour highlight on selected contact"*, and two answers to one ask is how a
row ends up tinted twice. Before adding either back, read this paragraph.

### Seven more the next morning, 27 September

He worked the screen again. Four are in the queue, two in the form, one in the
header — and one of them was a real fault wearing a preference's clothes.

* **The stage chip took the star's corner.** *"Replace the Star icon with
  Lead/Inventory Status."* The star moved nowhere — it is still on the record's
  own header — and the corner a rep glances at now carries the fact they are
  scanning for. The chip is the **solid** variant, the admin's own colour, the
  same way a stage looks everywhere else. The name line reserves `7.5rem` for
  it rather than the `12` a star needed, because at that width a long stage sat
  on top of the contact-type chip and cut it in half.
* **And the header's stage chip went**, on the same instruction: showing it on
  the open record as well as in its own row was the duplication he was looking
  at. `StatusPill` was deleted rather than left unused — dead code with a
  comment explaining why it is dead is one more thing the next reader has to
  work out before they can ignore it.
* **The type chip and the follow-up chip are rounded and lighter**, and the
  follow-up lost its icon: an alarm bell on every row reads as a queue full of
  alarms, and the chip already says the word the icon was drawing.
* **The middle line lost the house and the "H. No:" prefix.** The unit number
  still leads it; it simply no longer announces itself.
* **The open card is indigo, not plum.** At a whole row's size the brand reads
  pink against a white queue, and the accent is already what the price under it
  is printed in.

**The form's two asks were one fault.** *"All mobile number should be editable
in Details Forms, Remove whatsapp icon from Details View of Form."* A field
tile opens its editor when **the tile itself** is clicked and deliberately
ignores a click that lands on a child — otherwise following a link would also
start an edit. A phone rendered its number as a dial link with a WhatsApp
button beside it, so on a form *every* part of that tile was a child and
**there was no way to change a number at all**. `FieldValue` takes a `plain`
flag now and the form tiles ask for it; the header strip, the queue and the
lists keep the dial link and the WhatsApp icon, which is where a rep reaches
for them. Proved in a browser: clicking the tile opens the country-code
control and the number in a box.

**The recessed tone is lighter** — *"i dont like pinkish colour, i want more
lighten"*. `--surface-muted` was `#f2f3ff`, the design's own step, which reads
violet across a whole form of tiles. It is `#f6f7fb` now. **The table header
keeps its own `--list-head-bg`**: column names have to stand out from their
rows, which is the opposite job, and moving both would have taken the grid's
headings with it.

**The agent's name lost its avatar and its pill** — *"remove chip and icon
from Assign to before … Agent name"* — in both places it is drawn, because
both come from one renderer.

**What is not proved:** none of this has been exercised against a real handset
— a live call was staged by writing `ipropy.liveCall` and the panel driven
from there, which proves the layout, the wiring and the outcome rules but not
what an Android phone reports mid-call. That half still needs a machine with
an Android SDK, which this container does not have.

### Six more that afternoon, and one of them needed the server

**27 September 2026, the owner**, with a screenshot of the call deck and five
more asks, prefaced *"Keep in Mind All Following or below work for Both Module
Leads & Inventory Module"*. Everything below is on Contacts and Inventories
alike, and `e2e/sortingAndCallDeck.spec.ts` runs every promise twice for that
reason — "it works on leads" is exactly how a module gets left behind.

* **The Auto follow-up control was cut in half.** It was a four-column grid of
  buttons — Today, Tomorrow, Next Week, Next Month — at the very bottom of a
  panel that is `overflow-hidden`, so at the width a right pane actually gets,
  the last two were clipped through the middle of a word. It is a native
  `<select>` now, and that is the fix rather than a prettier popover: **the
  browser draws a select's list outside the panel entirely**, so nothing this
  card ever does to its own overflow can clip it again, on a laptop or inside
  the phone app. It also made a third state sayable. "Let the outcome decide"
  is what the CRM has always done and is still the default; **"No follow-up"
  could not be expressed at all**, because the deck collapsed *undefined* and
  *null* into one value. `CallDeckState.followUp` carries all three now.
* **"Calling on your phone" is a bar and a clock.** That sentence was on screen
  for the whole of every call this business makes — it is what `deckStatus`
  says when the handset has reported nothing, and **every installed copy of the
  app predates the plugin that reports**. So a rep could not tell a call just
  pressed from one two minutes old. `callBar` in `lib/callConsole.ts` is the
  decision, pure and tested: **the clock always counts from when Call was
  pressed**, which this computer knows for certain, and `talkTime` — how long
  the two people have actually been talking — appears *only* when the phone has
  said so. Keeping them apart is the point: a duration the CRM invented would
  end up in a report. A phase word is drawn only when there is one, so with
  nothing known the row is the bar and the clock and no placeholder; a
  placeholder was squeezed to "Call…" beside four controls and said less than
  nothing.
* **The four filter buttons are dark purple**, and they are one button now
  (`lib/toolbarButton.ts`). All Leads was `btn-secondary`, the stage breakdown
  and Follow-ups each wrote the same eight utilities out by hand, and a fourth
  copy was about to join them. One of them lit is `brand-600` with a ring,
  the rest are `brand-800` — one row of purple, so the one that is *on* reads.
  **"All Leads" is deliberately not lit by default**: the module's own system
  view narrows nothing, and a button that is on from the moment the page opens
  teaches a rep to ignore the state.
* **A Call Disposition filter, after Follow-ups** — and **this is the one that
  needed the server**. A disposition lives on `ipy_call`, one row per call, and
  is a field on neither module, so the filter grammar had no name for it and
  the question could not be asked at all. `last_call_at` and
  `last_call_disposition` are **system fields in the query builder** now, which
  is what makes the list, a saved view, a dashboard widget and the queue's own
  sorting ask it one way rather than four. `SYSTEM_FIELDS` gained an optional
  `expr` for them; both are correlated subqueries over `idx_call_record`
  (`record_id, started_at DESC`), and **neither carries a bound parameter, ever**
  — rule 8, and an expression reused by four callers cannot know where in the
  parameter list it has landed. "Never called" is `is_empty`, because the
  absence of a call is not something a call said.
* **The open card in the queue is a lighter wash.** *"its dark colour are
  irritating to my eyes."* It carried three markings — `indigo-50` at full
  strength, a 4px inset shadow in the darkest indigo there is, and the marker
  span — two of them the same edge. The shadow is gone, the wash is `/70` and
  the span is `indigo-300`. The span stays: a marker that is an element rather
  than a border is the one thing on that row that cannot lose a
  stylesheet-order lottery.

### Sorting: nothing by default, and eight questions when you want one

> **1 October 2026: reversed.** *"get rid off this no sorting in sorting and by
> default it be recently updated"* — "No sorting" is gone from the menu and
> `UNSORTED` is `updated_at DESC, id DESC` again. The record counter reads the
> list's own ORDER BY now (`locateInList`), so it follows. See `SCREENS.md`,
> *The counter, the call deck and the rewrite*.

*"I need Nothing by default … when we Filter the data, The data have no sorting
option by Default (Means The filter data are static records, these are not
Dynamically sorting Changes)"*, then the eight, *"all sorting feature works
well with A-Z and Z-A functionality else should be delete i.e Name, House,
Portion, category, Locality, Lead/Property Status."*

**The default was `updated_at DESC`, which is the bug he was describing.**
Touching a record sent it to the top of the list somebody was working down, so
the queue reshuffled under their thumb. `buildOrderBy`'s no-sort answer is
`created_at DESC, id DESC` now — when a record was *added* never changes, so
an unsorted list holds still. A list must still come back in *some* order and
it has to be the same one every time, or page two would repeat page one; the
record id is the final tie breaker for exactly that.

**The menu used to be built out of the module's own fields** — the name A–Z,
one row per subtitle field, then the stage — which is a list that grows every
time an admin flags a field and asks a rep to guess what "Locality A–Z" is for.
`lib/listSort.ts` is the eight he named, as data, pure and node-tested, and
**no screen names a field**: the task row takes whatever `useRecordPanes` says
this module's follow-up field is, and a module with none is not offered the row
rather than offered a dead one. One A–Z / Z–A control for the whole menu, not a
direction per row — *"Minimal Drop down"*.

Three of the eight needed more than a column name, and the reason is worth
keeping:

* **Agent wise, Created by, Updated by.** `owner_id` is a uuid, so "A–Z" on it
  read as random to anybody looking at the screen. These three are **sort-only
  expressions** over `ipy_user`, deliberately kept apart from the *filter* on
  the same field — which still matches an id, because that is what every saved
  view in the database holds. Keeping them separate lets each be right rather
  than making one of them wrong.
* **Profile strength wise.** Which fields count is `isAnswerable` in
  `@ipropy/shared` — **the same function the bar on screen asks** — so the
  queue and the record can never disagree about what 60% means. The server
  renders that list as one CASE per field and sorts on the count, not the
  percentage: every row in a module is out of the same total, so the count
  sorts identically and costs no division.
* **Last call wise** is the `last_call_at` system field above, and `NULLS LAST`
  matters: somebody nobody has ever rung is not "rung a long time ago", and
  putting them at the head of a chase list is how the people who *have* been
  waiting get missed.

**What is proved, and what is not.** Both modules were driven in a real browser
— the four buttons, the menu, that choosing an order reaches the server both
ways round, that the disposition filter sends what it says (169 contacts down
to the 14 whose last call was Interested), and the deck's bar, clock and
follow-up select. `tests/integration/lastCallSortAndFilter.test.ts` makes its
own calls and pins the effect against a real database — the SQL is a string, so
typecheck sees nothing and a mocked `db.query` accepts any statement at all,
which is how the WhatsApp overview once shipped a column name that had never
existed. **Not proved:** a call deck against a real handset, as ever — the live
call was staged by writing `ipropy.liveCall`. And **Inventories has no
Follow-ups button and no "Task wise" row on a development database**, because
that module has no follow-up field there; both appear on any database where it
does, which is the fallback working rather than the feature missing.

### Seven in the left pane, and a filter that had to reach the server

**27 September 2026, the owner**, of the split view's queue in both modules.
Six are about how a row reads; the seventh is a new control.

* **The two chips on the right are gone** — the follow-up date and the stage.
  They had become the widest thing on a row that is meant to be scanned, and
  both facts are on the open record two inches away. **This reverses the
  morning's own instruction** — *"Replace the Star icon with Lead/Inventory
  Status"*, eight hours earlier and written up above — so the corner the star
  used to hold now carries only the tick box. He worked the screen in between;
  the later decision is the one that stands, and both are recorded rather than
  one quietly overwriting the other. `FollowUpChip.tsx` stays
  where it is: `RecordBlocks.tsx` still draws the same chip in a field tile,
  and deleting a component because one of its two callers stopped calling it
  is how the other caller breaks.
* **The name and the price carry the row.** Both are `font-extrabold`, the
  price a step larger than the line above it, and every other line went up
  with them — his *"increase whole record font size"*. The middle line is the
  one that gives way, because it is the sentence and the other two are the
  facts.
* **One separator per record, none inside one.** The rule moved off the rows
  and onto the card itself, so a three-line record reads as one thing rather
  than as three. It is `border-[var(--border)]`, not a slate step, so it
  follows the theme like everything else here.
* **The open record is a light fill and nothing else** — no ring, no shadow,
  no stripe down the edge. *"Remove highlight box and shadow of box, We Need
  highlight whole box with only light colour."* The `span` marker this file
  recommended on 19 September went with it, and `splitViewHeader.spec.ts`
  measures what is there now instead: the fill differs from a plain row, the
  shadow is `none`, and **the name reads a different colour open than closed**
  — his *"Font colour of Name and Price should be change as per theme"*.
* **Everything on this side is a brand token.** The type flag, the quick
  filter, the open row's fill and the open name's colour are all `brand-*`,
  which resolve through the CSS variables `applyBrandColour` rewrites when an
  admin changes the Brand colour — *"so that we can change the theme any time
  as we needed"*. A raw `indigo-600` looks identical today and stops moving
  the moment somebody picks a different theme, which is the failure mode worth
  naming: it is invisible until the day it matters.

**And the fault underneath item six, which the browser found and no test
could.** In dark mode the open row was **pale lilac text on a near-white
fill** — about 1.2:1, effectively invisible — while light mode was perfect.
The class list said `bg-brand-50 dark:bg-brand-950/40`, both present, and the
dark one simply was not in the stylesheet: **an opacity modifier on a colour
that is a bare `var()` compiles to nothing at all.** `tailwind.config.js`
defines the whole brand scale as `var(--brand-950)` — which is what lets an
admin recolour the CRM without a rebuild — and Tailwind can only apply `/40`
to a colour whose channels it can see. So `dark:bg-brand-950` exists in the
generated CSS and `dark:bg-brand-950/40` does not, the light rule is the only
one left, and the row keeps its light fill on a dark page.

Nothing catches this: the class is spelt correctly, typecheck does not read
class names, and every unit test passes. **It is only visible in a browser, in
dark mode, on the element that has it.**

The left pane's five are plain steps now. **Fifty-six more are still spelt
that way, across thirty-one files**, and each is a declaration that does
nothing today. This finds them:

```bash
grep -rnE '(bg|text|border|ring)-(brand|accent|surface|muted|positive|negative)(-[a-z0-9-]+)?/[0-9]+' packages/web/src
```

They are left alone deliberately. The one-line cure is to give each step in
`tailwind.config.js` a function instead of a string, so Tailwind has
something to put the opacity into — `({ opacityValue }) =>` returning the
plain `var()` when there is none and a `color-mix(in srgb, var(--brand-950)
<n>%, transparent)` when there is. That switches all fifty-six on at once,
across thirty-one screens nobody would have looked at, and **a rule that has
never applied is not a rule anybody has seen**. It is worth doing with those
screens open, not blind.

**The quick filter is item seven, and where its state lives is the whole of
it.** It sits between the record count and the sorting menu, offers the kind
field's own dropdown, and is a multiple choice. **`typePick` is `ListView`'s
state, not the pane's**: a filter applied to the rows already on screen would
narrow the queue and leave the count beside it still describing all 22,975,
and page two would bring the filtered-out records back. It appends an `in`
condition to `effectiveFilter` like the stage, agent and tag pickers above it,
and resets to page one — measured on a development database, contacts went
from 185 to 0 for Broker, which is exactly what `ipy_e_leads` holds.

**Its panel is anchored to the button's right edge, and that is a
measurement rather than a preference.** Left-anchored it ran from x=190 to
x=414 in a pane that ends at 368 — 46px outside — and the pane's scrollable
width grew with it. An `overflow-hidden` box still scrolls when the browser
reveals a focused child, so tabbing through the options slid every row
sideways. Right-anchored the same panel sits at 24–216, wholly inside.

**And it stays open when something is ticked**, because it is a multiple
choice and shutting after the first tick means reopening it for every kind
somebody wants. Clearing is the `Any …` row at the top, not a second click on
the button — which shuts the panel and leaves nothing to click.

**The dead end it created, and the reason it is worth writing down: a filter
that lives inside the thing it can empty has no way back.** `ListView`
replaces the whole workspace with the page's empty state when a list has no
rows — so choosing a kind nobody has took the queue header, and with it the
only control that could undo the choice, off the screen. Every other picker
on that page sits in the toolbar above, which survives an empty list; this is
the first one that does not.

**And the copy was worse than the dead end.** That empty state decides its
own wording from `search || countConditions(filter)`, and the quick filter
goes into `effectiveFilter`, not `filter` — so a 22,988-contact database
narrowed to a kind nobody has read ***"No contacts yet — create your first
contact to get started"***. The three of them now count `typePick` too, so it
says *"No matching records"* and offers **Clear … filter**, which is the one
thing that caused it. `listDefaultView.spec.ts` walks the round trip — pick,
count moves, clear, count returns. Found by a spec, not by reading the code.

**Which field it filters is `queueCardFields(fields).type`** — the same
metadata decision that puts the flag beside the name, so the chip and the
filter are one fact found one way and **no screen names a field**. A module
without it simply has no filter button: on a development database Inventories
has no contact type and shows none, while production's own schema flags
`contact_type` on both, so both get one there. That is the fallback working
rather than the feature missing.

## Three warnings, and two of them were lying

**27 September 2026, the owner**, with three screenshots of amber and red
panels: *"they warn me with multiple warning and errors, please fix it and
make the CRM bug free."* Two were faults in the warning itself; the third was
true and had no way out.

**A switched-off field was reported as deleted.** Admin → Split View and
Admin → Table View both build their "is this name still real" map from the
**ordinary describe**, which omits anything inactive or hidden. So a field an
admin turned off for a week and a field deleted a year ago rendered
identically — amber, *"no longer on this module"* — and the only control
offered was **Remove**, which would have thrown away the arrangement for a
field that comes back the moment it is switched on. Read off production that
morning: of his three amber rows, `block_tower` **still exists on Contacts**
and is merely `hidden`. Both screens ask for `includeInactive` now (they hold
`admin.fields` already) under their own query key — the record screens' cache
must never see a hidden field — and tell the three states apart: gone, off, or
fine. A **"Remove N that are gone"** button clears only the genuinely dead
ones, because there were three of them across two modules and three panes and
Remove is one at a time.

**Worth knowing about the other two names he saw:** `lead_source` and
`possession_status` are **picklist** names, not field names — Contacts has
`source` and `possession`. Something wrote dropdown names into `ui.split_view`
once. The arrangement is admin-editable data, so the button is the fix rather
than a migration.

**The dropdown editor sent him to a control that does not exist.** Saving a
list containing an option deleted earlier answers with `skipped`, and the
toast said *"Use 'Deleted options' below to restore."* **There has never been
a "Deleted options" section in that screen.** The server has always taken a
`restore` list; nothing on screen ever offered it, so the only way out was to
give up on the option. There is a banner now, where he already is, with
**Bring it back** and **Leave it deleted**.

**And the trap inside that fix, which would have shipped as "the button does
nothing":** a save ends with `refresh()`, which reloads the picklist and
**resets the local option list from the server** — where the skipped option
does not exist, because the server is what refused to create it. So by the
time the button is pressed the row is gone from state, and a restore sending
only the current list would have sent a list without it. The banner keeps the
**rows**, not the names, and `save(restore, alsoInclude)` puts them back into
the payload. Proved end to end against a real database: tombstone cleared,
option created.

**"Values without a field" could never be cleared.** Recovering an archive
into a live field was the only thing that emptied that panel, so six archives
from fields deleted long ago — `carpet_area`, `name`, `bathrooms` — warned him
for ever about something he was never going to do.
`DELETE /api/meta/modules/:module/archived-values/:column` discards them, the
screen names the count and asks first, and it is audited under the column's
own name: *"where did those four values go"* has to have an answer, and
`ipy_field_change.field_internal_id` is `NOT NULL`, so the column is the only
identity those values ever had.

**And the spec that broke was measuring an ancestor rather than a thing.**
`splitViewAdmin.spec.ts` asserted on `getByText('Shown, in this order')
.locator('..')` — the *parent of the heading*, which happened to be the whole
panel until the heading gained a row of its own for the new button. The panel
carries `data-testid="split-view-chosen"` now, which is the rule this repo
already applies elsewhere: measure the element, never a guess at what encloses
it.

**Two things the repo's own guards caught on the way in**, both worth keeping:
`integrationSuiteHygiene` refused the new test for taking *"whichever lead
comes first"* — and it was right that it did not need to, since
`ipy_dropped_column` has no foreign key precisely because the record may be
long gone, so the test invents its ids and depends on nothing. And a
multi-statement `psql -c` is **one implicit transaction**: an error in the
last statement rolled back the three restores before it, and the database
read back unchanged while the output said `UPDATE 1` three times.

## Truecaller: what it actually sells, and the door that is listening

**28 September 2026, the owner:** *"Please Integrate True caller API, work with fully
Functional."*

**The first finding is the one that stops this being re-litigated: Truecaller does not
sell "an unknown number rings, show me the name".** That is a feature of their consumer
phone app and it is not available to a business through any API. The packages on GitHub
that claim to do it impersonate the app, which breaks their terms and risks the
business's account. Do not build that, and say so plainly when it is asked for again.

What they genuinely sell is three things, and only one of them is code in this repo:

* **Verified Business Caller ID** — the business's name and logo on the *outbound* calls
  a rep makes. Paid, bought in India through resellers (Route Mobile, Tata Tele), and
  **no integration at all**: the numbers are registered on their side. This is the one
  that would most change pickup rates, and there is nothing here to write.
* **The verification SDK** — a person proving *their own* number, with consent, by
  tapping a button. Free, no usage limits. On mobile web it also falls back to a silent
  dropped call for visitors who do not have the app, so coverage is close to every
  Indian mobile rather than only Truecaller users. **This is the only road that is an
  integration**, and it belongs on the public enquiry form (`PublicForm.tsx` →
  `public.ts` → `captureLead`), never on a screen the team uses: the whole flow needs
  the visitor's own phone.
* **Signing a rep into the CRM.** Possible, pointless — they already have passwords.

**Registered on 28 September 2026:** app type Web, name `IPROPY CRM`, domain
`crm.ipropy.com`, callback `https://crm.ipropy.com/api/webhooks/truecaller`. Three facts
that cost a round each and are not in their documentation: the callback **must** be
`https`, so a `localhost` app cannot be created at all (and could never have worked —
the callback arrives from Truecaller's servers over the public internet); the Banner CDN
URL is **Early Access only**, so it stays empty; and the App Key is not a secret — on
mobile web it travels inside the link that opens the app, and what protects it is the
registered domain.

**The listening door came first, and the reasoning behind it stands.** Their mobile-web
documentation has not been updated in six years and their docs site, developer site, a
mirror, an engineer's write-up and YouTube are all blocked by this container's egress
proxy. Rather than guess the shape of a delivery — which produced four separate bugs in
the WhatsMarketing adapter, one of them recording refused messages as sent — the callback
first recorded what arrived and created nothing.

**The whole flow is built now** (`integrations/leadsources/truecaller.ts`), and every fact in
it was read off Truecaller's own published code rather than guessed — which was only
possible because `github.com` and `raw.githubusercontent.com` are reachable from this
container while their documentation site is not. Four moves:

1. the browser asks `POST /api/public/truecaller/start` for a nonce and gets a deep link;
2. it opens `truecallersdk://truesdk/web_verify?requestNonce=…&partnerKey=…&partnerName=…`;
3. Truecaller posts `{ requestId, accessToken, endpoint }` to the callback;
4. the CRM fetches the profile from that endpoint with that token.

**The callback carries no signature at all**, which is the fact everything else turns on.
Two checks make it safe, and both are tested:

* **The `requestId` must be a nonce this CRM minted and is still waiting on**
  (`ipy_truecaller_request`, migration `177`, ten minutes). Otherwise a stranger could
  announce a verification that never started here.
* **The `endpoint` must be a `*.truecaller.com` host over https** (`isTruecallerEndpoint`,
  pure and exported). Without it, anyone could name their own server, collect the access
  token and answer with whatever profile they liked. The check is on the dot and not on the
  substring — `nottruecaller.com` ends with the same letters and is a different company.

The real proof of identity is move 4: the profile comes from Truecaller over TLS in answer
to a token only they issued. A delivery is also single-use — a second one finds the row no
longer `pending` and spends nothing.

**The browser never decides a number is verified.** The form posts back only the nonce, and
`webhooksRouter.post('/forms/:publicKey')` re-reads the row and uses **the number Truecaller
proved**, not the one in the box. A page that could post `verified: true` beside any digits
it liked would make the whole exercise decorative — and the owner's own standing rule is
that the mobile client is never trusted for authorization. A verified enquiry lands with
`sub_source` reading *Truecaller verified*, so a rep can see it on the record.

**The App Key is `config`, not `credentials`, on purpose.** On mobile web it travels inside
the link that opens the app, so every visitor's browser already has it; encrypting it would
suggest a secrecy it does not have. What protects it is the App domain registered with
Truecaller. Admin → Integrations → **Truecaller Number Verification**.

**Their profile field names are documented nowhere reachable**, so `nameAndPhoneFrom` reads
the shapes their samples show and answers null otherwise, with the whole profile stored
beside it. The first real verification corrects that rather than losing a lead.

**The listening door stays** (`truecallerDelivery.ts`), recording every delivery to
`ipy_lead_inbox` whether or not it verifies — so a shape nobody here understood becomes a
fact somebody can read instead of a customer who quietly never arrived.

**What is proved, and what is not.** Nine unit tests on the two decisions, eight integration
tests that switch the card on and drive the whole round trip against a real database with
only Truecaller's own host stubbed, and `e2e/truecallerOnTheForm.spec.ts` in a real browser:
the button absent with the card off, present with it on, the nonce requested, and the
fallback message when Truecaller cannot answer. **Never once exercised against Truecaller
themselves** — reaching `*.truecaller.com` is blocked from this container, so the last mile
is a real phone on the live site. That is the one remaining unknown, and it is the kind that
only a handset can close.

**The lead inbox shows its payloads now.** Admin → Integrations → Lead inbox has always
said *"every payload is stored before processing"* and there was no way to see one, which
made the promise unverifiable on exactly the morning a source starts failing. Each row has
a **Show** button. Guarded by `admin.integrations`, the same capability as every other
integration's settings.

## Every request appears twice in development, and once in production

`main.tsx` wraps the app in `React.StrictMode`, which double-invokes effects in
development so that effects which are not idempotent show themselves. So the
network tab on `localhost:5173` shows `/api/auth/me`, `/api/meta/modules`, the
record, its comments, its neighbours and both AI panels each fetched twice, and
a full Playwright run can trip the 600-per-minute rate limit and log 429s.

**None of that happens in production.** Measured 5 September by running the
container and reading the same page: one request each. React strips StrictMode
from a production build.

Recorded because it looks exactly like an over-fetching bug and is not one.
Removing StrictMode to "fix" it would throw away the thing that surfaces real
effect bugs, in exchange for nothing.

The rate limit itself is fine: `API_RATE_LIMIT` is 600 a minute and is keyed
**per user** (`apiRateLimitKey` in `app.ts`), not per IP, so one busy person
cannot throttle the team. A test suite hits it only because a hundred specs share
one admin account.

## Scale

`scripts/load-test-data.sql` loads a realistic year — 60,000 leads, 8,000 units, 272,000
audit rows — into a **throwaway** database in about fifteen seconds. Never point it at a
database you care about; it inserts directly, so no validation or workflows run.

```bash
docker exec ipropy-db psql -U ipropy -d postgres -c "CREATE DATABASE ipropy_scale;"
DATABASE_URL='postgresql://ipropy:ipropy@localhost:5432/ipropy_scale' npm run db:migrate
DATABASE_URL='postgresql://ipropy:ipropy@localhost:5432/ipropy_scale' npm run db:seed
docker exec -i ipropy-db psql -U ipropy -d ipropy_scale < scripts/load-test-data.sql
```

Measured at that size, 11 September 2026: lists 32ms, deep paging 71ms, text search 37ms,
record detail 8ms, dashboard 4ms, **matching 28ms one way and 150ms the other**.

Two things to know about that line, because it was wrong for a while and nobody could
tell:

* **`scripts/load-test-data.sql` had stopped working** and the figures could not be
  reproduced by anybody who tried. It named `country_code`, `lifecycle_stage`,
  `budget_min`, `budget_max`, `ai_score`, `name`, `configuration` and `carpet_area`,
  none of which the model still has, so it errored after inserting 60,000 `ipy_record`
  rows and left the database half built. Fixed; if it breaks again the symptom is a
  loader that exits non-zero with leads loaded and properties empty.
* **`to_jsonb(row)` is what makes a query slow here.** It is the pattern that keeps a
  query safe when an admin deletes a field — a dropped column answers NULL instead of
  raising 42703 — and it builds a JSON object out of *every* column of *every* row
  considered. Reverse matching was 2043ms, the caller lookup the phone app makes was
  1556ms, and the duplicate check on every inbound lead was 1511ms. Reading one column
  at a time through `fieldText`/`fieldJson` in `core/entity/payloadColumns.ts` keeps the
  same protection and the same answer: 150ms, 35ms and 52ms.

  Use those helpers rather than `to_jsonb(x)->>'…'` in anything that filters or sorts.
  `#>>'{}'` and not `::text`, because the two disagree on timestamps. And watch rule 8
  on the way: dropping a `to_jsonb` read often drops the last reference to a bound
  parameter, and Postgres refuses a statement with a parameter it never names.

**The shape to watch for**, which has now been found **five** times in this codebase: a
bounded slice, ordered by something unrelated to what is done with it afterwards.

* `matchBuyersForProperty` — `ORDER BY ai_score DESC LIMIT 400`. At 99 leads that is
  everybody; at 60,000 it is the four hundred best leads *in the business*, which says
  nothing about whether any wants a 4 BHK in Baner. Ten buyers per unit became zero.
* **The scheduler** — every scheduled workflow walked `ORDER BY updated_at DESC LIMIT
  5000`. Worse than truncation: each of those rules is about *neglect*, so the records
  they exist to catch are the least recently updated and fall out of that slice first.
  A lead untouched for sixty days ranked 60,075th of 60,085. Conditions are pushed into
  SQL now via `buildWhere`; the in-memory pass still gates, so SQL only narrows.
* **Inbound email** — a 5,000-row address map with no ORDER BY, so replies from anyone
  outside it stopped threading. Now resolved per sender, memoised per poll.
* `candidateInventory` — the sixty *cheapest* units in budget, then scored. Now ordered
  by configuration and locality first, price as tiebreak.
* **The semantic index backfill** — `candidates()` took the thirty-two most recently
  *updated* records needing work, so the backlog was permanently last: a record nobody has
  touched for months is exactly the one missing from the index, and every nudge from a
  workflow or a rep jumped ahead of it with text that had not changed, so the batch embedded
  nothing and asked again. Measured on production 17 September 2026: **27,376 rows for 47
  minutes with no growth and 17,061 records still unembedded**, while `updated_at` kept
  moving — not slow, going nowhere. And a database kept awake going nowhere is where the Neon
  bill goes: the burn rose from 0.32 CU to 0.50 CU average across that window. Now
  `ORDER BY (e.id IS NULL) DESC, r.updated_at DESC`, pinned by
  `tests/search/backlogFirst.test.ts`.

The rule: if a query takes `LIMIT n` and the rows are then filtered or scored in memory,
the ORDER BY must encode relevance to *that specific decision*, and the cap must log when
it bites. A silent cap is how all four of these hid.

---

## Quiet hours and the meaning-search switch (2 November 2026)

Neon suspends the database after five idle minutes, and the CRM's own timers kept it awake
24 hours a day (about $42 a month). Two switches, both env flags, nothing deleted:

* **`SEMANTIC_INDEX_ENABLED`** (default **off**). Off means no embedding calls: the scheduler's
  indexer, the document reader's `indexReading` and `search()` in `core/search/semantic.ts` all
  return empty, and every caller already reads "no hits" as "nothing found". Stored embeddings are
  kept. Set it to `true` to bring meaning-search back (it also needs a media-AI provider with credit).
* **Quiet hours** (`utils/quietHours.ts`; `QUIET_HOURS_ENABLED`, `QUIET_HOURS_START` 00:30,
  `QUIET_HOURS_END` 06:30, `QUIET_HOURS_TZ` Asia/Kolkata). Inside the window the *timers* skip their
  turn: scheduler tick, WhatsApp poll, campaign sender, OpenWA health and fleet watch,
  waiting-for-reply watch, Sarvam queue, and `/api/health` reuses its last good answer. **Webhooks and
  anything a person does are never gated.** A new timer that touches the database must call
  `isQuietHours()` first. Everything the timers do asks "what is due now", so the first turn after
  06:30 catches up (the tick is every 15 minutes, so up to 06:45 for scheduled workflows and email).

## Notifications

**Never `INSERT INTO ipy_notification` directly.** Everything goes through `notify()` /
`notifyMany()` in `core/notifications/index.ts`, which writes the row, pings the socket, *and*
fans out a Web Push to that user's devices. There were nine hand-rolled copies of that INSERT;
all are converted and `notify()` is now the only writer. A new one is a regression — the row
would appear in the bell and reach no phone, which looks like working code and isn't.

VAPID keys are generated once and stored in `ipy_integration` under provider `web_push`. **Rotating
them silently invalidates every subscription already issued**, which is why they are not
per-process and not regenerated on boot.

---

## "New since you last looked" — removed, 3 October 2026

**Gone on the owner's instruction:** *"remove unread list from all modules list completely and
also remove unread functionality from all records."* `core/entity/unseen.ts` is deleted, along
with the `Unread` lists, the navigation badges, `GET /api/unseen-counts`,
`POST /:module/unseen`, `POST /:module/seen` and the `unread` **system filter field** in the
query builder.

**Migration `184` is the half that matters.** With the field gone, any saved view, dashboard
tile or report still naming it would be refused the moment somebody opened it — so the migration
tombstones and deletes every `Unread %` built-in on every module, then deletes anything
hand-built whose filter JSON names `unread`, in `ipy_view`, `ipy_dashboard_widget` and
`ipy_report`.

**`ipy_module_seen` is still there**, with everybody's watermarks. Nothing reads it, and no
migration in this repo destroys a table: a rebuild later starts from data. `ipy_recent_view`
stays in active use — it is what "recently viewed" reads, which is a different feature.

---

## Adspirer Brand Context (ads)

Set 16 October 2026. Read before touching ads for this business.

* **Business:** iPropy sells builder floors in **Greenfields Colony, Faridabad** (20+ years). Buyers only: budget ₹1.70–4 Cr. Not Delhi, not Noida, not renters, not brokers.
* **Meta:** ad account `145100537618169`, Page `1367969589733037`. Only the ad set "Deepak Video Ad" (campaign "October Campaign") should run. It must stay Greenfield colony, 17 km (the housing minimum), ages 25–65, Delhi excluded. "28 Sep. Leads" and "New Leads ad set" are Delhi-centred and stay paused. Someone on the team re-enabled one and widened another on 12–16 Oct, so **re-read targeting before trusting a status**.
* **Leads:** Facebook leads arrive at `/api/webhooks/leads/facebook`; the strict form asks a budget question that `parseBudget` reads (upper bound of a range). `.github/workflows/facebook-lead-reconcile.yml` compares Meta's count with the CRM's.
* **Google Ads:** not connected yet. Needs the Google Ads account email and a sign-in to the Adspirer plugin by the owner. Build campaigns **paused** first.
* **Rules:** never promise ROI; never upload the contact list to Meta without the owner's yes; the owner alone does the India "securities and investments" declaration and creates the Meta dataset.

* **Ribbon chips are dark, one colour each (26 November 2026, owner kept the trial).** New indigo, Task green, Call Log blue, Lost reason rose, List violet, Agent amber, white text, one step darker plus a ring when on. All in `web/src/lib/ribbonChipShades.ts` (`ribbonChip`, `ribbonCount`); `DARK_RIBBON_CHIP_SHADES = false` restores the old white chips.
* **Inactive agents' records moved to Yogesh Bindal (26 November 2026, owner's instruction):** Lost Accont 140, Sonam Aggarwal 97, Sahil Malik 1. Old owner of each is in `ipy_reassigned_owner`; the three users themselves are untouched.
* **A call never changes a record's status (27 November 2026, owner's instruction).** Removed: New becoming Contacted (shown as Qualified) after a call, in `markContacted`, and Wrong Number junking the lead in the disposition route. Last-contacted date, attempt count and the call-back date still update. Records already moved by the old rule were not touched.

* **Dashboard by module (3 December 2026, owner's request).** Dashboard has tabs: Overview (the old dashboards), **Contacts, Inventories, Associates** (`?view=leads|properties|associates`) and What earns money. Each module tab (`components/ModuleDashboard.tsx`) shows up to eight charts — Locality, Contact Type, Source, Call Log, Task, Lost Reason, Status, Agent — whose questions come from `GET /api/dashboards/modules/:module`, worked out from the module's own fields (a module without Source simply has no Source chart). Every chart has its **own** date range (`DATE_PRESETS` / `dateRangeFor` in `@ipropy/shared`, weeks start Monday, worked out in the user's timezone), date field (created or updated), shape (`lib/chartKinds.ts`: column, horizontal bar, grouped bar, pie, donut, funnel, line, radial) and grouping. A preset is just two ordinary date conditions added by `withDatePreset` in `widgets.ts`, so it is permission-scoped like every list; an unknown preset is refused. New widget settings: `datePreset`, `splitBy` (type `grouped_bar`), `bucket: 'relative_day'` (the Task chart: Overdue / Today / Tomorrow / Later / No task) and type `radial`. A multi-select field (a buyer's preferred localities) now counts each value as its own bar. **Choices are remembered in the browser** (`ipropy.moduleChart.<user>.<module>.<chart>`), not on the server. The Task chart does not drill into a list (a bucket is not one value a list can filter on). **Found on the way: `BarCard` drew no axis labels at all** because its XAxis/YAxis sat inside a React fragment and recharts only finds axes among a chart's direct children — fixed, which also fixes the old Marketing Performance bars. Proved: 14 integration checks, 6 browser checks, the accessibility scan and 858 unit tests; checked in a browser on a local database only.

* **The four ribbon chips on the right are icons only (9 December 2026, owner's instruction):** New (add-person icon), Task (clock), Call Log (phone) and Lost reason (person-with-cross). Each keeps its name as `aria-label` and its tooltip (which also says the chosen value), and still turns darker with a ring when a filter is on. This is the third answer on the same chips — icons on 1 October, the words back on 3 October, icons again now — so it is the owner's call, not a bug. `e2e/ribbonIconsOnly.spec.ts` pins it on Contacts and Inventories.
  **Same day, further:** no chip, background or border at all — just the coloured icon (`ribbonIcon` in `lib/ribbonChipShades.ts`: indigo, emerald, sky, rose). When its filter is on it goes a shade darker with an underline, so "on" does not depend on a background. The Agent and List chips keep their chip look.

* **A Contact Type filter sits in the ribbon beside Agent (10 December 2026, owner's request).** `components/ContactTypeFilter.tsx`: a teal chip, a multiple-choice dropdown of the module's contact types with the record count beside each (counts follow the list's other choices but not this one). The field is found by `queueCardFields(fields).type`, so a module without one simply has no chip. State is `typePick` in `ListView`, added to the list filter, the Agent counts and the Call Log / Lost reason counts. `e2e/contactTypeFilter.spec.ts` ticks a type and checks the list shrinks to exactly its count.

* **Ribbon layout (18 December 2026, owner's request).** Agent (amber people icon) and Contact Type (teal tag icon) are bare coloured icons now, on the right beside New, Task and Call Log (`ribbonControls` in `ListView`); the value picked is in the tooltip and an underline shows a filter is on. **The Task icon carries a red count of today's tasks only** (`counts.today` in `FollowUpQueue`, hidden at zero, `data-testid="task-today-count"`); the panel behind it is unchanged. **Every stage box is the same width** (`w-[5.5rem]`, long names cut with the full name in the tooltip) with the count under the name. `e2e/ribbonLayout.spec.ts` pins the widths and the order.

* **Ribbon, again (20 December 2026, owner's request).** The List chip reads just the list's name ("All Leads") with the record count stacked under it, as tall as a status box (`h-8`). Each right-hand icon (Agent, Type, New, Task, Call Log, Lost) has its one-word name under it in 8px (`RIBBON_ICON_LABEL`, a dark grey on purpose: the icon's own colour failed the contrast scan at that size). `ribbonIcon` buttons are `h-8` and a little wider to hold the word.

* **Ribbon, third pass (21 December 2026, owner's request).** The List chip has square corners like the status boxes (`rounded-none`, same `h-8`); status names are 11px and the counts under them 8px (boxes `w-[5.75rem]`); the Contact Type icon is lucide `Contact` (an ID card), because the tag icon already means Tags.

* **List chip alignment (21 December 2026).** The List chip sat 4px lower than the status boxes because an inline-flex button inside a block wrapper gets a line-height gap; it is `align-top` now and the row is `items-start`, so both start at the same y (measured: 60 and 60, both 32 tall).

* **Ribbon, fourth pass (22 December 2026, owner's request).** The "All" status box is gone (click the chosen status again to clear it; the List chip still shows the list's count). A **Tag** icon (`components/TagFilter.tsx`, fuchsia, `data-testid="tag-filter"`) sits after Type: a dropdown of the module's tags with each one's record count, one tag at a time, using the same `tagPick` state as the `?tag=` address. The Task and Call Log panels no longer carry their own "Filter by agent" list; the Agent icon is the one place to choose an agent, and it still scopes both. `e2e/ribbonTagFilter.spec.ts` pins all three.

* **Untagged in the Tag dropdown (22 December 2026, owner's request).** Under "All records" the Tag icon's dropdown has an **Untagged** row with the number of records carrying no tag at all (a one-row list query with `record_tags is_empty`), and picking it lists exactly those. It rides in `tagPick` as the sentinel `UNTAGGED_TAG` (`'__untagged__'`, also what the `?tag=` address holds) and `tagCondition` in `ListView` turns it into the `is_empty` filter. `e2e/ribbonTagFilter.spec.ts` pins the count against the list.

* **New chip, List chip and Comments (23 December 2026, owner's request).** In the New dropdown "This week" and "This month" became **Last 7 days** and **Last 30 days**, counted back from this moment to now with the `last_n_days` operator (`lib/dateChoices.ts`), not the calendar week or month; an old saved filter still holding `this_week` / `this_month` keeps working and is cleared the same way. The List chip is dark grey (`slate`) instead of violet. **Trial: the Comments entry now also lists the calls**, in time order, through the timeline's existing `call` kind (`CALLS_IN_COMMENTS` in `IpropyWorkspace.tsx`; set it to `false` to put Comments back to notes only). The Calls entry is unchanged. `e2e/ribbonNewAndComments.spec.ts` pins the three.

* **Calls tab removed, call card shrunk (19 December 2026, owner's request).** With calls listed inside Comments (`CALLS_IN_COMMENTS` in `IpropyWorkspace.tsx`), the **Calls** entry beside Comments in the record menu is no longer offered (`availableMenu`; a saved menu order that names it simply drops it). Set `CALLS_IN_COMMENTS = false` and it comes back. The call card in the feed (`CallCard`, `ActivityFeed.tsx`) is one compact line pinned to the LEFT (comments sit on the right): no second avatar, no big icon tile. The `/calls` page and the phone app are untouched.

* **Ashoka Enclave localities merged (20 December 2026, owner's yes).** Five Locality options (`Ashoka Enclave`, `… Main`, `… I`, `… II`, `… III`) become the plain `Ashoka Enclave`, through `npm run picklists:merge -w @ipropy/server -- <dropdown> "<keep>" "<old>"… [--apply]` (`scripts/mergePicklistValues.ts`, workflow `merge-ashoka-enclave.yml`: look first, `apply` to write). Every record, saved list, tile and workflow naming an old option is rewritten, the old options are deleted and tombstoned, and **which records held which old option is kept in `ipy_merged_picklist_value`**, so the Main/I/II/III split can be put back if wanted. **Done on production 20 December 2026: 6,032 records now say `Ashoka Enclave`, none hold the four old options.**

* **The Agent filter list never scrolls (20 December 2026, owner's request).** `AgentPicker` shows every agent chip at once, two to a row; the old two-row cap with a scrollbar is gone. `e2e/ribbonLayout.spec.ts` pins it.

* **Overdue follow-ups blanked on Inventories and Associates (20 December 2026, owner's request; Contacts untouched).** `npm run followups:clear -w @ipropy/server -- properties associates [--apply]` (`scripts/clearOverdueFollowUps.ts`, workflow `clear-overdue-followups.yml`: look first, `apply` to write) blanks the follow-up date on every record whose date is before today in India. Only the date changes (not "recently updated", no workflows fire), and every old date is kept in `ipy_cleared_followup` so it can be put back. New follow-ups set later show as overdue again in the normal way.

* **Every agent may move their own record between Contacts, Inventories and Associates (30 December 2026, owner's request).** Read off production first (`move-rights-probe.yml`, read-only): only **Sales Executive** (2 people) and **Telecaller** (1) lacked the `records.move_between_modules` right; all four profiles already had view, create and edit on all three modules. Migration `249` gives the right to every profile that lacked it, and the seed's Sales Executive and Telecaller (and Sales Manager) carry it from the start. It is still a per-profile switch in Roles & Profiles, so an admin can take it back. A move still needs **edit on that record** (so an agent moves their own, never somebody else's) and **create on the destination module**; the demo seed's Sales Executive may not create Inventories, production's may, and `tests/integration/everyAgentMayMoveTheirOwnRecords.test.ts` matches production for that reason.
