package com.agripulse.api.dto.soil_analysis;

public record WeatherSlot(
        long timestamp,
        Double tempAvg,
        Double tempMin,
        Double tempMax,
        Integer humidity,
        Double precipitationMm
) {}
