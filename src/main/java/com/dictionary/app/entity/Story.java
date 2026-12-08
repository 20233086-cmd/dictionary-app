package com.dictionary.app.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

/**
 * Một truyện ngắn tiếng Anh dùng cho tính năng "Đọc truyện" (luyện đọc hiểu).
 * "coverTheme" chọn một trong vài bộ minh hoạ SVG được vẽ sẵn ở frontend (rừng,
 * biển, thành phố, vũ trụ, trường học, chợ...) — không cần lưu ảnh nhị phân
 * trong CSDL, vừa nhẹ vừa tránh vấn đề bản quyền ảnh.
 */
@Entity
@Table(name = "stories")
public class Story {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 200)
	private String title;

	@Column(length = 5)
	private String level; // A1, A2, B1, B2, C1

	@Column(length = 80)
	private String topic;

	@Column(length = 40)
	private String coverTheme; // forest, ocean, city, space, school, market...

	@Column(length = 300)
	private String summary;

	@Lob
	@Column(nullable = false, columnDefinition = "LONGTEXT")
	private String content;

	@Lob
	@Column(columnDefinition = "LONGTEXT")
	private String contentVi; // bản dịch tiếng Việt tham khảo (không bắt buộc)

	@Column(updatable = false)
	private LocalDateTime createdAt;

	@PrePersist
	protected void onCreate() {
		this.createdAt = LocalDateTime.now();
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getLevel() {
		return level;
	}

	public void setLevel(String level) {
		this.level = level;
	}

	public String getTopic() {
		return topic;
	}

	public void setTopic(String topic) {
		this.topic = topic;
	}

	public String getCoverTheme() {
		return coverTheme;
	}

	public void setCoverTheme(String coverTheme) {
		this.coverTheme = coverTheme;
	}

	public String getSummary() {
		return summary;
	}

	public void setSummary(String summary) {
		this.summary = summary;
	}

	public String getContent() {
		return content;
	}

	public void setContent(String content) {
		this.content = content;
	}

	public String getContentVi() {
		return contentVi;
	}

	public void setContentVi(String contentVi) {
		this.contentVi = contentVi;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}
}
