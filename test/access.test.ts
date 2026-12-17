import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  ACCESS_MAX_AGE,
  createAccessToken,
  gateConfigured,
  hasAccess,
  passcodeMatches,
} from "@/lib/access";

describe("access", () => {
  beforeEach(() => {
    process.env.THING_PASSCODE = "open-sesame";
    process.env.THING_SESSION_SECRET = "test-secret";
  });

  afterEach(() => {
    delete process.env.THING_PASSCODE;
    delete process.env.THING_SESSION_SECRET;
  });

  it("accepts only the exact passcode", async () => {
    expect(await passcodeMatches("open-sesame")).toBe(true);
    expect(await passcodeMatches("open-sesame ")).toBe(false);
    expect(await passcodeMatches("")).toBe(false);
  });

  it("refuses every passcode when not configured", async () => {
    delete process.env.THING_SESSION_SECRET;
    expect(await passcodeMatches("open-sesame")).toBe(false);
    expect(gateConfigured()).toBe(false);
  });

  it("grants access with a fresh token", async () => {
    expect(await hasAccess(await createAccessToken())).toBe(true);
  });

  it("rejects expired, tampered and missing tokens", async () => {
    const now = Date.now();
    const token = await createAccessToken(now);
    expect(await hasAccess(token, now + ACCESS_MAX_AGE * 1000 + 1)).toBe(false);
    const [expires, sig] = token.split(".");
    expect(await hasAccess(`${Number(expires) + 1000}.${sig}`)).toBe(false);
    expect(await hasAccess(`${expires}.${"0".repeat(sig.length)}`)).toBe(false);
    expect(await hasAccess(undefined)).toBe(false);
    expect(await hasAccess("garbage")).toBe(false);
  });

  it("rejects tokens signed with another secret", async () => {
    const token = await createAccessToken();
    process.env.THING_SESSION_SECRET = "rotated";
    expect(await hasAccess(token)).toBe(false);
  });
});
