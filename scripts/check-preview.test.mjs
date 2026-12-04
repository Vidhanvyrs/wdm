import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs, screens } from "./check-preview.mjs";

test("flags validate before requests and preserve the selected server", () => {
  assert.equal(
    parseArgs(["--url", "http://localhost:8082", "--timeout-ms", "1500"])
      .timeout,
    1500,
  );
  for (const args of [
    ["--urll"],
    ["--url"],
    ["--timeout-ms", "0"],
    ["--url", "file:///tmp"],
    ["--url", "http://user:secret@host"],
  ])
    assert.throws(() => parseArgs(args));
  assert.equal(screens.length, 13);
});
test("help and usage errors are concise and do not expose a stack trace", () => {
  const script = fileURLToPath(new URL("./check-preview.mjs", import.meta.url));
  const help = spawnSync(process.execPath, [script, "--help"], {
    encoding: "utf8",
  });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--url/);
  const invalid = spawnSync(process.execPath, [script, "--missing"], {
    encoding: "utf8",
  });
  assert.equal(invalid.status, 2);
  assert.match(invalid.stdout, /^error: Unknown flag/);
  assert.match(invalid.stdout, /help\[1\]/);
  assert.equal(invalid.stderr, "");
});
