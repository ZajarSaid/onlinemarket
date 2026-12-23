import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { colors } from "../src/lib/theme/colors.ts";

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
  ["foreground", "cream", 4.5],
  ["primary", "milk", 4.5],
  ["muted-foreground", "ivory", 4.5],
  ["input", "ivory", 3],
  ["ring", "cream", 3],
  ["success", "available-soft", 4.5],
  ["destructive", "sold-soft", 4.5],
  ["foreground", "background", 4.5],
  ["muted-foreground", "background", 4.5],
  ["primary-foreground", "primary", 4.5],
  ["primary-foreground", "primary-hover", 4.5],
  ["destructive", "background", 4.5],
  ["input", "background", 3],
  ["ring", "background", 3],
  ["ring", "surface", 3],
  ["foreground", "surface", 4.5],
  ["foreground", "surface-raised", 4.5],
  ["foreground", "muted", 4.5],
  ["foreground", "primary-soft", 4.5],
  ["muted-foreground", "surface", 4.5],
  ["muted-foreground", "surface-raised", 4.5],
  ["muted-foreground", "muted", 4.5],
  ["primary", "surface", 4.5],
  ["primary", "background", 4.5],
  ["primary", "muted", 4.5],
  ["primary-hover", "primary-soft", 4.5],
  ["input", "surface-raised", 3],
  ["input", "surface", 3],
  ["ring", "surface-raised", 3],
  ["ring", "muted", 3],
  ["destructive", "surface", 4.5],
  ["destructive", "surface-raised", 4.5],
  ["primary-foreground", "destructive", 4.5],
  ["success", "muted", 4.5],
  ["warning", "muted", 4.5],
  ["destructive", "muted", 4.5],
  ["primary-hover", "muted", 4.5],
  ["input", "muted", 3],
  ["success", "surface", 4.5],
  ["success", "background", 4.5],
  ["warning", "surface", 4.5],
  ["warning", "background", 4.5],
  ["primary-foreground", "whatsapp", 4.5],
  ["primary-foreground", "whatsapp-hover", 4.5],
];

for (const [foreground, background, minimum] of pairs) {
  test(`${foreground} on ${background} has contrast of at least ${minimum}:1`, () => {
    const values = [luminance(foreground), luminance(background)];
    const ratio = (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
    assert.ok(ratio >= minimum, `Measured ${ratio.toFixed(2)}:1`);
  });
}

test("reference palette agrees with the matching runtime CSS roles", () => {
  const mapping = {
    primary: "primary", primaryDark: "primary-hover", primaryLight: "primary-soft",
    background: "background", surface: "surface", white: "primary-foreground",
    text: "foreground", textSecondary: "muted-foreground", muted: "decorative-muted",
    border: "border",
  };
  for (const [key, role] of Object.entries(mapping)) {
    const match = stylesheet.match(new RegExp(`--${role}: (#[0-9a-f]{6});`, "i"));
    assert.equal(match?.[1].toUpperCase(), colors[key].toUpperCase(), role);
  }
  // Raw status colors are retained as references; darker text roles work over dots.
  assert.equal(colors.error, "#DC2626");
  assert.equal(colors.success, "#15803D");
  assert.equal(colors.warning, "#B45309");
});

test("status text remains readable over the darkest dotted canvas pixels", () => {
  // The dot is an 8% sRGB mix of chocolate over the page background.
  const bg = colors.background.slice(1).match(/../g).map((x) => parseInt(x, 16));
  const primary = colors.primary.slice(1).match(/../g).map((x) => parseInt(x, 16));
  const dot = bg.map((channel, i) => (channel * 0.92 + primary[i] * 0.08) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  const dotLuminance = dot[0] * 0.2126 + dot[1] * 0.7152 + dot[2] * 0.0722;
  for (const role of ["success", "warning", "destructive", "muted-foreground", "primary"]) {
    const ratio = (dotLuminance + 0.05) / (luminance(role) + 0.05);
    assert.ok(ratio >= 4.5, `${role} on dot: ${ratio.toFixed(2)}:1`);
  }
});
