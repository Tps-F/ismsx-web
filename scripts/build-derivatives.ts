import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { promisify } from "node:util";
import { parseArgs } from "node:util";

const run = promisify(execFile);

const { values } = parseArgs({
  options: {
    works: { type: "string", default: "content/works.json" },
    unresolved: { type: "string", default: "content/works-unresolved.json" },
    source: {
      type: "string",
      default: "https://tps-f.github.io/ismsx-web/assets/works",
    },
    cache: { type: "string", default: ".cache/originals" },
    out: { type: "string", default: "public/works" },
    concurrency: { type: "string", default: "6" },
    force: { type: "boolean", default: false },
  },
});

const VARIANTS = [
  { name: "thumb", width: 400, quality: 85 },
  { name: "grid", width: 800, quality: 85 },
  { name: "full", width: 1600, quality: 85 },
];

const paths = new Set<string>();
for (const w of JSON.parse(readFileSync(values.works!, "utf8")) as {
  images: string[];
}[]) {
  for (const p of w.images) paths.add(p);
}
if (existsSync(values.unresolved!)) {
  for (const u of JSON.parse(readFileSync(values.unresolved!, "utf8")) as {
    image: string;
  }[]) {
    paths.add(u.image);
  }
}

const list = [...paths].sort((a, b) => {
  const [af, ai] = a.split("/").map(Number);
  const [bf, bi] = b.split("/").map(Number);
  return af - bf || ai - bi;
});

let downloaded = 0;
let converted = 0;
let skipped = 0;
const failures: string[] = [];
let srcBytes = 0;
let outBytes = 0;

async function process(path: string) {
  const original = `${values.cache}/${path}.avif`;
  mkdirSync(dirname(original), { recursive: true });

  if (!existsSync(original)) {
    const res = await fetch(`${values.source}/${path}.avif`);
    if (!res.ok) {
      failures.push(`${path}: HTTP ${res.status}`);
      return;
    }
    writeFileSync(original, Buffer.from(await res.arrayBuffer()));
    downloaded++;
  }
  srcBytes += statSync(original).size;

  for (const v of VARIANTS) {
    const dest = `${values.out}/${path}/${v.name}.avif`;
    mkdirSync(dirname(dest), { recursive: true });
    if (existsSync(dest) && !values.force) {
      skipped++;
      outBytes += statSync(dest).size;
      continue;
    }
    try {
      await run("magick", [
        original,
        "-resize",
        `${v.width}x`,
        "-quality",
        String(v.quality),
        dest,
      ]);
      converted++;
      outBytes += statSync(dest).size;
    } catch (e) {
      failures.push(`${path} ${v.name}: ${(e as Error).message.slice(0, 80)}`);
    }
  }
}

const limit = Number(values.concurrency);
const queue = [...list];
await Promise.all(
  Array.from({ length: limit }, async () => {
    for (;;) {
      const next = queue.shift();
      if (!next) return;
      await process(next);
      const done = list.length - queue.length;
      if (done % 20 === 0) console.log(`  ... ${done}/${list.length}`);
    }
  }),
);

console.log("");
console.log(`対象画像        ${list.length} 枚`);
console.log(`ダウンロード    ${downloaded}`);
console.log(`変換            ${converted}`);
console.log(`既存スキップ    ${skipped}`);
console.log(
  `原寸合計        ${(srcBytes / 1048576).toFixed(1)} MB`,
);
console.log(
  `派生合計        ${(outBytes / 1048576).toFixed(1)} MB  (${VARIANTS.map((v) => `${v.name} ${v.width}px q${v.quality}`).join(" / ")})`,
);
if (failures.length) {
  console.log(`\n失敗 ${failures.length} 件:`);
  for (const f of failures.slice(0, 20)) console.log(`  ${f}`);
}
