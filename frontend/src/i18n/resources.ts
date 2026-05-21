import en from "./locales/en/translation.json";
import mk from "./locales/mk/translation.json";
import enCrops from "./locales/en/crops.json";
import mkCrops from "./locales/mk/crops.json";

export const defaultNS = "translation";

export const resources = {
  en: {
    translation: en,
    crops: enCrops,
  },
  mk: {
    translation: mk,
    crops: mkCrops,
  },
} as const;

export type AppLanguage = keyof typeof resources;
