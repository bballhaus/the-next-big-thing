import Anthropic from "@anthropic-ai/sdk";
import { fakeWarden, type Complete } from "./warden";

const DEFAULT_MODEL = "claude-haiku-5-5";

export function wardenModel(): Complete | null {
  if (process.env.THING_FAKE_WARDEN === "1") return fakeWarden;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  const client = new Anthropic({ apiKey });
  const model = process.env.THING_WARDEN_MODEL || DEFAULT_MODEL;
  return async (system, messages) => {
    const response = await client.messages.create({
      model,
      max_tokens: 400,
      system,
      messages,
    });
    return response.content
      .flatMap((block) => (block.type === "text" ? [block.text] : []))
      .join("")
      .trim();
  };
}
