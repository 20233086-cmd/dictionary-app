/**
 * Dictly — hệ thống thông báo (toast) mượt mà, thay thế alert() mặc định của trình duyệt.
 * Dùng: Notify.success("Đã lưu!"), Notify.error("Có lỗi"), Notify.info("..."), Notify.warn("...")
 */
const Notify = (() => {
	const ICONS = {
		success: "✓",
		error: "✕",
		info: "✦",
		warn: "!",
	};

	function ensureStack() {
		let stack = document.getElementById("toast-stack");
		if (!stack) {
			stack = document.createElement("div");
			stack.id = "toast-stack";
			stack.className = "toast-stack";
			stack.setAttribute("aria-live", "polite");
			document.body.appendChild(stack);
		}
		return stack;
	}

	function show(message, type = "info", duration = 3600) {
		if (!message) return;
		const stack = ensureStack();

		const toast = document.createElement("div");
		toast.className = `toast toast--${type}`;
		toast.innerHTML = `
      <span class="toast__icon">${ICONS[type] || ICONS.info}</span>
      <span class="toast__msg"></span>
      <button class="toast__close" type="button" aria-label="Đóng">×</button>
    `;
		toast.querySelector(".toast__msg").textContent = String(message);
		stack.appendChild(toast);

		// Trigger enter animation on next frame
		requestAnimationFrame(() => toast.classList.add("is-visible"));

		let timer = setTimeout(() => dismiss(toast), duration);

		const clear = () => {
			clearTimeout(timer);
			dismiss(toast);
		};
		toast.querySelector(".toast__close").addEventListener("click", clear);
		toast.addEventListener("mouseenter", () => clearTimeout(timer));
		toast.addEventListener("mouseleave", () => {
			timer = setTimeout(() => dismiss(toast), 1400);
		});

		return toast;
	}

	function dismiss(toast) {
		if (!toast || toast.classList.contains("is-leaving")) return;
		toast.classList.add("is-leaving");
		toast.classList.remove("is-visible");
		setTimeout(() => toast.remove(), 260);
	}

	return {
		show,
		success: (msg, duration) => show(msg, "success", duration),
		error: (msg, duration) => show(msg, "error", duration ?? 5000),
		info: (msg, duration) => show(msg, "info", duration),
		warn: (msg, duration) => show(msg, "warn", duration),
	};
})();

// Nâng cấp toàn bộ alert() có sẵn trong ứng dụng thành toast bo tròn, có hiệu ứng —
// không cần sửa lại từng chỗ gọi alert() trong các file js khác.
window.alert = function(message) {
	Notify.error(message);
};
