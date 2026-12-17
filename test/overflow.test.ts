import { describe, expect, it } from "vitest";
import { parseBytes, runLogin } from "@/lib/overflow";

describe("parseBytes", () => {
  it("reads escapes the way printf would", () => {
    expect(parseBytes("a\\0b\\x41\\\\")).toEqual([0x61, 0, 0x62, 0x41, 0x5c]);
    expect(parseBytes("é")).toEqual([0xc3, 0xa9]);
    expect(parseBytes("\\q")).toEqual([0x5c, 0x71]);
  });
});

describe("runLogin", () => {
  it("leaves the password alone when the guess fits in 16 bytes", () => {
    expect(runLogin("hunter2").outcome).toBe("fits");
    expect(runLogin("a".repeat(15)).outcome).toBe("fits");
  });

  it("overwrites the password with a matching overflow", () => {
    const run = runLogin("hunter2\\0AAAAAAAAhunter2");
    expect(run).toMatchObject({ outcome: "overwritten", password: "hunter2" });
    expect(runLogin("hunter2" + "\\x00".repeat(9) + "hunter2").outcome).toBe(
      "overwritten",
    );
  });

  it("reads past an unterminated guess into the password", () => {
    const run = runLogin("A".repeat(17));
    expect(run.outcome).toBe("mismatch");
  });

  it("rejects an empty new password", () => {
    expect(runLogin("\\0".repeat(16)).outcome).toBe("mismatch");
  });

  it("rejects mismatched halves and shows the frame", () => {
    const run = runLogin("hunter2\\0AAAAAAAAhunter3");
    expect(run.outcome).toBe("mismatch");
    if (run.outcome === "mismatch") {
      expect(run.frame).toHaveLength(32);
      expect(run.frame.slice(16, 23)).toEqual([...Buffer.from("hunter3")]);
    }
  });

  it("smashes the stack at 32 bytes", () => {
    expect(runLogin("A".repeat(32)).outcome).toBe("smashed");
    expect(
      runLogin("x\\0" + "A".repeat(14) + "x" + "A".repeat(15)).outcome,
    ).toBe("smashed");
  });
});
