import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../', import.meta.url));
const npmCli = process.env.npm_execpath;
assert(npmCli, 'Run this smoke check via npm run test:package');
const temp = mkdtempSync(join(tmpdir(), 'thinkdock-package-'));
const consumer = join(temp, 'consumer');
const env = {
  ...process.env,
  npm_config_cache: join(temp, 'npm-cache'),
  npm_config_offline: 'true',
  npm_config_audit: 'false',
  npm_config_fund: 'false',
  npm_config_ignore_scripts: 'true',
  npm_config_update_notifier: 'false'
};
// No provider credentials are needed, even if the developer has configured them.
for (const key of ['OPENAI_API_KEY', 'DEEPSEEK_API_KEY', 'ANTHROPIC_API_KEY', 'GEMINI_API_KEY']) delete env[key];

function npm(args, cwd, { input, expectedStatus = 0 } = {}) {
  const result = spawnSync(process.execPath, [npmCli, ...args], {
    cwd, env, input, encoding: 'utf8', timeout: 60000, maxBuffer: 1024 * 1024
  });
  if (result.error) throw result.error;
  assert.equal(result.status, expectedStatus, `npm ${args[0]} exited ${result.status}; stderr: ${result.stderr}`);
  return result;
}

const cli = (args, options) => npm(['exec', '--offline', '--yes=false', '--', 'thinkdock', ...args], consumer, options);
try {
  // Package source and install into a fresh consumer project, not the checkout.
  const packed = JSON.parse(npm(['pack', '--json', '--offline', '--ignore-scripts', '--pack-destination', temp], source).stdout);
  assert.equal(packed.length, 1);
  const manifest = packed[0];
  assert.equal(manifest.filename, basename(manifest.filename));
  const paths = new Set(manifest.files.map(file => file.path));
  for (const file of ['package.json', 'README.md', 'LICENSE', 'cli.mjs', 'core.mjs', 'web.html', 'web-core.js'])
    assert(paths.has(file), `Missing packed file: ${file}`);
  assert(![...paths].some(path => /(^|\/)(?:\.env(?:\.|$)|\.npmrc$|\.git(?:\/|$)|node_modules(?:\/|$))/.test(path)), 'Unexpected configuration or dependency files packed');

  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ name: 'thinkdock-smoke-consumer', private: true }));
  const artifact = join(temp, manifest.filename);
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', artifact], consumer);

  assert.match(cli(['--help']).stdout, /ThinkDock: plan\|review/);
  const comparison = JSON.parse(cli(['compare', 'mock/a', 'mock/b', '--task', 'Design a CSV parser', '--format', 'json']).stdout);
  assert.equal(comparison.mode, 'compare');
  assert.deepEqual(comparison.results.map(item => [item.model, item.status]), [['a', 'ok'], ['b', 'ok']]);
  const review = JSON.parse(cli(['review', 'mock/demo', '--stdin', '--format', 'json'], { input: 'Check the tests for a calculator.\n' }).stdout);
  assert.equal(review.results[0].status, 'ok');
  assert.match(cli(['plan', 'openai/example', '--task', 'Test a calculator'], { expectedStatus: 2 }).stderr, /Explicit --consent required/);
  // Validate the installed consumer package, not just its source manifest.
  const installed = JSON.parse(readFileSync(join(consumer, 'node_modules', manifest.name, 'package.json'), 'utf8'));
  assert.equal(installed.name, manifest.name);
  assert.equal(installed.version, manifest.version);
  assert.equal(installed.private, true, 'Preview package must remain private until publication is approved');
  assert.equal(installed.bin.thinkdock, 'cli.mjs');
  for (const field of ['dependencies', 'optionalDependencies', 'peerDependencies']) {
    assert.deepEqual(installed[field] ?? {}, {}, `Unexpected ${field}`);
  }

  // Installer-level negative tests: invalid invocation must not emit a success payload.
  for (const [args, pattern] of [
    [['plan', 'mock/demo'], /Select exactly one input/],
    [['plan', 'mock/demo', '--task', 'Test a calculator', '--stdin'], /Select exactly one input/],
    [['plan', 'mock/demo', '--task', 'Test a calculator', '--format', 'xml'], /Unknown output format/],
    [['plan', 'invalid/demo', '--task', 'Test a calculator'], /Unknown provider/],
    [['plan', 'mockdemo', '--task', 'Test a calculator'], /Expected provider\/model/]
  ]) {
    const rejected = cli(args, { expectedStatus: 2 });
    assert.match(rejected.stderr, pattern);
    assert.equal(rejected.stdout.trim(), '');
  }

  console.log(`Installed package smoke passed: ${manifest.name}@${manifest.version}, ${paths.size} files, SHA-256 ${createHash('sha256').update(readFileSync(artifact)).digest('hex')}`);
} finally {
  rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
}
