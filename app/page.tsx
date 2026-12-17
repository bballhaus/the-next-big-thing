import { Terminal } from "./terminal";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-hidden px-6 py-8 sm:px-12 sm:py-10">
      <header className="flex justify-between font-mono text-xs tracking-[0.3em] text-white/40 uppercase">
        <span>tnbt // file 000</span>
        <span className="flex items-center gap-2">
          <span className="pulse-dot h-2 w-2 rounded-full bg-blood" />
          status: classified
        </span>
      </header>

      <section className="flex flex-col gap-8">
        <h1
          className="glitch text-[clamp(3rem,13vw,11rem)] leading-[0.85] font-black tracking-tighter uppercase"
          data-text="The Next Big Thing"
        >
          The Next Big Thing
        </h1>
        <p className="max-w-2xl font-mono text-base leading-relaxed text-white/70 sm:text-lg">
          We are building <span className="redacted">something you</span> have
          not seen before. It will <span className="redacted">change</span> the
          way you <span className="redacted">work, build and</span> think.
          <br />
          It is not ready for you yet.
        </p>
        <Terminal />
      </section>

      <footer className="flex justify-between font-mono text-xs tracking-[0.3em] text-white/30 uppercase">
        <span>&copy; 2026</span>
        <span>all signals monitored</span>
      </footer>
    </main>
  );
}
