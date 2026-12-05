import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const stylesheet = readFileSync(new URL("../src/styles/globals.css", import.meta.url), "utf8");

function luminance(name) {
  const token = stylesheet.match(new RegExp(`--${name}: #([0-9a-f]{6});`, "i"));
  assert.ok(token, `Missing colour token ${name}`);
  const channels = token[1].match(/../g).map((pair) => {
    const channel = Number.parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

const pairs = [
  ["foreground", "background", 4.5],
  ["muted-foreground", "background", 4.5],
  ["primary-foreground", "primary", 4.5],
  ["primary-foreground", "primary-hover", 4.5],
  ["destructive", "background", 4.5],
  ["input", "background", 3],
  ["ring", "background", 3],
  ["ring", "surface", 3],
];

for (const [foreground, background, minimum] of pairs) {
  test(`${foreground} on ${background} has contrast of at least ${minimum}:1`, () => {
    const values = [luminance(foreground), luminance(background)];
    const ratio = (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
    assert.ok(ratio >= minimum, `Measured ${ratio.toFixed(2)}:1`);
  });
}
