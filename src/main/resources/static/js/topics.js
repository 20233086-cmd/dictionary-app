function escapeHtml(str) {
	if (!str) return '';
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}

function escapeAttr(str) {
	if (!str) return '';
	return String(str)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

const TOPIC_ICONS = { 'Technology': '💻', 'Education': '🎓', 'Travel': '✈️', 'Work & Career': '💼', 'Environment': '🌱', 'Communication': '💬', 'Personal Development': '🚀', 'Daily English': '☀️' };

document.addEventListener('DOMContentLoaded', async () => {
	renderHeader('topics');
	const grid = document.getElementById('topic-grid');
	try {
		const [topics, favoritedByTopic] = await Promise.all([
			Api.get('/words/topics'),
			loadFavoritedTopicCounts(),
		]);

		grid.innerHTML = topics.length
			? topics.map((t, i) => {
				const learned = favoritedByTopic[t] || 0;
				return `<button class="topic-card" data-topic="${escapeAttr(t)}" style="animation-delay:${i * 60}ms">
            <span class="topic-card__icon">${TOPIC_ICONS[t] || '📚'}</span>
            <strong>${escapeHtml(t)}</strong>
            <small>Khám phá từ vựng →</small>
            ${learned > 0 ? `<span class="topic-card__badge">⭐ ${learned} từ đã thích</span>` : ''}
          </button>`;
			}).join('')
			: `<div class="card empty-state"><p class="empty-state__title">Chưa có chủ đề</p></div>`;

		grid.querySelectorAll('[data-topic]').forEach(btn => btn.addEventListener('click', () => loadTopic(btn.dataset.topic)));
	} catch (e) {
		grid.innerHTML = `<div class="alert alert--error" style="display:block">${escapeHtml(e.message)}</div>`;
	}
});

async function loadFavoritedTopicCounts() {
	if (!Api.isLoggedIn()) return {};
	try {
		const favorites = await Api.get('/favorites');
		const counts = {};
		(favorites || []).forEach((w) => {
			if (!w.topic) return;
			counts[w.topic] = (counts[w.topic] || 0) + 1;
		});
		return counts;
	} catch (e) {
		return {};
	}
}

async function loadTopic(topic) {
	const el = document.getElementById('topic-result');
	el.innerHTML = `<div class="card loading-inline">Đang tải từ vựng...</div>`;
	try {
		const page = await Api.get('/words/topic/' + encodeURIComponent(topic) + '?size=50');
		const learnedCount = (page.content || []).filter((w) => w.favorited).length;
		el.innerHTML = `<div class="card">
      <div class="section-heading">
        <div>
          <p class="side-card__label">CHỦ ĐỀ</p>
          <h2>${escapeHtml(topic)}</h2>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          ${learnedCount ? `<span class="badge badge--jade">⭐ ${learnedCount} đã thích</span>` : ''}
          <span class="badge">${page.totalElements} từ</span>
        </div>
      </div>
      <div class="vocab-grid">${(page.content || []).map(w => `
        <a class="vocab-card ${w.favorited ? 'vocab-card--favorited' : ''}" href="index.html?word=${encodeURIComponent(w.english)}">
          <div>
            <strong>${escapeHtml(w.english)}</strong>
            ${w.phonetic ? `<small>${escapeHtml(w.phonetic)}</small>` : ''}
          </div>
          <span>${escapeHtml(w.meanings?.[0]?.vietnamese || '')}</span>
          ${w.favorited ? `<i class="vocab-card__star" title="Đã yêu thích">⭐</i>` : ''}
          ${w.level ? `<em>${escapeHtml(w.level)}</em>` : ''}
        </a>`).join('')}
      </div>
    </div>`;
		window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
	} catch (e) {
		el.innerHTML = `<div class="alert alert--error" style="display:block">${escapeHtml(e.message)}</div>`;
	}
}
