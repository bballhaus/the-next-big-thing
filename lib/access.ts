export const ACCESS_COOKIE = "tnbt_access";
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 7;

const encoder = new TextEncoder();

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function sign(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(data)));
}

function config() {
  const passcode = process.env.THING_PASSCODE;
  const secret = process.env.THING_SESSION_SECRET;
  return passcode && secret ? { passcode, secret } : null;
}

export function gateConfigured(): boolean {
  return config() !== null;
}

export async function passcodeMatches(input: string): Promise<boolean> {
  const c = config();
  if (!c) return false;
  const [given, expected] = await Promise.all([
    sha256(input),
    sha256(c.passcode),
  ]);
  return safeEqual(given, expected);
}

export async function createAccessToken(now = Date.now()): Promise<string> {
  const c = config();
  if (!c)
    throw new Error("THING_PASSCODE and THING_SESSION_SECRET must be set");
  const expires = String(now + ACCESS_MAX_AGE * 1000);
  return `${expires}.${await sign(c.secret, expires)}`;
}

export async function hasAccess(
  token: string | undefined,
  now = Date.now(),
): Promise<boolean> {
  const c = config();
  if (!c || !token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !(Number(expires) > now)) return false;
  return safeEqual(signature, await sign(c.secret, expires));
}
