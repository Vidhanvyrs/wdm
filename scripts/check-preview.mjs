// Agent-facing route checks following the agent-tools skill; render-only, not browser verification.
import { pathToFileURL } from "node:url";
export const screens = [
  ["/", ["Hello! Swagat h aapka", "Skip", "Next welcome screen"]],
  [
    "/welcome-2",
    ["Every rupee, organized", "Daily Spends", "UPI Alerts", "Reminders"],
  ],
  [
    "/welcome-3",
    ["Keep up great habits", "Budgeting is about Balance", "enter"],
  ],
  ["/login", ["Sign in with email", "Email address", "Continue with email"]],
  ["/verify", ["Check your inbox", "OTP digit 6", "Change email", "Email sign-in"]],
  [
    "/home",
    ["Welcome,", "Arjun Mehta", "Top spends", "Daily", "Weekly", "Monthly"],
  ],
  [
    "/analytics",
    [
      "Spending",
      "Income",
      "Total",
      "3,096.00",
      "Upcoming Payments",
      "Savings Goals",
    ],
  ],
  ["/budgets", ["Monthly budget", "Dining out", "Gifts", "45,000.00"]],
  ["/aidvice", ["AI Spend Coach", "Spending habits", "Next best moves"]],
  [
    "/settings",
    ["Showing spends for", "Accounts", "Preferences", "Weekly recap"],
  ],
  ["/log-spend", ["Log spend", "Select Vidhan", "Backspace", "Local entry"]],
  ["/history", ["Transaction history", "Search history", "All sources", "Payment time"]],
  ["/transaction/not-found", ["Transaction detail", "No financial record has been changed"]],
];
export const protectedRoutes = ["/home", "/analytics", "/budgets", "/aidvice", "/settings", "/log-spend", "/history", "/transaction/not-found"];
for (const screen of screens) if (protectedRoutes.includes(screen[0])) screen[1] = ["Checking sign-in"];
export function parseArgs(args) {
  const result = { url: "http://localhost:8081", timeout: 10000, help: false };
  for (let index = 0; index < args.length; index++) {
    const flag = args[index];
    if (flag === "--help") {
      result.help = true;
      continue;
    }
    if (flag !== "--url" && flag !== "--timeout-ms")
      throw new Error(
        `Unknown flag ${flag}; allowed: --url, --timeout-ms, --help`,
      );
    const value = args[++index];
    if (!value || value.startsWith("--"))
      throw new Error(`${flag} requires a value`);
    if (flag === "--url") {
      let url;
      try {
        url = new URL(value);
      } catch {
        throw new Error("--url requires an absolute HTTP or HTTPS URL");
      }
      if (
        !["http:", "https:"].includes(url.protocol) ||
        url.username ||
        url.password
      )
        throw new Error("--url requires HTTP or HTTPS without credentials");
      result.url = url.href;
    } else {
      if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 30000)
        throw new Error("--timeout-ms must be 1–30000");
      result.timeout = Number(value);
    }
  }
  return result;
}
function help() {
  console.log(
    "Check the thirteen server-rendered WDM prototype routes.\nflags:\n  --url <url>         default http://localhost:8081\n  --timeout-ms <ms>   default 10000; maximum 30000\n  --help\nexamples:\n  npm run preview:check\n  npm run preview:check -- --url http://localhost:8082 --timeout-ms 15000",
  );
}
async function main() {
  let options;
  try {
    options = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.log(
      `error: ${error.message}\nhelp[1]:\n  npm run preview:check -- --help`,
    );
    process.exitCode = 2;
    return;
  }
  if (options.help) {
    help();
    return;
  }
  try {
    const reachable = await fetch(new URL("/", options.url), {
      signal: AbortSignal.timeout(options.timeout),
    });
    if (!reachable.ok) throw new Error("unavailable");
  } catch {
    console.log(
      `error: preview server unavailable at ${options.url}\nhelp[2]:\n  npm --prefix frontend run web\n  npm run preview:check -- --url ${options.url}`,
    );
    process.exitCode = 1;
    return;
  }
  const results = await Promise.all(
    screens.map(async ([path, expected]) => {
      try {
        const response = await fetch(new URL(path, options.url), {
          signal: AbortSignal.timeout(options.timeout),
        });
        if (!response.ok) return `${path}: HTTP ${response.status}`;
        const html = await response.text();
        const missing = expected.filter((text) => !html.includes(text));
        if (!html.includes("max-width:430px"))
          missing.push("phone-width frame");
        if (protectedRoutes.includes(path)) {
          for (const privateText of ["Top spends", "Arjun Mehta", "45,000.00", "Select Vidhan", "Showing spends for"])
            if (html.includes(privateText)) missing.push("private content must stay hidden before authentication");
        }
        return missing.length ? `${path}: missing ${missing.join(", ")}` : null;
      } catch {
        return `${path}: request failed`;
      }
    }),
  );
  const failures = results.filter(Boolean);
  for (const failure of failures) console.log(`error: ${failure}`);
  console.log(
    `checks: ${screens.length - failures.length}/${screens.length} passed\nscope: public server rendering and protected-route loading gates; authenticated interaction review remains separate`,
  );
  if (failures.length) {
    console.log(`help[1]:\n  npm run preview:check -- --url ${options.url}`);
    process.exitCode = 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  await main();
