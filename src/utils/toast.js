// 토스트 띄우기 이벤트(Toast는 App에 하나). type: 'success'(체크 아이콘) 또는 'error'(안내 아이콘)
export const TOAST_SHOW = 'toast:show';

export function showToast(message, type = 'success') {
	window.dispatchEvent(new CustomEvent(TOAST_SHOW, { detail: { message, type } }));
}
