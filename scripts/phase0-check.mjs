import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
function run(command, args) {
  try { return { ok: true, output: execFileSync(command, args, { encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'pipe'] }).trim() }; }
  catch { return { ok: false }; }
}
const sdkCandidates = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, join(homedir(), 'Library/Android/sdk'), '/opt/homebrew/share/android-commandlinetools'].filter(Boolean);
const sdk = sdkCandidates.find(path => existsSync(join(path, 'platform-tools/adb')));
const javaCandidates = [process.env.JAVA_HOME, '/Applications/Android Studio.app/Contents/jbr/Contents/Home', '/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home'].filter(Boolean);
const java = javaCandidates.find(path => existsSync(join(path, 'bin/java')));
const experiment = JSON.parse(readFileSync(new URL('../experiments/phase0/experiment.json', import.meta.url)));
const report = {
  checkedAt: new Date().toISOString(), node: process.version,
  androidSdk: sdk ?? null,
  installedPlatforms: sdk && existsSync(join(sdk, 'platforms')) ? readdirSync(join(sdk, 'platforms')) : [],
  javaHome: java ?? null,
  java: run(java ? join(java, 'bin/java') : 'java', ['--version']),
  emulatorAvailable: Boolean(sdk && existsSync(join(sdk, 'emulator/emulator'))),
  devices: run('adb', ['devices', '-l']),
  nativeIntegrationImplemented: experiment.nativeIntegration.implemented,
  verifiedBankCoverage: experiment.coverage.verifiedBanks,
  distributionApproved: false,
  nativeSmsVerified: false,
  nextPhaseAuthorized: false
};
writeFileSync(new URL('../experiments/phase0/local-environment.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
console.log('Phase 0 readiness captured. Native SMS and bank accuracy are NOT verified. Stop before Phase 1.');
