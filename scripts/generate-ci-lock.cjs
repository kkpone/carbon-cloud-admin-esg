#!/usr/bin/env node
// Keep the pnpm 6 CI graph identical to the canonical pnpm 9-format graph.
// No registry resolution occurs here. Run after an intentional lockfile update.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const yaml = require('yaml');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const digest = value => crypto.createHash('sha256').update(value).digest('hex');

function convert(lock, workspace, manifest) {
  assert.equal(String(lock.lockfileVersion), '9.0');
  assert.deepEqual(
    Object.keys(lock.importers),
    ['.'],
    'Only this single-package repository is supported',
  );
  assert.deepEqual(lock.overrides, workspace.overrides);
  assert.deepEqual(lock.overrides, manifest.pnpm.overrides);
  const paths = new Map();
  for (const key of Object.keys(lock.snapshots)) {
    const base = key.split('(')[0];
    const at = base.lastIndexOf('@');
    assert(at > 0, `Unsupported package: ${key}`);
    const suffix = key.slice(base.length);
    // pnpm 6 accepts opaque peer suffixes. Hash the full context to retain
    // distinct peer instances, including nested peers, without path overflows.
    paths.set(
      key,
      `/${base.slice(0, at)}/${base.slice(at + 1)}${
        suffix ? `_${digest(suffix).slice(0, 32)}` : ''
      }`,
    );
  }
  assert.equal(
    new Set(paths.values()).size,
    paths.size,
    'Peer context collision',
  );
  function reference(name, version) {
    const key = paths.has(`${name}@${version}`)
      ? `${name}@${version}`
      : version;
    const target = paths.get(key);
    assert(target, `Unresolved dependency: ${name}@${version}`);
    return target.startsWith(`/${name}/`)
      ? target.slice(name.length + 2)
      : target;
  }
  const result = {
    lockfileVersion: 5.3,
    overrides: lock.overrides,
    neverBuiltDependencies: manifest.pnpm.neverBuiltDependencies,
    specifiers: {},
    dependencies: {},
    devDependencies: {},
    packages: {},
  };
  for (const field of [
    'dependencies',
    'devDependencies',
    'optionalDependencies',
  ]) {
    for (const [name, dep] of Object.entries(
      lock.importers['.'][field] || {},
    )) {
      result.specifiers[name] = dep.specifier;
      (result[field] ||= {})[name] = reference(name, dep.version);
    }
  }
  for (const [key, snapshot] of Object.entries(lock.snapshots)) {
    const base = key.split('(')[0];
    const metadata = lock.packages[base];
    assert(
      metadata?.resolution?.integrity,
      `Unsupported non-registry resolution: ${key}`,
    );
    const entry = { ...metadata, ...snapshot };
    const name = base.slice(0, base.lastIndexOf('@'));
    // v9 moved lifecycle policy out of package snapshots. Preserve our existing
    // explicit native-build policy; pnpm 6 runs these lifecycle hooks normally.
    if (workspace.allowBuilds?.[name] === true) entry.requiresBuild = true;
    for (const field of ['dependencies', 'optionalDependencies']) {
      if (snapshot[field])
        entry[field] = Object.fromEntries(
          Object.entries(snapshot[field]).map(([n, v]) => [n, reference(n, v)]),
        );
    }
    result.packages[paths.get(key)] = entry;
  }
  return result;
}

if (require.main === module) {
  const sources = ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml'];
  const output = convert(
    yaml.parse(read(sources[1])),
    yaml.parse(read(sources[2])),
    JSON.parse(read(sources[0])),
  );
  const contents = yaml.stringify(output, { lineWidth: 0 });
  fs.mkdirSync(path.join(root, 'scripts/ci'), { recursive: true });
  fs.writeFileSync(path.join(root, 'scripts/ci/pnpm-lock.yaml'), contents);
  const hashes = Object.fromEntries(
    sources.map(file => [file, digest(read(file))]),
  );
  hashes['scripts/ci/pnpm-lock.yaml'] = digest(contents);
  fs.writeFileSync(
    path.join(root, 'scripts/ci/lock-hashes.json'),
    `${JSON.stringify(hashes, null, 2)}\n`,
  );
  console.log(
    `Generated pnpm 6 lock: ${
      Object.keys(output.packages).length
    } peer-resolved packages, no version resolution`,
  );
}
module.exports = { convert };
