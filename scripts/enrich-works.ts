import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    works: { type: "string", default: "content/works.json" },
    credits: { type: "string", default: "content/credits.json" },
    eizo: { type: "string", default: "data/eizo100.json" },
    tumblr: { type: "string", default: "https://ismsx.jp/api/read/json" },
    threshold: { type: "string", default: "0.55" },
    write: { type: "boolean", default: false },
  },
});

const THRESHOLD = Number(values.threshold);

type Work = {
  id: number;
  name: string;
  date: string;
  url: string | null;
  description: string | null;
  category: "commercial" | "personal" | null;
  code: string | null;
  [k: string]: unknown;
};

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
function decode(s: string) {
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

type Candidate = { name: string; date: string | null; payload: string };

function monthIndex(d: string) {
  const [y, m] = d.split("-");
  return Number(y) * 12 + Number(m);
}

function monthsApart(a: string, b: string) {
  return Math.abs(monthIndex(a) - monthIndex(b));
}

function years(s: string) {
  return new Set(s.match(/(?:19|20)\d{2}/g) ?? []);
}

function yearConflict(a: string, b: string) {
  const ya = years(a);
  const yb = years(b);
  if (!ya.size || !yb.size) return false;
  for (const y of ya) if (yb.has(y)) return false;
  return true;
}

function pick(w: Work, cands: Candidate[]) {
  const k = norm(w.name);
  const exact = cands.find((c) => norm(c.name) === k);
  if (exact) return { c: exact, score: 1, how: "exact" as const };
  let best: { c: Candidate; score: number } | null = null;
  for (const c of cands) {
    if (c.date && monthsApart(w.date, c.date) > 1) continue;
    if (yearConflict(w.name, c.name)) continue;
    const score = dice(k, norm(c.name));
    if (!best || score > best.score) best = { c, score };
  }
  return best && best.score >= THRESHOLD
    ? { ...best, how: "fuzzy" as const }
    : null;
}

const CATEGORY_OVERRIDES: Record<string, "commercial" | "personal"> = {
  "「学び×楽しい 岩崎学園」 PVモーション": "commercial",
  "「SPACE SHOWER TV Plus」 汎用パッケージ OP他モーション": "commercial",
  'リラックス動画アプリ "toremoro" プロモーション映像': "commercial",
  '動画マーケティングは次のステージへ "RICHKA"プロモーション映像': "commercial",
  "AMIDC2nd PV (非公開)": "personal",
  "AMIDC 2018": "personal",
  "AEON X AMIDC": "personal",
  "AMIDC 2017": "personal",
};

const works: Work[] = JSON.parse(readFileSync(values.works!, "utf8"));
const credits: Record<string, { date: string | null; text: string }[]> =
  JSON.parse(readFileSync(values.credits!, "utf8"));

const catCands: Candidate[] = [
  ...credits.works.map((c) => ({
    name: c.text,
    date: c.date,
    payload: "commercial",
  })),
  ...credits.self.map((c) => ({
    name: c.text,
    date: c.date,
    payload: "personal",
  })),
];

const urlCands: Candidate[] = [];
for (let start = 0; ; start += 50) {
  const res = await fetch(`${values.tumblr}?num=50&start=${start}`);
  if (!res.ok) throw new Error(`tumblr -> HTTP ${res.status}`);
  const json = JSON.parse(
    (await res.text()).replace(/^[^{]*/, "").replace(/;?\s*$/, ""),
  );
  const posts = json.posts ?? [];
  for (const p of posts) {
    const body = String(p["regular-body"] ?? "").replace(
      /<figure[\s\S]*?<\/figure>/g,
      "",
    );
    const url = body.match(/href="(https?:[^"]+)"/)?.[1];
    if (!url) continue;
    const plain = decode(body.replace(/<[^>]+>/g, " "))
      .replace(/\s+/g, " ")
      .trim();
    let name: string | null = null;
    let date: string | null = null;
    const m = plain.match(/^(.*?)\s*(\d{4})[./-](\d{1,2})\s*$/);
    if (m) {
      name = m[1].trim();
      date = `${m[2]}-${m[3].padStart(2, "0")}`;
    } else {
      const slug = decodeURIComponent(String(p.slug ?? ""));
      const s = slug.match(/^(.*?)-?(\d{4})(\d{2})$/);
      if (s) {
        name = s[1].replace(/-/g, " ").trim();
        date = `${s[2]}-${s[3]}`;
      }
    }
    if (name) urlCands.push({ name, date, payload: url });
  }
  if (posts.length < 50 || start + 50 >= Number(json["posts-total"] ?? 0)) break;
}

const eizo: { title: string; desc: string }[] = existsSync(values.eizo!)
  ? JSON.parse(readFileSync(values.eizo!, "utf8"))
  : [];
const descCands: Candidate[] = eizo
  .filter((e) => e.desc?.trim())
  .map((e) => ({ name: e.title, date: null, payload: e.desc.trim() }));

const stat = { category: 0, url: 0, description: 0 };
const fuzzyLog: string[] = [];
const missCat: Work[] = [];

for (const w of works) {
  if (!w.category && CATEGORY_OVERRIDES[w.name]) {
    w.category = CATEGORY_OVERRIDES[w.name];
    stat.category++;
  }
  if (!w.category) {
    const hit = pick(w, catCands);
    if (hit) {
      w.category = hit.c.payload as "commercial" | "personal";
      stat.category++;
      if (hit.how === "fuzzy")
        fuzzyLog.push(
          `  cat  ${hit.score.toFixed(2)}  ${w.name.slice(0, 34)}  ←  ${hit.c.name.slice(0, 34)}`,
        );
    } else missCat.push(w);
  }
  if (!w.url) {
    const hit = pick(w, urlCands);
    if (hit) {
      w.url = hit.c.payload;
      stat.url++;
      fuzzyLog.push(
        `  url  ${hit.score.toFixed(2)}  ${w.name.slice(0, 34)}  ←  ${hit.c.name.slice(0, 34)}`,
      );
    }
  }
  if (!w.description) {
    const hit = pick(w, descCands);
    if (hit) {
      w.description = hit.c.payload;
      stat.description++;
      if (hit.how === "fuzzy")
        fuzzyLog.push(
          `  desc ${hit.score.toFixed(2)}  ${w.name.slice(0, 34)}  ←  ${hit.c.name.slice(0, 34)}`,
        );
    }
  }
}

console.log(`辞書: 区分 ${catCands.length} / URL ${urlCands.length} / 説明文 ${descCands.length}`);
console.log(`閾値: dice >= ${THRESHOLD}（同月に限定）`);
console.log("");
console.log(`works ${works.length} 件に付与:`);
console.log(`  category    ${stat.category}`);
console.log(`  url         ${stat.url}`);
console.log(`  description ${stat.description}`);
if (fuzzyLog.length) {
  console.log("\n類似マッチ（要確認）:");
  for (const l of fuzzyLog) console.log(l);
}
if (missCat.length) {
  console.log(`\n区分が引けなかった ${missCat.length} 件:`);
  for (const w of missCat) console.log(`  ${w.date}  ${w.name.slice(0, 56)}`);
}
console.log(
  `\n残り null: category ${works.filter((w) => !w.category).length} / url ${works.filter((w) => !w.url).length} / description ${works.filter((w) => !w.description).length} / code ${works.filter((w) => !w.code).length}`,
);

if (values.write) {
  writeFileSync(values.works!, `${JSON.stringify(works, null, 2)}\n`);
  console.log(`\n${values.works} を更新しました`);
} else {
  console.log("\n(--write なしのためファイルは変更していません)");
}
