/**
 * @group Utils
 * @packageDocumentation
 */

export * from "./url.js";
export * from "./freeze.js";
export * from "./hash.js";
export {
  getCrs,
  setCrs,
  transform,
  toGeographic,
  equals,
  extend,
} from "./coordinates.js";
export { computeMapContextDiff } from "./map-context-diff.js";
export {
  getLayerPosition,
  getLayerPositionInContext,
  addLayerToContext,
  removeLayerFromContext,
  replaceLayerInContext,
  changeLayerPositionInContext,
  updateLayerInContext,
} from "./map-context.js";
export { updateLayer } from "./map-context-layer.js";
export { createViewFromLayer } from "./view.js";
export * from "./style.js";
export {
  getExtentFromGeojson,
  getExtentFromGeometry,
  readLayerData,
} from "./geojson.js";
export { ensureContextCrsReady, ensureDiffCrsReady } from "./crs.js";
export { parseCoordinatesFromString } from "./parse-coordinates.js";
