import { parseCoordinatesFromString } from "./parse-coordinates.js";

describe("parseCoordinatesFromString", () => {
  it.each([
    ["19.7418° N 155.8444° W", [-155.8444, 19.7418]],
    ["19.7418°N 155.8444°W", [-155.8444, 19.7418]],
    ["19.7418 -155.8444", [-155.8444, 19.7418]],
    ["-19.7418 -155.8444", [-155.8444, -19.7418]],
    ["19.7418° 155.8444°", [155.8444, 19.7418]],
    ["19.7418 155.8444", [155.8444, 19.7418]],
    ["19.7418, 155.8444", [155.8444, 19.7418]],
    ["19° 34' 12'' N, 155° 45' 27'' W", [-155.7575, 19.57]],
    ["30W 15N", [-30, 15]],
  ])("reads %j as [longitude, latitude]", (input, expected) => {
    expect(parseCoordinatesFromString(input)).toEqual(expected);
  });

  it.each([
    "",
    "Hawaii",
    "19.7418",
    // a sign and a hemisphere letter together are ambiguous
    "19.7418° N -155.8444° E",
    "19.7418° N -155.8444° W",
  ])("returns null for %j", (input) => {
    expect(parseCoordinatesFromString(input)).toBeNull();
  });

  it.each(["95 16", "19.7418 255.8444"])(
    "throws for %j, which is out of range",
    (input) => {
      expect(() => parseCoordinatesFromString(input)).toThrow();
    },
  );
});
