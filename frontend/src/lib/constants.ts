import type { ParseKeys } from "i18next";

export const MAP_INITIAL_CENTER: [number, number] = [41.6086, 21.7453];
export const MAP_INITIAL_ZOOM = 8;

// ==== Soil analysis ====
export const ANALYSIS_DEPTH_OPTIONS: {
  value: "DEPTH_0_5" | "DEPTH_5_15" | "DEPTH_15_30" | "DEPTH_30_60";
  label: string;
  descriptionKey: ParseKeys;
}[] = [
  { value: "DEPTH_0_5", label: "0–5 cm", descriptionKey: "soils.depth.DEPTH_0_5.description" },
  { value: "DEPTH_5_15", label: "5–15 cm", descriptionKey: "soils.depth.DEPTH_5_15.description" },
  {
    value: "DEPTH_15_30",
    label: "15–30 cm",
    descriptionKey: "soils.depth.DEPTH_15_30.description",
  },
  {
    value: "DEPTH_30_60",
    label: "30–60 cm",
    descriptionKey: "soils.depth.DEPTH_30_60.description",
  },
];

export const getSoilDepthLabel = (soilDepth: string): string => {
  return ANALYSIS_DEPTH_OPTIONS.find((o) => o.value === soilDepth)?.label ?? soilDepth;
};

export const SOIL_ANALYSIS_CSV_TEMPLATE =
  "soilDepth,ph,nitrogen,cec,organicCarbon,sandContent,siltContent,clayContent,bulkDensity,coarseFragments,plantAvailableWater\n" +
  "0-5,6.5,0.14,18.0,2.8,45.0,35.0,20.0,1.35,5.0,22.0\n";

// ==== Soil textures ====
export type SoilTextureMeta = {
  labelKey: ParseKeys;
};

export const SOIL_TEXTURE_MAP: Partial<Record<string, SoilTextureMeta>> = {
  sand: { labelKey: "soils.texture.sand" },
  loamy_sand: { labelKey: "soils.texture.loamy_sand" },
  sandy_loam: { labelKey: "soils.texture.sandy_loam" },
  loam: { labelKey: "soils.texture.loam" },
  silt_loam: { labelKey: "soils.texture.silt_loam" },
  silt: { labelKey: "soils.texture.silt" },
  sandy_clay_loam: { labelKey: "soils.texture.sandy_clay_loam" },
  clay_loam: { labelKey: "soils.texture.clay_loam" },
  silty_clay_loam: { labelKey: "soils.texture.silty_clay_loam" },
  sandy_clay: { labelKey: "soils.texture.sandy_clay" },
  silty_clay: { labelKey: "soils.texture.silty_clay" },
  clay: { labelKey: "soils.texture.clay" },
};

// ==== Crop types ====
export type CropTypeMeta = {
  nameKey: ParseKeys;
  descriptionKey: ParseKeys;
  imageUrl?: string;
};

export const CROP_TYPE_MAP = {
  wheat: {
    nameKey: "crops.wheat",
    descriptionKey: "crops.wheat.description",
    imageUrl: "/crops/wheat.webp",
  },
  barley: {
    nameKey: "crops.barley",
    descriptionKey: "crops.barley.description",
    imageUrl: "/crops/barley.webp",
  },
  rye: {
    nameKey: "crops.rye",
    descriptionKey: "crops.rye.description",
    imageUrl: "/crops/rye.webp",
  },
  oats: {
    nameKey: "crops.oats",
    descriptionKey: "crops.oats.description",
    imageUrl: "/crops/oats.webp",
  },
  corn: {
    nameKey: "crops.corn",
    descriptionKey: "crops.corn.description",
    imageUrl: "/crops/corn.webp",
  },
  rapeseed: {
    nameKey: "crops.rapeseed",
    descriptionKey: "crops.rapeseed.description",
    imageUrl: "/crops/Rapeseed.webp",
  },
  sunflower: {
    nameKey: "crops.sunflower",
    descriptionKey: "crops.sunflower.description",
    imageUrl: "/crops/sunflower.webp",
  },
  soybean: {
    nameKey: "crops.soybean",
    descriptionKey: "crops.soybean.description",
    imageUrl: "/crops/soybean.webp",
  },
  potato: {
    nameKey: "crops.potato",
    descriptionKey: "crops.potato.description",
    imageUrl: "/crops/potato.webp",
  },
  sugar_beet: {
    nameKey: "crops.sugarBeet",
    descriptionKey: "crops.sugarBeet.description",
    imageUrl: "/crops/sugar-beet.webp",
  },
  tomato: {
    nameKey: "crops.tomato",
    descriptionKey: "crops.tomato.description",
    imageUrl: "/crops/tomato.webp",
  },
  cherry: {
    nameKey: "crops.cherry",
    descriptionKey: "crops.cherry.description",
    imageUrl: "/crops/cherry.webp",
  },
  peach: {
    nameKey: "crops.peach",
    descriptionKey: "crops.peach.description",
    imageUrl: "/crops/peach.webp",
  },
} satisfies Record<string, CropTypeMeta>;

export type CropType = keyof typeof CROP_TYPE_MAP;

export type PlantCategory = "grain" | "oilseed" | "legume" | "root" | "vegetable" | "fruit-tree";

export const CROP_CATEGORY: Partial<Record<string, PlantCategory>> = {
  wheat: "grain",
  barley: "grain",
  rye: "grain",
  oats: "grain",
  corn: "grain",
  rapeseed: "oilseed",
  sunflower: "oilseed",
  soybean: "legume",
  potato: "root",
  sugar_beet: "root",
  tomato: "vegetable",
  cherry: "fruit-tree",
  peach: "fruit-tree",
};

export type CropSeasonVariant = {
  labelKey: string;
  planting?: number[];
  harvest?: number[];
  dormancy?: number[];
  flowering?: number[];
};

export const CROP_SEASON: Partial<Record<string, CropSeasonVariant[]>> = {
  wheat: [
    { labelKey: "cropInfo.season.winter", planting: [9, 10], harvest: [5, 6] },
    { labelKey: "cropInfo.season.spring", planting: [2, 3], harvest: [6, 7] },
  ],
  barley: [
    { labelKey: "cropInfo.season.winter", planting: [9, 10], harvest: [5, 6] },
    { labelKey: "cropInfo.season.spring", planting: [2, 3], harvest: [6, 7] },
  ],
  rye: [{ labelKey: "cropInfo.season.winter", planting: [8, 9], harvest: [5, 6] }],
  oats: [{ labelKey: "cropInfo.season.spring", planting: [2, 3], harvest: [6, 7] }],
  corn: [{ labelKey: "cropInfo.season.main", planting: [3, 4], harvest: [8, 9, 10] }],
  rapeseed: [
    { labelKey: "cropInfo.season.winter", planting: [7, 8], harvest: [6, 7] },
    { labelKey: "cropInfo.season.spring", planting: [3, 4], harvest: [6, 7] },
  ],
  sunflower: [{ labelKey: "cropInfo.season.main", planting: [3, 4], harvest: [8, 9] }],
  soybean: [{ labelKey: "cropInfo.season.main", planting: [4, 5], harvest: [9, 10] }],
  potato: [{ labelKey: "cropInfo.season.main", planting: [3, 4], harvest: [8, 9] }],
  sugar_beet: [{ labelKey: "cropInfo.season.main", planting: [2, 3], harvest: [9, 10] }],
  tomato: [{ labelKey: "cropInfo.season.main", planting: [3, 4], harvest: [6, 7, 8, 9] }],
  cherry: [
    { labelKey: "cropInfo.season.main", flowering: [3], harvest: [5, 6], dormancy: [0, 1, 10, 11] },
  ],
  peach: [
    {
      labelKey: "cropInfo.season.main",
      flowering: [2, 3],
      harvest: [6, 7, 8],
      dormancy: [0, 1, 2, 10, 11],
    },
  ],
};
