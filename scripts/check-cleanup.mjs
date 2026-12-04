import { readdirSync, readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}
const forbidden = /setu|onemoney|ngrok|\/api\/aa|ConsentWebView|SETU_CLIENT/i;
for (const relative of ['frontend/app', 'frontend/src']) {
  for (const path of walk(join(root, relative))) {
    const source = readFileSync(path, 'utf8');
    assert(!forbidden.test(source), `Retired integration in ${path}`);
    assert(!/expense[\s-]+tracker|expense\s+tracking|spend[\s-]+tracker|money\s+manager/i.test(source), `Use spend manager branding in ${path}`);
  }
}
assert(!existsSync(join(root, 'backend')), 'Retired server still exists');
const pkg = JSON.parse(readFileSync(join(root, 'frontend/package.json')));
const lock = JSON.parse(readFileSync(join(root, 'frontend/package-lock.json')));
assert.deepEqual(lock.packages[''].dependencies, pkg.dependencies, 'Lock dependencies differ');
assert.deepEqual(lock.packages[''].devDependencies, pkg.devDependencies, 'Lock dev dependencies differ');
for (const name of ['react-native-webview', 'react-native-dotenv', 'react-native-vector-icons']) {
  assert(!pkg.dependencies[name], `Unused dependency: ${name}`);
}
assert.equal(JSON.parse(readFileSync(join(root, 'frontend/app.json'))).expo.name, 'WDM Spend Manager', 'Use the spend manager app name');
console.log('Cleanup checks passed: no retired integration, lockfile matches package, unused dependencies removed.');
