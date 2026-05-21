import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFormatters } from "@/hooks/useFormatters";
import { CROP_TYPE_MAP } from "@/lib/constants";
import type { CropType } from "@/lib/constants";
import type { AnalysisCropRecommendation } from "@/services/soil-analysis/models";
import { CropDetailPanel } from "./CropDetailPanel";

function scoreTextClass(score: number): string {
  if (score >= 70) return "text-primary";
  if (score >= 30) return "text-secondary";
  return "text-destructive";
}

function scoreColorClass(score: number): string {
  if (score >= 70) return "bg-linear-to-r from-primary to-chart-2";
  if (score >= 30) return "bg-secondary";
  return "bg-destructive";
}

interface AnalysisCropRecommendationCardProps {
  recommendation: AnalysisCropRecommendation;
  delay: number;
  imageFallback?: string;
}

export function AnalysisCropRecommendationCard({
  recommendation,
  delay,
  imageFallback = "🌱",
}: AnalysisCropRecommendationCardProps) {
  const { t } = useTranslation();
  const { percent } = useFormatters();
  const [expanded, setExpanded] = useState(false);

  const cropMeta = CROP_TYPE_MAP[recommendation.crop];
  const score = recommendation.confidencePercentage;

  return (
    <motion.div
      key={recommendation.crop}
      data-testid="recommendation-card"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="p-6"
    >
      {/* Header row */}
      <div
        className="flex items-center justify-between mb-3 cursor-pointer select-none"
        role="button"
        aria-expanded={expanded}
        tabIndex={0}
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded(!expanded);
          }
        }}
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex items-center justify-center shrink-0">
            {cropMeta?.imageUrl ? (
              <img
                src={cropMeta.imageUrl}
                alt={t(cropMeta.nameKey)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xl">{imageFallback}</span>
            )}
          </div>

          <div>
            <h3 className="text-lg">{cropMeta ? t(cropMeta.nameKey) : recommendation.crop}</h3>
            {cropMeta?.descriptionKey && (
              <p className="text-sm text-muted-foreground">{t(cropMeta.descriptionKey)}</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3 shrink-0 ml-4">
          <div className="text-right">
            <div className={`text-2xl mb-1 ${scoreTextClass(score)}`}>{percent(score)}</div>
            <p className="text-xs text-muted-foreground">{t("analysis.details.compatibility")}</p>
          </div>
          <div className="p-1.5 rounded-md hover:bg-muted transition-colors mt-1">
            <ChevronDown
              className={cn(
                "w-4 h-4 text-muted-foreground transition-transform duration-200",
                expanded && "rotate-180",
              )}
            />
          </div>
        </div>
      </div>

      {/* Score bar */}
      <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, delay }}
          className={`h-full ${scoreColorClass(score)} rounded-full`}
        />
      </div>

      {/* Expanded detail panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <CropDetailPanel cropSlug={recommendation.crop as CropType} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
