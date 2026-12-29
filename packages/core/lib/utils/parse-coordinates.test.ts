import { parseCoordinatesFromString } from "./parse-coordinates.js";

describe("parseCoordinatesFromString", () => {
  describe("decimal degrees", () => {
    it("reads a latitude then a longitude, with hemisphere letters", () => {
      expect(parseCoordinatesFromString("19.7418° N 155.8444° W")).toEqual([
        -155.8444, 19.7418,
      ]);
    });
    it("accepts the letters right after the values", () => {
      expect(parseCoordinatesFromString("19.7418°N 155.8444°W")).toEqual([
        -155.8444, 19.7418,
      ]);
    });
    it("accepts negative values", () => {
      expect(parseCoordinatesFromString("19.7418 -155.8444")).toEqual([
        -155.8444, 19.7418,
      ]);
      expect(parseCoordinatesFromString("-19.7418 -155.8444")).toEqual([
        -155.8444, -19.7418,
      ]);
    });
    it("uses north and east when there are no letters", () => {
      expect(parseCoordinatesFromString("19.7418° 155.8444°")).toEqual([
        155.8444, 19.7418,
      ]);
    });
    it("accepts values without the degree sign", () => {
      expect(parseCoordinatesFromString("19.7418 155.8444")).toEqual([
        155.8444, 19.7418,
      ]);
    });
    it("accepts a comma between the two values", () => {
      expect(parseCoordinatesFromString("19.7418, 155.8444")).toEqual([
        155.8444, 19.7418,
      ]);
    });
  });

  describe("degrees, minutes and seconds", () => {
    it("reads a latitude then a longitude", () => {
      const point = parseCoordinatesFromString(
        "19° 34' 12'' N, 155° 45' 27'' W",
      );
      expect(point?.[0]).toBeCloseTo(-155.7575, 6);
      expect(point?.[1]).toBeCloseTo(19.57, 6);
    });
  });

  describe("order of the values", () => {
    it("reads the longitude first when the letters say so", () => {
      expect(parseCoordinatesFromString("30W 15N")).toEqual([-30, 15]);
    });
  });

  describe("text without coordinates", () => {
    it("returns null", () => {
      expect(parseCoordinatesFromString("")).toBeNull();
      expect(parseCoordinatesFromString("Hawaii")).toBeNull();
      expect(parseCoordinatesFromString("19.7418")).toBeNull();
    });
    it("returns null when a value has both a sign and a letter", () => {
      // ambiguous: is "-155° E" 155° west, or a mistake?
      expect(parseCoordinatesFromString("19.7418° N -155.8444° E")).toBeNull();
      expect(parseCoordinatesFromString("19.7418° N -155.8444° W")).toBeNull();
    });
  });

  describe("invalid coordinates", () => {
    it("throws when the latitude is out of range", () => {
      expect(() => parseCoordinatesFromString("95 16")).toThrow();
    });
    it("throws when the longitude is out of range", () => {
      expect(() => parseCoordinatesFromString("19.7418 255.8444")).toThrow();
    });
  });
});
