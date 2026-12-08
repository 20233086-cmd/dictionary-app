package com.dictionary.app.controller;

import com.dictionary.app.dto.request.SubmitQuizRequest;
import com.dictionary.app.dto.response.ApiResponse;
import com.dictionary.app.dto.response.QuizProgressResponse;
import com.dictionary.app.dto.response.QuizQuestionResponse;
import com.dictionary.app.entity.QuizResult;
import com.dictionary.app.service.QuizService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

	private final QuizService quizService;

	public QuizController(QuizService quizService) {
		this.quizService = quizService;
	}

	// GET /api/quiz/daily?count=10&targetAudience=KIDS
	@GetMapping("/daily")
	public ApiResponse<List<QuizQuestionResponse>> daily(@RequestParam(defaultValue = "10") int count,
			@RequestParam(defaultValue = "STUDENTS") String targetAudience) {
		return ApiResponse.ok(quizService.generateDaily(count, targetAudience));
	}

	// POST /api/quiz/submit
	@PostMapping("/submit")
	public ApiResponse<QuizResult> submitQuiz(@RequestBody SubmitQuizRequest request) {
		return ApiResponse.ok(quizService.saveQuizResult(request));
	}

	// GET /api/quiz/history (Lấy dữ liệu làm biểu đồ)
	@GetMapping("/history")
	public ApiResponse<List<QuizProgressResponse>> getQuizHistory() {
		return ApiResponse.ok(quizService.getQuizHistory());
	}
}