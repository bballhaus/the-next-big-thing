import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ACCESS_COOKIE, hasAccess } from "@/lib/access";
import { reveal } from "@/lib/reveal";
import { lock } from "../actions";
import { Warden } from "./warden";

export const metadata: Metadata = {
  title: "Declassified",
  robots: { index: false, follow: false },
};

export default function Thing({ searchParams }: PageProps<"/thing">) {
  return (
    <Suspense fallback={null}>
      <Vault searchParams={searchParams} />
    </Suspense>
  );
}

async function Vault({
  searchParams,
}: {
  searchParams: PageProps<"/thing">["searchParams"];
}) {
  await connection();
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!(await hasAccess(token))) redirect("/");
  const forged = (await searchParams).via === "overflow";
  const who = reveal();
  const headline = who?.name ?? "Access Granted";

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-hidden px-6 py-8 sm:px-12 sm:py-10">
      <header className="flex justify-between font-mono text-xs tracking-[0.3em] text-white/40 uppercase">
        <span>tnbt // file 001</span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-volt" />
          clearance: {forged ? "forged" : "confirmed"}
        </span>
      </header>

      <section className="flex flex-col gap-8">
        <p className="font-mono text-sm tracking-[0.3em] text-white/50 uppercase">
          {forged && (
            <span className="text-volt">
              &gt; password overwritten. nice overflow.
              <br />
            </span>
          )}
          {who
            ? "> declassified: the next big thing is"
            : "> clearance verified"}
        </p>
        <h1
          className="glitch text-[clamp(3rem,12vw,10rem)] leading-[0.85] font-black tracking-tighter text-volt uppercase"
          data-text={headline}
        >
          {headline}
        </h1>
        <p className="max-w-2xl font-mono text-base leading-relaxed text-white/70 sm:text-lg">
          {who
            ? who.bio
            : "You're early. The thing is being built behind this door. Check back soon."}
        </p>
        {who?.url && (
          <a
            href={who.url}
            className="group w-fit border border-volt px-6 py-3 font-mono text-sm tracking-[0.3em] text-volt uppercase transition-colors hover:bg-volt hover:text-black"
          >
            enter {who.label}{" "}
            <span className="inline-block transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </a>
        )}
        <Warden />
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
