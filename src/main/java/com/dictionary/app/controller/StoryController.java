package com.dictionary.app.controller;

import com.dictionary.app.dto.response.ApiResponse;
import com.dictionary.app.dto.response.StoryResponse;
import com.dictionary.app.exception.ResourceNotFoundException;
import com.dictionary.app.repository.StoryRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stories")
public class StoryController {

	private final StoryRepository storyRepository;

	public StoryController(StoryRepository storyRepository) {
		this.storyRepository = storyRepository;
	}

	@GetMapping
	public ApiResponse<List<StoryResponse>> list() {
		List<StoryResponse> stories = storyRepository.findAllByOrderByIdAsc().stream().map(StoryResponse::from)
				.toList();
		return ApiResponse.ok(stories);
	}

	@GetMapping("/{id}")
	public ApiResponse<StoryResponse> get(@PathVariable Long id) {
		return storyRepository.findById(id).map(s -> ApiResponse.ok(StoryResponse.from(s)))
				.orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy truyện."));
	}
}
