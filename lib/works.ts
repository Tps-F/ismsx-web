import data from "@/content/works.json";

export type Work = {
  id: number;
  name: string;
  date: string;
  url: string | null;
  images: string[];
  missingImages: string[];
  description: string | null;
  pin: boolean;
  category: "commercial" | "personal" | null;
  code: string | null;
};

export const works = data as Work[];

export const GRID_WIDTH = 400;
export const POPUP_WIDTH = 1600;

export function displayDate(date: string) {
  const [y, m] = date.split("-");
  return `${y}.${m}`;
}
