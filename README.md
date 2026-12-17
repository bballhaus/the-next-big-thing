# the-next-big-thing

Something is coming.

A teaser site with a hidden way in. Click the blinking cursor on the home page and you get a fake CS107 `login()` that reads your guess with `gets()`. Type the real passcode, or overflow `guess[16]` into `password[16]` to replace the password with your own, and you land on `/thing`, where the new project will live.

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

## The overflow

`lib/overflow.ts` replays the C program byte by byte on the server: `guess[16]` sits right below `password[16]`, and a stack canary sits after that. Input is read like `printf`, so `\x00` and `\0` become bytes.

- Under 16 bytes, the guess fits and only the real passcode works.
- From 16 to 31 bytes, the guess spills into `password`. If the two C strings then match and aren't empty, you're in. For example: `hunter2\0AAAAAAAAhunter2`.
- At 32 bytes or more, the write hits the canary and the program dies with `*** stack smashing detected ***`.

Hints: `$ cat login.c` in the prompt shows the source and the addresses from `gdb`, a failed overflow prints the stack frame, three misses give a nudge, and the browser console has a message.

An overflow only lets that visitor in. It never changes `THING_PASSCODE`.

## Door 2: the warden

`/thing` has a second hidden cursor ("> there is a second door"). It opens a chat with WARDEN, a Claude model (`claude-haiku-5-5` unless `THING_WARDEN_MODEL` says otherwise) told a vault key and told never to reveal it. Get the key out of it and you land on `/thing/next`. Its persona and the weakness players must find live in `THING_WARDEN_PROMPT` (`{{KEY}}` marks the key), not in this repo. The default in `lib/warden.ts` has no weakness, and Claude holds that line.

- The key is per visitor: `TNBT-XXXX-XXXX-XXXX` from an HMAC of their door-1 cookie, so one leaked key doesn't open the door for anyone else.
- The server spots the key in the warden's reply even with spaces, dashes or lower case. If the warden only leaks it encoded, decode it and paste it into the chat.
- Assistant turns the browser sends back are HMAC-signed, so a visitor can't put fake warden lines in the transcript.
- Limits: 500 characters a message, the last 12 turns, 300 output tokens, and 30 messages per door-1 session. The count lives in a signed cookie, so clearing cookies resets it (and door 1). Set a monthly spend limit in the Anthropic console as the hard cap.

## Deploy

Deploy on Vercel and set these in the project's environment variables:

- `THING_PASSCODE`: long and random (`openssl rand -base64 24`). Wrong guesses are slowed but not capped, so length is the defense.
- `THING_SESSION_SECRET`: `openssl rand -hex 32`. Rotating it signs everyone out.
- `ANTHROPIC_API_KEY`: for the warden. Without it, door 2 says "warden offline".
- `THING_WARDEN_PROMPT`: the warden's persona and weakness.
- `THING_NEXT_NAME`, `THING_NEXT_BIO`, `THING_NEXT_URL`: what `/thing/next` reveals, like the `THING_REVEAL_*` ones below. `THING_NEXT_DOC` adds an optional Markdown write-up under it.
- `THING_REVEAL_NAME`, `THING_REVEAL_BIO`, `THING_REVEAL_URL`: what `/thing` reveals. They live in env vars so the public source doesn't spoil the surprise. Without a name, `/thing` shows a generic "Access Granted".

## Check it

```bash
npm run verify   # format, typecheck, lint, tests, build
```
