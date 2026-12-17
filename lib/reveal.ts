export type Reveal = {
  name: string;
  bio?: string;
  url?: string;
  label?: string;
  doc?: string;
};

export function reveal(prefix = "THING_REVEAL"): Reveal | null {
  const name = process.env[`${prefix}_NAME`]?.trim();
  if (!name) return null;
  const bio = process.env[`${prefix}_BIO`]?.trim() || undefined;
  const doc =
    process.env[`${prefix}_DOC`]?.replace(/^\s*\n/, "").trimEnd() || undefined;
  const raw = process.env[`${prefix}_URL`]?.trim();
  let url: URL | undefined;
  try {
    url = raw ? new URL(raw) : undefined;
  } catch {}
  if (url && url.protocol !== "https:" && url.protocol !== "http:")
    url = undefined;
  return {
    name,
    bio,
    url: url?.href,
    label: url?.host.replace(/^www\./, ""),
    doc,
  };
}
