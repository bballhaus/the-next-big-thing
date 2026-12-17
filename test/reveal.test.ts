import { afterEach, describe, expect, it } from "vitest";
import { reveal } from "@/lib/reveal";

describe("reveal", () => {
  afterEach(() => {
    delete process.env.THING_REVEAL_NAME;
    delete process.env.THING_REVEAL_BIO;
    delete process.env.THING_REVEAL_URL;
    delete process.env.THING_NEXT_NAME;
    delete process.env.THING_NEXT_DOC;
  });

  it("stays hidden until a name is set", () => {
    expect(reveal()).toBeNull();
    process.env.THING_REVEAL_NAME = "  ";
    expect(reveal()).toBeNull();
  });

  it("reads the name, bio and link", () => {
    process.env.THING_REVEAL_NAME = "Ada Lovelace";
    process.env.THING_REVEAL_BIO = "First programmer.";
    process.env.THING_REVEAL_URL = "https://www.example.com/";
    expect(reveal()).toEqual({
      name: "Ada Lovelace",
      bio: "First programmer.",
      url: "https://www.example.com/",
      label: "example.com",
    });
  });

  it("drops a link that is not http or https", () => {
    process.env.THING_REVEAL_NAME = "Ada Lovelace";
    process.env.THING_REVEAL_URL = "javascript:alert(1)";
    expect(reveal()?.url).toBeUndefined();
    process.env.THING_REVEAL_URL = "not a url";
    expect(reveal()?.url).toBeUndefined();
  });

  it("reads another prefix and its write-up", () => {
    process.env.THING_NEXT_NAME = "Door 2";
    process.env.THING_NEXT_DOC = "\n## Summary\n\nHello.\n";
    expect(reveal("THING_NEXT")).toMatchObject({
      name: "Door 2",
      doc: "## Summary\n\nHello.",
    });
    expect(reveal()).toBeNull();
  });

  it("keeps the indentation of an opening code block", () => {
    process.env.THING_NEXT_NAME = "Door 2";
    process.env.THING_NEXT_DOC = "\n\n    npm run bench\n";
    expect(reveal("THING_NEXT")?.doc).toBe("    npm run bench");
  });
});
