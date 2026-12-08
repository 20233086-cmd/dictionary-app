package com.dictionary.app.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Điều hướng các trang giao diện (server-side rendering bằng Thymeleaf). Giữ
 * nguyên toàn bộ đường dẫn *.html như trước (index.html, dashboard.html, ...)
 * để không phải sửa lại bất kỳ liên kết nào trong các file JS/CSS hiện có — chỉ
 * thay phần render từ file tĩnh sang template Thymeleaf (dùng chung fragment
 * "fragments/nav" và "fragments/footer").
 *
 * Lưu ý: xác thực người dùng (đăng nhập USER/ADMIN) vẫn hoàn toàn dựa trên JWT
 * được lưu ở localStorage và gọi qua REST API (xem js/api.js, js/header.js) —
 * Thymeleaf ở đây chỉ đảm nhiệm phần bố cục/giao diện dùng chung phía server,
 * không đổi kiến trúc xác thực stateless hiện tại.
 */
@Controller
public class ViewController {

	@GetMapping({ "/", "/index.html" })
	public String index() {
		return "index";
	}

	@GetMapping("/dashboard.html")
	public String dashboard() {
		return "dashboard";
	}

	@GetMapping("/topics.html")
	public String topics() {
		return "topics";
	}

	@GetMapping("/roadmap.html")
	public String roadmap() {
		return "roadmap";
	}

	@GetMapping("/flashcards.html")
	public String flashcards() {
		return "flashcards";
	}

	@GetMapping("/practice.html")
	public String practice() {
		return "practice";
	}

	@GetMapping("/stories.html")
	public String stories() {
		return "stories";
	}

	@GetMapping("/support-guide.html")
	public String supportGuide() {
		return "support-guide";
	}

	@GetMapping("/support-faq.html")
	public String supportFaq() {
		return "support-faq";
	}

	@GetMapping("/support-privacy.html")
	public String supportPrivacy() {
		return "support-privacy";
	}

	@GetMapping("/support-terms.html")
	public String supportTerms() {
		return "support-terms";
	}

	@GetMapping("/quiz.html")
	public String quiz() {
		return "quiz";
	}

	@GetMapping("/favorites.html")
	public String favorites() {
		return "favorites";
	}

	@GetMapping("/history.html")
	public String history() {
		return "history";
	}

	@GetMapping("/admin.html")
	public String admin() {
		return "admin";
	}

	@GetMapping("/admin-ai.html")
	public String adminAi() {
		return "admin-ai";
	}

	@GetMapping("/ai.html")
	public String aiTutor() {
		return "ai";
	}

	@GetMapping("/login.html")
	public String login() {
		return "login";
	}

	@GetMapping("/register.html")
	public String register() {
		return "register";
	}
}
