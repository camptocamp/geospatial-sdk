import { GeocodingResult } from "../model/index.js";

// lower case and without accents, so that "Île" and "ile" compare as equal
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// 0: same label, 1: the label starts with the text,
// 2: a word of the label starts with the text, 3: the text is somewhere else
function getRank(label: string, text: string): number {
  const name = normalize(label);
  const search = normalize(text);
  if (name === search) return 0;
  if (name.startsWith(search)) return 1;
  const words = name.split(/[^a-z0-9]+/);
  if (words.some((word) => word.startsWith(search))) return 2;
  return 3;
}

/**
 * Sorts geocoding results by how close their label is to the searched text:
 * first the labels equal to the text, then the labels starting with it, then
 * the labels in which a word starts with it, then the others. Within each
 * group, shorter labels come first and the original order is kept otherwise.
 * Case and accents are ignored.
 *
 * This is useful with services that do not rank their results, such as the
 * Marine Regions gazetteer, which returns them in alphabetical order.
 *
 * @param results Results to sort; this array is left untouched
 * @param text Text that was searched
 * @returns A new array with the same results, the closest ones first
 */
export function sortByRelevance(
  results: GeocodingResult[],
  text: string,
): GeocodingResult[] {
  return results
    .map((result, index) => ({
      result,
      index,
      rank: getRank(result.label, text),
    }))
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.result.label.length - b.result.label.length ||
        a.index - b.index,
    )
    .map((item) => item.result);
}
