// 홈 스크롤 등장 모션(한 번만). 모양·시간은 CSS(home.css), 여기서는 is-in과 순서만
import $ from 'jquery';

// root: 홈 페이지 영역. 정리 함수를 돌려줌
export function initReveal(root) {
	const $items = $(root).find('.rv');
	const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// 끝난 요소는 rv를 빼서 원래 스타일로
	function finishReveal(el) {
		$(el).removeClass('rv is-in').css('--rv-order', '');
	}

	// 동작 줄이기 설정이거나 IntersectionObserver가 없으면 바로 보여 줌
	if (reduceMotion || !('IntersectionObserver' in window)) {
		$items.each(function () {
			finishReveal(this);
		});
		return function () {};
	}

	// 함께 들어온 요소를 묶음(.rv-group)별로 0, 1, 2… 순서를 매겨 차례로
	function showItems(entries) {
		const visible = entries
			.filter((entry) => entry.isIntersecting)
			.map((entry) => entry.target)
			.sort((a, b) => $items.index(a) - $items.index(b)); // 화면 순서대로
		const countByGroup = new Map();

		visible.forEach((el) => {
			const group = $(el).closest('.rv-group').get(0) || el;
			const order = countByGroup.get(group) || 0;
			countByGroup.set(group, order + 1);

			observer.unobserve(el);
			$(el).css('--rv-order', order).addClass('is-in');
		});
	}

	const observer = new IntersectionObserver(showItems, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
	$items.each(function () {
		observer.observe(this);
	});

	// 자기 opacity 전환이 끝나면 정리(안쪽 요소의 transition은 무시)
	$items.on('transitionend', function (event) {
		if (event.target === this && event.originalEvent.propertyName === 'opacity') {
			finishReveal(this);
		}
	});

	return function () {
		observer.disconnect();
		$items.off('transitionend');
	};
}
