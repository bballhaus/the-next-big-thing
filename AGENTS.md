# the-next-big-thing

A teaser site for a project in stealth. The home page is the public teaser. A hidden button (the blinking cursor) opens a passcode prompt styled as a CS107 `login()` that uses `gets()`. The real passcode or a matching buffer overflow leads to `/thing`, where the project will be built.

## Commands

- `npm run dev`: start on port 3000. Needs `THING_PASSCODE` and `THING_SESSION_SECRET` in `.env.local` (see `.env.example`).
- `npm test`: unit tests (vitest).
- `npm run verify`: format check, typecheck, lint, tests and build. Run before calling work done.
- Install with npm 11 or newer (`npx npm@11 install`). npm 10.8 fails on vitest 4's peer dependencies.

## Map

- `app/page.tsx`: the teaser. `app/terminal.tsx`: the hidden cursor button and the passcode prompt.
- `app/actions.ts`: `unlock` runs the overflow, else checks the passcode, then sets the access cookie; `lock` clears it.
- `lib/reveal.ts`: the reveal on `/thing`, read from `THING_REVEAL_*` env vars. Never put the reveal itself in code.
- `lib/overflow.ts`: the simulated stack frame (`guess[16]`, `password[16]`, canary) and the `printf`-style byte parser. Always run it on the server; the browser only shows its result.
- `lib/access.ts`: passcode comparison and the signed access cookies (`thing` for door 1, `vault` for door 2).
- `lib/warden.ts`: door 2: the per-visitor vault key, the warden's system prompt (from `THING_WARDEN_PROMPT`; never put the real one in code), leak detection, signed transcript turns, the message budget and the scripted `fakeWarden`. `lib/warden-model.ts`: the only file that imports the Anthropic SDK. `app/thing/actions.ts`: `askWarden`. `app/thing/warden.tsx`: the chat. `app/thing/next/page.tsx`: behind door 2.
- `THING_FAKE_WARDEN=1 npm run dev`: door 2 on the scripted warden, with no API key and no spend.
- `proxy.ts`: sends anyone without the cookie away from `/thing`. `app/thing/page.tsx` checks again.
- `app/globals.css`: the look: noise, scanlines, glitch headline, redaction bars.

## Guardrails

- The repo is public. Never commit the passcode, the secret, or anything that gives away the project before launch.
- Always check access on the server inside every page and action under `/thing`, not only in `proxy.ts`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
