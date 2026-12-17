"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ACCESS_COOKIE,
  ACCESS_MAX_AGE,
  createAccessToken,
  passcodeMatches,
} from "@/lib/access";

export type UnlockState = { denied: boolean; attempt: number };

export async function unlock(
  prev: UnlockState,
  formData: FormData,
): Promise<UnlockState> {
  const input = String(formData.get("passcode") ?? "").slice(0, 256);
  if (!(await passcodeMatches(input))) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return { denied: true, attempt: prev.attempt + 1 };
  }
  (await cookies()).set(ACCESS_COOKIE, await createAccessToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: ACCESS_MAX_AGE,
    path: "/",
  });
  redirect("/thing");
}

export async function lock() {
  (await cookies()).delete(ACCESS_COOKIE);
  redirect("/");
}
