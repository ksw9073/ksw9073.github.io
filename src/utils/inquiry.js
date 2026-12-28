// 채용 문의 팝업을 여는 공용 함수.
// 팝업(InquiryDialog)은 App에 하나만 있고, 이 이벤트를 받아 열립니다. trigger는 누른 버튼(닫힌 뒤 초점을 돌려놓을 곳)입니다.
export const INQUIRY_OPEN = 'inquiry:open';

export function openInquiry(trigger) {
	window.dispatchEvent(new CustomEvent(INQUIRY_OPEN, { detail: trigger }));
}
