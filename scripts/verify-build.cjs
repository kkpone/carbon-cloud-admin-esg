#!/usr/bin/env node
// Structural checks complement browser regression; they do not replace it.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dir = path.resolve(process.argv[2] || 'build');
const manifest = JSON.parse(
  fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'),
);
const files = new Set();
for (const [key, entry] of Object.entries(manifest)) {
  for (const file of [
    entry.file,
    ...(entry.css || []),
    ...(entry.assets || []),
  ]) {
    assert(
      fs.existsSync(path.join(dir, file)),
      `Missing asset ${key}: ${file}`,
    );
    files.add(file);
  }
  for (const imported of [
    ...(entry.imports || []),
    ...(entry.dynamicImports || []),
  ]) {
    assert(manifest[imported], `Missing manifest import ${key}: ${imported}`);
  }
}
const initial = new Set();
const visited = new Set();
function visit(key) {
  if (visited.has(key)) return;
  visited.add(key);
  const entry = manifest[key];
  initial.add(entry.file);
  for (const css of entry.css || []) initial.add(css);
  for (const dependency of entry.imports || []) visit(dependency);
}
for (const [key, entry] of Object.entries(manifest))
  if (entry.isEntry) visit(key);
assert(visited.size, 'Missing application entry');
const bytes = list =>
  [...list].reduce(
    (sum, file) => sum + fs.statSync(path.join(dir, file)).size,
    0,
  );
console.log(
  JSON.stringify(
    {
      directory: dir,
      manifestAssets: files.size,
      dynamicEntries: Object.values(manifest).filter(
        entry => entry.isDynamicEntry,
      ).length,
      entryStaticJsCssBytes: bytes(initial),
      totalJsBytes: bytes([...files].filter(file => file.endsWith('.js'))),
      totalCssBytes: bytes([...files].filter(file => file.endsWith('.css'))),
      // Actual browser downloads also depend on route, preload, compression, cache,
      // fonts and images; entryStaticJsCssBytes is not a network transfer metric.
    },
    null,
    2,
  ),
);
