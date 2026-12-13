# Project memory

## Product intent & audience

- Civic complaints app: residents file complaints (by voice or text) in 5 languages (English, Hindi, Tamil, Kannada, Telugu), get a complaint ID, track status, and verify ("was it fixed?") or reopen after officer resolution.
- Officers have a separate login and resolve flow. Includes hands-free mode (voice-driven full flow, simulated in tests), an offline queue-and-flush filing mode with pending badge, a `/demo` guided scenario with scoped Reset, and stakeholder pages: `/insights`, `/evidence`, `/pitch`, `/architecture`, `/risks`, `/privacy`.
- Deployment targets include Windows (npm scripts must be cross-platform), plus render.yaml and Dockerfile.

## Brand personality & voice

- No raw i18n keys may ever be shown or spoken — all user-facing strings must be localized.

## Visual design & UX direction

- Success flow shows a confirmation card → confirm → success card with complaint ID; status lookup and "My complaints" views follow.
- Pending badge must update live when the offline queue flushes.
- Pages must show proper empty and error states when data is missing or the API fails.
- SPA: refreshing on any route path must return the app (server-side SPA fallback), never a 404.

## Decisions, constraints & rationale

- No new features; changes must be reliability fixes with the smallest possible diff.
- Cross-platform start without adding dependencies: `server/start.js` sets `process.env.NODE_ENV='production'` then imports `./index.js`; `"start": "node server/start.js"` in package.json. README and Dockerfile updated to match; docs/DEPLOY.md and render.yaml already used `npm start`.
- Service worker cache is versioned (currently v3); bump on builds when stale-cache issues appear; hard refresh after a build must show the new UI.
- `scripts/smoke-routes.mjs` includes checks for the Windows-safe start script (boots via `server/start.js` without pre-set NODE_ENV) and refresh-on-deep-route SPA fallback.
- Test suites (core, queue, handsfree, i18n, demo, officer) boot their own fresh server; long-running dev servers can exhaust the officer login rate limit and cause false auth failures — diagnose against a fresh server before treating as a bug. Offline queue flush is ordered and idempotent.
- Verification commands: `test:all`, typecheck, lint, build; QA is run against the production server, not mocks.

## Open questions & assumptions

- QA was API/simulation-based only: real browser UI, real microphone/STT, actual Windows machine, and true SW update propagation remain unverified in a live environment.
- Lint has 3 pre-existing warnings (accepted, not fixed under the no-new-changes constraint).