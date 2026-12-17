import { afterEach, describe, expect, it } from "vitest";
import { reveal } from "@/lib/reveal";

describe("reveal", () => {
  afterEach(() => {
    delete process.env.THING_REVEAL_NAME;
    delete process.env.THING_REVEAL_BIO;
    delete process.env.THING_REVEAL_URL;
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
});
