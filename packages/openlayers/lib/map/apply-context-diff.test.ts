import {
  computeMapContextDiff,
  MapContext,
  MapContextDiff,
  MapContextLayer,
} from "@geospatial-sdk/core";
import {
  SAMPLE_CONTEXT,
  SAMPLE_LAYER1,
  SAMPLE_LAYER2,
  SAMPLE_LAYER3,
  SAMPLE_LAYER4,
  SAMPLE_LAYER5,
} from "@geospatial-sdk/core/fixtures/map-context.fixtures.js";
import Map from "ol/Map.js";
import { createMapFromContext, getMapUpdatesPromise } from "./create-map.js";
import { applyContextDiffToMap } from "./apply-context-diff.js";
import { beforeEach } from "vitest";
import BaseLayer from "ol/layer/Base.js";
import { createLayer } from "./layer-creation.js";
import VectorLayer from "ol/layer/Vector.js";

async function assertEqualsToModel(layer: any, layerModel: MapContextLayer) {
  const reference = (await createLayer(layerModel, "EPSG:3857")) as any;
  expect(reference).toBeInstanceOf(layer.constructor);
  const refSource = reference.getSource() as any;
  const layerSource = layer.getSource() as any;
  expect(reference.getSource()).toBeInstanceOf(layer.getSource()?.constructor);
  if (typeof refSource?.getUrl === "function") {
    expect(layerSource?.getUrl).toBeTypeOf("function");
  } else if (typeof refSource?.getUrls !== "undefined") {
    expect(refSource?.getUrls()).toEqual(layerSource?.getUrls());
  } else if (typeof refSource?.getUrl !== "undefined") {
    expect(refSource?.getUrl()).toEqual(layerSource?.getUrl());
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
});

describe("applyContextDiffToMap", () => {
  let context: MapContext;
  let diff: MapContextDiff;
  let map: Map;
  let layersArray: BaseLayer[];

  beforeEach(() => {
    context = {
      ...SAMPLE_CONTEXT,
      layers: [SAMPLE_LAYER2, SAMPLE_LAYER1],
    };
    map = createMapFromContext(context);
  });

  describe("no change", () => {
    beforeEach(async () => {
      diff = {
        layersAdded: [],
        layersChanged: [],
        layersRemoved: [],
        layersReordered: [],
      };
      applyContextDiffToMap(map, diff);
      await getMapUpdatesPromise(map);
      layersArray = map.getLayers().getArray();
    });
    it("does not affect the map", async () => {
      expect(layersArray.length).toEqual(2);
      await assertEqualsToModel(layersArray[0], SAMPLE_LAYER2);
      await assertEqualsToModel(layersArray[1], SAMPLE_LAYER1);
    });
  });

  describe("layers added", () => {
    beforeEach(async () => {
      diff = {
        layersAdded: [
          {
            layer: SAMPLE_LAYER3,
            position: 0,
          },
          {
            layer: SAMPLE_LAYER4,
            position: 2,
          },
        ],
        layersChanged: [],
        layersRemoved: [],
        layersReordered: [],
      };
      applyContextDiffToMap(map, diff);
      await getMapUpdatesPromise(map);
      layersArray = map.getLayers().getArray();
    });
    it("adds the layers to the map", async () => {
      expect(layersArray.length).toEqual(4);
      await assertEqualsToModel(layersArray[0], SAMPLE_LAYER3);
      await assertEqualsToModel(layersArray[1], SAMPLE_LAYER2);
      await assertEqualsToModel(layersArray[2], SAMPLE_LAYER4);
      await assertEqualsToModel(layersArray[3], SAMPLE_LAYER1);
    });
  });

  describe("layers removed", () => {
    beforeEach(async () => {
      diff = {
        layersAdded: [],
        layersChanged: [],
        layersRemoved: [
          {
            layer: SAMPLE_LAYER2,
            position: 0,
          },
          {
            layer: SAMPLE_LAYER1,
            position: 1,
          },
        ],
        layersReordered: [],
      };
      applyContextDiffToMap(map, diff);
      await getMapUpdatesPromise(map);
    });
    it("deletes the layers", () => {
      expect(map.getLayers().getLength()).toEqual(0);
    });
  });

  describe("layers changed", () => {
    beforeEach(async () => {
      diff = {
        layersAdded: [],
        layersChanged: [
          {
            layer: {
              ...SAMPLE_LAYER2,
              url: "http://changed/",
            } as MapContextLayer,
            previousLayer: SAMPLE_LAYER2,
            position: 0,
          },
          {
            layer: {
              ...SAMPLE_LAYER1,
              url: "http://changed/",
              extras: {
                changed: true,
              },
            } as MapContextLayer,
            previousLayer: SAMPLE_LAYER1,
            position: 1,
          },
        ],
        layersRemoved: [],
        layersReordered: [],
      };
      applyContextDiffToMap(map, diff);
      await getMapUpdatesPromise(map);
      layersArray = map.getLayers().getArray();
    });
    it("modifies the layers accordingly", async () => {
      expect(layersArray.length).toEqual(2);
      await assertEqualsToModel(layersArray[0], diff.layersChanged[0].layer);
      await assertEqualsToModel(layersArray[1], diff.layersChanged[1].layer);
    });

    describe("layers changed (updatable properties only)", () => {
      let prevOlLayer: BaseLayer;
      let newOlLayer: BaseLayer;
      beforeEach(async () => {
        diff = {
          layersAdded: [],
          layersChanged: [
            {
              layer: {
                ...SAMPLE_LAYER1,
                attributions: "new attributions!",
              } as MapContextLayer,
              previousLayer: SAMPLE_LAYER1,
              position: 1,
            },
          ],
          layersRemoved: [],
          layersReordered: [],
        };
        prevOlLayer = map.getLayers().item(1);
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
        newOlLayer = map.getLayers().item(1);
      });
      it("modifies the layer without recreating it", () => {
        expect(prevOlLayer).toBe(newOlLayer);
        const newAttributions = (newOlLayer as any)
          .getSource()
          ?.getAttributions();
        expect(newAttributions()).toEqual(["new attributions!"]);
      });
    });
  });

  describe("reordering", () => {
    describe("three layers reordered", () => {
      beforeEach(async () => {
        context = {
          ...SAMPLE_CONTEXT,
          layers: [SAMPLE_LAYER1, SAMPLE_LAYER2, SAMPLE_LAYER3],
        };
        map = createMapFromContext(context);
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [
            {
              layer: SAMPLE_LAYER2,
              newPosition: 0,
              previousPosition: 1,
            },
            {
              layer: SAMPLE_LAYER1,
              newPosition: 1,
              previousPosition: 0,
            },
          ],
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
        layersArray = map.getLayers().getArray();
      });
      it("moves the layers accordingly", async () => {
        expect(layersArray.length).toEqual(3);
        await assertEqualsToModel(layersArray[0], SAMPLE_LAYER2);
        await assertEqualsToModel(layersArray[1], SAMPLE_LAYER1);
        await assertEqualsToModel(layersArray[2], SAMPLE_LAYER3);
      });
    });

    describe("four layers reordered", () => {
      beforeEach(async () => {
        context = {
          ...SAMPLE_CONTEXT,
          layers: [SAMPLE_LAYER1, SAMPLE_LAYER3, SAMPLE_LAYER4, SAMPLE_LAYER2],
        };
        map = createMapFromContext(context);
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [
            {
              layer: SAMPLE_LAYER4,
              newPosition: 0,
              previousPosition: 2,
            },
            {
              layer: SAMPLE_LAYER1,
              newPosition: 2,
              previousPosition: 0,
            },
          ],
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
        layersArray = map.getLayers().getArray();
      });
      it("moves the layers accordingly", async () => {
        expect(layersArray.length).toEqual(4);
        await assertEqualsToModel(layersArray[0], SAMPLE_LAYER4);
        await assertEqualsToModel(layersArray[1], SAMPLE_LAYER3);
        await assertEqualsToModel(layersArray[2], SAMPLE_LAYER1);
        await assertEqualsToModel(layersArray[3], SAMPLE_LAYER2);
      });
    });
  });

  describe("view change", () => {
    describe("set to default view", () => {
      beforeEach(async () => {
        map = createMapFromContext(SAMPLE_CONTEXT);
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: null,
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
      });
      it("set the view back to default", () => {
        const view = map.getView();
        expect(view.getCenter()).toEqual([0, 0]);
        expect(view.getZoom()).toEqual(0);
      });
    });

    describe("set to view with another projection", () => {
      beforeEach(async () => {
        map = createMapFromContext(SAMPLE_CONTEXT);
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: {
            center: [700000, 6600000, "EPSG:2154"],
            zoom: 4,
            projection: "EPSG:2154",
          },
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
      });
      it("recreates the view in the new projection", () => {
        const view = map.getView();
        expect(view.getProjection().getCode()).toBe("EPSG:2154");
        expect(view.getCenter()).toEqual([700000, 6600000]);
        expect(view.getZoom()).toEqual(4);
      });

      it("recreates GeoJSON and WFS layers while retaining projection-compatible layers", async () => {
        const geojsonLayer = SAMPLE_LAYER3;
        map = createMapFromContext({
          ...SAMPLE_CONTEXT,
          layers: [geojsonLayer, SAMPLE_LAYER4, SAMPLE_LAYER2],
        });
        await getMapUpdatesPromise(map);
        const [previousGeojson, previousWfs, compatibleLayer] = map
          .getLayers()
          .getArray();

        applyContextDiffToMap(map, {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: {
            center: [700000, 6600000, "EPSG:2154"],
            zoom: 4,
            projection: "EPSG:2154",
          },
        });
        await getMapUpdatesPromise(map);
        await vi.runAllTimersAsync();

        const [geojson, wfs, compatible] = map.getLayers().getArray();
        expect(geojson).not.toBe(previousGeojson);
        expect(wfs).not.toBe(previousWfs);
        expect(compatible).toBe(compatibleLayer);
        expect(
          (geojson as VectorLayer)
            .getSource()
            ?.getFeatures()[0]
            .getGeometry()
            ?.getCoordinates(),
        ).toEqual([625422.4046271729, 6767095.930771305]);
      });

      it("creates newly added vector layers in the projection changed by the same diff", async () => {
        map = createMapFromContext(SAMPLE_CONTEXT);
        const geojsonLayer = SAMPLE_LAYER3;

        applyContextDiffToMap(map, {
          layersAdded: [{ layer: geojsonLayer, position: 0 }],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: {
            center: [700000, 6600000, "EPSG:2154"],
            zoom: 4,
            projection: "EPSG:2154",
          },
        });
        await getMapUpdatesPromise(map);
        await vi.runAllTimersAsync();

        const layer = map.getLayers().item(0);
        expect(
          (layer as VectorLayer)
            .getSource()
            ?.getFeatures()[0]
            .getGeometry()
            ?.getCoordinates(),
        ).toEqual([625422.4046271729, 6767095.930771305]);
      });
    });

    describe("set to default view from view with another projection", () => {
      beforeEach(async () => {
        map = createMapFromContext({
          layers: [SAMPLE_LAYER3],
          view: {
            center: [123, 456],
            zoom: 10,
            projection: "EPSG:2154",
          },
        });
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: null,
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
        await vi.runAllTimersAsync();
      });
      it("recreates the view in the new projection", () => {
        const view = map.getView();
        expect(view.getProjection().getCode()).toBe("EPSG:3857");
        expect(view.getCenter()).toEqual([0, 0]);
        expect(view.getZoom()).toEqual(0);
      });
      it("recreates layers using the correct CRS", async () => {
        const [geojson] = map.getLayers().getArray();
        expect(
          (geojson as VectorLayer)
            .getSource()
            ?.getFeatures()[0]
            .getGeometry()
            ?.getCoordinates(),
        ).toEqual([222638.98158654716, 6106854.83488507]); // projected to web mercator
      });

      it("creates newly added vector layers in the projection changed by the same diff", async () => {
        map = createMapFromContext(SAMPLE_CONTEXT);
        const geojsonLayer = SAMPLE_LAYER3;

        applyContextDiffToMap(map, {
          layersAdded: [{ layer: geojsonLayer, position: 0 }],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: {
            center: [700000, 6600000, "EPSG:2154"],
            zoom: 4,
            projection: "EPSG:2154",
          },
        });
        await getMapUpdatesPromise(map);
        await vi.runAllTimersAsync();

        const layer = map.getLayers().item(0);
        expect(
          (layer as VectorLayer)
            .getSource()
            ?.getFeatures()[0]
            .getGeometry()
            ?.getCoordinates(),
        ).toEqual([625422.4046271729, 6767095.930771305]);
      });
    });

    describe("set to view with center", () => {
      beforeEach(async () => {
        map = createMapFromContext({
          ...SAMPLE_CONTEXT,
          view: {
            center: [0, 0],
            zoom: 3,
            projection: "EPSG:2154",
          },
        });
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: {
            center: [2, 48],
            zoom: 3,
          },
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
      });
      it("set the view to the given extent, transformed to the view projection", () => {
        const view = map.getView();
        expect(view.getCenter()).toEqual([
          625422.4046271729, 6767095.930771305,
        ]);
      });
    });

    describe("set to view with extent", () => {
      beforeEach(async () => {
        map = createMapFromContext(SAMPLE_CONTEXT);
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: {
            extent: [-10, -10, 20, 20],
          },
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
      });
      it("set the view to the given extent, transformed to the view projection", () => {
        const view = map.getView();
        expect(view.getCenter()).toEqual([
          556597.4539663679, 577070.4760648644,
        ]);
        expect(view.getZoom()).toEqual(2);
      });
    });

    describe("set to view with geometry", () => {
      beforeEach(async () => {
        map = createMapFromContext(SAMPLE_CONTEXT);
        diff = {
          layersAdded: [],
          layersChanged: [],
          layersRemoved: [],
          layersReordered: [],
          viewChanges: {
            geometry: {
              type: "LineString",
              coordinates: [
                [0, 0],
                [10, 10],
                [40, 10],
              ],
            },
          },
        };
        applyContextDiffToMap(map, diff);
        await getMapUpdatesPromise(map);
      });
      it("set the view to the given extent, transformed to the view projection", () => {
        const view = map.getView();
        expect(view.getCenter()).toEqual([
          2226389.8158654715, 559444.9874289795,
        ]);
        expect(view.getZoom()).toEqual(1);
      });
    });
  });

  describe("combined changes", () => {
    let changedLayer: MapContextLayer;
    beforeEach(async () => {
      changedLayer = { ...SAMPLE_LAYER3, extras: { prop: true } };
      context = {
        ...context,
        layers: [SAMPLE_LAYER1, SAMPLE_LAYER5, SAMPLE_LAYER3, SAMPLE_LAYER4],
      };
      map = createMapFromContext(context);
      diff = {
        layersAdded: [
          {
            layer: SAMPLE_LAYER2,
            position: 0,
          },
        ],
        layersChanged: [
          {
            layer: changedLayer,
            previousLayer: SAMPLE_LAYER3,
            position: 1,
          },
        ],
        layersRemoved: [
          {
            layer: SAMPLE_LAYER1,
            position: 0,
          },
          {
            layer: SAMPLE_LAYER4,
            position: 3,
          },
        ],
        layersReordered: [
          {
            layer: changedLayer,
            newPosition: 1,
            previousPosition: 2,
          },
          {
            layer: SAMPLE_LAYER5,
            newPosition: 2,
            previousPosition: 1,
          },
        ],
      };
      applyContextDiffToMap(map, diff);
      await getMapUpdatesPromise(map);
      layersArray = map.getLayers().getArray();
    });
    it("applies all changes", async () => {
      expect(layersArray.length).toEqual(3);
      await assertEqualsToModel(layersArray[0], SAMPLE_LAYER2);
      await assertEqualsToModel(layersArray[1], changedLayer);
      await assertEqualsToModel(layersArray[2], SAMPLE_LAYER5);
    });
  });

  describe("combined changes (2)", () => {
    beforeEach(async () => {
      context = {
        ...context,
        layers: [SAMPLE_LAYER1, SAMPLE_LAYER5, SAMPLE_LAYER3, SAMPLE_LAYER4],
      };
      const newContext = {
        ...context,
        layers: [SAMPLE_LAYER3, SAMPLE_LAYER1],
      };
      map = createMapFromContext(context);
      applyContextDiffToMap(map, computeMapContextDiff(newContext, context));
      await getMapUpdatesPromise(map);
      layersArray = map.getLayers().getArray();
    });
    it("applies all changes", async () => {
      expect(layersArray.length).toEqual(2);
      await assertEqualsToModel(layersArray[0], SAMPLE_LAYER3);
      await assertEqualsToModel(layersArray[1], SAMPLE_LAYER1);
    });
  });

  describe("multiple sequential changes", () => {
    beforeEach(() => {
      context = {
        ...SAMPLE_CONTEXT,
        layers: [SAMPLE_LAYER1, SAMPLE_LAYER2, SAMPLE_LAYER3],
      };
      map = createMapFromContext(context);
    });

    it("applies three successive diffs in order without awaiting between them", async () => {
      // Diff 1: remove LAYER1, add LAYER4 at end
      const context1: MapContext = {
        ...SAMPLE_CONTEXT,
        layers: [SAMPLE_LAYER2, SAMPLE_LAYER3, SAMPLE_LAYER4],
      };
      // Diff 2: add LAYER5 at position 0
      const context2: MapContext = {
        ...SAMPLE_CONTEXT,
        layers: [SAMPLE_LAYER5, SAMPLE_LAYER2, SAMPLE_LAYER3, SAMPLE_LAYER4],
      };
      // Diff 3: reorder LAYER4 to front, remove LAYER3
      const context3: MapContext = {
        ...SAMPLE_CONTEXT,
        layers: [SAMPLE_LAYER4, SAMPLE_LAYER5, SAMPLE_LAYER2],
      };

      applyContextDiffToMap(map, computeMapContextDiff(context1, context));
      applyContextDiffToMap(map, computeMapContextDiff(context2, context1));
      applyContextDiffToMap(map, computeMapContextDiff(context3, context2));
      await getMapUpdatesPromise(map);

      layersArray = map.getLayers().getArray();
      expect(layersArray.length).toEqual(3);
      await assertEqualsToModel(layersArray[0], SAMPLE_LAYER4);
      await assertEqualsToModel(layersArray[1], SAMPLE_LAYER5);
      await assertEqualsToModel(layersArray[2], SAMPLE_LAYER2);
    });
  });
});
