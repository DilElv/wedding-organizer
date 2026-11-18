// Verifikasi kontrak koleksi baru dengan penyimpanan Studio, pustaka aset, dan dokumen mandiri.
// npx tsx scripts/studio-reference-test.ts
import assert from "node:assert/strict";
import { ASSETS, ASSET_MAP } from "../components/studio/assets";
import { EXAMPLES } from "../lib/canvas/examples";
import { REFERENCE_EXAMPLES } from "../lib/canvas/examples-reference";
import { sanitizeDoc } from "../lib/canvas/schema";

assert.equal(new Set(ASSETS.map(a => a.id)).size, ASSETS.length, "ID aset harus unik");
assert.equal(new Set(EXAMPLES.map(e => e.id)).size, EXAMPLES.length, "ID template harus unik");
for (const id of ["priangan-senja", "enchanted-garden", "keraton-emas", "minang-songket", "zamrud-lentera"]) {
  assert.ok(EXAMPLES.some(e => e.id === id), `${id} harus tetap terdaftar`);
}
for (const template of REFERENCE_EXAMPLES) {
  const doc = template.build();
  const saved = sanitizeDoc(JSON.parse(JSON.stringify(doc)));
  assert.deepEqual(JSON.parse(JSON.stringify(saved)), JSON.parse(JSON.stringify(doc)), `${template.id}: sanitasi tidak boleh menghilangkan desain, foto, efek, atau teks`);
  const ids = doc.pages.flatMap(p => [p.id, ...p.els.map(e => e.id)]);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(doc.opening && ASSET_MAP.has(doc.opening.asset));
  const widgets = new Set<string>();
  for (const page of doc.pages) {
    assert.ok(page.els.some(e => e.anim?.in !== "none" && e.anim?.in), "Setiap halaman memiliki animasi masuk");
    for (const el of page.els) {
      assert.equal(el.locked, false, "Seluruh elemen dapat disunting");
      if (el.type === "asset") assert.ok(ASSET_MAP.has(el.props.asset), `Aset hilang: ${el.props.asset}`);
      if (el.type === "widget") {
        widgets.add(el.props.widget);
        // Dekor boleh keluar halaman; formulir dan tombol harus tetap di dalam kanvas.
        assert.ok(el.x >= 0 && el.x + el.w <= 390 && el.y + el.h <= page.h);
      }
      if (el.type === "image") assert.match(el.props.src, /^\{(sampul|foto_pria|foto_wanita|galeri[1-4])\}$/);
    }
  }
  for (const kind of ["guest", "countdown", "event", "map", "rsvp", "wishes", "gift", "music"]) assert.ok(widgets.has(kind));
  const edited = template.build();
  const untouched = JSON.stringify(doc);
  const title = edited.pages[0].els.find(e => e.type === "text");
  assert.ok(title && title.type === "text");
  title.props.text = "Nama pasangan\nBisa diganti";
  title.x += 7;
  const restored = sanitizeDoc(JSON.parse(JSON.stringify(edited))).pages[0].els.find(e => e.id === title.id);
  assert.ok(restored?.type === "text");
  assert.equal(restored.x, title.x);
  assert.equal(restored.props.text, title.props.text);
  assert.equal(JSON.stringify(doc), untouched, "Menyunting satu dokumen tidak boleh mengubah dokumen lain");
  console.log(`${template.name}: ${doc.pages.length} halaman; aset, foto dinamis, widget, edit dan round-trip lulus.`);
}
