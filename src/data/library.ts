import records from "./references.json";
import type { Reference } from "./reference";
export { categories } from "./reference";
export type { Category, LocalizedText, LocalizedList, Reference } from "./reference";

// The collection publisher validates JSON before replacing it.
export const references = records as Reference[];
export const tags = [...new Set(references.flatMap((reference) => reference.tags))].sort();

export function matchesReference(reference: Reference, query: string, category: string, tag: string) {
  if (category && !reference.categories.some((value) => value === category)) return false;
  if (tag && !reference.tags.includes(tag)) return false;
  const searchable = [reference.name, reference.url, ...Object.values(reference.summary), ...reference.tags].join(" ");
  return searchable.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
}
