// 뒤 페이지 스크롤 잠금(모바일 메뉴·채용 문의 팝업이 함께 씀).
// iOS 사파리 대응으로 overflow 대신 body를 현재 위치에 고정합니다(body.is-locked, global.css).
// 메뉴 위에 팝업이 열리는 것처럼 겹쳐 잠글 수 있어, 몇 곳이 잠갔는지 세고 마지막 하나가 풀 때만 실제로 풉니다.
let count = 0;
let savedY = 0;

export function lockScroll() {
	if (count === 0) {
		savedY = window.scrollY;
		document.body.style.top = `-${savedY}px`;
		document.body.classList.add('is-locked');
	}
	count += 1;
}

export function unlockScroll() {
	if (count === 0) return;
	count -= 1;
	if (count > 0) return;
	document.body.classList.remove('is-locked');
	document.body.style.top = '';
	window.scrollTo(0, savedY);
}
