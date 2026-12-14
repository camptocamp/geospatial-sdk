/**
 * All the place types of the Marine Regions gazetteer, grouped by theme. The
 * groups from `seas` to `pointsOfInterest` relate to the sea and its coasts; the
 * groups from `countries` on describe the land and matter little to marine
 * applications. The full list of place types is available at
 * https://www.marineregions.org/rest/getGazetteerTypes.json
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
  /** Fishing areas of FAO, ICES and NAFO; ICES statistical rectangles are named by a code such as 27A0 */
  fishingAreas: [158, 252, 261, 335, 352, 353, 356, 357, 358],
  /** Biogeographic divisions of the ocean: marine ecoregions, large marine ecosystems, Longhurst provinces */
  ecoregions: [
    146, 241, 243, 244, 245, 246, 333, 334, 377, 379, 383, 422, 424, 450,
  ],
  /** Other divisions of the sea used for reporting: SeaVoX sea areas, MSFD and OSPAR regions, TDWG marine levels */
  seaDivisions: [
    253, 255, 256, 257, 258, 259, 260, 266, 274, 309, 355, 360, 362, 375, 376,
    444, 445, 447, 448, 449,
  ],
  /** Maritime zones other than the EEZ: territorial seas, contiguous zones, internal waters, high seas, extended continental shelves */
  maritimeZones: [
    364, 365, 366, 367, 368, 378, 385, 386, 388, 428, 430, 432, 434, 435, 436,
    437, 439, 442, 443,
  ],
  /** Protected areas that are not specifically marine: Natura 2000 sites, national parks, Ramsar wetlands */
  protectedAreas: [126, 136, 166, 229, 278, 280, 281, 299, 301],
  /** Wrecks, lighthouses, diving spots, oil and gas fields */
  pointsOfInterest: [93, 94, 156, 195, 220, 346],
  /** Nations and dependent states */
  countries: [13, 21],
  /** Towns, cities, inhabited places and communes; the gazetteer does not tell whether they are on the coast */
  towns: [1, 9, 71, 196],
  /** Continents */
  continents: [6],
  /** Canals */
  canals: [54],
  /** Regions, provinces, counties, municipalities, villages and other administrative areas */
  administrativeAreas: [
    2, 3, 4, 5, 7, 8, 10, 11, 12, 14, 15, 17, 18, 23, 44, 49, 78, 95, 134, 137,
    143, 147, 148, 149, 150, 151, 152, 153, 154, 163, 164, 197, 202, 232, 236,
    249, 271, 288, 290, 297, 339, 340,
  ],
  /** Mountains, glaciers, volcanoes, cliffs, forests and other features of the land */
  landFeatures: [
    34, 35, 125, 132, 133, 138, 159, 168, 171, 173, 174, 175, 177, 181, 182,
    183, 184, 185, 187, 191, 208, 211, 213, 214, 217, 219, 234, 247, 263, 289,
    293, 311,
  ],
  /** Lakes, rivers, streams, wetlands */
  freshwater: [
    45, 46, 51, 135, 139, 204, 206, 209, 225, 231, 235, 250, 302, 307, 369,
  ],
  /** Bridges, dams, locks, dikes, stations and other man-made structures or areas */
  structures: [
    115, 119, 122, 129, 165, 179, 192, 215, 221, 223, 224, 226, 227, 230, 238,
    240, 242, 262, 292, 294, 303, 304, 308, 332, 338, 381, 420,
  ],
  /** Biogeographic divisions of the land and of fresh waters */
  landZonings: [239, 296, 347, 348, 349, 350, 351, 354, 384, 425, 441],
} as const;
