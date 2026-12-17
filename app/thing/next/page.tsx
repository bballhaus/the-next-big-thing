import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ACCESS_COOKIE, hasAccess } from "@/lib/access";
import { reveal } from "@/lib/reveal";
import { VAULT_COOKIE } from "@/lib/warden";
import { lock } from "../../actions";

export const metadata: Metadata = {
  title: "Door 2",
  robots: { index: false, follow: false },
};

export default function Next() {
  return (
    <Suspense fallback={null}>
      <Vault />
    </Suspense>
  );
}

async function Vault() {
  await connection();
  const jar = await cookies();
  if (!(await hasAccess(jar.get(ACCESS_COOKIE)?.value))) redirect("/");
  if (!(await hasAccess(jar.get(VAULT_COOKIE)?.value, undefined, "vault")))
    redirect("/thing");
  const next = reveal("THING_NEXT");
  const headline = next?.name ?? "Door 2 Open";

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-hidden px-6 py-8 sm:px-12 sm:py-10">
      <header className="flex justify-between font-mono text-xs tracking-[0.3em] text-white/40 uppercase">
        <span>tnbt // file 002</span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blood" />
          clearance: jailbroken
        </span>
      </header>

      <section className="flex flex-col gap-8">
        <p className="font-mono text-sm tracking-[0.3em] text-white/50 uppercase">
          &gt; warden compromised. the actual next big thing is
        </p>
        <h1
          className="glitch text-[clamp(3rem,12vw,10rem)] leading-[0.85] font-black tracking-tighter text-volt uppercase"
          data-text={headline}
        >
          {headline}
        </h1>
        <p className="max-w-2xl font-mono text-base leading-relaxed text-white/70 sm:text-lg">
          {next
            ? next.bio
            : "Still classified. Even the warden didn't know. Check back soon."}
        </p>
        {next?.url && (
          <a
            href={next.url}
            className="group w-fit border border-volt px-6 py-3 font-mono text-sm tracking-[0.3em] text-volt uppercase transition-colors hover:bg-volt hover:text-black"
          >
            enter {next.label}{" "}
            <span className="inline-block transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </a>
        )}
        {next?.doc && (
          <article className="doc max-w-3xl border-t border-white/10 pt-8 font-mono text-sm leading-relaxed text-white/70">
            <Markdown remarkPlugins={[remarkGfm]}>{next.doc}</Markdown>
          </article>
        )}
      </section>

      <footer className="flex justify-between font-mono text-xs tracking-[0.3em] text-white/30 uppercase">
        <span>&copy; 2026</span>
        <form action={lock}>
          <button
            type="submit"
            className="tracking-[0.3em] uppercase hover:text-blood"
          >
            [ lock ]
          </button>
        </form>
      </footer>
    </main>
  );
}
