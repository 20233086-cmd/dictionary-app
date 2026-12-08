package com.dictionary.app.dto.response;

import java.util.List;

public class QuizQuestionResponse {
	private Long wordId;
	private String english;
	private String phonetic;
	private List<String> options;
	private int correctIndex;
	private String targetAudience; // KIDS, ADULTS, STUDENTS, ADVANCED...
	private String hint;

	public QuizQuestionResponse() {
	}

	public QuizQuestionResponse(Long wordId, String english, String phonetic, List<String> options, int correctIndex,
			String targetAudience, String hint) {
		this.wordId = wordId;
		this.english = english;
		this.phonetic = phonetic;
		this.options = options;
		this.correctIndex = correctIndex;
		this.targetAudience = targetAudience;
		this.hint = hint;
	}

	public Long getWordId() {
		return wordId;
	}

	public void setWordId(Long wordId) {
		this.wordId = wordId;
	}

	public String getEnglish() {
		return english;
	}

	public void setEnglish(String english) {
		this.english = english;
	}

	public String getPhonetic() {
		return phonetic;
	}

	public void setPhonetic(String phonetic) {
		this.phonetic = phonetic;
	}

	public List<String> getOptions() {
		return options;
	}

	public void setOptions(List<String> options) {
		this.options = options;
	}

	public int getCorrectIndex() {
		return correctIndex;
	}

	public void setCorrectIndex(int correctIndex) {
		this.correctIndex = correctIndex;
	}

	public String getTargetAudience() {
		return targetAudience;
	}

	public void setTargetAudience(String targetAudience) {
		this.targetAudience = targetAudience;
	}

	public String getHint() {
		return hint;
	}

	public void setHint(String hint) {
		this.hint = hint;
	}
}
