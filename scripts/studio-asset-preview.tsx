// Membuat lembar pratinjau semua aset Studio (PNG) untuk pengecekan visual.
//   npx tsx scripts/studio-asset-preview.tsx <folder-keluaran>
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { ASSETS } from "../components/studio/assets";

const out = process.argv[2] || ".";
const cell = 200, cols = 6;

async function main() {
  const tiles = await Promise.all((process.argv[3] ? ASSETS.slice(Number(process.argv[3])) : ASSETS).map(async (a) => {
    const svg = renderToStaticMarkup(
      <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${a.w} ${a.h}`} width={cell - 30} height={cell - 50}>{a.draw(a.c1 ?? "#b08a4a", a.c2 ?? "#7d8f6a", "p")}</svg>,
    );
    const img = await sharp(Buffer.from(svg)).png().toBuffer();
    const label = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cell}" height="30"><text x="${cell / 2}" y="20" font-family="sans-serif" font-size="13" text-anchor="middle" fill="#333">${a.id}</text></svg>`);
    return sharp({ create: { width: cell, height: cell, channels: 3, background: "#f6f1ea" } }).composite([{ input: img, gravity: "north", top: 10, left: 15 } as never, { input: label, top: cell - 30, left: 0 }]).png().toBuffer();
  }));
  const rows = Math.ceil(tiles.length / cols);
  await sharp({ create: { width: cols * cell, height: rows * cell, channels: 3, background: "#ddd" } })
    .composite(tiles.map((t, i) => ({ input: t, left: (i % cols) * cell, top: Math.floor(i / cols) * cell })))
    .png().toFile(`${out}/assets.png`);
  console.log(`${tiles.length} aset`);
}
main();
