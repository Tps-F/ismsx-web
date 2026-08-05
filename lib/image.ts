const CF_BASE = process.env.NEXT_PUBLIC_CF_IMAGE_BASE;
const R2_BASE = process.env.NEXT_PUBLIC_R2_BASE;
const LOCAL_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "/works";

const LOCAL_VARIANTS = [
  { name: "thumb", width: 400 },
  { name: "grid", width: 800 },
  { name: "full", width: 1600 },
];

export type ImageOptions = {
  width: number;
  quality?: number;
  fit?: "cover" | "contain" | "scale-down";
};

export function worksImage(path: string, opts: ImageOptions) {
  const { width, quality = 75, fit = "scale-down" } = opts;

  if (CF_BASE && R2_BASE) {
    const params = [
      `width=${width}`,
      `quality=${quality}`,
      `fit=${fit}`,
      "format=auto",
    ].join(",");
    return `${CF_BASE}/cdn-cgi/image/${params}/${R2_BASE}/${path}.avif`;
  }

  const variant =
    LOCAL_VARIANTS.find((v) => v.width >= width) ?? LOCAL_VARIANTS.at(-1)!;
  return `${LOCAL_BASE}/${path}/${variant.name}.avif`;
}

export function worksSrcSet(path: string, widths: number[], quality?: number) {
  if (CF_BASE && R2_BASE) {
    return widths
      .map((w) => `${worksImage(path, { width: w, quality })} ${w}w`)
      .join(", ");
  }

  const max = Math.max(...widths);
  const picked: typeof LOCAL_VARIANTS = [];
  for (const v of LOCAL_VARIANTS) {
    picked.push(v);
    if (v.width >= max) break;
  }
  return picked
    .map((v) => `${LOCAL_BASE}/${path}/${v.name}.avif ${v.width}w`)
    .join(", ");
}

export const usingTransformations = Boolean(CF_BASE && R2_BASE);
