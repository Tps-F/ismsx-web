import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

type Row = Record<string, string>;

const { values } = parseArgs({
  options: {
    csv: { type: "string", default: "works_rows.csv" },
    out: { type: "string", default: "content" },
    ref: { type: "string", default: "origin/gh-pages" },
  },
});

function parseCsv(text: string): Row[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += c;
      }
      continue;
    }
    if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") {
      cell += c;
    }
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }

  const header = rows[0].map((h) => h.replace(/^﻿/, "").trim());
  return rows
    .slice(1)
    .filter((r) => r.some((v) => v.trim() !== ""))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

function parsePgArray(raw: string): string[] {
  return raw
    .trim()
    .replace(/^\{|\}$/g, "")
    .split(",")
    .map((s) => s.trim().replace(/^"|"$/g, ""))
    .filter(Boolean);
}

const actualImages = new Set(
  execFileSync("git", ["ls-tree", "-r", values.ref!, "--name-only"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
    .split("\n")
    .map((l) => l.match(/^assets\/works\/(\d+\/\d+)\.avif$/)?.[1])
    .filter((v): v is string => Boolean(v)),
);

const rows = parseCsv(readFileSync(values.csv!, "utf8"));
const referenced = new Set<string>();

const works = rows
  .map((r) => {
    const images = parsePgArray(r.image);
    for (const p of images) referenced.add(p);
    const missing = images.filter((p) => !actualImages.has(p));
    return {
      id: Number(r.id),
      name: r.name.trim(),
      date: r.date.trim(),
      url: r.url.trim() || null,
      images,
      missingImages: missing,
      description: r.description.trim() || null,
      pin: r.pin.trim().toLowerCase() === "true",
      category: null as "commercial" | "personal" | null,
      code: null as string | null,
    };
  })
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));

const unresolved = [...actualImages]
  .filter((p) => !referenced.has(p))
  .sort((a, b) => {
    const [af, ai] = a.split("/").map(Number);
    const [bf, bi] = b.split("/").map(Number);
    return af - bf || ai - bi;
  })
  .map((image) => ({
    image,
    name: null,
    date: null,
    url: null,
    description: null,
    category: null,
    code: null,
  }));

mkdirSync(values.out!, { recursive: true });
writeFileSync(
  `${values.out}/works.json`,
  `${JSON.stringify(works, null, 2)}\n`,
);
writeFileSync(
  `${values.out}/works-unresolved.json`,
  `${JSON.stringify(unresolved, null, 2)}\n`,
);

const withMissing = works.filter((w) => w.missingImages.length);
console.log(`works.json            ${works.length} 件`);
console.log(`works-unresolved.json ${unresolved.length} 件（画像のみ / メタデータ未入力）`);
console.log(`実画像 ${actualImages.size} 枚 / CSV 参照 ${referenced.size} 枚`);
console.log(`参照切れ画像を持つ work: ${withMissing.length} 件`);
console.log(`category 未設定: ${works.filter((w) => !w.category).length} 件`);
console.log(`code 未設定:     ${works.filter((w) => !w.code).length} 件`);
console.log(`description 空:  ${works.filter((w) => !w.description).length} 件`);
