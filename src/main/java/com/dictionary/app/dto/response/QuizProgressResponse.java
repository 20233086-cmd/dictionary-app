package com.dictionary.app.dto.response;

import java.time.LocalDateTime;

public class QuizProgressResponse {
	private Long id;
	private Integer totalQuestions;
	private Integer correctAnswers;
	private Double scorePercentage;
	private String targetAudience;
	private LocalDateTime completedAt;

	public QuizProgressResponse() {
	}

	public QuizProgressResponse(Long id, Integer totalQuestions, Integer correctAnswers, Double scorePercentage,
			String targetAudience, LocalDateTime completedAt) {
		this.id = id;
		this.totalQuestions = totalQuestions;
		this.correctAnswers = correctAnswers;
		this.scorePercentage = scorePercentage;
		this.targetAudience = targetAudience;
		this.completedAt = completedAt;
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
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

	public Double getScorePercentage() {
		return scorePercentage;
	}

	public void setScorePercentage(Double scorePercentage) {
		this.scorePercentage = scorePercentage;
	}

	public String getTargetAudience() {
		return targetAudience;
	}

	public void setTargetAudience(String targetAudience) {
		this.targetAudience = targetAudience;
	}

	public LocalDateTime getCompletedAt() {
		return completedAt;
	}

	public void setCompletedAt(LocalDateTime completedAt) {
		this.completedAt = completedAt;
	}
}