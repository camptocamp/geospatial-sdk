import { MARINE_REGIONS_PLACE_TYPES } from "./marine-regions.place-types.js";

describe("MARINE_REGIONS_PLACE_TYPES", () => {
  const allIds: number[] = Object.values(MARINE_REGIONS_PLACE_TYPES).flat();
  //tab of all 144 numbers

  it("only contains positive integers", () => {
    expect(allIds.every((id) => Number.isInteger(id) && id > 0)).toBe(true);
  });

  it("does not list a place type twice", () => {
    expect(new Set(allIds).size).toBe(allIds.length);
  });
});
