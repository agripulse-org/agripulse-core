package com.agripulse.api.model.view;

import com.agripulse.api.dto.soil_analysis.CropRecommendationResult;
import com.agripulse.api.dto.soil_analysis.WeatherSlot;
import com.agripulse.api.model.domain.SoilAnalysis;
import com.agripulse.api.model.domain.SoilProfile;
import com.agripulse.api.model.enums.CropType;
import com.agripulse.api.model.enums.SoilTexture;
import com.agripulse.api.model.value.Concentration;
import com.agripulse.api.model.value.VolumetricWater;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public record SoilAnalysisReportModel(
        LocalDateTime analyzedAt,
        String profileName,
        Double latitude,
        Double longitude,
        String city,
        String country,
        String depthLayer,
        String soilTextureName,

        Double ph,
        Double nitrogen,
        Double organicCarbon,
        Double bulkDensity,
        Double cec,

        Double sandContent,
        Double siltContent,
        Double clayContent,
        Double coarseFragments,
        Double plantAvailableWater,

        Double temperatureAvgC,
        Double temperatureMinC,
        Double temperatureMaxC,
        Double avgHumidityPercent,
        Double totalPrecipitationMm,

        List<WeatherSlot> weatherSlots,
        List<ReportCropRecommendation> recommendations
) {
    public static SoilAnalysisReportModel from(SoilAnalysis analysis) {
        SoilProfile profile = analysis.getSoilProfile();

        String textureName = analysis.getSoilTexture() != null
                ? TEXTURE_NAMES_MK.get(analysis.getSoilTexture())
                : null;

        List<ReportCropRecommendation> recommendations = analysis.getCropRecommendations() == null
                ? List.of()
                : analysis.getCropRecommendations().stream()
                        .filter(r -> r.recommendationScore() >= 0.01)
                        .map(ReportCropRecommendation::from)
                        .toList();

        return new SoilAnalysisReportModel(
                analysis.getCreatedAt(),
                profile.getName(),
                profile.getLatitude(),
                profile.getLongitude(),
                profile.getCity(),
                profile.getCountry(),
                analysis.getSoilDepth().getLabel(),
                textureName,

                analysis.getPh(),
                Concentration.valueOf(analysis.getNitrogen()),
                Concentration.valueOf(analysis.getOrganicCarbon()),
                analysis.getBulkDensity(),
                analysis.getCec(),

                Concentration.valueOf(analysis.getSandContent()),
                Concentration.valueOf(analysis.getSiltContent()),
                Concentration.valueOf(analysis.getClayContent()),
                VolumetricWater.valueOf(analysis.getCoarseFragments()),
                VolumetricWater.valueOf(analysis.getPlantAvailableWater()),

                analysis.getTemperatureAvgC(),
                analysis.getTemperatureMinC(),
                analysis.getTemperatureMaxC(),
                analysis.getAvgHumidityPercent(),
                analysis.getTotalPrecipitationMm(),

                analysis.getWeatherSlots(),
                recommendations
        );
    }

    public record ReportCropRecommendation(String cropName, double compatibilityScore) {
        public static ReportCropRecommendation from(CropRecommendationResult r) {
            return new ReportCropRecommendation(
                    CROP_NAMES_MK.getOrDefault(r.crop(), r.crop().getValue()),
                    r.recommendationScore() * 100.0
            );
        }
    }

    private static final Map<SoilTexture, String> TEXTURE_NAMES_MK = Map.ofEntries(
            Map.entry(SoilTexture.SAND, "Песок"),
            Map.entry(SoilTexture.LOAMY_SAND, "Иловест песок"),
            Map.entry(SoilTexture.SANDY_LOAM, "Песочна иловица"),
            Map.entry(SoilTexture.LOAM, "Иловица"),
            Map.entry(SoilTexture.SILT_LOAM, "Тињеста иловица"),
            Map.entry(SoilTexture.SILT, "Тиња"),
            Map.entry(SoilTexture.SANDY_CLAY_LOAM, "Песочно-глинеста иловица"),
            Map.entry(SoilTexture.CLAY_LOAM, "Глинеста иловица"),
            Map.entry(SoilTexture.SILTY_CLAY_LOAM, "Тињесто-глинеста иловица"),
            Map.entry(SoilTexture.SANDY_CLAY, "Песочна глина"),
            Map.entry(SoilTexture.SILTY_CLAY, "Тињеста глина"),
            Map.entry(SoilTexture.CLAY, "Глина")
    );

    private static final Map<CropType, String> CROP_NAMES_MK = Map.ofEntries(
            Map.entry(CropType.WHEAT, "Пченица"),
            Map.entry(CropType.BARLEY, "Јачмен"),
            Map.entry(CropType.RYE, "Рж"),
            Map.entry(CropType.OATS, "Овес"),
            Map.entry(CropType.CORN, "Пченка"),
            Map.entry(CropType.RAPESEED, "Репка"),
            Map.entry(CropType.SUNFLOWER, "Сончоглед"),
            Map.entry(CropType.SOYBEAN, "Соја"),
            Map.entry(CropType.POTATO, "Компир"),
            Map.entry(CropType.SUGAR_BEET, "Шеќерна репа"),
            Map.entry(CropType.TOMATO, "Домат"),
            Map.entry(CropType.CHERRY, "Цреша"),
            Map.entry(CropType.PEACH, "Праска")
    );
}
