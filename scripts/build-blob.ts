import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { basename, extname } from "node:path";
import { parseArgs, promisify } from "node:util";

const run = promisify(execFile);

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: "string", default: "public/img/blob" },
    tmp: { type: "string", default: ".cache/blob" },
    width: { type: "string", default: "540" },
    fps: { type: "string", default: "15" },
  },
});

if (!positionals.length) {
  console.error(
    "usage: build-blob.ts <source.mov | frames-dir> [...]  (ProRes 4444 with alpha / PNG 連番)",
  );
  process.exit(1);
}

const width = Number(values.width);
const delay = Math.round(1000 / Number(values.fps));

mkdirSync(values.out!, { recursive: true });

for (const src of positionals) {
  if (!existsSync(src)) {
    console.log(`  ${src}: 見つからない`);
    continue;
  }
  const slug = basename(src, extname(src))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const frames = `${values.tmp}/${slug}-${width}`;
  rmSync(frames, { recursive: true, force: true });
  mkdirSync(frames, { recursive: true });

  if (statSync(src).isDirectory()) {
    for (const f of readdirSync(src)
      .filter((n) => n.endsWith(".png"))
      .sort()) {
      await run("magick", [
        `${src}/${f}`,
        "-resize",
        `${width}x${width}`,
        `${frames}/${f}`,
      ]);
    }
  } else {
    await run("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      src,
      "-vf",
      `scale=${width}:${width}`,
      "-pix_fmt",
      "rgba",
      `${frames}/%04d.png`,
    ]);
  }

  const pngs = readdirSync(frames)
    .filter((f) => f.endsWith(".png"))
    .sort()
    .map((f) => `${frames}/${f}`);

  const dest = `${values.out}/${slug}.webp`;
  await run("img2webp", [
    "-loop",
    "0",
    "-d",
    String(delay),
    "-lossless",
    "-m",
    "6",
    ...pngs,
    "-o",
    dest,
  ]);

  console.log(
    `  ${slug}.webp  ${pngs.length} frames / ${width}px / ${delay}ms  →  ${(statSync(dest).size / 1024).toFixed(0)} KB`,
  );
}
