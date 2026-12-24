#!/usr/bin/env node
import { existsSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const args = process.argv.slice(2);
if (args.includes("--help")) {
  console.log(
    "Usage: npm run android -- [--check | Expo run:android options]\nLocates Java 17 and Android SDK; builds and launches on port 8082 by default.\n--check reports prerequisites without building. Set JAVA_HOME and ANDROID_HOME to override discovery.",
  );
  process.exit(0);
}
const check = args.includes("--check");
if (check && args.length !== 1) {
  console.error("--check cannot be combined with build options.");
  process.exit(2);
}
const frontend = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../frontend",
);
function javaVersion(home) {
  try {
    return execFileSync(join(home, "bin/java"), ["--version"], {
      encoding: "utf8",
      timeout: 10000,
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch {
    return "";
  }
}
const javaCandidates = process.env.JAVA_HOME
  ? [process.env.JAVA_HOME]
  : [
      "/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home",
      "/usr/local/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home",
      "/Library/Java/JavaVirtualMachines/temurin-17.jdk/Contents/Home",
    ];
const java = javaCandidates.find((home) =>
  /^(?:openjdk|java) 17[.\s]/m.test(javaVersion(home)),
);
const sdk =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  join(homedir(), "Library/Android/sdk");
const missing = [];
if (!java)
  missing.push(
    "Java 17: install openjdk@17 or set JAVA_HOME to a Java 17 installation.",
  );
for (const [path, label] of [
  ["platform-tools/adb", "Android SDK Platform-Tools"],
  ["platforms/android-35/android.jar", "Android SDK Platform 35"],
  ["build-tools/35.0.0/aapt2", "Android SDK Build-Tools 35.0.0"],
  ["ndk/26.1.10909125/source.properties", "NDK 26.1.10909125"],
  ["cmake/3.22.1/bin/cmake", "CMake 3.22.1"],
])
  if (!existsSync(join(sdk, path)))
    missing.push(`${label}: install it through Android Studio SDK Manager.`);
if (missing.length) {
  console.error(
    "Android prerequisites missing:\n" +
      missing.map((x) => " - " + x).join("\n"),
  );
  process.exit(1);
}
console.log(
  `${javaVersion(java).split("\n")[0]} · SDK 35 · Build-Tools 35.0.0 · NDK 26.1.10909125 · CMake 3.22.1`,
);
if (check) {
  console.log(
    "Prerequisites found. This does not prove a successful build or emulator interaction.",
  );
  process.exit(0);
}
const forwarded = args.some(
  (a) => a === "--port" || a === "-p" || a.startsWith("--port="),
)
  ? args
  : ["--port", "8082", ...args];
const child = spawn(
  process.execPath,
  [join(frontend, "node_modules/expo/bin/cli"), "run:android", ...forwarded],
  {
    cwd: frontend,
    stdio: "inherit",
    env: {
      ...process.env,
      JAVA_HOME: java,
      ANDROID_HOME: sdk,
      PATH: [
        join(java, "bin"),
        join(sdk, "platform-tools"),
        process.env.PATH || "",
      ].join(process.platform === "win32" ? ";" : ":"),
    },
  },
);
child.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
