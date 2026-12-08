package com.dictionary.app.dto.request;

public class SubmitQuizRequest {
	private Integer totalQuestions;
	private Integer correctAnswers;
	private String targetAudience;

	public SubmitQuizRequest() {
	}

	public SubmitQuizRequest(Integer totalQuestions, Integer correctAnswers, String targetAudience) {
		this.totalQuestions = totalQuestions;
		this.correctAnswers = correctAnswers;
		this.targetAudience = targetAudience;
	}

	public Integer getTotalQuestions() {
		return totalQuestions;
	}

	public void setTotalQuestions(Integer totalQuestions) {
		this.totalQuestions = totalQuestions;
	}

	public Integer getCorrectAnswers() {
		return correctAnswers;
	}

	public void setCorrectAnswers(Integer correctAnswers) {
		this.correctAnswers = correctAnswers;
	}

	public String getTargetAudience() {
		return targetAudience;
	}

	public void setTargetAudience(String targetAudience) {
		this.targetAudience = targetAudience;
	}
}