package com.agripulse.api.service;

import com.agripulse.api.model.domain.SoilAnalysis;
import com.agripulse.api.model.domain.SoilProfile;

import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface SoilAnalysisFileParser {
    boolean supports(String filename);
    List<SoilAnalysis> parse(MultipartFile file, SoilProfile soilProfile);
}
