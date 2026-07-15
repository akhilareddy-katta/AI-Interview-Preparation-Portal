package com.interviewprep.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;

@Service
public class AIService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${ai.provider.api-key}")
    private String apiKey;

    @Value("${ai.provider.model}")
    private String model;

    public AIService(@Value("${ai.provider.base-url}") String baseUrl) {
        this.webClient = WebClient.builder().baseUrl(baseUrl).build();
    }

    public List<String> generateQuestions(String domain, String interviewType, String experienceLevel, int count) {
        String prompt = String.format("""
                You are an expert technical interviewer. Generate %d %s interview questions
                for a %s candidate applying for a %s role.
                Return ONLY a JSON array of plain question strings, no numbering, no markdown, no extra text.
                Example: ["Question 1?", "Question 2?"]
                """, count, interviewType, experienceLevel, domain);

        String raw = callGemini(prompt);
        return parseJsonArray(raw, count);
    }

    public AIFeedbackResult evaluateAnswer(String question, String answer, String domain) {
        String prompt = String.format("""
                You are an expert interviewer evaluating a candidate's answer for a %s role.
                Question: "%s"
                Candidate's answer: "%s"

                Evaluate the answer and respond ONLY with a JSON object in this exact format,
                no markdown, no extra text:
                {"score": <integer 0-10>, "feedback": "<2-3 sentences of constructive feedback>", "improvement": "<1-2 sentences on how to improve>"}
                """, domain, question, answer);

        String raw = callGemini(prompt);
        return parseFeedback(raw);
    }

    private String callGemini(String userPrompt) {
        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", userPrompt)))
                )
        );

        String uri = String.format("/models/%s:generateContent?key=%s", model, apiKey);

        JsonNode response = webClient.post()
                .uri(uri)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();

        if (response == null) return "";
        return response.at("/candidates/0/content/parts/0/text").asText("");
    }

    private List<String> parseJsonArray(String raw, int fallbackCount) {
        try {
            String cleaned = stripCodeFences(raw);
            List<String> questions = new ArrayList<>();
            JsonNode arr = objectMapper.readTree(cleaned);
            arr.forEach(node -> questions.add(node.asText()));
            return questions;
        } catch (Exception e) {
            List<String> fallback = new ArrayList<>();
            for (int i = 1; i <= fallbackCount; i++) {
                fallback.add("Tell me about a challenging problem you solved (question " + i + ").");
            }
            return fallback;
        }
    }

    private AIFeedbackResult parseFeedback(String raw) {
        try {
            String cleaned = stripCodeFences(raw);
            JsonNode node = objectMapper.readTree(cleaned);
            int score = node.path("score").asInt(5);
            String feedback = node.path("feedback").asText("Good attempt.");
            String improvement = node.path("improvement").asText("Keep practicing.");
            return new AIFeedbackResult(score, feedback, improvement);
        } catch (Exception e) {
            return new AIFeedbackResult(5, "We couldn't fully evaluate this answer automatically.", "Try to be specific and use concrete examples.");
        }
    }

    private String stripCodeFences(String raw) {
        return raw.replace("```json", "").replace("```", "").trim();
    }

    public record AIFeedbackResult(int score, String feedback, String improvement) {}
}