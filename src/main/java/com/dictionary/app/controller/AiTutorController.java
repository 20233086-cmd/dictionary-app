package com.dictionary.app.controller;

import com.dictionary.app.dto.request.AiChatRequest;
import com.dictionary.app.dto.response.ApiResponse;
import com.dictionary.app.entity.ChatConversation;
import com.dictionary.app.entity.ChatMessage;
import com.dictionary.app.entity.User;
import com.dictionary.app.repository.ChatConversationRepository;
import com.dictionary.app.repository.ChatMessageRepository;
import com.dictionary.app.security.CurrentUserProvider;
import com.dictionary.app.service.GeminiClient;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/ai/tutor")
public class AiTutorController {
	private final GeminiClient geminiClient;
	private final ChatConversationRepository conversationRepository;
	private final ChatMessageRepository messageRepository;
	private final CurrentUserProvider currentUserProvider;

	public AiTutorController(GeminiClient geminiClient, ChatConversationRepository conversationRepository,
			ChatMessageRepository messageRepository, CurrentUserProvider currentUserProvider) {
		this.geminiClient = geminiClient;
		this.conversationRepository = conversationRepository;
		this.messageRepository = messageRepository;
		this.currentUserProvider = currentUserProvider;
	}

	@PostMapping("/chat")
	public ApiResponse<String> chat(@Valid @RequestBody AiChatRequest request) {
		User user = currentUserProvider.getCurrentUser();
		String userMessage = request.getMessage().trim();

		// 1. Tìm conversation gần nhất của User hoặc tạo mới
		List<ChatConversation> conversations = conversationRepository.findByUserOrderByCreatedAtDesc(user);
		ChatConversation conversation;
		if (conversations.isEmpty()) {
			ChatConversation newConv = new ChatConversation();
			newConv.setUser(user);
			newConv.setTitle("AI Tutor Chat");
			conversation = conversationRepository.save(newConv);
		} else {
			conversation = conversations.get(0);
		}

		// 2. Lưu câu hỏi của User vào Database
		ChatMessage userMsg = new ChatMessage();
		userMsg.setConversation(conversation);
		userMsg.setSender(ChatMessage.Sender.USER);
		userMsg.setContent(userMessage);
		userMsg.setCreatedAt(LocalDateTime.now());
		messageRepository.save(userMsg);

		// 3. Gọi Gemini Client để lấy câu trả lời
		String botReply = geminiClient.chat(List.of(GeminiClient.ChatTurn.user(userMessage)), "TUTOR");

		// 4. Lưu câu trả lời của AI Tutor vào Database
		ChatMessage botMsg = new ChatMessage();
		botMsg.setConversation(conversation);
		botMsg.setSender(ChatMessage.Sender.BOT);
		botMsg.setContent(botReply);
		botMsg.setCreatedAt(LocalDateTime.now());
		messageRepository.save(botMsg);

		return ApiResponse.ok(botReply);
	}

	@PostMapping("/correct")
	public ApiResponse<String> correct(@Valid @RequestBody AiChatRequest request) {
		User user = currentUserProvider.getCurrentUser();
		String userMessage = "[SỬA CÂU]: " + request.getMessage().trim();

		// 1. Lấy cuộc trò chuyện hiện tại hoặc tạo mới
		List<ChatConversation> conversations = conversationRepository.findByUserOrderByCreatedAtDesc(user);
		ChatConversation conversation;
		if (conversations.isEmpty()) {
			ChatConversation newConv = new ChatConversation();
			newConv.setUser(user);
			newConv.setTitle("AI Tutor Chat");
			conversation = conversationRepository.save(newConv);
		} else {
			conversation = conversations.get(0);
		}

		// 2. Lưu câu gốc người dùng nhập
		ChatMessage userMsg = new ChatMessage();
		userMsg.setConversation(conversation);
		userMsg.setSender(ChatMessage.Sender.USER);
		userMsg.setContent(userMessage);
		userMsg.setCreatedAt(LocalDateTime.now());
		messageRepository.save(userMsg);

		// 3. Gọi Gemini sửa câu
		String result = geminiClient.correctSentence(request.getMessage().trim());

		// 4. Lưu kết quả sửa câu của AI vào Database
		ChatMessage botMsg = new ChatMessage();
		botMsg.setConversation(conversation);
		botMsg.setSender(ChatMessage.Sender.BOT);
		botMsg.setContent(result);
		botMsg.setCreatedAt(LocalDateTime.now());
		messageRepository.save(botMsg);

		return ApiResponse.ok(result);
	}
}