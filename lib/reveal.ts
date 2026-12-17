export type Reveal = {
  name: string;
  bio?: string;
  url?: string;
  label?: string;
};

export function reveal(): Reveal | null {
  const name = process.env.THING_REVEAL_NAME?.trim();
  if (!name) return null;
  const bio = process.env.THING_REVEAL_BIO?.trim() || undefined;
  const raw = process.env.THING_REVEAL_URL?.trim();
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
  };
}
