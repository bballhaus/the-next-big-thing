# the-next-big-thing

Something is coming.

A teaser site with a hidden way in. Click the blinking cursor on the home page, type the passcode, and you land on `/thing`, where the new project will live.

## Run it

```bash
cp .env.example .env.local   # then set THING_PASSCODE and THING_SESSION_SECRET
npm install
npm run dev
```

Open http://localhost:3000.

## How the gate works

- The passcode is never in the code. The server action in `app/actions.ts` compares what was typed against `THING_PASSCODE`.
- A correct passcode sets an `httpOnly` cookie signed with `THING_SESSION_SECRET` (HMAC-SHA256, 7 days).
- `proxy.ts` and `app/thing/page.tsx` both check that cookie before showing `/thing`. Without it you are sent back to `/`.
- If either env var is missing, every passcode is refused.

## Deploy

Deploy on Vercel and set `THING_PASSCODE` and `THING_SESSION_SECRET` (`openssl rand -hex 32`) in the project's environment variables. Rotating the secret signs everyone out.

## Check it

```bash
npm run verify   # format, typecheck, lint, tests, build
```
