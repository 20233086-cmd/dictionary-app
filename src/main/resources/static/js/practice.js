/**
 * Trang "Luyện tập & Trò chơi": gồm 2 công cụ độc lập chạy hoàn toàn phía trình
 * duyệt (không cần thêm API mới ngoài các API từ vựng đã có):
 *  1) Ghép chữ — trò chơi nối từ tiếng Anh với nghĩa tiếng Việt.
 *  2) Luyện phát âm — dùng Web Speech API (nhận diện giọng nói) để so khớp với
 *     từ/câu mẫu và chấm điểm phát âm bằng thuật toán khoảng cách Levenshtein.
 */

document.addEventListener("DOMContentLoaded", () => {
	renderHeader("practice");

	document.querySelectorAll(".practice-tab").forEach((tab) => {
		tab.addEventListener("click", () => switchTab(tab.dataset.tab));
	});

	initMatchGame();
	initSpeakPractice();
});

function switchTab(tab) {
	document.querySelectorAll(".practice-tab").forEach((t) => t.classList.toggle("is-active", t.dataset.tab === tab));
	document.getElementById("panel-match").style.display = tab === "match" ? "" : "none";
	document.getElementById("panel-speak").style.display = tab === "speak" ? "" : "none";
}

/* ==========================================================================
   1) TRÒ CHƠI GHÉP CHỮ
   ========================================================================== */

let matchTimerHandle = null;
let matchSecondsElapsed = 0;
let matchTotalPairs = 0;
let matchMatchedPairs = 0;
let matchSelectedLeft = null;
let matchSelectedRight = null;
let matchLocked = false;

async function initMatchGame() {
	const select = document.getElementById("match-topic-select");
	try {
		const topics = await Api.get("/words/topics");
		select.innerHTML = topics.map((t) => `<option value="${escapeAttr(t)}">${escapeHtml(t)}</option>`).join("");
	} catch (e) {
		select.innerHTML = `<option value="">(không tải được chủ đề)</option>`;
	}
	document.getElementById("btn-new-match").addEventListener("click", startMatchRound);
	select.addEventListener("change", startMatchRound);
	startMatchRound();
}

async function startMatchRound() {
	clearInterval(matchTimerHandle);
	matchSecondsElapsed = 0;
	matchMatchedPairs = 0;
	matchSelectedLeft = null;
	matchSelectedRight = null;
	matchLocked = false;
	document.getElementById("match-win").style.display = "none";
	document.getElementById("match-timer").textContent = "⏱ 0s";

	const board = document.getElementById("match-board");
	board.innerHTML = `<div class="loading-inline">Đang tải từ vựng...</div>`;

	const topic = document.getElementById("match-topic-select").value;
	if (!topic) return;

	try {
		const page = await Api.get(`/words/topic/${encodeURIComponent(topic)}?size=30`);
		const pool = shuffle(page.content || []).slice(0, 6);
		matchTotalPairs = pool.length;
		document.getElementById("match-score").textContent = `✅ 0 / ${matchTotalPairs}`;

		if (pool.length < 2) {
			board.innerHTML = `<div class="card empty-state"><p class="empty-state__title">Chủ đề này chưa đủ từ để chơi.</p></div>`;
			return;
		}

		const leftItems = shuffle(pool.map((w) => ({ id: w.id, text: w.english, side: "en" })));
		const rightItems = shuffle(pool.map((w) => ({ id: w.id, text: w.meanings?.[0]?.vietnamese || "?", side: "vi" })));

		board.innerHTML = `
      <div class="match-column">${leftItems.map((it) => matchCell(it)).join("")}</div>
      <div class="match-column">${rightItems.map((it) => matchCell(it)).join("")}</div>
    `;
		board.querySelectorAll(".match-cell").forEach((cell) => cell.addEventListener("click", () => onMatchCellClick(cell)));

		matchTimerHandle = setInterval(() => {
			matchSecondsElapsed++;
			document.getElementById("match-timer").textContent = `⏱ ${matchSecondsElapsed}s`;
		}, 1000);
	} catch (e) {
		board.innerHTML = `<div class="alert alert--error" style="display:block">${escapeHtml(e.message)}</div>`;
	}
}

function matchCell(item) {
	return `<button class="match-cell" data-id="${item.id}" data-side="${item.side}">${escapeHtml(item.text)}</button>`;
}

function onMatchCellClick(cell) {
	if (matchLocked || cell.classList.contains("is-matched")) return;
	const side = cell.dataset.side;

	if (side === "en") {
		if (matchSelectedLeft) matchSelectedLeft.classList.remove("is-selected");
		matchSelectedLeft = cell;
	} else {
		if (matchSelectedRight) matchSelectedRight.classList.remove("is-selected");
		matchSelectedRight = cell;
	}
	cell.classList.add("is-selected");

	if (matchSelectedLeft && matchSelectedRight) {
		matchLocked = true;
		const isCorrect = matchSelectedLeft.dataset.id === matchSelectedRight.dataset.id;
		setTimeout(() => {
			if (isCorrect) {
				matchSelectedLeft.classList.remove("is-selected");
				matchSelectedRight.classList.remove("is-selected");
				matchSelectedLeft.classList.add("is-matched");
				matchSelectedRight.classList.add("is-matched");
				matchMatchedPairs++;
				document.getElementById("match-score").textContent = `✅ ${matchMatchedPairs} / ${matchTotalPairs}`;
				if (matchMatchedPairs === matchTotalPairs) finishMatchRound();
			} else {
				matchSelectedLeft.classList.add("is-wrong");
				matchSelectedRight.classList.add("is-wrong");
				setTimeout(() => {
					matchSelectedLeft.classList.remove("is-selected", "is-wrong");
					matchSelectedRight.classList.remove("is-selected", "is-wrong");
				}, 420);
			}
			matchSelectedLeft = null;
			matchSelectedRight = null;
			matchLocked = false;
		}, isCorrect ? 160 : 420);
	}
}

function finishMatchRound() {
	clearInterval(matchTimerHandle);
	document.getElementById("match-win-time").textContent = `${matchSecondsElapsed}s`;
	document.getElementById("match-win").style.display = "block";
	Notify.success("Bạn đã ghép xong tất cả các cặp từ! 🎉");
}

/* ==========================================================================
   2) LUYỆN PHÁT ÂM (Web Speech API)
   ========================================================================== */

const PRACTICE_SENTENCES = [
	"Hello, how are you today?",
	"I really appreciate your help.",
	"This is a great opportunity for me.",
	"The environment needs our protection.",
	"She is an ambitious young entrepreneur.",
	"Learning English can be a big challenge.",
];

let currentSpeakTarget = "";
let recognizer = null;

function initSpeakPractice() {
	const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
	const note = document.getElementById("speak-support-note");
	const micBtn = document.getElementById("btn-mic");

	if (!SpeechRecognitionCtor) {
		note.textContent = "⚠️ Trình duyệt của bạn chưa hỗ trợ nhận diện giọng nói. Hãy thử với Google Chrome trên máy tính.";
		micBtn.disabled = true;
	} else {
		recognizer = new SpeechRecognitionCtor();
		recognizer.lang = "en-US";
		recognizer.interimResults = false;
		recognizer.maxAlternatives = 1;
		note.textContent = "Mẹo: hãy nói rõ ràng, gần micro, trong môi trường yên tĩnh để có kết quả chính xác nhất.";
	}

	pickNewSpeakTarget();
	document.getElementById("btn-new-speak-word").addEventListener("click", pickNewSpeakTarget);
	document.getElementById("btn-listen-target").addEventListener("click", () => readAloudPractice(currentSpeakTarget));
	micBtn.addEventListener("click", startListening);
}

function pickNewSpeakTarget() {
	currentSpeakTarget = PRACTICE_SENTENCES[Math.floor(Math.random() * PRACTICE_SENTENCES.length)];
	document.getElementById("speak-word").textContent = currentSpeakTarget;
	document.getElementById("speak-result").style.display = "none";
	document.getElementById("speak-hint").textContent = "Nhấn micro và đọc to câu ở trên.";
}

function readAloudPractice(text) {
	if (!("speechSynthesis" in window)) return;
	window.speechSynthesis.cancel();
	const utter = new SpeechSynthesisUtterance(text);
	utter.lang = "en-US";
	utter.rate = 0.9;
	window.speechSynthesis.speak(utter);
}

function startListening() {
	if (!recognizer) return;
	const micBtn = document.getElementById("btn-mic");
	micBtn.disabled = true;
	micBtn.textContent = "🎙️ Đang nghe...";
	document.getElementById("speak-hint").textContent = "Đang lắng nghe bạn nói...";

	recognizer.onresult = (event) => {
		const heard = event.results[0][0].transcript;
		showSpeakResult(heard);
	};
	recognizer.onerror = () => {
		Notify.error("Không nhận diện được giọng nói, hãy thử lại.");
	};
	recognizer.onend = () => {
		micBtn.disabled = false;
		micBtn.textContent = "🎙️ Bắt đầu nói";
	};

	try {
		recognizer.start();
	} catch (e) {
		micBtn.disabled = false;
		micBtn.textContent = "🎙️ Bắt đầu nói";
	}
}

function showSpeakResult(heardText) {
	const score = similarityPercent(currentSpeakTarget, heardText);
	const resultBox = document.getElementById("speak-result");
	resultBox.style.display = "block";
	document.getElementById("speak-heard-text").textContent = heardText;
	document.getElementById("speak-score-number").textContent = `${score}%`;

	const label = score >= 90 ? "Xuất sắc! Phát âm rất chuẩn 🌟" : score >= 70 ? "Khá tốt, cố thêm chút nữa 👍" : "Hãy thử đọc chậm và rõ hơn nhé 💪";
	document.getElementById("speak-result-label").textContent = label;

	const circumference = 2 * Math.PI * 42;
	const fill = document.getElementById("speak-score-fill");
	fill.style.strokeDasharray = `${circumference}`;
	fill.style.strokeDashoffset = `${circumference}`;
	fill.style.stroke = score >= 90 ? "var(--color-jade)" : score >= 70 ? "var(--color-gold)" : "var(--color-danger)";
	requestAnimationFrame(() => {
		fill.style.transition = "stroke-dashoffset .8s var(--ease-out)";
		fill.style.strokeDashoffset = `${circumference * (1 - score / 100)}`;
	});

	if (score >= 90) Notify.success("Phát âm tuyệt vời! 🎉");
}

/** Điểm giống nhau (0-100) giữa câu mẫu và câu nghe được, dựa trên khoảng cách Levenshtein cấp từ. */
function similarityPercent(target, heard) {
	const a = normalizeWords(target);
	const b = normalizeWords(heard);
	const dist = levenshtein(a, b);
	const maxLen = Math.max(a.length, b.length) || 1;
	return Math.max(0, Math.round((1 - dist / maxLen) * 100));
}

function normalizeWords(str) {
	return str.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim().split(/\s+/).filter(Boolean);
}

function levenshtein(a, b) {
	const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
	for (let j = 0; j <= b.length; j++) dp[0][j] = j;
	for (let i = 1; i <= a.length; i++) {
		for (let j = 1; j <= b.length; j++) {
			dp[i][j] = a[i - 1] === b[j - 1]
				? dp[i - 1][j - 1]
				: 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
		}
	}
	return dp[a.length][b.length];
}

/* ==========================================================================
   TIỆN ÍCH DÙNG CHUNG
   ========================================================================== */

function shuffle(arr) {
	const a = [...arr];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}

function escapeHtml(str) {
	if (str === null || str === undefined) return "";
	return String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeAttr(str) {
	return escapeHtml(str).replaceAll('"', "&quot;");
}
