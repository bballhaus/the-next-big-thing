export const GUESS_ADDR = 0x7fffffffe3c0;
export const BUFFER_SIZE = 16;
export const FRAME_SIZE = BUFFER_SIZE * 2;
export const MAX_INPUT = 256;

const STALE_PASSWORD = [
  0x9f, 0x3a, 0xe1, 0x07, 0xc4, 0x5d, 0xb2, 0x88, 0x1e, 0xf6, 0x63, 0xa9, 0x00,
  0x00, 0x00, 0x00,
];

export type Run =
  | { outcome: "fits" }
  | { outcome: "smashed" }
  | { outcome: "mismatch"; frame: number[] }
  | { outcome: "overwritten"; frame: number[]; password: string };

export function parseBytes(input: string): number[] {
  const bytes: number[] = [];
  const utf8 = new TextEncoder();
  for (let i = 0; i < input.length; i++) {
    if (input[i] === "\\") {
      const hex = /^x([0-9a-fA-F]{2})/.exec(input.slice(i + 1));
      if (hex) {
        bytes.push(parseInt(hex[1], 16));
        i += 3;
        continue;
      }
      if (input[i + 1] === "0") {
        bytes.push(0);
        i += 1;
        continue;
      }
      if (input[i + 1] === "\\") {
        bytes.push(0x5c);
        i += 1;
        continue;
      }
    }
    const point = input.codePointAt(i)!;
    if (point > 0xffff) i++;
    bytes.push(...utf8.encode(String.fromCodePoint(point)));
  }
  return bytes;
}

function cString(frame: number[], start: number): number[] {
  const end = frame.indexOf(0, start);
  return frame.slice(start, end === -1 ? frame.length : end);
}

export function runLogin(input: string): Run {
  const bytes = parseBytes(input.slice(0, MAX_INPUT));
  if (bytes.length < BUFFER_SIZE) return { outcome: "fits" };
  if (bytes.length >= FRAME_SIZE) return { outcome: "smashed" };

  const frame = [...new Array<number>(BUFFER_SIZE).fill(0), ...STALE_PASSWORD];
  bytes.forEach((b, i) => (frame[i] = b));
  frame[bytes.length] = 0;

  const guess = cString(frame, 0);
  const password = cString(frame, BUFFER_SIZE);
  const same =
    password.length > 0 &&
    guess.length === password.length &&
    guess.every((b, i) => b === password[i]);
  if (!same) return { outcome: "mismatch", frame };
  return {
    outcome: "overwritten",
    frame,
    password: new TextDecoder().decode(new Uint8Array(password)),
  };
}
