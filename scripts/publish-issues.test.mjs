import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { parseArgs, loadBacklog, issueBody, renderIndex } from "./publish-issues.mjs";

test("publisher defaults to dry-run and rejects conflicting or unknown flags", () => {
  assert.deepEqual(parseArgs([]), { publish: false, help: false });
  assert.equal(parseArgs(["--publish"]).publish, true);
  assert.throws(() => parseArgs(["--publish", "--dry-run"]));
  assert.throws(() => parseArgs(["--repo", "somewhere/else"]));
  const error = spawnSync(process.execPath, ["scripts/publish-issues.mjs", "--unknown"], { encoding: "utf8" });
  assert.equal(error.status, 2);
  assert.match(error.stdout, /help\[1\]/);
  assert.doesNotMatch(error.stdout + error.stderr, /at main|Error:/);
  const help = execFileSync(process.execPath, ["scripts/publish-issues.mjs", "--help"], { encoding: "utf8" });
  assert.match(help, /--dry-run/);
});
test("backlog ordering resolves dependencies and published bodies/index retain scope links", () => {
  const tasks = loadBacklog();
  const links = Object.fromEntries(tasks.map((task, index) => [task.id, { number: index + 2, url: `https://github.com/Vidhanvyrs/wdm/issues/${index + 2}` }]));
  const dependent = tasks.find((task) => task.dependsOn.length > 0);
  const body = issueBody(dependent, links);
  assert.match(body, new RegExp(`wdm-task:${dependent.id}`));
  assert.ok(body.includes(`Blocked by: #${links[dependent.dependsOn[0]].number}`));
  assert.ok(body.includes(dependent.file));
  const index = renderIndex(tasks, links, { url: "https://github.com/Vidhanvyrs/wdm/issues/1" });
  assert.match(index, /GitHub Issues is the source of truth/);
  for (const task of tasks) assert.ok(index.includes(links[task.id].url));
  const dry = execFileSync(process.execPath, ["scripts/publish-issues.mjs"], { encoding: "utf8" });
  assert.match(dry, /no GitHub calls/);
});
