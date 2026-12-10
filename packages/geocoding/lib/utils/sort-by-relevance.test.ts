import { GeocodingResult } from "../model/index.js";
import { sortByRelevance } from "./sort-by-relevance.js";

function results(...labels: string[]): GeocodingResult[] {
  return labels.map((label) => ({ label, geom: null }));
}
function labels(sorted: GeocodingResult[]): string[] {
  return sorted.map((result) => result.label);
}

describe("sortByRelevance", () => {
  it("puts the exact label first, then labels starting with the text, then words starting with it, then the rest", () => {
    const sorted = sortByRelevance(
      results("Combrest", "Bay of Brest", "Brest Canyon", "Brest"),
      "brest",
    );
    expect(labels(sorted)).toEqual([
      "Brest",
      "Brest Canyon",
      "Bay of Brest",
      "Combrest",
    ]);
  });

  it("puts shorter labels first within the same group", () => {
    const sorted = sortByRelevance(
      results("Atlantic Ocean Ridge", "Atlantic Ocean", "Atlantis"),
      "atlan",
    );
    expect(labels(sorted)).toEqual([
      "Atlantis",
      "Atlantic Ocean",
      "Atlantic Ocean Ridge",
    ]);
  });

  it("keeps the original order when labels are equally close", () => {
    const first = { label: "Brest", geom: null, properties: { id: 1 } };
    const second = { label: "Brest", geom: null, properties: { id: 2 } };
    expect(sortByRelevance([first, second], "brest")).toEqual([first, second]);
  });

  it("ignores case and accents", () => {
    const sorted = sortByRelevance(
      results("Banc de la Réunion", "Reunion Bank", "Réunion"),
      "REUNION",
    );
    expect(labels(sorted)).toEqual([
      "Réunion",
      "Reunion Bank",
      "Banc de la Réunion",
    ]);
  });

  it("treats hyphens and brackets as word separators", () => {
    const sorted = sortByRelevance(
      results("Golfe de Saint-Malo", "Malo Island", "Bay (Malo)"),
      "malo",
    );
    expect(labels(sorted)).toEqual([
      "Malo Island",
      "Bay (Malo)",
      "Golfe de Saint-Malo",
    ]);
  });

  it("does not modify the given array", () => {
    const input = results("Bay of Brest", "Brest");
    sortByRelevance(input, "brest");
    expect(labels(input)).toEqual(["Bay of Brest", "Brest"]);
  });

  it("returns an empty array for no results", () => {
    expect(sortByRelevance([], "brest")).toEqual([]);
  });
});
