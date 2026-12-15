import fs from "node:fs";

const FILE = "public/photo/portrait.webp";

/** Photo in a square chip package. Shows nothing until `npm run photo` has been run. */
export function Portrait({ name }: { name: string }) {
  if (!fs.existsSync(FILE)) return null;
  // The version changes with the file, so browsers never show an older photo.
  const version = Math.round(fs.statSync(FILE).mtimeMs).toString(36);
  return (
    <div className="ic mx-auto w-fit shrink-0 p-2 lg:mx-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/photo/portrait.webp?v=${version}`} alt={`Portrait of ${name}`} width={640} height={640} className="block size-52 bg-[#e6e6e6]" />
    </div>
  );
}
