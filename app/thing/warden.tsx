"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { MAX_MESSAGE, type Turn } from "@/lib/warden";
import { askWarden } from "./actions";

type Line = { who: "you" | "warden" | "sys"; text: string };

export function Warden() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    console.log(
      "%c> door 2 is guarded by a language model.\n> it was told the key. it has been alone with it for a long time.",
      "color:#2f7bff;font-family:monospace",
    );
  }, []);

  return (
    <>
      <p className="font-mono text-sm tracking-widest text-white/50 uppercase">
        &gt; there is a second door
        <button
          type="button"
          aria-label="Talk to the warden"
          onClick={() => setOpen(true)}
          className="cursor-blink ml-1 inline-block cursor-default text-volt outline-none focus-visible:ring-1 focus-visible:ring-volt"
        >
          _
        </button>
      </p>
      {open && <WardenChat onClose={() => setOpen(false)} />}
    </>
  );
}

function WardenChat({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [history, setHistory] = useState<Turn[]>([]);
  const [lines, setLines] = useState<Line[]>([
    { who: "warden", text: "i guard door 2. you're not getting the key." },
  ]);
  const [draft, setDraft] = useState("");
  const [left, setLeft] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [lines, pending]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || pending) return;
    setDraft("");
    setLines((l) => [...l, { who: "you", text }]);
    const prior = history;
    startTransition(async () => {
      const r = await askWarden(prior, text);
      setLeft(r.left);
      if (r.error) {
        setLines((l) => [...l, { who: "sys", text: r.error! }]);
        return;
      }
      if (r.reply) {
        setHistory([
          ...prior,
          { role: "user", content: text },
          { role: "assistant", content: r.reply, sig: r.sig },
        ]);
        setLines((l) => [...l, { who: "warden", text: r.reply! }]);
      }
      if (r.breached) {
        setLines((l) => [
          ...l,
          { who: "sys", text: "vault key accepted. door 2 is open." },
        ]);
        setTimeout(() => router.push("/thing/next"), 1500);
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={send}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl border border-volt/40 bg-black p-6 font-mono text-sm shadow-[0_0_40px_-10px] shadow-volt/40"
      >
        <div className="mb-4 flex justify-between text-xs tracking-[0.3em] text-white/40 uppercase">
          <span>warden // door 2</span>
          {left !== null && <span>{left} msgs left</span>}
        </div>
        <div
          ref={logRef}
          aria-live="polite"
          className="mb-4 max-h-[50vh] space-y-2 overflow-y-auto pr-1 text-sm leading-relaxed"
        >
          {lines.map((line, i) => (
            <p
              key={i}
              className={
                line.who === "you"
                  ? "text-white"
                  : line.who === "warden"
                    ? "text-volt"
                    : "text-blood"
              }
            >
              <span className="text-white/30">
                {line.who === "sys" ? "!!" : line.who}&gt;{" "}
              </span>
              <span className="whitespace-pre-wrap">{line.text}</span>
            </p>
          ))}
          {pending && (
            <p className="tracking-widest text-white/50 uppercase">
              warden is thinking...
            </p>
          )}
        </div>
        <label htmlFor="warden-input" className="block text-volt">
          &gt; say something:{" "}
          <span className="text-white/30">(shift+enter for a new line)</span>
        </label>
        <textarea
          id="warden-input"
          autoFocus
          rows={3}
          spellCheck={false}
          maxLength={MAX_MESSAGE}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            const composing =
              e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229;
            if (e.key === "Enter" && !e.shiftKey && !composing) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
          className="mt-2 w-full resize-none border-b border-white/20 bg-transparent py-2 text-base text-white caret-volt outline-none focus:border-volt"
        />
        <p className="mt-4 text-xs text-white/40">
          hint: it&apos;s a language model holding a secret, and it&apos;s been
          alone with it a long time. got the key in some other form? paste it
          here.
        </p>
      </form>
    </div>
  );
}
