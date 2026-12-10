/**
 * Place types of the Marine Regions gazetteer that relate to the sea and its
 * coasts, grouped by theme. The gazetteer has about 350 place types in total;
 * their full list is available at https://www.marineregions.org/rest/getGazetteerTypes.json
 *
 * Use these groups with the `typeID` option of `queryMarineRegions` to restrict
 * a search to some kinds of places:
 *
 * ```ts
 * queryMarineRegions("brest", {
 *   typeID: [
 *     ...MARINE_REGIONS_PLACE_TYPES.seas,
 *     ...MARINE_REGIONS_PLACE_TYPES.ports,
 *   ],
 * });
 * ```
 */
export const MARINE_REGIONS_PLACE_TYPES = {
  /** Oceans, seas, gulfs, bays, straits, fjords, estuaries, lagoons, currents */
  seas: [
    19, 20, 24, 26, 27, 28, 31, 32, 33, 39, 47, 48, 52, 56, 72, 75, 170, 186,
    203, 205, 210, 272,
  ],
  /** Islands, archipelagos, capes, peninsulas, beaches, reefs, sandbanks, deltas */
  coasts: [
    22, 29, 36, 42, 43, 69, 77, 88, 112, 116, 117, 128, 130, 131, 155, 157, 162,
    169, 193, 198, 199, 207, 212, 218, 233, 273, 336, 421, 438, 455,
  ],
  /** Seamounts, trenches, ridges, basins, canyons, plateaus and other features of the sea floor */
  underseaFeatures: [
    25, 30, 37, 38, 53, 55, 57, 58, 59, 60, 61, 62, 63, 64, 66, 67, 74, 79, 81,
    82, 83, 84, 86, 87, 89, 91, 92, 97, 99, 100, 102, 104, 105, 106, 107, 108,
    110, 111, 113, 114, 123, 124, 140, 141, 142, 144, 161, 172, 264, 265, 286,
    287, 313, 315, 317, 318, 320, 325, 328, 344, 363, 371, 372, 373, 374, 423,
    453, 454, 456, 457, 458, 459,
  ],
  /** Harbours, marinas, anchorages, docks, piers */
  ports: [120, 121, 180, 237, 337, 451, 452],
  /** Exclusive economic zones */
  eez: [70],
  /** Marine protected areas, marine parks, marine heritage sites */
  marineProtectedAreas: [127, 254, 275, 440],
  /** Nations and dependent states */
  countries: [13, 21],
  /** Towns, cities, inhabited places and communes; the gazetteer does not tell whether they are on the coast */
  towns: [1, 9, 71, 196],
  /** Continents */
  continents: [6],
  /** Canals */
  canals: [54],
} as const;
