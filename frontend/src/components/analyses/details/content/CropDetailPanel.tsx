import { useTranslation } from "react-i18next";
import { Wheat, Droplets, Sprout, Leaf, TreeDeciduous, AlertTriangle } from "lucide-react";
import type { ParseKeys } from "i18next";
import { CROP_CATEGORY, CROP_SEASON } from "@/lib/constants";
import type { PlantCategory, CropSeasonVariant, CropType } from "@/lib/constants";

type TCropKey = ParseKeys<"crops">;

interface CropDetailPanelProps {
  cropSlug: CropType;
}

export function CropDetailPanel({ cropSlug }: CropDetailPanelProps) {
  const { t, i18n } = useTranslation("crops");

  const category = CROP_CATEGORY[cropSlug];
  const seasonVariants = CROP_SEASON[cropSlug];

  const introKey = `cropInfo.${cropSlug}.intro` satisfies TCropKey;
  const climateKey = `cropInfo.${cropSlug}.climate` satisfies TCropKey;
  const seasonKey = `cropInfo.${cropSlug}.season` satisfies TCropKey;
  const soilProfileKey = `cropInfo.${cropSlug}.soilProfile` satisfies TCropKey;
  const growingConditionsKey = `cropInfo.${cropSlug}.growingConditions` satisfies TCropKey;
  const insectKey = `cropDetails.${cropSlug}.insects` satisfies TCropKey;

  const insectContent = i18n.exists(insectKey, { ns: "crops" })
    ? t(insectKey as TCropKey)
    : t("cropDetails.noInsectData");

  return (
    <div className="mt-4 -mx-6 px-6 pb-5 pt-4 border-t border-primary/20 space-y-5">
      {i18n.exists(introKey, { ns: "crops" }) && (
        <p className="text-sm leading-relaxed text-foreground">{String(t(introKey))}</p>
      )}

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
        {category !== undefined && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted font-medium text-muted-foreground">
            {categoryIcon(category)}
            {t(`cropInfo.category.${category}` as ParseKeys<"crops">)}
          </span>
        )}
        {i18n.exists(climateKey, { ns: "crops" }) && (
          <>
            <span className="text-muted-foreground/50 select-none">·</span>
            <span>{String(t(climateKey))}</span>
          </>
        )}
        {i18n.exists(seasonKey, { ns: "crops" }) && (
          <>
            <span className="text-muted-foreground/50 select-none">·</span>
            <span>{String(t(seasonKey))}</span>
          </>
        )}
      </div>

      {i18n.exists(soilProfileKey, { ns: "crops" }) && (
        <div>
          <SectionLabel label={t("cropInfo.soilProfile")} />
          <p className="text-sm text-muted-foreground leading-relaxed">
            {String(t(soilProfileKey))}
          </p>
        </div>
      )}

      {i18n.exists(growingConditionsKey, { ns: "crops" }) && (
        <div>
          <SectionLabel label={t("cropInfo.growingConditions")} />
          <p className="text-sm text-muted-foreground leading-relaxed">
            {String(t(growingConditionsKey))}
          </p>
        </div>
      )}

      {seasonVariants !== undefined && seasonVariants.length > 0 && (
        <div>
          <SectionLabel label={t("cropInfo.growingSeason")} />
          <SeasonCalendar variants={seasonVariants} />
        </div>
      )}

      <div>
        <SectionLabel label={t("cropInfo.mainThreat")} />
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">{insectContent}</p>
        </div>
      </div>
    </div>
  );
}

function categoryIcon(category: PlantCategory): React.ReactNode {
  const cls = "w-3.5 h-3.5";
  switch (category) {
    case "grain":
      return <Wheat className={cls} />;
    case "oilseed":
      return <Droplets className={cls} />;
    case "legume":
      return <Sprout className={cls} />;
    case "root":
      return <Leaf className={cls} />;
    case "vegetable":
      return <Leaf className={cls} />;
    case "fruit-tree":
      return <TreeDeciduous className={cls} />;
  }
}

const MONTH_COUNT = 12;

function SeasonCalendar({ variants }: { variants: CropSeasonVariant[] }) {
  const { t } = useTranslation("crops");
  const months = t("cropInfo.monthsShort").split(",");

  return (
    <div className="space-y-2">
      <div
        className="grid gap-px"
        style={{ gridTemplateColumns: `5rem repeat(${MONTH_COUNT}, 1fr)` }}
      >
        <div />
        {months.map((m) => (
          <div key={m} className="text-center text-[10px] text-muted-foreground font-medium">
            {m}
          </div>
        ))}
      </div>

      {variants.map((v, vi) => (
        <div
          key={vi}
          className="grid gap-px items-center"
          style={{ gridTemplateColumns: `5rem repeat(${MONTH_COUNT}, 1fr)` }}
        >
          <div className="text-[10px] text-muted-foreground truncate pr-1">
            {t(v.labelKey as ParseKeys<"crops">)}
          </div>
          {Array.from({ length: MONTH_COUNT }, (_, i) => {
            const isPlanting = v.planting?.includes(i);
            const isHarvest = v.harvest?.includes(i);
            const isDormancy = v.dormancy?.includes(i);
            const isFlowering = v.flowering?.includes(i);

            let cellClass = "rounded-sm h-4 ";
            if (isPlanting) cellClass += "bg-primary";
            else if (isHarvest) cellClass += "bg-amber-500";
            else if (isFlowering) cellClass += "bg-chart-4";
            else if (isDormancy) cellClass += "bg-muted-foreground/30";
            else cellClass += "bg-muted/60";

            return <div key={i} className={cellClass} />;
          })}
        </div>
      ))}

      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
        {variants.some((v) => v.planting?.length) && (
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="inline-block w-3 h-3 rounded-sm bg-primary" />
            {t("cropInfo.planting")}
          </span>
        )}
        {variants.some((v) => v.harvest?.length) && (
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="inline-block w-3 h-3 rounded-sm bg-amber-500" />
            {t("cropInfo.harvest")}
          </span>
        )}
        {variants.some((v) => v.flowering?.length) && (
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="inline-block w-3 h-3 rounded-sm bg-chart-4" />
            {t("cropInfo.flowering")}
          </span>
        )}
        {variants.some((v) => v.dormancy?.length) && (
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className="inline-block w-3 h-3 rounded-sm bg-muted-foreground/30" />
            {t("cropInfo.dormancy")}
          </span>
        )}
      </div>
    </div>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
      {label}
    </p>
  );
}
