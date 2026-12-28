// 맨 위로 버튼: 화면 높이의 절반쯤 내려가면 .is-show(움직임은 CSS),
// 누르면 맨 위로(동작 줄이기면 즉시) 올라가고 본문(#main)에 초점
import $ from 'jquery';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// root: 버튼. 정리 함수를 돌려줌
export function initTopButton(root) {
	const $btn = $(root);
	const $win = $(window);
	let waiting = false; // 한 프레임에 한 번만 계산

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
		// 버튼이 곧 숨겨지므로 초점을 먼저 본문으로(화면은 그대로) 옮긴 뒤 올림
		const main = document.getElementById('main');
		if (main) main.focus({ preventScroll: true });
		window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
	});
	update();

	return function () {
		$win.off('.topButton');
		$btn.off('.topButton');
	};
}
