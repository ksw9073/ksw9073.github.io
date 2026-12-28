// 토스트 띄우기 이벤트(Toast는 App에 하나)
export const TOAST_SHOW = 'toast:show';

export function showToast(message) {
	window.dispatchEvent(new CustomEvent(TOAST_SHOW, { detail: message }));
}
