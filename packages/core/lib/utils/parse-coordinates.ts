import { Coordinate } from "../model/map-context.js";

type Axis = "lat" | "lng";

/**
 * One coordinate as written: its value in decimal degrees, and its axis when
 * a hemisphere letter (N/S: latitude, E/W: longitude) tells which one it is.
 */
type ParsedCoordinate = {
  value: number;
  axis: Axis | null;
};

const NUMBER = String.raw`\d+(?:\.\d+)?`;
// "−" is the Unicode minus sign, found in copy-pasted text
const SIGN = "[-+−]";
const DEGREE = "[°º]";
const MINUTE = "['′’]";
const SECOND = `(?:''|["″”])`;
const HEMISPHERE = "[NSEWnsew]";

/**
 * One coordinate, decimal (-1.6439) or degrees-minutes-seconds (1°38'38.10"W,
 * 44°42'N, 1°38W). Seconds need the minute symbol before them: without it,
 * "1°38 44" would be ambiguous with two coordinates separated by a space.
 * Capture groups: sign, degrees, minutes, seconds, hemisphere.
 */
const COORDINATE =
  `(${SIGN}?)(${NUMBER})` +
  String.raw`(?:\s*${DEGREE}` +
  String.raw`(?:\s*(${NUMBER})` +
  String.raw`(?:\s*${MINUTE}(?:\s*(${NUMBER})(?:\s*${SECOND})?)?)?` +
  ")?" +
  ")?" +
  String.raw`(?:\s*(${HEMISPHERE})(?!\p{L}))?`;

/**
 * Between the two coordinates: whitespace, or any run of characters that
 * can't belong to a coordinate (",", ";", "•", "/"...), with or without
 * spaces around. Can be empty before a sign ("1.5-2.5"). Never ".", digits,
 * signs or degree/minute/second symbols, so "44.7" isn't read as 44 and 7.
 */
const SEPARATOR = String.raw`(?:\s*[^\s\p{L}\p{N}.+\-−°º'′’"″”]+\s*|\s+|(?=[+\-−]))`;

const COORDINATE_PAIR = new RegExp(
  String.raw`^\s*${COORDINATE}${SEPARATOR}${COORDINATE}\s*$`,
  "u",
);

/** Groups of one COORDINATE match → value and axis, or null if invalid */
function toCoordinate(groups: (string | undefined)[]): ParsedCoordinate | null {
  const [sign, degreesText, minutesText, secondsText, hemisphereText] = groups;
  if (degreesText === undefined) return null;

  // Decimal degrees with minutes (44.5°30') make no sense
  if (minutesText !== undefined && degreesText.includes(".")) return null;

  const minutes =
    minutesText === undefined ? 0 : Number.parseFloat(minutesText);
  const seconds =
    secondsText === undefined ? 0 : Number.parseFloat(secondsText);
  if (minutes >= 60 || seconds >= 60) return null;

  const hemisphere = hemisphereText?.toUpperCase();
  // A sign and a hemisphere letter both give the direction: "-44°N" is ambiguous
  if (sign && hemisphere) return null;

  const magnitude =
    Number.parseFloat(degreesText) + minutes / 60 + seconds / 3600;
  const isNegative =
    sign === "-" || sign === "−" || hemisphere === "S" || hemisphere === "W";

  let axis: Axis | null = null;
  if (hemisphere === "N" || hemisphere === "S") axis = "lat";
  if (hemisphere === "E" || hemisphere === "W") axis = "lng";

  return { value: isNegative ? -magnitude : magnitude, axis };
}

/**
 * Reads geographic coordinates typed by a user, latitude first: decimal
 * degrees (`19.7418° N 155.8444° W`, `19.7418, -155.8444`) or degrees,
 * minutes and seconds (`19° 34' 12'' N, 155° 45' 27'' W`). The longitude can
 * come first when N/S/E/W letters tell which value is which (`30W 15N`).
 * @returns the point as [longitude, latitude], or null when no coordinates
 * are recognized in the text
 * @throws if coordinates are recognized but out of range
 */
export function parseCoordinatesFromString(input: string): Coordinate | null {
  const match = input.match(COORDINATE_PAIR);
  if (!match) return null;

  const first = toCoordinate(match.slice(1, 6));
  const second = toCoordinate(match.slice(6, 11));
  if (!first || !second) return null;
  // two latitudes or two longitudes are not a position
  if (first.axis !== null && first.axis === second.axis) return null;

  // latitude first, unless the letters say otherwise
  const isLongitudeFirst = first.axis === "lng" || second.axis === "lat";
  const latitude = isLongitudeFirst ? second.value : first.value;
  const longitude = isLongitudeFirst ? first.value : second.value;

  if (Math.abs(latitude) > 90) {
    throw new Error(`Invalid latitude: ${latitude} is not between -90 and 90`);
  }
  if (Math.abs(longitude) > 180) {
    throw new Error(
      `Invalid longitude: ${longitude} is not between -180 and 180`,
    );
  }
  return [longitude, latitude];
}
