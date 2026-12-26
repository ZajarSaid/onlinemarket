import { test } from "node:test";
import assert from "node:assert/strict";
import { artworkPosition } from "../src/components/welcome/category-art.ts";

test("welcome artwork is independent of product availability and never assigns unrelated photos", () => {
  assert.equal(artworkPosition("Men’s Shirts"), artworkPosition("Mashati"));
  assert.ok(artworkPosition("Bags"));
  assert.notEqual(artworkPosition("Bags"), artworkPosition("Shirts"));
  assert.equal(artworkPosition("Handcrafted pottery"), null);
});
