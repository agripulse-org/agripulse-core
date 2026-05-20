package com.agripulse.api.service.impl;

import com.agripulse.api.service.SoilAnalysisFileParser;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class SoilAnalysisParserFactory {

    private final List<SoilAnalysisFileParser> parsers;

    public SoilAnalysisFileParser getParser(String filename) {
        return parsers.stream()
                .filter(p -> p.supports(filename))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No parser available for file: " + filename));
    }
}
