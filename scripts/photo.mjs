// Usage: npm run photo -- path/to/photo.png
// Crops a square around the head and shoulders and writes public/photo/portrait.webp.
// Location data and other metadata are dropped.
import fs from "node:fs";
import sharp from "sharp";

const src = process.argv[2];
if (!src || !fs.existsSync(src)) {
  console.error("Usage: npm run photo -- path/to/photo.png");
  process.exit(1);
}
const upright = await sharp(src).rotate().ensureAlpha().png().toBuffer();
const { data, info } = await sharp(upright).raw().toBuffer({ resolveWithObject: true });
const side = Math.min(info.width, info.height);

// On a transparent cutout, start just above the hair. Otherwise this stays at the top of the photo.
const rowHasPerson = (y) => {
  for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 128) return true;
  return false;
};
let hair = 0;
while (hair < info.height && !rowHasPerson(hair)) hair++;
const top = Math.max(0, Math.min(info.height - side, Math.round(hair - side * 0.08)));

fs.mkdirSync("public/photo", { recursive: true });
await sharp(upright)
  .extract({ left: (info.width - side) >> 1, top, width: side, height: side })
  .resize(640, 640)
  .webp({ quality: 86 })
  .toFile("public/photo/portrait.webp");
console.log("Photo ready. It shows on the About page.");
