package com.interviewprep.controller;

import com.interviewprep.dto.GenerateQuestionsRequest;
import com.interviewprep.dto.SubmitAnswerRequest;
import com.interviewprep.model.InterviewSession;
import com.interviewprep.model.Question;
import com.interviewprep.model.User;
import com.interviewprep.repository.InterviewSessionRepository;
import com.interviewprep.repository.QuestionRepository;
import com.interviewprep.repository.UserRepository;
import com.interviewprep.service.AIService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
public class InterviewController {

    private final AIService aiService;
    private final UserRepository userRepository;
    private final InterviewSessionRepository sessionRepository;
    private final QuestionRepository questionRepository;

    private User currentUser(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // Start a new mock interview session -> AI generates personalized questions
    @PostMapping("/sessions")
    public ResponseEntity<?> startSession(@Valid @RequestBody GenerateQuestionsRequest request,
                                           Authentication auth) {
        User user = currentUser(auth);

        InterviewSession session = new InterviewSession();
        session.setUser(user);
        session.setDomain(request.getDomain());
        session.setInterviewType(request.getInterviewType());
        session.setExperienceLevel(request.getExperienceLevel());
        session = sessionRepository.save(session);

        List<String> questionTexts = aiService.generateQuestions(
                request.getDomain(), request.getInterviewType(),
                request.getExperienceLevel(), request.getNumberOfQuestions());

        for (String text : questionTexts) {
            Question q = new Question();
            q.setSession(session);
            q.setQuestionText(text);
            questionRepository.save(q);
            session.getQuestions().add(q);
        }

        return ResponseEntity.ok(session);
    }

    // Submit an answer to a specific question -> AI scores it and gives feedback
    @PostMapping("/questions/{questionId}/answer")
    public ResponseEntity<?> submitAnswer(@PathVariable Long questionId,
                                           @Valid @RequestBody SubmitAnswerRequest request,
                                           Authentication auth) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        question.setUserAnswer(request.getAnswer());

        AIService.AIFeedbackResult result = aiService.evaluateAnswer(
                question.getQuestionText(), request.getAnswer(), question.getSession().getDomain());

        question.setScore(result.score());
        question.setAiFeedback(result.feedback() + " Tip: " + result.improvement());
        questionRepository.save(question);

        return ResponseEntity.ok(question);
    }

    // Get all past sessions for the logged-in user
    @GetMapping("/sessions")
    public ResponseEntity<?> getHistory(Authentication auth) {
        User user = currentUser(auth);
        return ResponseEntity.ok(sessionRepository.findByUserOrderByCreatedAtDesc(user));
    }

    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<?> getSession(@PathVariable Long sessionId) {
        return ResponseEntity.ok(sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found")));
    }
}