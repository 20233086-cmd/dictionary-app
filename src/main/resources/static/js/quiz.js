let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let selectedAudience = "STUDENTS";

const PREFIXES = ["A", "B", "C", "D"];

document.addEventListener("DOMContentLoaded", () => {
	renderHeader("quiz");
	if (!requireLogin("quiz.html")) return;
	renderStartScreen();
});

function renderStartScreen() {
	const area = document.getElementById("quiz-area");
	area.innerHTML = `
    <div class="card" style="text-align:center; padding: 46px 30px;">
      <p style="font-size:40px; margin-bottom:10px;">🧠</p>
      <p style="font-weight:700; font-size:19px; margin-bottom:8px;">Sẵn sàng kiểm tra trí nhớ?</p>
      <p class="page-subtitle" style="margin-bottom:20px;">Quiz sẽ ưu tiên các từ bạn cần ôn tập, sau đó tới từ yêu thích và từ ngẫu nhiên.</p>
      
      <div style="margin-bottom: 24px; text-align: left; max-width: 320px; margin-left: auto; margin-right: auto;">
        <label for="audience-select" style="display: block; font-weight: 600; margin-bottom: 8px; font-size: 14px;">
          Đối tượng người học:
        </label>
        <select id="audience-select" class="form-control" style="width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--color-border, #ccc); outline: none;">
          <option value="KIDS">👶 Trẻ em (KIDS)</option>
          <option value="STUDENTS" selected>🎓 Học sinh / Sinh viên (STUDENTS)</option>
          <option value="ADULTS">👨‍💼 Người lớn (ADULTS)</option>
          <option value="ADVANCED">🚀 Nâng cao / Luyện thi (ADVANCED)</option>
        </select>
      </div>

      <button class="btn btn--primary" id="btn-start-quiz">Bắt đầu Quiz (10 câu)</button>
    </div>
  `;
	document.getElementById("btn-start-quiz").addEventListener("click", startQuiz);
}

async function startQuiz() {
	const area = document.getElementById("quiz-area");
	const audienceSelect = document.getElementById("audience-select");
	if (audienceSelect) {
		selectedAudience = audienceSelect.value;
	}

	area.innerHTML = `<div class="loading-inline">Đang tạo câu hỏi...</div>`;

	try {
		const res = await Api.get(`/quiz/daily?count=10&targetAudience=${selectedAudience}`);
		// Tự động bóc tách dữ liệu dù API trả về mảng trực tiếp hoặc bọc trong ApiResponse
		quizQuestions = Array.isArray(res) ? res : (res.data || []);
		quizIndex = 0;
		quizScore = 0;

		if (!quizQuestions.length) {
			area.innerHTML = `<div class="alert alert--error" style="display:block;">Chưa đủ dữ liệu từ vựng để tạo quiz. Hãy học và lưu thêm từ nhé!</div>`;
			return;
		}
		renderQuestion();
	} catch (err) {
		area.innerHTML = `<div class="alert alert--error" style="display:block;">${escapeHtml(err.message)}</div>`;
	}
}

function renderQuestion() {
	const area = document.getElementById("quiz-area");

	if (quizIndex >= quizQuestions.length) {
		renderResult();
		return;
	}

	const q = quizQuestions[quizIndex];

	area.innerHTML = `
    <div class="quiz-progress">
      <span>Câu ${quizIndex + 1} / ${quizQuestions.length}</span>
      <span>Điểm: ${quizScore}</span>
    </div>
    <div class="quiz-question">
      <p class="quiz-question__prompt">${escapeHtml(q.english)}</p>
      ${q.phonetic ? `<p class="quiz-question__phonetic">/${escapeHtml(q.phonetic)}/</p>` : ""}
      ${q.hint ? `<p style="font-size: 13px; color: #0d6efd; margin-top: 6px; text-align: center;">💡 ${escapeHtml(q.hint)}</p>` : ""}
      
      <div class="quiz-options" id="quiz-options" style="margin-top: 20px;">
        ${q.options.map((opt, i) => `
          <button type="button" class="quiz-option" data-index="${i}" style="display: flex; align-items: center; gap: 10px; text-align: left;">
            <strong style="min-width: 22px; height: 22px; line-height: 22px; background: rgba(0,0,0,0.06); border-radius: 50%; text-align: center; font-size: 13px;">${PREFIXES[i]}</strong>
            <span>${escapeHtml(opt)}</span>
          </button>
        `).join("")}
      </div>
    </div>
  `;

	document.querySelectorAll("#quiz-options .quiz-option").forEach((btn) => {
		btn.addEventListener("click", () => selectAnswer(parseInt(btn.getAttribute("data-index"), 10), q));
	});
}

function selectAnswer(selectedIndex, question) {
	const buttons = document.querySelectorAll("#quiz-options .quiz-option");
	buttons.forEach((btn) => (btn.disabled = true));

	const isCorrect = selectedIndex === question.correctIndex;
	if (isCorrect) quizScore++;

	buttons[question.correctIndex].classList.add("is-correct");
	if (!isCorrect) buttons[selectedIndex].classList.add("is-wrong");

	const area = document.getElementById("quiz-area");
	const nextBtn = document.createElement("button");
	nextBtn.className = "btn btn--primary btn--block";
	nextBtn.style.marginTop = "18px";
	nextBtn.textContent = quizIndex === quizQuestions.length - 1 ? "Xem kết quả" : "Câu tiếp theo →";
	nextBtn.addEventListener("click", () => {
		quizIndex++;
		renderQuestion();
	});
	area.querySelector(".quiz-question").appendChild(nextBtn);
}

async function renderResult() {
	const area = document.getElementById("quiz-area");
	const total = quizQuestions.length;
	const percent = Math.round((quizScore / total) * 100);

	let comment = "Cố lên nhé, ôn thêm chút nữa!";
	if (percent >= 90) comment = "Xuất sắc! Bạn nhớ từ vựng rất tốt 🎉";
	else if (percent >= 70) comment = "Khá tốt! Chỉ còn vài từ cần ôn thêm.";
	else if (percent >= 50) comment = "Tạm ổn, hãy ôn lại các từ sai ở mục Flashcard.";

	// Lưu kết quả làm bài vào Database qua Backend API
	try {
		await Api.post("/quiz/submit", {
			totalQuestions: total,
			correctAnswers: quizScore,
			targetAudience: selectedAudience
		});
		Notify.success(`Đã lưu kết quả Quiz: ${quizScore}/${total} câu đúng!`);
	} catch (err) {
		console.error("Không thể lưu kết quả quiz:", err);
	}

	area.innerHTML = `
    <div class="card quiz-result" style="text-align: center; padding: 36px 20px;">
      <p style="font-size: 44px; margin-bottom: 8px;">🎉</p>
      <p class="quiz-result__score" style="font-size: 32px; font-weight: 700; margin-bottom: 4px;">${quizScore}/${total}</p>
      <p style="color: var(--color-muted, #666); font-size: 14px; margin-bottom: 12px;">Đúng ${percent}%</p>
      <p class="quiz-result__label" style="margin-bottom: 24px; font-weight: 500;">${comment}</p>
      <div style="display:flex; gap:10px; justify-content:center;">
        <button class="btn btn--primary" id="btn-retry-quiz">Làm lại</button>
        <a href="flashcards.html" class="btn btn--ghost">Ôn Flashcard</a>
      </div>
    </div>
  `;
	document.getElementById("btn-retry-quiz").addEventListener("click", renderStartScreen);
}