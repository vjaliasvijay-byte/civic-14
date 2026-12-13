# CivicLadder

**Speak. Track. Escalate.** A multilingual, voice-first civic complaint web app designed for residents across five languages: **English (`en`)**, **Hindi (`hi`, हिन्दी)**, **Tamil (`ta`, தமிழ்)**, **Kannada (`kn`, ಕನ್ನಡ)**, and **Telugu (`te`, తెలుగు)**.

Built by Team **Zaynix**.

- **Live demo URL:** `[TODO: Insert deployed Round 2 live URL]`
- **Demo walkthrough video:** `[TODO: Insert Round 2 demo video URL]`
- **Guided scenario in app:** Open `/demo` for a 7-step judge walkthrough (uses labelled `is_demo=1` data and works without a microphone), `/pitch` for the 5-slide deck + QR code, `/insights` for live analytics & SVG scatter map, and `/evidence` for measured benchmarks.

---

## 1. The Problem & Target User

**Problem:** Residents who spot a pothole, uncollected garbage, or a dead streetlight rarely file complaints successfully when municipal portals rely on English spelling, nested dropdowns, and small mobile form inputs. Even when submitted, complaints stall without transparent deadlines or resident verification before closure.

**Target User:** Daily-wage workers, drivers, shopkeepers, senior citizens, and urban residents who speak **Tamil, Kannada, Telugu, Hindi, or English** and prefer speaking naturally (including mixed language / romanised street names) rather than filling out English web forms on a `360px` phone screen.

---

## 2. Five Languages & How Voice Works

| Code | Locale / Language | Spoken & Prompt Mode |
| --- | --- | --- |
| `en` | English (`en-IN`) | Full hands-free speech + TTS (when browser supports Web Speech API) or inline typing |
| `hi` | हिन्दी (`hi-IN`) | Full hands-free if OS TTS voice exists, else On-Screen Prompt Mode + chime; typing fallback |
| `ta` | தமிழ் (`ta-IN`) | Full hands-free if OS TTS voice exists, else On-Screen Prompt Mode + chime; typing fallback |
| `kn` | ಕನ್ನಡ (`kn-IN`) | Full hands-free if OS TTS voice exists, else On-Screen Prompt Mode + chime; typing fallback |
| `te` | తెలుగు (`te-IN`) | Full hands-free if OS TTS voice exists, else On-Screen Prompt Mode + chime; typing fallback |

- **Script detection & mixed text (`server/nlp/script.js`):** Detects dominant Unicode script (`devanagari`, `tamil`, `kannada`, `telugu`, `latin`) while allowing mixed phrases (e.g. Hindi complaint + English street name) and offers a non-blocking `"Switch to <Language>?"` chip.
- **No false voice promises (`src/voice/voiceAdapter.js`, `src/voice/handsFree.js`):**
  - If SpeechRecognition and a matching TTS voice both exist: full spoken hands-free loop.
  - If SpeechRecognition exists but no TTS voice is installed for that language: **On-Screen Prompt Mode** (large on-screen prompts + `AudioContext` chime while still listening by voice, with an explicit banner).
  - If SpeechRecognition is unavailable or denied: inline typing fallback using the exact same confirm card.
- **Place disambiguation & device status:** Close fuzzy place matches trigger `"Did you mean X or Y?"` (voice or tap); `"What's the status of my complaint"` without an ID reads the latest complaint for `x-client-id` and offers `next` / `list`; `VerifyCard` asks `"Was it fixed?"` before closure.

---

## 3. How to Run

Requires **Node.js 20+** (or **Docker**). No paid external APIs or AI keys are required.

### Node.js (development)

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in Chrome or Edge.

### Production build & server

```bash
npm run build
npm start
```

### Docker

```bash
docker compose up --build
```

### Routes

- `/` — Resident voice/typed filing, confirm card, status tracking, `"Read aloud"`
- `/demo` — 7-step guided scenario (`is_demo=1` only, resets safely without touching real complaints)
- `/insights` — Complaint trends, resolution buckets, SVG scatter map (coordinates rounded to 3 decimals, zero free text), CSV/JSON export, core steps by voice % (`is_demo` excluded)
- `/evidence` — Measured typed accuracy + live `usage_events` split (`real` vs `sample`)
- `/officer` — Simulated officer console (JWT bearer login, scoped levels 1–4 + admin, outbox, audit, CSV export)
- `/privacy` — Privacy disclosures & device data anonymisation (`DELETE /api/me/data`)
- `/pitch`, `/architecture`, `/risks` — 5-slide interactive deck with live metrics & pure-JS QR SVG, fallback architecture SVG, and code-backed risk table

---

## 4. Real vs Simulated

| Real in this Prototype | Simulated Today |
| --- | --- |
| Express API, SQLite persistence (`sql.js`) with atomic flush & migrations (`v1`–`v6`) | 4-level officer hierarchy (`L1`–`L4`) and SLA escalation durations (`server/config.js`) |
| Script detection, 5-language keyword/command parser, multi-city area matching (`Chennai`, `Bengaluru`, `Hyderabad`, `Delhi`) | Demo officer accounts (`officer1`–`officer4`, `admin`) and simulated clock (`+1/+3/+7 days` in `/demo`) |
| Lazy escalation engine on overdue deadlines & resident `VerifyCard` reopen loop | Notifications outbox (`simulated=1` rows; webhook optional, no real SMS/WhatsApp/municipality connected) |
| Offline queue (`request_id` idempotent replay), per-device/IP rate limits, prototype guard & CSP headers | Labelled sample seed complaints (`is_demo=1`) so analytics are populated on fresh boot |

---

## 5. Measured Accuracy & Honest Limits

All accuracy figures below come from **typed scripted test transcripts** in `docs/accuracy.json` and `docs/accuracy-multilang.json`:

- **NOT measured:** Live microphone / Web Speech API ASR recognition accuracy across accents and street noise has **not** been measured yet.
- **English + Tanglish/Hinglish tuning set** (`docs/accuracy.json`): `n = 61` typed phrases (`50` filing) — `100%` category, `100%` location, `100%` fully correct (tuning set; do not quote as generalisation).
- **English held-out set** (`docs/accuracy.json`): `n = 30` typed phrases — `100%` category, `96%` location, `96.7%` fully correct (`29/30`; known miss: `"there is a deep pothole on Mount Road near Thousand Lights"` selects `"Thousand Lights"`).
- **Multilang typed sets** (`docs/accuracy-multilang.json`, `scripts/multilang-test.mjs`):
  - Hindi (`hi`): `n = 17` (`14` file, `3` non-file), `100%` category/location/severity, `20/20` commands
  - Kannada (`kn`): `n = 16` (`13` file, `3` non-file), `100%` category/location/severity, `21/21` commands
  - Telugu (`te`): `n = 16` (`13` file, `3` non-file), `100%` category/location/severity, `21/21` commands

**Honest Limits:**
- Non-English strings across `src/i18n/{hi,ta,kn,te}.json`, `server/messages.js`, and `server/nlp/packs/{hi,ta,kn,te}.js` are **unreviewed first drafts** tracked in `docs/TRANSLATION_REVIEW.md`.
- Multi-city area coordinates in `server/geo/cities/*.js` are approximate centroids requiring field verification; unknown areas stay free text with `unverified_place = 1`.
- No real browser UI click-through or physical microphone/speaker pass was executed in CI; see `docs/MANUAL_CHECKLIST.md` and `docs/VERIFICATION.md`.

---

## 6. Automated Verification & Test Counts

Counts below are copied directly from an actual execution of `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:all`:

- `npm run typecheck` (`tsc --noEmit -p tsconfig.app.json`): `0 errors`
- `npm run lint` (`eslint .`): `0 errors` (`3` warnings)
- `npm run build` (`vite build`): succeeded (`dist/index.html`, `dist/assets/index-DLRUd1Bo.js` `515.92 kB`)
- `npm run test:all` (`node scripts/run-all.mjs`) — **ALL SUITES PASSED** across 22 suites:
  - `scripts/extractor-test.mjs`: `32 passed`
  - `scripts/offscript-test.mjs`: `61 phrases | 100% (61/61)`
  - `scripts/heldout-test.mjs`: `30 phrases | 96.7% (29/30)`
  - `scripts/commands-test.mjs`: `62 passed, 0 failed`
  - `scripts/handsfree-sim.mjs`: `55 passed, 0 failed`
  - `scripts/smoke-routes.mjs`: `43 passed, 0 failed`
  - `scripts/smoke-test.mjs`: `19 passed, 0 failed`
  - `scripts/geo-test.mjs`: `30 passed, 0 failed`
  - `scripts/geo-cities-test.mjs`: `41 passed, 0 failed`
  - `scripts/demo-scenario-test.mjs`: `31 passed, 0 failed`
  - `scripts/evidence-test.mjs`: `16 passed, 0 failed`
  - `scripts/p0-test.mjs`: `11 passed, 0 failed`
  - `scripts/p2-test.mjs`: `40 passed, 0 failed`
  - `scripts/p3-test.mjs`: `29 passed, 0 failed`
  - `scripts/batch3-test.mjs`: `29 passed, 0 failed`
  - `scripts/officer-auth-test.mjs`: `37 passed, 0 failed`
  - `scripts/batch5-test.mjs`: `49 passed, 0 failed`
  - `scripts/batch7-test.mjs`: `30 passed, 0 failed`
  - `scripts/mentor-sheet.mjs`: `13 passed, 0 failed`
  - `scripts/queue-test.mjs`: `22 passed, 0 failed`
  - `scripts/i18n-parity-test.mjs`: `37 passed, 0 failed`
  - `scripts/multilang-test.mjs`: `127 passed, 0 failed`
