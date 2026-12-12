// Explicit LOCAL artwork integration, not a deployment. Existing importer remains unchanged.
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFile, realpath, mkdir, writeFile, rename } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log('node scripts/publish-blush-reference-assets.mjs --staging <import-output> --review <human-acceptance.json> [--apply]\nDefault: validate/dry-run. Requires prior offline importer report AND explicit human acceptance. Never deploys.');
} else {
  const arg = key => { assert(args.includes(key), `Missing ${key}`); return args[args.indexOf(key) + 1]; };
  const staging = await realpath(arg('--staging'));
  const report = JSON.parse(await readFile(path.join(staging, 'import-report.json'), 'utf8'));
  const review = JSON.parse(await readFile(arg('--review'), 'utf8'));
  const destination = 'public/auto-flex/blush/reference/asset-manifest.json';
  const manifest = JSON.parse(await readFile(destination, 'utf8'));
  assert.equal(report.status, 'technical-checks-pass-pending-visual-review');
  assert.equal(review.status, 'accepted'); assert(review.reviewer?.trim());
  assert.equal(review.sourceHash, manifest.sourceHash); assert.equal(review.designSystemSha256, manifest.designSystemSha256);
  for (const gate of ['nativeProvenance', 'rightsPrivacy', 'composition', 'alpha', 'matchedColor', 'motionExtrema', 'sceneMembership']) assert.equal(review.gates?.[gate], true, `Missing human gate: ${gate}`);
  assert(Array.isArray(review.assets) && review.assets.length > 0);
  assert.equal(new Set(review.assets.map(a=>a.id)).size,review.assets.length,'Duplicate review IDs');
  const prepared = [];
  for (const approval of review.assets) {
    const asset = manifest.assets.find(a => a.id === approval.id); assert(asset, 'Unknown contract');
    const imported = report.assets.find(a => a.id === approval.id); assert(imported, 'Not processed by existing importer');
    assert.equal(approval.sha256, imported.originalSha256);
    assert.equal(imported.provenance.origin[0], asset.origin[0]);
    assert.deepEqual(imported.provenance.nativeDimensions, asset.canvas);
    const originalPath = await realpath(path.join(staging,'originals',`${asset.id}.png`));
    assert(originalPath.startsWith(staging + path.sep),'Original symlink escape');
    assert.equal(sha(await readFile(originalPath)),imported.originalSha256,'Imported original changed');
    const source = await realpath(path.join(staging, 'optimized', `${asset.id}.webp`));
    assert(source.startsWith(staging + path.sep), 'Symlink escape');
    const bytes = await readFile(source); assert.equal(sha(bytes), imported.webpSha256);
    const meta = await sharp(bytes).metadata(); assert.deepEqual([meta.width, meta.height], asset.canvas);
    prepared.push({ asset, bytes, imported });
  }
  // Membership must be explicit when switching a scene from proposed to accepted layers.
  for (const [scene, ids] of Object.entries(review.sceneLayers || {})) {
    assert(Object.hasOwn(manifest.sceneLayers, scene) && Array.isArray(ids));
    assert(ids.every(id => manifest.assets.some(a => a.id === id) && (prepared.some(p => p.asset.id === id) || manifest.assets.find(a => a.id === id).status === 'accepted')));
    manifest.sceneLayers[scene] = ids;
  }
  if (args.includes('--apply')) {
    const folder = 'public/auto-flex/blush/reference/accepted'; await mkdir(folder, { recursive: true });
    for (const { asset, bytes, imported } of prepared) {
      const filename = `${asset.id}-${imported.webpSha256.slice(0, 12)}.webp`;
      try { await writeFile(`${folder}/${filename}`, bytes, { flag: 'wx' }); }
      catch (error) { if (error.code !== 'EEXIST') throw error; assert.equal(sha(await readFile(`${folder}/${filename}`)), imported.webpSha256); }
      Object.assign(asset, { src: `/auto-flex/blush/reference/accepted/${filename}`, sha256: imported.webpSha256, status: 'accepted', reason: `Explicit human review: ${review.reviewer}`, originalSha256: imported.originalSha256 });
    }
    manifest.status = manifest.assets.every(a => a.status === 'accepted') ? 'artwork-integrated-pending-website-visual-validation' : 'structural-preview-artwork-deferred';
    // Content-addressed files first; only then atomically replace the central mapping.
    await writeFile(`${destination}.next`, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
    await rename(`${destination}.next`, destination);
  }
  console.log(JSON.stringify({ mode: args.includes('--apply') ? 'local-integration' : 'dry-run', assets: prepared.map(p => p.asset.id), deployed: false, finalFidelity: false }, null, 2));
}
