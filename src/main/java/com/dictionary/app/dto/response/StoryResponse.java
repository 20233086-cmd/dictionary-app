package com.dictionary.app.dto.response;

import com.dictionary.app.entity.Story;

public class StoryResponse {
	private Long id;
	private String title;
	private String level;
	private String topic;
	private String coverTheme;
	private String summary;
	private String content;
	private String contentVi;
	private int wordCount;

	public static StoryResponse from(Story s) {
		StoryResponse r = new StoryResponse();
		r.id = s.getId();
		r.title = s.getTitle();
		r.level = s.getLevel();
		r.topic = s.getTopic();
		r.coverTheme = s.getCoverTheme();
		r.summary = s.getSummary();
		r.content = s.getContent();
		r.contentVi = s.getContentVi();
		r.wordCount = s.getContent() == null ? 0 : s.getContent().trim().split("\\s+").length;
		return r;
	}

	public Long getId() {
		return id;
	}

	public String getTitle() {
		return title;
	}

	public String getLevel() {
		return level;
	}

	public String getTopic() {
		return topic;
	}

	public String getCoverTheme() {
		return coverTheme;
	}

	public String getSummary() {
		return summary;
	}

	public String getContent() {
		return content;
	}

	public String getContentVi() {
		return contentVi;
	}

	public int getWordCount() {
		return wordCount;
	}
}
