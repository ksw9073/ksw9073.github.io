// 채용 문의 팝업 열기 이벤트. trigger: 닫힌 뒤 초점을 돌려놓을 버튼
export const INQUIRY_OPEN = 'inquiry:open';

export function openInquiry(trigger) {
	window.dispatchEvent(new CustomEvent(INQUIRY_OPEN, { detail: trigger }));
}
