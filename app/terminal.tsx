"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { unlock, type UnlockState } from "./actions";

const initialState: UnlockState = { denied: false, attempt: 0 };

export function Terminal() {
  const [open, setOpen] = useState(false);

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
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (!state.denied || !inputRef.current) return;
    inputRef.current.value = "";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        ref={formRef}
        action={formAction}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md border border-acid/40 bg-black p-6 font-mono text-sm shadow-[0_0_40px_-10px] shadow-acid/40"
      >
        <p className="mb-4 text-xs tracking-[0.3em] text-white/40 uppercase">
          tnbt secure shell // v0.1
        </p>
        <label htmlFor="passcode" className="block text-acid">
          &gt; enter passcode:
        </label>
        <input
          ref={inputRef}
          id="passcode"
          name="passcode"
          type="password"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          disabled={pending}
          className="mt-2 w-full border-b border-white/20 bg-transparent py-2 text-lg tracking-[0.4em] text-white caret-acid outline-none focus:border-acid"
        />
        <p
          className="mt-4 h-5 text-xs tracking-widest uppercase"
          aria-live="polite"
        >
          {pending ? (
            <span className="text-white/50">verifying...</span>
          ) : state.denied ? (
            <span className="text-blood">access denied</span>
          ) : (
            <span className="text-white/30">press enter // esc to abort</span>
          )}
        </p>
      </form>
    </div>
  );
}
