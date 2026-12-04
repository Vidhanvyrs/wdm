// Agent-facing backlog publishing following the agent-tools skill.
// Replaces per-ticket label lookup, duplicate lookup, creation, dependency wiring, and index updates.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const repo = "Vidhanvyrs/wdm";
export function parseArgs(args) {
  let publish = false, help = false, dryRun = false;
  for (const flag of args) {
    if (flag === "--publish") publish = true;
    else if (flag === "--dry-run") dryRun = true;
    else if (flag === "--help") help = true;
    else throw new Error(`Unknown flag ${flag}; allowed: --publish, --dry-run, --help`);
  }
  if (publish && dryRun) throw new Error("Choose either --publish or --dry-run");
  return { publish, help };
}
export function loadBacklog() {
  const tasks = JSON.parse(readFileSync(join(root, "issues/backlog.json"), "utf8"));
  const seen = new Set();
  for (const task of tasks) {
    if (!/^[a-z][a-z0-9-]+$/.test(task.id) || seen.has(task.id) || !/^\d{2}-[a-z-]+\.md$/.test(task.file))
      throw new Error("Backlog IDs and files must be unique local task names");
    if (!Number.isInteger(task.phase) || task.phase < 0 || task.phase > 5 || !["frontend", "backend", "android", "security", "research", "release"].includes(task.area) || !/^P[012]$/.test(task.priority))
      throw new Error(`Invalid phase, area, or priority for ${task.id}`);
    if (!Array.isArray(task.dependsOn) || task.dependsOn.some((id) => !seen.has(id)))
      throw new Error(`Order blocking tasks before ${task.id}`);
    task.source = readFileSync(join(root, "issues", task.file), "utf8");
    task.title = task.source.split("\n")[0].replace(/^# /, "");
    if (!task.source.startsWith("# ") || !task.source.includes("- [ ]")) throw new Error(`Missing title or acceptance checks for ${task.id}`);
    seen.add(task.id);
  }
  return tasks;
}
export function issueBody(task, links) {
  const scope = task.source.split("\n").slice(1).join("\n").split("## Dependencies")[0].trim();
  const dependencies = task.dependsOn.map((id) => `#${links[id].number}`);
  return `<!-- wdm-task:${task.id} -->\n\n${scope}\n\n## Dependencies\n\n${dependencies.length ? `Blocked by: ${dependencies.join(", ")}` : "No blocking implementation dependency. Review scope before starting."}\n\n[Initial scope file](https://github.com/${repo}/blob/master/issues/${task.file})\n`;
}
export function renderIndex(tasks, links, roadmap) {
  return `# WDM Spend Manager issue index\n\nGitHub Issues is the source of truth for task status, ownership, and blocking dependencies. These local files capture the initial scope. Update the GitHub issue when work or decisions change; do not treat this table as a live status board.\n\n[Overall roadmap](${roadmap.url}) · [All GitHub issues](https://github.com/${repo}/issues) · [Phase plan](../docs/implementation-phases.md)\n\n## Pick the next task\n\nStart with the Android baseline once the user finishes Android Studio emulator setup. Bank-fixture planning and ledger-backed Analytics can progress independently while setup is pending. Authentication is connected for one Resend test recipient; public delivery and native qualification remain open. Do not start another implementation increment without the user's direction.\n\n| Phase | Area | Scope | GitHub |\n| --- | --- | --- | --- |\n${tasks.map((task) => `| ${task.phase} | ${task.area} | [${task.title}](${task.file}) | [#${links[task.id].number}](${links[task.id].url}) |`).join("\n")}\n\n## Maintain the backlog\n\nEdit a scope file and its metadata in backlog.json before publishing a new task. List dependencies before their dependents. Run \`node scripts/publish-issues.mjs\` to validate local tasks. Run \`node scripts/publish-issues.mjs --publish\` to create missing GitHub issues, apply phase/area/priority labels and native dependencies, and refresh this index. Stable task markers prevent duplicate creation. Existing task bodies and statuses are preserved. The generated section of the roadmap issue is refreshed without replacing human notes.\n`;
}
function help() {
  console.log("Publish WDM issue scopes to Vidhanvyrs/wdm.\nflags:\n  --dry-run   validate local tasks only (default); no GitHub calls\n  --publish   create missing issues and update the local index\n  --help\nexamples:\n  node scripts/publish-issues.mjs\n  node scripts/publish-issues.mjs --dry-run\n  node scripts/publish-issues.mjs --publish");
}
async function main() {
  let options;
  try { options = parseArgs(process.argv.slice(2)); }
  catch (error) { console.log(`error: ${error.message}\nhelp[1]:\n  node scripts/publish-issues.mjs --help`); process.exitCode = 2; return; }
  if (options.help) { help(); return; }
  try {
    const tasks = loadBacklog();
    if (!options.publish) {
      console.log(`tasks: ${tasks.length} validated\nmode: dry-run; no GitHub calls\nhelp[1]:\n  node scripts/publish-issues.mjs --publish`);
      return;
    }
    const gh = (...args) => execFileSync("gh", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 }).trim();
    if (JSON.parse(gh("repo", "view", repo, "--json", "nameWithOwner")).nameWithOwner !== repo)
      throw new Error("Repository does not match the authorized target");
    const existing = JSON.parse(gh("issue", "list", "--repo", repo, "--state", "all", "--limit", "1000", "--json", "number,body,url,state"));
    const labelNames = new Set(JSON.parse(gh("label", "list", "--repo", repo, "--limit", "100", "--json", "name")).map((label) => label.name));
    const labels = new Set(["kind:roadmap", ...tasks.flatMap((task) => [`phase:${task.phase}`, `area:${task.area}`, `priority:${task.priority}`])]);
    for (const label of labels) if (!labelNames.has(label))
      gh("label", "create", label, "--repo", repo, "--color", label.startsWith("priority:P0") ? "B60205" : "1D76DB", "--description", `WDM ${label.replace(":", " ")}`);
    const directory = mkdtempSync(join(tmpdir(), "wdm-issues-"));
    const find = (id) => existing.find((issue) => issue.body.includes(`<!-- wdm-task:${id} -->`));
    let created = 0;
    function create(id, title, body, extra = []) {
      const found = find(id);
      if (found) return found;
      const file = join(directory, `${id}.md`);
      writeFileSync(file, body);
      const url = gh("issue", "create", "--repo", repo, "--title", title, "--body-file", file, ...extra);
      const number = Number(url.split("/").at(-1));
      if (!number) throw new Error("Issue creation returned no issue number; rerun to reconcile by marker");
      const issue = { number, url, body, state: "OPEN" };
      existing.push(issue); created++;
      console.error(`created #${number}: ${id}`);
      return issue;
    }
    const roadmap = create("roadmap", "[Roadmap] Deliver WDM Spend Manager", "<!-- wdm-task:roadmap -->\n\nThe UI, local ledger, and single-recipient email authentication are implemented. Native SMS, statement imports, protected financial storage, and later features remain unfinished. Android Studio is installed; emulator setup is pending the user's update.\n\n<!-- wdm-generated:start -->\n<!-- wdm-generated:end -->\n\nHuman notes and decisions can be added outside the generated section.\n", ["--label", "kind:roadmap"]);
    const links = {};
    for (const task of tasks) {
      const extra = ["--parent", String(roadmap.number), "--label", `phase:${task.phase}`, "--label", `area:${task.area}`, "--label", `priority:${task.priority}`];
      if (task.dependsOn.length) extra.push("--blocked-by", task.dependsOn.map((id) => links[id].number).join(","));
      links[task.id] = create(task.id, `[Phase ${task.phase}] ${task.title}`, issueBody(task, links), extra);
    }
    const generated = `<!-- wdm-generated:start -->\n\n${tasks.map((task) => `- [${links[task.id].state === "CLOSED" ? "x" : " "}] #${links[task.id].number} · Phase ${task.phase} · ${task.area} · ${task.title}`).join("\n")}\n\n[Local task index](https://github.com/${repo}/blob/master/issues/README.md)\n<!-- wdm-generated:end -->`;
    const body = roadmap.body.replace(/<!-- wdm-generated:start -->[\s\S]*?<!-- wdm-generated:end -->/, () => generated);
    if (body !== roadmap.body) {
      const file = join(directory, "roadmap.md"); writeFileSync(file, body);
      gh("issue", "edit", String(roadmap.number), "--repo", repo, "--body-file", file);
    }
    writeFileSync(join(root, "issues/README.md"), renderIndex(tasks, links, roadmap));
    writeFileSync(join(root, "issues/github-links.json"), JSON.stringify({ roadmap: { number: roadmap.number, url: roadmap.url }, tasks: Object.fromEntries(tasks.map((task) => [task.id, { number: links[task.id].number, url: links[task.id].url }])) }, null, 2) + "\n");
    console.log(`tasks: ${tasks.length}\ncreated: ${created}\nexisting: ${tasks.length + 1 - created}\nroadmap: ${roadmap.url}\nindex: issues/README.md\nhelp[2]:\n  gh issue list --repo ${repo} --state open\n  gh issue view ${roadmap.number} --repo ${repo}`);
  } catch (error) {
    console.log(`error: ${error instanceof Error && !error.stderr ? error.message : "GitHub command failed; check access and rerun safely"}\nhelp[2]:\n  gh auth status\n  node scripts/publish-issues.mjs --publish`);
    process.exitCode = 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
