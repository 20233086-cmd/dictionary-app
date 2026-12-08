document.addEventListener('DOMContentLoaded', () => {
	renderHeader('');
	const ta = document.getElementById('sentence'),
		count = document.getElementById('char-count'),
		btn = document.getElementById('btn-correct');
	ta.addEventListener('input', () => count.textContent = ta.value.length);
	document.getElementById('btn-example').onclick = () => {
		ta.value = 'I have study English for two years.';
		count.textContent = ta.value.length;
		ta.focus();
	};
	btn.onclick = async () => {
		const sentence = ta.value.trim();
		if (!sentence) {
			alert('Vui lòng nhập câu tiếng Anh.');
			return;
		}
		btn.disabled = true;
		btn.textContent = 'AI đang phân tích...';
		const out = document.getElementById('ai-result');
		out.innerHTML = '<div class="loading-inline">Đang kiểm tra câu...</div>';
		try {
			const text = await Api.post('/ai/correct', { sentence });
			out.innerHTML = `<div class="ai-answer">
			<div class="ai-answer__title">✦ Kết quả từ Dictly AI</div>
			<div class="ai-answer__body">${formatAi(text)}</div>
			</div>`;
		}
		catch (e) {
			out.innerHTML = `<div class="alert alert--error" style="display:block">${escapeHtml(e.message)}</div>`;
		}
		finally {
			btn.disabled = false;
			btn.textContent = '✦ Kiểm tra với AI';
		}
	}
});
function formatAi(text) {
	return escapeHtml(text).replace(/\n/g, '<br>').replace(/(Câu sửa:|Đánh giá:|Giải thích:|Cách nói tự nhiên hơn:)/g, '<strong>$1</strong>');
}
