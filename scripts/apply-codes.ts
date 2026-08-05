import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    works: { type: "string", default: "content/works.json" },
    codes: { type: "string", default: "data/ismsx-codes.txt" },
    threshold: { type: "string", default: "0.55" },
    write: { type: "boolean", default: false },
  },
});

const THRESHOLD = Number(values.threshold);

type Work = {
  id: number;
  name: string;
  date: string;
  category: "commercial" | "personal" | null;
  code: string | null;
  [k: string]: unknown;
};

type Entry = { date: string; name: string; code: string | null };

function norm(s: string) {
  return s
    .normalize("NFKC")
    .replace(/[“”"'‘’「」『』（）()［］\[\]]/g, "")
    .replace(/[\s　_–—\-・、。！!？?~〜]/g, "")
    .toLowerCase();
}

function bigrams(s: string) {
  const out = new Set<string>();
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}

function dice(a: string, b: string) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const A = bigrams(a);
  const B = bigrams(b);
  if (!A.size || !B.size) return 0;
  let shared = 0;
  for (const g of A) if (B.has(g)) shared++;
  return (2 * shared) / (A.size + B.size);
}

function monthIndex(d: string) {
  const [y, m] = d.split("-");
  return Number(y) * 12 + Number(m);
}

function parseEntries(text: string): Entry[] {
  const out: Entry[] = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^(\d{4})\/(\d{2})[\s　]+(.*)$/);
    if (!m) continue;
    let rest = m[3];
    const code =
      rest.match(/\*\*([A-Z0-9-]+)\*\*/)?.[1] ??
      rest.match(/([NU]\d{4}[A-Z])[\s　]*$/)?.[1] ??
      null;
    if (code) rest = rest.replace(`**${code}**`, "").replace(code, "");
    const name = rest
      .replace(/[“”"]/g, "")
      .replace(/[\s　]+/g, " ")
      .trim();
    if (name) out.push({ date: `${m[1]}-${m[2]}`, name, code });
  }
  return out;
}

const PRIVATE_SUFFIX = /[\s　]*[(（]非公開[)）][\s　]*$/;

const works: Work[] = JSON.parse(readFileSync(values.works!, "utf8"));
const entries = parseEntries(readFileSync(values.codes!, "utf8"));

const claimed = new Set<number>();
const pairs: { e: Entry; w: Work; score: number }[] = [];

for (const e of entries) {
  const k = norm(e.name);
  const w = works.find((x) => !claimed.has(x.id) && norm(x.name) === k);
  if (w) {
    claimed.add(w.id);
    pairs.push({ e, w, score: 1 });
  }
}

for (const e of entries) {
  if (pairs.some((p) => p.e === e)) continue;
  const k = norm(e.name);
  let best: { w: Work; score: number } | null = null;
  for (const w of works) {
    if (claimed.has(w.id)) continue;
    if (monthIndex(w.date.slice(0, 7)) !== monthIndex(e.date)) continue;
    const score = dice(k, norm(w.name));
    if (!best || score > best.score) best = { w, score };
  }
  if (best && best.score >= THRESHOLD) {
    claimed.add(best.w.id);
    pairs.push({ e, w: best.w, score: best.score });
  }
}

const stat = { code: 0, renamed: 0 };
const renames: string[] = [];
const fuzzy: string[] = [];

for (const { e, w, score } of pairs) {
  if (e.code && w.code !== e.code) {
    w.code = e.code;
    stat.code++;
  }
  const suffix = w.name.match(PRIVATE_SUFFIX)?.[0].trimEnd() ?? "";
  const next = `${e.name}${suffix}`;
  if (next !== w.name) {
    renames.push(`  ${w.name}  →  ${next}`);
    w.name = next;
    stat.renamed++;
  }
  if (score < 1)
    fuzzy.push(`  ${score.toFixed(2)}  ${e.name}  ←  id${w.id} ${w.date}`);
}

const unmatched = entries.filter((e) => !pairs.some((p) => p.e === e));
const noCode = works.filter((w) => !w.code);

console.log(`一覧 ${entries.length} 件 / works ${works.length} 件`);
console.log(`閾値: dice >= ${THRESHOLD}（同月に限定）`);
console.log("");
console.log(`code 付与    ${stat.code}`);
console.log(`名称を統一  ${stat.renamed}`);
if (renames.length) {
  console.log("\n名称変更:");
  for (const l of renames) console.log(l);
}
if (fuzzy.length) {
  console.log("\n類似マッチ（要確認）:");
  for (const l of fuzzy) console.log(l);
}
if (unmatched.length) {
  console.log(`\n一覧にあって works に無い ${unmatched.length} 件:`);
  for (const e of unmatched)
    console.log(`  ${e.date}  ${(e.code ?? "-").padEnd(7)}  ${e.name}`);
}
console.log(`\ncode が null の works ${noCode.length} 件:`);
for (const w of noCode)
  console.log(`  ${w.date}  ${w.category ?? "未分類"}  ${w.name.slice(0, 48)}`);

if (values.write) {
  writeFileSync(values.works!, `${JSON.stringify(works, null, 2)}\n`);
  console.log(`\n${values.works} を更新しました`);
} else {
  console.log("\n(--write なしのためファイルは変更していません)");
}
