// Local structural handoff only. Never creates/reuses botanical artwork.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
const read = async file => JSON.parse(await readFile(file, 'utf8'));
const contract = await read('vidioflex/MD/asset-handoff/assets.json');
const opening = await read('vidioflex/MD/asset-handoff/opening-scene/opening-assets.json');
const destination = 'public/auto-flex/blush/reference/asset-manifest.json';
if (process.argv.includes('--init')) {
  await mkdir('public/auto-flex/blush/reference', { recursive: true });
  const manifest = {
    schemaVersion: 1, sourceHash: contract.sourceHash, designSystemSha256: contract.designSystemSha256,
    status: 'structural-preview-artwork-deferred', stage4: 'temporarily-deferred-not-completed',
    cropWindowsReference: { 'quote-wreath': [0, 325, 418, 284], 'interlude-wreath': [0, 490, 418, 226], 'profile-sprig-left': [0, 215, 418, 355], 'profile-sprig-right': [0, 0, 418, 355], 'event-oval': [9, 120, 400, 690] },
    cropWindowStatus: 'Captured-state registration proposals; final art must be reviewed in these slots without changing layout',
    positioning: opening.positioning,
    sceneLayers: {
      S01: ['garden-base', 'distant-trees', 'middle-trees', 'twig-arch', 'bouquet-left', 'bouquet-right'],
      S03: ['garden-base', 'distant-trees', 'middle-trees', 'canopy-left', 'canopy-right', 'twig-arch', 'bouquet-left', 'bouquet-right'],
      S04: ['garden-base', 'distant-trees', 'middle-trees', 'twig-arch', 'bouquet-left', 'bouquet-right', 'airborne-accent'],
    },
    membershipStatus: 'proposed reconstruction; final scene membership requires human artwork review',
    typography: { script: 'local Pinyon Script candidate, not source identification or final acceptance', serif: 'Times New Roman candidate', acceptance: 'pending matched glyph review' },
    assets: contract.assets.map(({ id, scene, role, canvas, origin, pivot, z, alpha }) => ({
      id, scene, role, canvas, origin, pivot, z, alpha, src: null, sha256: null,
      status: 'missing', placeholder: alpha ? 'transparent-reserved-slot' : 'neutral-locked-ground',
      reason: 'No accepted Step 4 artwork. Not substituted with rejected or reference pixels.',
    })),
    otherMissing: ['font visual acceptance', 'approved bank brand marks (text provider names used)', 'project photos wherever not supplied'],
  };
  await writeFile(destination, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  console.log(`Created ${destination}: ${manifest.assets.length} explicitly missing artwork slots`);
} else {
  const manifest = await read(destination);
  assert.equal(manifest.sourceHash, contract.sourceHash);
  assert.equal(manifest.designSystemSha256, contract.designSystemSha256);
  assert.equal(manifest.assets.length, contract.assets.length);
  assert.equal(createHash('sha256').update(await readFile('vidioflex/MD/03-design-system.json')).digest('hex'), manifest.designSystemSha256, 'Locked design system unchanged');
  for (const c of contract.assets) {
    const a = manifest.assets.find(a => a.id === c.id); assert(a, `Missing ${c.id}`);
    for (const key of ['canvas', 'origin', 'pivot', 'z', 'alpha']) assert.deepEqual(a[key], c[key]);
    assert(['missing', 'temporary', 'accepted'].includes(a.status));
    assert(a.status !== 'accepted' || (a.src && a.sha256));
    if (a.src) {
      assert(a.src.startsWith('/auto-flex/blush/reference/'), 'Only registered local delivery art');
      assert(!/evidence|conditioning|colab|attempt|\.\./i.test(a.src), 'No rejected or reference assets');
      assert.equal(createHash('sha256').update(await readFile(`public${a.src}`)).digest('hex'), a.sha256, `Delivery hash: ${a.id}`);
    }
  }
  console.log(JSON.stringify({ status: 'pass', slots: manifest.assets.length, missing: manifest.assets.filter(a => !a.src).map(a => a.id), temporary: manifest.assets.filter(a => a.status === 'temporary').map(a => a.id), awaitingFinalAcceptance: manifest.assets.filter(a => a.status !== 'accepted').length, finalFidelity: false }, null, 2));
}
