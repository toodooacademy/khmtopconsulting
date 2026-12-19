import site from "../content/site.json";
import type { Category } from "./types";

export const categoryFilters: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "All" },
  ...site.categories.map((item) => ({ id: item.id as Category, label: item.label })),
];
