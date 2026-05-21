package com.agripulse.api.dto.chat;

import com.agripulse.api.model.domain.SoilAnalysis;
import com.agripulse.api.model.domain.SoilNote;
import com.agripulse.api.model.domain.SoilProfile;
import com.agripulse.api.model.value.Concentration;
import com.agripulse.api.model.value.VolumetricWater;
import jakarta.annotation.Nullable;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

public record SoilContext(
        String name,
        String description,
        String city,
        String country,
        Double latitude,
        Double longitude,
        List<NoteContext> recentNotes,
        @Nullable AnalysisContext lastAnalysis
) {
    public record NoteContext(String title, String description, Set<String> tags) {
        public static NoteContext from(SoilNote note) {
            return new NoteContext(note.getTitle(), note.getDescription(), note.getTags());
        }
    }

    public record AnalysisContext(
            LocalDate analysisDate,
            String soilDepth,
            String soilTexture,
            Double ph,
            Double nitrogen,
            Double cec,
            Double organicCarbon,
            Double sandContent,
            Double siltContent,
            Double clayContent,
            Double bulkDensity,
            Double coarseFragments,
            Double plantAvailableWater,
            Double temperatureAvgC,
            Double temperatureMinC,
            Double temperatureMaxC,
            Double avgHumidityPercent,
            Double totalPrecipitationMm,
            List<CropRecommendationContext> cropRecommendations
    ) {
        public record CropRecommendationContext(String crop, double confidencePercentage) {}

        public static AnalysisContext from(SoilAnalysis a) {
            List<CropRecommendationContext> recs = a.getCropRecommendations() == null ? List.of() :
                    a.getCropRecommendations().stream()
                            .map(r -> new CropRecommendationContext(r.crop().getValue(), r.recommendationScore() * 100.0))
                            .toList();
                            
            return new AnalysisContext(
                    a.getCreatedAt().toLocalDate(),
                    a.getSoilDepth().getLabel(),
                    a.getSoilTexture() != null ? a.getSoilTexture().getValue() : null,
                    a.getPh(),
                    Concentration.valueOf(a.getNitrogen()),
                    a.getCec(),
                    Concentration.valueOf(a.getOrganicCarbon()),
                    Concentration.valueOf(a.getSandContent()),
                    Concentration.valueOf(a.getSiltContent()),
                    Concentration.valueOf(a.getClayContent()),
                    a.getBulkDensity(),
                    VolumetricWater.valueOf(a.getCoarseFragments()),
                    VolumetricWater.valueOf(a.getPlantAvailableWater()),
                    a.getTemperatureAvgC(),
                    a.getTemperatureMinC(),
                    a.getTemperatureMaxC(),
                    a.getAvgHumidityPercent(),
                    a.getTotalPrecipitationMm(),
                    recs
            );
        }
    }

    public static SoilContext from(SoilProfile profile, List<SoilNote> notes, @Nullable SoilAnalysis lastAnalysis) {
        List<NoteContext> noteContexts = notes.stream()
                .map(NoteContext::from)
                .toList();
        AnalysisContext analysisContext = lastAnalysis != null ? AnalysisContext.from(lastAnalysis) : null;
        return new SoilContext(
                profile.getName(),
                profile.getDescription(),
                profile.getCity(),
                profile.getCountry(),
                profile.getLatitude(),
                profile.getLongitude(),
                noteContexts,
                analysisContext
        );
    }
}
