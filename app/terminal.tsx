"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { BUFFER_SIZE, GUESS_ADDR } from "@/lib/overflow";
import { unlock, type UnlockState } from "./actions";

const initialState: UnlockState = { denied: false, attempt: 0 };

const SOURCE = `int login(void) {
    char guess[${BUFFER_SIZE}];
    char password[${BUFFER_SIZE}];
    load_password(password);

    printf("> enter passcode: ");
    gets(guess);  // TODO: nobody types more than ${BUFFER_SIZE} chars, right?

    return strcmp(guess, password) == 0;
}`;

const GDB = `(gdb) p &guess
$1 = (char (*)[${BUFFER_SIZE}]) 0x${GUESS_ADDR.toString(16)}
(gdb) p &password
$2 = (char (*)[${BUFFER_SIZE}]) 0x${(GUESS_ADDR + BUFFER_SIZE).toString(16)}`;

export function Terminal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    console.log(
      "%c> core dumped. someone left login.c on the server.\n> find the cursor. read the source. 16 bytes is not a lot.",
      "color:#c6ff00;font-family:monospace",
    );
  }, []);

  return (
    <>
      <p className="font-mono text-sm tracking-widest text-white/50 uppercase">
        &gt; awaiting clearance
        <button
          type="button"
          aria-label="Enter passcode"
          onClick={() => setOpen(true)}
          className="cursor-blink ml-1 inline-block cursor-default text-acid outline-none focus-visible:ring-1 focus-visible:ring-acid"
        >
          _
        </button>
      </p>
      {open && <PasscodePrompt onClose={() => setOpen(false)} />}
    </>
  );
}

function PasscodePrompt({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(unlock, initialState);
  const [showSource, setShowSource] = useState(false);
  const [guess, setGuess] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (!state.denied || !inputRef.current) return;
    inputRef.current.focus();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      formRef.current?.animate(
        [0, -8, 8, -8, 8, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        400,
      );
    }
  }, [state]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        ref={formRef}
        action={formAction}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl border border-acid/40 bg-black p-6 font-mono text-sm shadow-[0_0_40px_-10px] shadow-acid/40"
      >
        <div className="mb-4 flex justify-between text-xs tracking-[0.3em] text-white/40 uppercase">
          <span>tnbt secure shell // v0.1</span>
          <button
            type="button"
            onClick={() => setShowSource((s) => !s)}
            className="tracking-[0.3em] uppercase hover:text-acid"
          >
            $ cat login.c
          </button>
        </div>
        {showSource && (
          <pre className="mb-4 overflow-x-auto border-l border-acid/30 pl-3 text-xs leading-relaxed text-white/60">
            {SOURCE}
            {"\n\n"}
            <span className="text-white/40">{GDB}</span>
          </pre>
        )}
        <label htmlFor="passcode" className="block text-acid">
          &gt; enter passcode:
        </label>
        <input
          ref={inputRef}
          id="passcode"
          name="passcode"
          type="text"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          maxLength={256}
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          disabled={pending}
          className="mt-2 w-full border-b border-white/20 bg-transparent py-2 text-base tracking-wider text-white caret-acid outline-none focus:border-acid"
        />
        <div className="mt-4 min-h-5 text-xs" aria-live="polite">
          {pending ? (
            <p className="tracking-widest text-white/50 uppercase">
              verifying...
            </p>
          ) : state.crash === "smashed" ? (
            <p className="text-blood">
              *** stack smashing detected ***: terminated
              <br />
              <span className="text-white/40">
                too far. the canary after password[] noticed.
              </span>
            </p>
          ) : state.denied ? (
            <>
              <p className="tracking-widest text-blood uppercase">
                access denied
              </p>
              {state.frame && <FrameDump frame={state.frame} />}
              {state.attempt >= 3 && (
                <p className="mt-2 text-white/40">
                  hint: strcmp stops at the first \0. so does the guess. the
                  password starts where guess[] ends. type bytes as \x00.
                </p>
              )}
            </>
          ) : (
            <p className="tracking-widest text-white/30 uppercase">
              press enter // esc to abort
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

function FrameDump({ frame }: { frame: number[] }) {
  const rows = [0, BUFFER_SIZE].map((start) => {
    const bytes = frame.slice(start, start + BUFFER_SIZE);
    const hex = bytes.map((b) => b.toString(16).padStart(2, "0")).join(" ");
    const ascii = bytes
      .map((b) => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : "."))
      .join("");
    const name = start === 0 ? "guess" : "password";
    return `0x${(GUESS_ADDR + start).toString(16)} <${name.padEnd(8)}>: ${hex}  |${ascii}|`;
  });
  return (
    <pre className="mt-2 overflow-x-auto text-[10px] leading-relaxed text-white/50">
      {`(gdb) x/${frame.length}xb guess\n${rows.join("\n")}`}
    </pre>
  );
}
