package com.dictionary.app.controller;

import com.dictionary.app.dto.request.CorrectionRequest;
import com.dictionary.app.dto.request.RoadmapTipRequest;
import com.dictionary.app.dto.response.ApiResponse;
import com.dictionary.app.service.GeminiClient;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {
	private final GeminiClient geminiClient;

	public AiController(GeminiClient geminiClient) {
		this.geminiClient = geminiClient;
	}

	@PostMapping("/correct")
	public ApiResponse<String> correct(@Valid @RequestBody CorrectionRequest request) {
		return ApiResponse.ok(geminiClient.correctSentence(request.getSentence().trim()));
	}

	/**
	 * Sinh một lời khuyên học tập ngắn, cá nhân hoá cho trang "Lộ trình học tập"
	 * dựa trên số liệu thực tế (thẻ đến hạn, streak, chủ đề gợi ý...) mà frontend
	 * đã tổng hợp sẵn từ các API hiện có.
	 */
	@PostMapping("/roadmap-tip")
	public ApiResponse<String> roadmapTip(@RequestBody RoadmapTipRequest request) {
		String context = """
				- Số thẻ từ vựng đến hạn ôn hôm nay: %d
				- Số từ đã lưu vào mục yêu thích: %d
				- Chuỗi ngày học liên tục hiện tại: %d ngày
				- Chủ đề gợi ý cho hôm nay: %s
				- Tỉ lệ trả lời đúng Quiz gần đây: %s
				""".formatted(request.getDueToday(), request.getFavorites(), request.getStreakDays(),
				request.getSuggestedTopic() == null ? "chưa xác định" : request.getSuggestedTopic(),
				request.getQuizAccuracyPercent() == null ? "chưa có dữ liệu" : request.getQuizAccuracyPercent() + "%");

		String prompt = """
				[DỮ LIỆU HỌC TẬP CỦA NGƯỜI DÙNG HÔM NAY]
				%s
				Hãy đưa ra một lời khuyên ngắn gọn, cụ thể cho hôm nay dựa trên dữ liệu trên.
				""".formatted(context);

		String tip = geminiClient.chat(List.of(GeminiClient.ChatTurn.user(prompt)), "ROADMAP");
		return ApiResponse.ok(tip);
	}
}
