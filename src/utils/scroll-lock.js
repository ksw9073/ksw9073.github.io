// 메뉴·팝업 공용 스크롤 잠금. iOS 대응으로 overflow 대신 body를 고정(body.is-locked)
// 겹쳐 잠글 수 있어 개수를 세고, 마지막 해제 때만 실제로 풂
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
