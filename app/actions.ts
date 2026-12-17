"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ACCESS_COOKIE,
  ACCESS_MAX_AGE,
  createAccessToken,
  gateConfigured,
  passcodeMatches,
} from "@/lib/access";
import { MAX_INPUT, runLogin } from "@/lib/overflow";
import { BUDGET_COOKIE, VAULT_COOKIE } from "@/lib/warden";

export type UnlockState = {
  denied: boolean;
  attempt: number;
  crash?: "smashed";
  frame?: number[];
};

export async function unlock(
  prev: UnlockState,
  formData: FormData,
): Promise<UnlockState> {
  const input = String(formData.get("passcode") ?? "").slice(0, MAX_INPUT);
  const run = runLogin(input);
  const viaOverflow = run.outcome === "overwritten";

  const granted =
    gateConfigured() && (viaOverflow || (await passcodeMatches(input)));

  if (!granted) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return {
      denied: true,
      attempt: prev.attempt + 1,
      crash: run.outcome === "smashed" ? "smashed" : undefined,
      frame: run.outcome === "mismatch" ? run.frame : undefined,
    };
  }

  (await cookies()).set(ACCESS_COOKIE, await createAccessToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ACCESS_MAX_AGE,
    path: "/",
  });
  redirect(viaOverflow ? "/thing?via=overflow" : "/thing");
}

export async function lock() {
  const jar = await cookies();
  for (const name of [ACCESS_COOKIE, VAULT_COOKIE, BUDGET_COOKIE])
    jar.delete(name);
  redirect("/");
}
