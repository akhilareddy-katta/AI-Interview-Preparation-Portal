package com.interviewprep.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GenerateQuestionsRequest {
    @NotBlank
    private String domain;

    @NotBlank
    private String interviewType;  // "Technical" or "HR"

    private String experienceLevel;

    private int numberOfQuestions = 5;
}