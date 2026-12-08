package com.dictionary.app.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_results")
public class QuizResult {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(nullable = false)
	private Integer totalQuestions;

	@Column(nullable = false)
	private Integer correctAnswers;

	@Column(nullable = false)
	private Double scorePercentage; // Tỷ lệ phần trăm đúng (VD: 80.0%)

	@Column(nullable = false)
	private String targetAudience; // KIDS, ADULTS, STUDENTS, ADVANCED...

	@Column(nullable = false)
	private LocalDateTime completedAt;

	public QuizResult() {
		this.completedAt = LocalDateTime.now();
	}

	public QuizResult(User user, Integer totalQuestions, Integer correctAnswers, String targetAudience) {
		this.user = user;
		this.totalQuestions = totalQuestions;
		this.correctAnswers = correctAnswers;
		this.scorePercentage = (double) correctAnswers / totalQuestions * 100;
		this.targetAudience = targetAudience;
		this.completedAt = LocalDateTime.now();
	}

	// Getters and Setters
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public User getUser() {
		return user;
	}

	public void setUser(User user) {
		this.user = user;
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