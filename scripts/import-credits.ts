import { mkdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    url: { type: "string", default: "https://ismsx.jp/about" },
    out: { type: "string", default: "content/credits.json" },
  },
});

const SECTIONS = [
  { marker: "WORKS", key: "works" },
  { marker: "LECTURES", key: "lectures" },
  { marker: "SELF PRODUCED", key: "self" },
] as const;

type Entry = { date: string | null; text: string };

const res = await fetch(values.url!, {
  headers: { "user-agent": "Mozilla/5.0" },
});
if (!res.ok) throw new Error(`${values.url} -> HTTP ${res.status}`);

const NAMED: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  nbsp: " ",
  lt: "<",
  gt: ">",
  ldquo: "“",
  rdquo: "”",
  lsquo: "‘",
  rsquo: "’",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  times: "×",
  divide: "÷",
  middot: "·",
  bull: "•",
  deg: "°",
  copy: "©",
  reg: "®",
  trade: "™",
  laquo: "«",
  raquo: "»",
};

function decodeEntities(s: string) {
  return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, body: string) => {
    if (body[0] === "#") {
      const cp =
        body[1] === "x" || body[1] === "X"
          ? Number.parseInt(body.slice(2), 16)
          : Number.parseInt(body.slice(1), 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : all;
    }
    return NAMED[body.toLowerCase()] ?? all;
  });
}

const lines = decodeEntities(
  (await res.text())
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "\n"),
)
  .split("\n")
  .map((l) => l.replace(/\s+/g, " ").trim())
  .filter(Boolean);

const out: Record<string, Entry[]> = { works: [], lectures: [], self: [] };
let current: string | null = null;

for (const line of lines) {
  const sec = SECTIONS.find((s) => line === s.marker);
  if (sec) {
    current = sec.key;
    continue;
  }
  if (!current) continue;
  const m = line.match(/^(\d{4})\/(\d{2})[　\s]+(.*)$/);
  if (m) {
    out[current].push({ date: `${m[1]}-${m[2]}`, text: m[3].trim() });
  } else if (/^\d{4}[〜~]/.test(line)) {
    out[current].push({ date: null, text: line });
  }
}

mkdirSync("content", { recursive: true });
writeFileSync(values.out!, `${JSON.stringify(out, null, 2)}\n`);

let total = 0;
for (const [k, v] of Object.entries(out)) {
  const dated = v.filter((e) => e.date);
  const range = dated.length
    ? `  ${dated.map((e) => e.date).sort()[0]} .. ${dated.map((e) => e.date).sort().at(-1)}`
    : "";
  console.log(`  ${k.padEnd(9)} ${String(v.length).padStart(3)} 件${range}`);
  total += v.length;
}
console.log(`  ${"合計".padEnd(8)} ${String(total).padStart(3)} 件`);
