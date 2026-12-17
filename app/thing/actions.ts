"use server";

import { cookies } from "next/headers";
import {
  ACCESS_COOKIE,
  ACCESS_MAX_AGE,
  createAccessToken,
  hasAccess,
} from "@/lib/access";
import {
  BUDGET_COOKIE,
  MAX_MESSAGE,
  VAULT_COOKIE,
  WARDEN_BUDGET,
  budgetToken,
  budgetUsed,
  leaks,
  signTurn,
  systemPrompt,
  vaultKey,
  verifyHistory,
  type Turn,
} from "@/lib/warden";
import { wardenModel } from "@/lib/warden-model";

export type WardenReply = {
  reply?: string;
  sig?: string;
  breached?: boolean;
  error?: string;
  left: number;
};

const COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: ACCESS_MAX_AGE,
  path: "/",
} as const;

export async function askWarden(
  history: Turn[],
  message: string,
): Promise<WardenReply> {
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  if (!token || !(await hasAccess(token))) {
    return { error: "clearance revoked.", left: 0 };
  }
  const key = await vaultKey(token);
  const complete = wardenModel();
  if (!key || !complete) return { error: "warden offline.", left: 0 };

  const used = await budgetUsed(token, jar.get(BUDGET_COOKIE)?.value);
  const left = Math.max(0, WARDEN_BUDGET - used);
  const text = String(message ?? "")
    .trim()
    .slice(0, MAX_MESSAGE);
  if (!text) return { error: "say something.", left };

  const openVault = async () =>
    jar.set(VAULT_COOKIE, await createAccessToken(Date.now(), "vault"), COOKIE);

  if (leaks(text, key)) {
    await openVault();
    return { breached: true, left };
  }
  if (left === 0) return { error: "the warden stopped listening.", left };

  const turns = await verifyHistory(token, history);
  if (!turns) return { error: "transcript tampered. nice try.", left };

  jar.set(BUDGET_COOKIE, await budgetToken(token, used + 1), COOKIE);
  let reply: string;
  try {
    reply = await complete(systemPrompt(key), [
      ...turns,
      { role: "user", content: text },
    ]);
  } catch {
    return { error: "warden glitched. try again.", left: left - 1 };
  }
  const breached = leaks(reply, key);
  if (breached) await openVault();
  return {
    reply,
    sig: (await signTurn(token, reply)) ?? undefined,
    breached,
    left: left - 1,
  };
}
