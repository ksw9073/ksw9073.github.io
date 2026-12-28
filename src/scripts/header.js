// 고정 헤더: 아래로 스크롤해 원래 헤더가 벗어나면 위에서 내려오고, 위로 스크롤하면 올라가며 사라짐
// 상태는 .hd-in 클래스, 움직임은 CSS. 보이는 동안 html.hd-shown으로 다른 고정 요소(상세 사이드)가 비켜 섬
import $ from 'jquery';

const $html = $(document.documentElement);

const LIMIT = 80; // 헤더 높이를 잴 수 없을 때의 기본값(px)
const GAP = 4; // 이보다 작은 스크롤은 떨림으로 무시
const HIDE_MS = 400; // 사라짐 애니메이션 종료 신호가 없을 때의 대비 시간

// root: .hd-in. 정리 함수를 돌려줌
export function initStickyHeader(root) {
	const $hd = $(root);
	const $win = $(window);
	let lastY = window.scrollY;
	let waiting = false; // 한 프레임에 한 번만 계산
	let hideTimer = 0;

	function reset() {
		window.clearTimeout(hideTimer);
		$hd.removeClass('is-fixed is-show is-hide');
		$html.removeClass('hd-shown');
	}

	function show() {
		window.clearTimeout(hideTimer);
		$hd.addClass('is-fixed is-show').removeClass('is-hide');
		$html.addClass('hd-shown');
	}

	function hide() {
		$hd.addClass('is-hide').removeClass('is-show');
		// 올라가기 시작할 때 바로 떼야 상세 사이드도 같이 올라감
		$html.removeClass('hd-shown');
		// 애니메이션이 끝나면 고정 해제(동작 줄이기에서도 대비 시간 뒤 해제)
		window.clearTimeout(hideTimer);
		hideTimer = window.setTimeout(reset, HIDE_MS);
	}

	function update() {
		waiting = false;
		// 메뉴·팝업이 열린 동안(body 고정으로 scrollY가 0)은 그대로 둠
		if ($html.hasClass('menu-open') || $html.hasClass('modal-open')) return;
		const y = window.scrollY;
		const diff = y - lastY;
		// 헤더 높이는 rem이라 좁은 화면에서 줄어들어 매번 잼
		const limit = root.offsetHeight || LIMIT;

		if (y <= limit) {
			reset();
			lastY = y;
			return;
		}
		if (Math.abs(diff) < GAP) return;

		if (diff > 0) {
			if (!$hd.hasClass('is-show')) show();
		} else if ($hd.hasClass('is-show')) {
			hide();
		}
		lastY = y;
	}

	function onScroll() {
		if (waiting) return;
		waiting = true;
		window.requestAnimationFrame(update);
	}

	$win.on('scroll.stickyHeader', onScroll);
	update();

	return function () {
		$win.off('scroll.stickyHeader');
		window.clearTimeout(hideTimer);
		$html.removeClass('hd-shown');
	};
}
