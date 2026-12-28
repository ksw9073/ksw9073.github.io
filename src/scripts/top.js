// 맨 위로(Top) 버튼.
// - 화면 높이의 절반쯤 내려가면 .is-show를 붙여 보이고, 맨 위 근처에서는 뗍니다. 나타나고 사라지는 움직임은 CSS(global.css)가 맡습니다.
// - 누르면 맨 위로 부드럽게 올라가고(동작 줄이기 설정이면 바로 이동), 초점을 본문(#main)으로 옮깁니다.
import $ from 'jquery';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Top 버튼을 연결하고, 이벤트를 해제하는 함수를 돌려줍니다. root: 버튼 요소
export function initTopButton(root) {
	const $btn = $(root);
	const $win = $(window);
	let waiting = false; // 한 프레임에 한 번만 계산하기 위한 표시

	function update() {
		waiting = false;
		$btn.toggleClass('is-show', window.scrollY > window.innerHeight / 2);
	}

	function onScroll() {
		if (waiting) return;
		waiting = true;
		window.requestAnimationFrame(update);
	}

	$win.on('scroll.topButton resize.topButton', onScroll);
	$btn.on('click.topButton', function () {
		// 버튼이 곧 숨겨지므로 초점을 먼저 본문으로 옮기고(화면은 움직이지 않게), 그다음 맨 위로 올립니다.
		const main = document.getElementById('main');
		if (main) main.focus({ preventScroll: true });
		window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
	});
	update();

	// 정리: 스크롤·크기 변경·클릭 이벤트를 해제합니다(페이지를 떠날 때 React가 호출).
	return function () {
		$win.off('.topButton');
		$btn.off('.topButton');
	};
}
