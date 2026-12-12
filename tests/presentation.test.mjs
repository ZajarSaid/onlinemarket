import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

// The main suite uses react-server for domain tests. The presentation fixture
// uses React DOM's normal server renderer in a separate process (no database).
test("storefront and owner presentation contracts", () => {
  const fixture = fileURLToPath(new URL("./ui-presentation.fixture.mjs", import.meta.url));
  const result = spawnSync(process.execPath, ["--import", "tsx", "--test", fixture], {
    encoding: "utf8",
    timeout: 60000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
});
