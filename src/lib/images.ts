import type { Category } from "./types";

const u = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const HERO_IMAGE = u("1528702748617-c64d49f918af", 2000);

export const CATEGORY_IMAGES: Record<Category, string> = {
  desert_safari: u("1542401886-65d6c61db217", 800),
  yacht_charter: u("1567899378494-47b22a2ae96a", 800),
  dhow_cruise: u("1526495124232-a04e1849168c", 800),
  hot_air_balloon: u("1507608616759-54f48f0af0ee", 800),
  water_sports: u("1544551763-46a013bb70d5", 800),
  hatta_adventures: u("1547234935-80c7145ec969", 800),
  city_culture: u("1580674684081-7617fbf3d745", 800),
  sky_adventures: u("1474623809196-26c1d33457cc", 800),
};
