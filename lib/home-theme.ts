export type HomeTheme = "red" | "beige";

export function newHomeTheme(): HomeTheme {
  return Math.random() < 0.5 ? "red" : "beige";
}
