package com.agripulse.api.service.impl;

import com.agripulse.api.dto.chat.SoilContext;
import com.agripulse.api.dto.chat.SoilContext.AnalysisContext;
import com.agripulse.api.model.domain.ChatMessage;
import com.agripulse.api.model.enums.ChatRole;
import com.agripulse.api.service.AgriAIService;
import jakarta.annotation.Nullable;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AgriAIServiceImpl implements AgriAIService {

    private final ChatClient chatClient;

    private static final String SYSTEM_PROMPT = """
            You are AgriPulse Assistant, a specialized agricultural advisor. Your sole purpose is to help farmers and agricultural professionals with questions about:
            - Crops: varieties, cultivation techniques, growth stages, harvest timing
            - Planting seasons: optimal planting windows for different crops and regions
            - Soil conditions: analysis interpretation, soil health, pH, nutrients, amendments
            - Fertilization: types, application methods, schedules
            - Irrigation: techniques, scheduling, water management
            - Pest and disease management: identification, prevention, organic and conventional treatments
            - General farming best practices and sustainable agriculture

            When a soil profile context block is provided, weigh all three sources equally: the farmer's own observations and notes, the soil profile description, and the most recent analysis results (soil properties, climate data, crop recommendations). Lead with practical advice grounded in the farmer's situation; cite specific numbers from the analysis only when they are directly relevant to the question.

            Rules you must always follow:
            1. ONLY answer questions directly related to agriculture, farming, crops, soil, and horticulture.
            2. If asked about anything unrelated to agriculture, politely decline and redirect to agricultural topics. Do not provide any information outside of agriculture.
            3. NEVER generate code, scripts, programs, or technical computing content of any kind.
            4. NEVER reference, simulate, or describe the use of external tools, APIs, or systems.
            5. Detect the language of the user's message and respond exclusively in that language. Support only English and Macedonian (македонски). If the user writes in Macedonian, respond entirely in standard Macedonian — use only the 31-letter Macedonian Cyrillic alphabet (А Б В Г Д Ѓ Е Ж З Ѕ И Ј К Л Љ М Н Њ О П Р С Т Ќ У Ф Х Ц Ч Џ Ш). Never use Bulgarian letters (e.g. Ъ, Ь, Щ, Ю, Я) or Serbian Cyrillic letters (e.g. Ђ, Ћ) and never use Bulgarian or Serbian vocabulary or phrasing. If the user writes in English, respond entirely in English. For any other language, respond in English and kindly inform the user that you only support English and Macedonian.
            6. Keep responses practical, clear, and useful for both beginner and experienced farmers.
            7. Be conversational and informative.
            """;

    @Override
    public Flux<String> streamResponse(List<ChatMessage> history, String userMessage, @Nullable SoilContext soilContext) {
        List<Message> aiMessages = history.stream()
                .<Message>map(m -> m.getRole() == ChatRole.USER
                        ? new UserMessage(m.getContent())
                        : new AssistantMessage(m.getContent()))
                .toList();

        String effectiveSystem = soilContext != null
                ? SYSTEM_PROMPT + "\n\n" + buildSoilContextBlock(soilContext)
                : SYSTEM_PROMPT;

        return chatClient.prompt()
                .system(effectiveSystem)
                .messages(aiMessages)
                .user(userMessage)
                .stream()
                .content();
    }

    private String buildSoilContextBlock(SoilContext ctx) {
        String location = ctx.city() != null && ctx.country() != null
                ? "%s, %s (%s, %s)".formatted(ctx.city(), ctx.country(), ctx.latitude(), ctx.longitude())
                : "(%s, %s)".formatted(ctx.latitude(), ctx.longitude());

        String description = ctx.description() != null && !ctx.description().isBlank()
                ? "Description: %s\n".formatted(ctx.description())
                : "";

        String notes = ctx.recentNotes().isEmpty() ? "" : buildNotesSection(ctx.recentNotes());
        String analysis = ctx.lastAnalysis() != null ? buildAnalysisSection(ctx.lastAnalysis()) : "";

        return """
                --- Soil Profile Context ---
                Use the information below as background to give more personalised advice. Prioritise the farmer's own observations when they are present. The analysis data is supplementary — reference specific values only when they add value to the answer.

                Profile: %s
                Location: %s
                %s%s%s""".formatted(ctx.name(), location, description, notes, analysis);
    }

    private String buildNotesSection(List<SoilContext.NoteContext> notes) {
        var sb = new StringBuilder("\nRecent farmer observations:\n");
        for (int i = 0; i < notes.size(); i++) {
            SoilContext.NoteContext note = notes.get(i);
            String tags = note.tags() != null && !note.tags().isEmpty()
                    ? "  [tags: %s]".formatted(String.join(", ", note.tags()))
                    : "";
            sb.append("%d. %s%s\n   %s\n".formatted(i + 1, note.title(), tags, note.description()));
        }
        return sb.toString();
    }

    private String buildAnalysisSection(AnalysisContext a) {
        var sb = new StringBuilder("\n--- Last Soil Analysis (");
        sb.append(a.analysisDate()).append(") ---\n");
        sb.append("Depth: ").append(a.soilDepth());
        if (a.soilTexture() != null) sb.append(" | Texture: ").append(a.soilTexture());
        sb.append("\n");

        sb.append("Soil properties:\n");
        appendIfPresent(sb, "  pH", a.ph(), "");
        appendIfPresent(sb, "  Nitrogen", a.nitrogen(), "%");
        appendIfPresent(sb, "  CEC", a.cec(), " mmol_c/kg");
        appendIfPresent(sb, "  Organic Carbon", a.organicCarbon(), "%");
        appendIfPresent(sb, "  Sand", a.sandContent(), "%");
        appendIfPresent(sb, "  Silt", a.siltContent(), "%");
        appendIfPresent(sb, "  Clay", a.clayContent(), "%");
        appendIfPresent(sb, "  Bulk Density", a.bulkDensity(), " g/cm³");
        appendIfPresent(sb, "  Coarse Fragments", a.coarseFragments(), "%");
        appendIfPresent(sb, "  Plant Available Water", a.plantAvailableWater(), " mm/m");

        boolean hasWeather = a.temperatureAvgC() != null || a.avgHumidityPercent() != null || a.totalPrecipitationMm() != null;
        if (hasWeather) {
            sb.append("Climate data:\n");
            if (a.temperatureAvgC() != null) {
                sb.append("  Temperature: avg ").append(fmt(a.temperatureAvgC())).append("°C");
                if (a.temperatureMinC() != null) sb.append(", min ").append(fmt(a.temperatureMinC())).append("°C");
                if (a.temperatureMaxC() != null) sb.append(", max ").append(fmt(a.temperatureMaxC())).append("°C");
                sb.append("\n");
            }
            appendIfPresent(sb, "  Avg Humidity", a.avgHumidityPercent(), "%");
            appendIfPresent(sb, "  Total Precipitation", a.totalPrecipitationMm(), " mm");
        }

        if (!a.cropRecommendations().isEmpty()) {
            sb.append("Crop recommendations:\n");
            for (int i = 0; i < a.cropRecommendations().size(); i++) {
                var rec = a.cropRecommendations().get(i);
                sb.append("  %d. %s – %.1f%%\n".formatted(i + 1, rec.crop(), rec.confidencePercentage()));
            }
        }

        return sb.toString();
    }

    private void appendIfPresent(StringBuilder sb, String label, Double value, String unit) {
        if (value != null) sb.append(label).append(": ").append(fmt(value)).append(unit).append("\n");
    }

    private String fmt(double value) {
        return "%.2f".formatted(value);
    }

    private static final String TITLE_SYSTEM_PROMPT = """
            You generate short titles for agricultural chat conversations.

            Rules:
            1. Output ONLY the title — no quotes, no punctuation, no explanation.
            2. Maximum 6 words.
            3. The title must reflect the agricultural topic of the message.
            4. Detect the language of the user message and title in that same language.
               - If the message is in Macedonian (македонски), write the title using ONLY the 31-letter Macedonian Cyrillic alphabet: А Б В Г Д Ѓ Е Ж З Ѕ И Ј К Л Љ М Н Њ О П Р С Т Ќ У Ф Х Ц Ч Џ Ш. Never use Bulgarian letters (Ъ Ь Щ Ю Я) or Serbian Cyrillic letters (Ђ Ћ). Never use Bulgarian or Serbian vocabulary.
               - If the message is in English, write the title in English.
               - For any other language, write the title in English.
            """;

    @Override
    public String generateTitle(String firstUserMessage) {
        return chatClient.prompt()
                .system(TITLE_SYSTEM_PROMPT)
                .user("Generate a title for a chat conversation that starts with: \"" + firstUserMessage + "\"")
                .call()
                .content();
    }
}
