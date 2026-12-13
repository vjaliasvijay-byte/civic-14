# Real-Phone Manual Verification Checklist

Use this checklist when testing on a physical Android/iOS phone (Chrome / Edge) with real microphone and audio output. None of these checks can be automated reliably without a live human voice and device hardware.

## Per-Language Pass (`en`, `hi`, `ta`, `kn`, `te`)

For **each** of the five supported languages (**English**, **हिन्दी**, **தமிழ்**, **ಕನ್ನಡ**, **తెలుగు**):

### 1. Language Switcher & Layout (`360px` mobile viewport)
- [ ] Switcher shows native script names (`English`, `हिन्दी`, `தமிழ்`, `ಕನ್ನಡ`, `తెలుగు`) cleanly with zero horizontal overflow at `360px`.
- [ ] `<html lang="...">` updates on switch and persists across page refresh (`localStorage`).
- [ ] Zero raw i18n keys (`hf.*`, `pitch.*`, etc.) appear anywhere on screen or in spoken prompts.

### 2. Microphone Permission & Recovery Banners
- [ ] **Allow mic**: Tap mic orb -> speaking opens cleanly -> live interim transcript appears.
- [ ] **Deny mic (`not-allowed`)**: Verify distinct danger banner + spoken error message; inline typing remains usable.
- [ ] **Silence (`no-speech`)**: Stay silent -> verify distinct warning banner + spoken recovery prompt.
- [ ] **Offline / airplane mode (`network`)**: Toggle airplane mode during voice -> verify distinct voice-network banner + spoken prompt.

### 3. TTS Voice Availability vs On-Screen Prompt Mode
- [ ] Check whether OS has an installed TTS voice for the active language:
  - **Voice installed**: Hands-free button shows full speech hint; prompts are spoken aloud (`speaking` phase); **"Read aloud"** button speaks result/status IDs aloud.
  - **Voice missing** (e.g., Kannada or Telugu without system TTS pack): Honest notice appears (`"This device cannot speak <Language>, so prompts appear on screen."`); hands-free still listens by voice using large on-screen prompt text + chime (`prompt` phase), never reading Indic text with an English TTS voice.

### 4. Hands-Free Full Conversation Flow
- [ ] Report complaint by voice -> ConfirmCard read-back matches spoken category, street/area, and severity -> say `"confirm"` (or localised equivalent: `हाँ`, `சரி`, `ಹೌದು`, `అవును`) -> verify registered ID and deadline.
- [ ] Say `"did you mean"` ambiguous place (e.g. `pothole in Madavakkam`) -> confirm `"first"` / `"second"` by voice or tap works.
- [ ] Check device status without ID (`"What is the status of my complaint?"`) -> verify latest complaint on this device is read back + multi-complaint count offered (`next` / `list`).
- [ ] Say `"stop"` (or localised exit word) -> cleanly exits hands-free mode.
- [ ] Script mismatch chip: switch UI to `en`, speak a Hindi/Tamil/Kannada/Telugu phrase -> `"Switch to <Language>?"` chip appears and switches cleanly.

### 5. Offline Queue & Reconnect
- [ ] Turn device offline -> confirm a complaint -> toast confirms `"Saved on your phone, I'll send it when you're back online"` and pending queue badge increments.
- [ ] Reconnect to Wi-Fi/cellular -> tap **"Send now"** (or wait for health probe reconnect) -> queued complaint registers **exactly once** (no duplicate row) and shows ID.

### 6. Officer Console (`/officer`) & Verify Loop
- [ ] Open `/officer` -> sign in with demo officer credentials (`officer1` / `DEMO_PASSWORD` or `admin`) -> confirm token login works, scoped complaints display, and outbox shows `SIMULATED` badges.
- [ ] Acknowledge and resolve a complaint with a note -> open resident status for that complaint -> confirm `"Was it fixed?"` (`VerifyCard`) reopens with deadline reset when answered **"No"** (tap or voice).

### 7. Guided Demo (`/demo`), Insights (`/insights`), Evidence (`/evidence`), Pitch (`/pitch`)
- [ ] `/demo`: Run steps 1–7 in at least 2 languages -> tap Reset -> verify real (`is_demo=0`) complaints in **My complaints** remain untouched.
- [ ] `/insights`: Filter by category/language, check SVG scatter map and `"Core steps by voice (n=...)"` card (sample data excluded).
- [ ] `/pitch`: Swipe left/right and press `ArrowRight`/`ArrowLeft` across all 5 slides; scan live QR code with phone camera.


## Visual & Theme Check at `360px` Width (Light & Dark)

Inspect every route below on a `360×640` mobile viewport in both **Light** (`#F8F7F4`) and **Dark** (`#0A0F1C`, header theme toggle) modes:

| Route | Light 360px Check | Dark 360px Check | Notes |
| --- | --- | --- | --- |
| `/` | [ ] | [ ] | Header switcher scrolls horizontally, MicOrb visible without scrolling, bottom sheet opens cleanly, ConfirmCard category/severity pills wrap with zero overflow |
| `/demo` | [ ] | [ ] | 7-step overlay cards, progress bar, and buttons wrap cleanly with `>= 44px` tap targets |
| `/insights` | [ ] | [ ] | Filter controls, SVG charts, scatter map, and core-steps card legible with WCAG AA contrast |
| `/evidence` | [ ] | [ ] | Accuracy table scrolls horizontally if needed without breaking viewport |
| `/officer` | [ ] | [ ] | Login form, filter pills, outbox table, and resolution modal legible in light and dark |
| `/privacy` | [ ] | [ ] | Privacy copy and anonymisation action clearly contrasted |
| `/pitch` | [ ] | [ ] | All 5 slides fit cleanly, swipe/arrow navigation works, QR SVG crisp against white frame |
| `/architecture` | [ ] | [ ] | SVG pipeline diagram scrollable horizontally without page overflow; fallback cards aligned |
| `/risks` | [ ] | [ ] | Risk table readable with code paths cleanly wrapped/scrollable |
