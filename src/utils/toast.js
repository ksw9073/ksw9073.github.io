// 토스트를 띄우는 공용 함수.
// 토스트(Toast)는 App에 하나만 있고, 이 이벤트를 받아 문구를 보여 줍니다(채용 문의 팝업 열기와 같은 방식).
export const TOAST_SHOW = 'toast:show';

export function showToast(message) {
	window.dispatchEvent(new CustomEvent(TOAST_SHOW, { detail: message }));
}
