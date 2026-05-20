package com.agripulse.api.service.impl;

import com.agripulse.api.model.domain.SoilAnalysis;
import com.agripulse.api.model.domain.SoilProfile;
import com.agripulse.api.model.enums.SoilDepth;
import com.agripulse.api.model.exceptions.CsvRowLimitExceededException;
import com.agripulse.api.model.value.Concentration;
import com.agripulse.api.model.value.VolumetricWater;
import com.agripulse.api.service.SoilAnalysisFileParser;

import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class SoilAnalysisExcelParserImpl implements SoilAnalysisFileParser {

    @Override
    public boolean supports(String filename) {
        if (filename == null) return false;
        String lower = filename.toLowerCase();
        return lower.endsWith(".xlsx") || lower.endsWith(".xls");
    }

    private static final int MAX_ROWS = 10;

    private static final Map<String, SoilDepth> DEPTH_MAP = Map.of(
            "0-5", SoilDepth.DEPTH_0_5,
            "5-15", SoilDepth.DEPTH_5_15,
            "15-30", SoilDepth.DEPTH_15_30,
            "30-60", SoilDepth.DEPTH_30_60
    );

    @Override
    public List<SoilAnalysis> parse(MultipartFile file, SoilProfile soilProfile) {
        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);

            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                throw new RuntimeException("Excel file contains no header row");
            }

            Map<String, Integer> headers = new HashMap<>();
            for (Cell cell : headerRow) {
                headers.put(cell.getStringCellValue().trim(), cell.getColumnIndex());
            }

            List<SoilAnalysis> analyses = new ArrayList<>();

            for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;

                SoilAnalysis analysis = parseRow(row, headers, soilProfile);
                if (analysis == null) continue;

                analyses.add(analysis);

                if (analyses.size() > MAX_ROWS) {
                    throw new CsvRowLimitExceededException(MAX_ROWS);
                }
            }

            if (analyses.isEmpty()) {
                throw new RuntimeException("Excel file contains no valid data rows");
            }

            return analyses;

        } catch (CsvRowLimitExceededException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Excel file", e);
        }
    }

    private SoilAnalysis parseRow(Row row, Map<String, Integer> headers, SoilProfile soilProfile) {
        String depthStr = getCellString(row, headers, "soilDepth");
        SoilDepth soilDepth = DEPTH_MAP.get(depthStr);
        if (soilDepth == null) {
            return null;
        }

        SoilAnalysis analysis = new SoilAnalysis(soilProfile, soilDepth);
        analysis.setPh(getCellDouble(row, headers, "ph"));
        analysis.setNitrogen(new Concentration(getCellDouble(row, headers, "nitrogen")));
        analysis.setCec(getCellDouble(row, headers, "cec"));
        analysis.setOrganicCarbon(new Concentration(getCellDouble(row, headers, "organicCarbon")));
        analysis.setSandContent(new Concentration(getCellDouble(row, headers, "sandContent")));
        analysis.setSiltContent(new Concentration(getCellDouble(row, headers, "siltContent")));
        analysis.setClayContent(new Concentration(getCellDouble(row, headers, "clayContent")));
        analysis.setBulkDensity(getCellDouble(row, headers, "bulkDensity"));
        analysis.setCoarseFragments(new VolumetricWater(getCellDouble(row, headers, "coarseFragments")));
        analysis.setPlantAvailableWater(new VolumetricWater(getCellDouble(row, headers, "plantAvailableWater")));

        return analysis;
    }

    private String getCellString(Row row, Map<String, Integer> headers, String column) {
        Integer idx = headers.get(column);
        if (idx == null) return "";
        Cell cell = row.getCell(idx);
        if (cell == null) return "";
        return cell.getCellType() == CellType.STRING
                ? cell.getStringCellValue().trim()
                : "";
    }

    private double getCellDouble(Row row, Map<String, Integer> headers, String column) {
        Integer idx = headers.get(column);
        if (idx == null) return 0.0;
        Cell cell = row.getCell(idx);
        if (cell == null) return 0.0;
        return cell.getCellType() == CellType.NUMERIC
                ? cell.getNumericCellValue()
                : Double.parseDouble(cell.getStringCellValue().trim());
    }
}
