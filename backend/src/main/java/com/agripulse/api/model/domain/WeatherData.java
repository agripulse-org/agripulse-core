package com.agripulse.api.model.domain;

import com.agripulse.api.dto.soil_analysis.WeatherSlot;

import java.util.List;

public record WeatherData(
        double temperatureCelsius,
        Double temperatureMinCelsius,
        Double temperatureMaxCelsius,
        int humidity,
        double windSpeedMs,
        String description,
        Double rainLastHourMm,
        List<WeatherSlot> slots
) {}
