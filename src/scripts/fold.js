// 상세 사이드 Skills·Tools 태그 더보기/접기. 상태는 .fold.is-open, 높이·화살표는 CSS
import $ from 'jquery';

// root: 사이드(aside). 정리 함수를 돌려줌
export function initTagFold(root) {
	const $buttons = $(root).find('.fold-btn');

	function setOpen($button, open) {
		$button.closest('.fold').toggleClass('is-open', open);
		$button.attr('aria-expanded', String(open));
		$button.find('.fold-txt').text(open ? '접기' : '더보기');
	}

	// button이라 Enter·Space도 click으로 들어옴
	$buttons.on('click', function () {
		const isOpen = $(this).closest('.fold').hasClass('is-open');
		setOpen($(this), !isOpen);
	});

	return function () {
		$buttons.off('click');
	};
}
