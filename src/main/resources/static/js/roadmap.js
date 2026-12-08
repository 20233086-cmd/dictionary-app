/**
 * Lộ trình học tập cá nhân hoá — tổng hợp dữ liệu có sẵn từ Dashboard, Flashcard,
 * Quiz và Chủ đề để dựng nên: cấp độ + kinh nghiệm (XP), chuỗi ngày học (streak),
 * checklist 4 bước học mỗi ngày, lịch tuần và các gợi ý tiếp theo. Toàn bộ tính
 * toán chạy phía frontend dựa trên API sẵn có, không cần thêm entity/DB mới.
 */

const TOPIC_ICONS = {
	Technology: "💻", Education: "🎓", Travel: "✈️", "Work & Career": "💼",
	Environment: "🌱", Communication: "💬", "Personal Development": "🚀", "Daily English": "☀️",
};

const WEEKDAY_LABELS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

function todayKey(userId) {
	const d = new Date();
	const iso = d.toISOString().slice(0, 10);
	return `dictly_roadmap_${userId || "guest"}_${iso}`;
}

function loadTodayState(userId) {
	try {
		const raw = localStorage.getItem(todayKey(userId));
		return raw ? JSON.parse(raw) : {};
	} catch (e) {
		return {};
	}
}

function saveTodayState(userId, state) {
	localStorage.setItem(todayKey(userId), JSON.stringify(state));
}

document.addEventListener("DOMContentLoaded", async () => {
	renderHeader("roadmap");
	if (!requireLogin("roadmap.html")) return;

	const user = Api.getUser();

	document.getElementById("btn-reset-today").addEventListener("click", () => {
		saveTodayState(user.userId, {});
		init();
		Notify.info("Đã đặt lại kế hoạch hôm nay.");
	});

	await init();

	async function init() {
		try {
			const [dashboard, flashSummary, topics, quizHistory] = await Promise.all([
				Api.get("/dashboard"),
				Api.get("/flashcards/summary").catch(() => ({ dueToday: 0, totalCards: 0 })),
				Api.get("/words/topics").catch(() => []),
				Api.get("/quiz/history").catch(() => []),
			]);

			const state = loadTodayState(user.userId);
			const dueToday = flashSummary.dueToday ?? dashboard.dueToday ?? 0;
			const didQuizToday = hasQuizOnDate(quizHistory, new Date());

			renderStatus(dashboard, quizHistory);
			renderSteps({ dueToday, didQuizToday, state, userId: user.userId });
			renderWeek(quizHistory);
			renderSuggestions({ dashboard, topics, dueToday });
			loadAiTip({ dashboard, quizHistory, dueToday, topics });
		} catch (err) {
			Notify.error(err.message || "Không tải được lộ trình học tập.");
		}
	}

	document.getElementById("btn-refresh-tip").addEventListener("click", () => {
		loadAiTip(lastAiTipContext, true);
	});
});

let lastAiTipContext = null;

function computeQuizAccuracy(history) {
	if (!history || !history.length) return null;
	const recent = history.slice(0, 5);
	const totalQ = recent.reduce((s, q) => s + (q.totalQuestions || 0), 0);
	const totalC = recent.reduce((s, q) => s + (q.correctAnswers || 0), 0);
	if (!totalQ) return null;
	return Math.round((totalC / totalQ) * 100);
}

async function loadAiTip(ctx, forceRefresh) {
	if (!ctx) return;
	lastAiTipContext = ctx;
	const body = document.getElementById("ai-tip-body");
	const refreshBtn = document.getElementById("btn-refresh-tip");
	if (forceRefresh) {
		body.innerHTML = `<div class="ai-tip-skeleton"><span></span><span></span><span></span></div>`;
	}
	refreshBtn.disabled = true;

	const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
	const suggestedTopic = ctx.topics && ctx.topics.length ? ctx.topics[dayOfYear % ctx.topics.length] : null;

	try {
		const tip = await Api.post("/ai/roadmap-tip", {
			dueToday: ctx.dueToday || 0,
			favorites: ctx.dashboard.favorites || 0,
			streakDays: computeStreak(ctx.quizHistory),
			suggestedTopic,
			quizAccuracyPercent: computeQuizAccuracy(ctx.quizHistory),
		});
		body.innerHTML = `<p class="ai-tip-text">${escapeHtml(tip)}</p>`;
	} catch (err) {
		body.innerHTML = `<p class="ai-tip-text ai-tip-text--muted">Chưa thể lấy gợi ý từ AI lúc này (${escapeHtml(err.message)}).</p>`;
	} finally {
		refreshBtn.disabled = false;
	}
}

function hasQuizOnDate(history, date) {
	const key = date.toISOString().slice(0, 10);
	return (history || []).some((q) => q.completedAt && String(q.completedAt).slice(0, 10) === key);
}

function computeStreak(history) {
	const days = new Set((history || []).map((q) => String(q.completedAt).slice(0, 10)));
	let streak = 0;
	const cursor = new Date();
	// Cho phép hôm nay chưa làm quiz mà vẫn tính streak của những ngày trước đó liên tiếp.
	if (!days.has(cursor.toISOString().slice(0, 10))) {
		cursor.setDate(cursor.getDate() - 1);
	}
	while (days.has(cursor.toISOString().slice(0, 10))) {
		streak++;
		cursor.setDate(cursor.getDate() - 1);
	}
	return streak;
}

function computeXp(dashboard, history) {
	const correctTotal = (history || []).reduce((sum, q) => sum + (q.correctAnswers || 0), 0);
	const xp =
		(dashboard.favorites || 0) * 4 +
		(dashboard.flashcards || 0) * 3 +
		(dashboard.history || 0) * 1 +
		correctTotal * 2;
	return Math.round(xp);
}

function renderStatus(dashboard, quizHistory) {
	const xp = computeXp(dashboard, quizHistory);
	const level = Math.floor(xp / 100) + 1;
	const xpIntoLevel = xp % 100;
	const circumference = 2 * Math.PI * 52;
	const fillEl = document.getElementById("level-ring-fill");
	fillEl.style.strokeDasharray = `${circumference}`;
	fillEl.style.strokeDashoffset = `${circumference}`;
	requestAnimationFrame(() => {
		fillEl.style.transition = "stroke-dashoffset 1s var(--ease-out)";
		fillEl.style.strokeDashoffset = `${circumference * (1 - xpIntoLevel / 100)}`;
	});
	document.getElementById("level-number").textContent = level;
	document.getElementById("xp-text").textContent = `${xp} XP`;
	document.getElementById("xp-next-hint").textContent =
		`Còn ${100 - xpIntoLevel} XP nữa để lên cấp ${level + 1}.`;

	const streak = computeStreak(quizHistory);
	document.getElementById("streak-number").textContent = streak;
	document.getElementById("streak-emoji").textContent = streak >= 7 ? "🔥🔥" : streak > 0 ? "🔥" : "🌱";
	document.getElementById("streak-hint").textContent =
		streak > 0
			? `Tuyệt vời! Bạn đã học liên tục ${streak} ngày, đừng bỏ lỡ hôm nay.`
			: "Làm ít nhất 1 Quiz hôm nay để bắt đầu chuỗi ngày học mới.";
}

let lastStepsContext = { dueToday: 0, didQuizToday: false, userId: null };

function renderSteps({ dueToday, didQuizToday, state, userId }) {
	lastStepsContext = { dueToday, didQuizToday, userId };
	const steps = [
		{
			id: "review",
			icon: "🧠",
			title: "Ôn thẻ đến hạn",
			desc: dueToday > 0 ? `Bạn có ${dueToday} thẻ cần ôn hôm nay.` : "Không có thẻ nào đến hạn — tuyệt vời!",
			href: "flashcards.html",
			cta: "Ôn ngay",
			autoDone: dueToday === 0,
		},
		{
			id: "topic",
			icon: "📚",
			title: "Khám phá chủ đề mới",
			desc: "Học thêm 5–10 từ vựng theo một chủ đề bạn chọn.",
			href: "topics.html",
			cta: "Học chủ đề",
			autoDone: false,
		},
		{
			id: "quiz",
			icon: "🎯",
			title: "Làm Quiz hôm nay",
			desc: didQuizToday ? "Bạn đã hoàn thành Quiz hôm nay!" : "Kiểm tra nhanh kiến thức với vài câu hỏi.",
			href: "quiz.html",
			cta: "Làm Quiz",
			autoDone: didQuizToday,
		},
		{
			id: "ai",
			icon: "✦",
			title: "Trò chuyện với AI Tutor",
			desc: "Luyện hội thoại, sửa câu hoặc hỏi ngữ pháp cùng AI.",
			href: "ai.html",
			cta: "Mở AI Tutor",
			autoDone: false,
		},
	];

	const wrap = document.getElementById("roadmap-steps");
	wrap.innerHTML = steps
		.map((s, i) => {
			const manuallyDone = !!state[s.id];
			const done = s.autoDone || manuallyDone;
			return `
      <div class="roadmap-step ${done ? "is-done" : ""}" style="animation-delay:${i * 70}ms">
        <button class="roadmap-step__check" data-step="${s.id}" ${s.autoDone ? "disabled" : ""} aria-label="Đánh dấu hoàn thành">
          ${done ? "✓" : ""}
        </button>
        <div class="roadmap-step__body">
          <span class="roadmap-step__icon">${s.icon}</span>
          <div>
            <strong>${s.title}</strong>
            <small>${s.desc}</small>
          </div>
        </div>
        <a class="btn btn--ghost btn--sm" href="${s.href}">${s.cta}</a>
      </div>`;
		})
		.join("");

	const doneCount = steps.filter((s) => s.autoDone || state[s.id]).length;
	document.getElementById("today-progress-text").textContent = `${doneCount} / ${steps.length} việc`;
	document.getElementById("today-progress-fill").style.width = `${(doneCount / steps.length) * 100}%`;

	wrap.querySelectorAll("[data-step]").forEach((btn) => {
		btn.addEventListener("click", () => {
			const id = btn.getAttribute("data-step");
			const current = loadTodayState(userId);
			const wasDone = !!current[id];
			current[id] = !wasDone;
			saveTodayState(userId, current);
			if (!wasDone) Notify.success("Đã hoàn thành một bước trong lộ trình hôm nay! 🎉");
			renderSteps({ dueToday: lastStepsContext.dueToday, didQuizToday: lastStepsContext.didQuizToday, state: current, userId });
		});
	});
}

function renderWeek(quizHistory) {
	const days = new Set((quizHistory || []).map((q) => String(q.completedAt).slice(0, 10)));
	const track = document.getElementById("week-track");
	const todayIdx = new Date().getDay();
	const cells = [];
	for (let offset = -todayIdx; offset < 7 - todayIdx; offset++) {
		const d = new Date();
		d.setDate(d.getDate() + offset);
		const key = d.toISOString().slice(0, 10);
		const isToday = offset === 0;
		const isPast = offset < 0;
		const done = days.has(key);
		cells.push(`
      <div class="week-day ${isToday ? "is-today" : ""} ${done ? "is-done" : ""} ${isPast && !done ? "is-missed" : ""}">
        <small>${WEEKDAY_LABELS[d.getDay()]}</small>
        <span>${d.getDate()}</span>
        <em>${done ? "✓" : isToday ? "•" : ""}</em>
      </div>`);
	}
	track.innerHTML = cells.join("");
}

function renderSuggestions({ dashboard, topics, dueToday }) {
	const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
	const suggestedTopic = topics && topics.length ? topics[dayOfYear % topics.length] : null;

	const cards = [
		suggestedTopic
			? {
				icon: TOPIC_ICONS[suggestedTopic] || "📚",
				label: "CHỦ ĐỀ GỢI Ý HÔM NAY",
				title: suggestedTopic,
				desc: "Được chọn riêng cho hôm nay để bạn mở rộng vốn từ đều đặn.",
				href: "topics.html",
				cta: "Khám phá",
			}
			: null,
		{
			icon: "🧠",
			label: "THẺ ĐẾN HẠN",
			title: `${dueToday} thẻ`,
			desc: dueToday > 0 ? "Ôn ngay để không quên từ đã học." : "Bạn đã ôn hết, quay lại vào ngày mai.",
			href: "flashcards.html",
			cta: "Ôn tập",
		},
		{
			icon: "⭐",
			label: "TỪ YÊU THÍCH",
			title: `${dashboard.favorites || 0} từ`,
			desc: "Xem lại các từ bạn đã lưu để ghi nhớ lâu hơn.",
			href: "favorites.html",
			cta: "Xem lại",
		},
		{
			icon: "✦",
			label: "LUYỆN TẬP CÙNG AI",
			title: "AI Tutor",
			desc: "Nhờ AI tạo bài luyện nói, sửa câu hoặc giải thích ngữ pháp khó.",
			href: "ai.html",
			cta: "Trò chuyện",
		},
	].filter(Boolean);

	document.getElementById("roadmap-suggest-grid").innerHTML = cards
		.map(
			(c, i) => `
    <a href="${c.href}" class="card roadmap-suggest-card" style="animation-delay:${i * 80}ms">
      <span class="roadmap-suggest-card__icon">${c.icon}</span>
      <p class="side-card__label">${c.label}</p>
      <h3>${escapeHtml(c.title)}</h3>
      <small>${escapeHtml(c.desc)}</small>
      <span class="roadmap-suggest-card__cta">${c.cta} →</span>
    </a>`
		)
		.join("");
}

function escapeHtml(str) {
	if (str === null || str === undefined) return "";
	return String(str)
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;");
}
