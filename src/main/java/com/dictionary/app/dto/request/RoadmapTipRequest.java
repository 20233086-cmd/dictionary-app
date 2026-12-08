package com.dictionary.app.dto.request;

/**
 * Dữ liệu tóm tắt tình hình học tập hiện tại của người dùng (đã tính sẵn ở
 * frontend từ /dashboard, /flashcards/summary, /quiz/history) — được gửi lên để
 * AI đưa ra một lời khuyên ngắn, cá nhân hoá cho tính năng Lộ trình học tập.
 */
public class RoadmapTipRequest {

	private int dueToday;
	private int favorites;
	private int streakDays;
	private String suggestedTopic;
	private Integer quizAccuracyPercent;

	public int getDueToday() {
		return dueToday;
	}

	public void setDueToday(int dueToday) {
		this.dueToday = dueToday;
	}

	public int getFavorites() {
		return favorites;
	}

	public void setFavorites(int favorites) {
		this.favorites = favorites;
	}

	public int getStreakDays() {
		return streakDays;
	}

	public void setStreakDays(int streakDays) {
		this.streakDays = streakDays;
	}

	public String getSuggestedTopic() {
		return suggestedTopic;
	}

	public void setSuggestedTopic(String suggestedTopic) {
		this.suggestedTopic = suggestedTopic;
	}

	public Integer getQuizAccuracyPercent() {
		return quizAccuracyPercent;
	}

	public void setQuizAccuracyPercent(Integer quizAccuracyPercent) {
		this.quizAccuracyPercent = quizAccuracyPercent;
	}
}
