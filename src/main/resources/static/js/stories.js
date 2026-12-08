/**
 * Trang "Đọc truyện tiếng Anh" — lấy danh sách truyện từ /api/stories (công khai,
 * không cần đăng nhập), hiển thị dạng thẻ có ảnh minh hoạ được vẽ bằng CSS/SVG
 * theo chủ đề (không dùng ảnh ngoài để tránh phụ thuộc mạng & bản quyền), và mở
 * một trình đọc truyện có thể bật đọc to bằng giọng máy (Web Speech API) cùng
 * bản dịch tiếng Việt tham khảo.
 */

const STORY_THEMES = {
	market: { from: "#F7C59F", to: "#E07A5F", emoji: "☕" },
	forest: { from: "#8FD3A4", to: "#2F9E6E", emoji: "🌲" },
	space: { from: "#8E7CFF", to: "#4B3AA6", emoji: "🤖" },
	school: { from: "#8FCBFF", to: "#3E7BD9", emoji: "🎒" },
	city: { from: "#A0AEC0", to: "#3E4C63", emoji: "🏙️" },
	ocean: { from: "#7FD8E8", to: "#1E7BA6", emoji: "🌊" },
};

function storyCoverSvg(theme) {
	const t = STORY_THEMES[theme] || STORY_THEMES.forest;
	const gid = "g" + Math.random().toString(36).slice(2, 8);
	return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" class="story-card__cover">
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${t.from}"/>
        <stop offset="100%" stop-color="${t.to}"/>
      </linearGradient>
    </defs>
    <rect width="320" height="180" fill="url(#${gid})"/>
    <circle cx="270" cy="30" r="46" fill="rgba(255,255,255,0.16)"/>
    <circle cx="30" cy="160" r="60" fill="rgba(255,255,255,0.12)"/>
    <text x="160" y="108" font-size="58" text-anchor="middle" dominant-baseline="middle">${t.emoji}</text>
  </svg>`;
}

let storiesCache = [];

document.addEventListener("DOMContentLoaded", async () => {
	renderHeader("stories");
	const grid = document.getElementById("story-grid");
	try {
		storiesCache = await Api.get("/stories");
		grid.innerHTML = storiesCache.length
			? storiesCache.map((s, i) => `
        <button class="story-card" data-id="${s.id}" style="animation-delay:${i * 70}ms">
          ${storyCoverSvg(s.coverTheme)}
          <div class="story-card__body">
            <div class="story-card__meta">
              <span class="badge badge--level">${escapeHtml(s.level || "")}</span>
              <span class="badge">${escapeHtml(s.topic || "")}</span>
            </div>
            <h3>${escapeHtml(s.title)}</h3>
            <p>${escapeHtml(s.summary || "")}</p>
            <small>${s.wordCount} từ · ~${Math.max(1, Math.round(s.wordCount / 130))} phút đọc</small>
          </div>
        </button>`).join("")
			: `<div class="card empty-state"><p class="empty-state__title">Chưa có truyện nào.</p></div>`;

		grid.querySelectorAll("[data-id]").forEach((btn) =>
			btn.addEventListener("click", () => openStory(Number(btn.dataset.id)))
		);
	} catch (err) {
		grid.innerHTML = `<div class="alert alert--error" style="display:block">${escapeHtml(err.message)}</div>`;
	}

	document.getElementById("story-reader-backdrop").addEventListener("click", closeStory);
	document.getElementById("story-reader-close").addEventListener("click", closeStory);
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") closeStory();
	});
});

function openStory(id) {
	const story = storiesCache.find((s) => s.id === id);
	if (!story) return;
	const reader = document.getElementById("story-reader");
	const body = document.getElementById("story-reader-body");

	const paragraphsEn = story.content.split(/\n\n+/).filter(Boolean);

	body.innerHTML = `
    <div class="story-reader__meta">
      <span class="badge badge--level">${escapeHtml(story.level || "")}</span>
      <span class="badge">${escapeHtml(story.topic || "")}</span>
    </div>
    <h2 class="story-reader__title">${escapeHtml(story.title)}</h2>
    <div class="story-reader__actions">
      <button class="btn btn--primary btn--sm" id="btn-read-aloud">🔊 Đọc to truyện</button>
      <button class="btn btn--ghost btn--sm" id="btn-toggle-vi">🇻🇳 Xem bản dịch</button>
    </div>
    <div class="story-reader__text" id="story-reader-text">
      ${paragraphsEn.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
    </div>
    <div class="story-reader__text story-reader__text--vi" id="story-reader-text-vi" style="display:none">
      <p>${escapeHtml(story.contentVi || "Chưa có bản dịch cho truyện này.")}</p>
    </div>
  `;

	document.getElementById("btn-toggle-vi").addEventListener("click", (e) => {
		const viBox = document.getElementById("story-reader-text-vi");
		const showing = viBox.style.display !== "none";
		viBox.style.display = showing ? "none" : "block";
		e.target.textContent = showing ? "🇻🇳 Xem bản dịch" : "🇬🇧 Ẩn bản dịch";
	});

	document.getElementById("btn-read-aloud").addEventListener("click", () => readAloud(story.content));

	reader.style.display = "flex";
	requestAnimationFrame(() => reader.classList.add("is-open"));
	document.body.style.overflow = "hidden";
}

function closeStory() {
	const reader = document.getElementById("story-reader");
	reader.classList.remove("is-open");
	window.speechSynthesis?.cancel();
	setTimeout(() => {
		reader.style.display = "none";
	}, 200);
	document.body.style.overflow = "";
}

function readAloud(text) {
	if (!("speechSynthesis" in window)) {
		Notify.warn("Trình duyệt của bạn không hỗ trợ đọc to văn bản.");
		return;
	}
	window.speechSynthesis.cancel();
	const utter = new SpeechSynthesisUtterance(text.replace(/\n+/g, " "));
	utter.lang = "en-US";
	utter.rate = 0.95;
	window.speechSynthesis.speak(utter);
}

function escapeHtml(str) {
	if (str === null || str === undefined) return "";
	return String(str)
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;");
}
