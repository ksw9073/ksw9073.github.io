// 프로젝트 목록 회사 탭 필터. 줄은 React가 모두 그려 두고 여기서는 보이기·숨기기와 탭 표시만
import $ from 'jquery';

// root: 탭과 목록을 감싼 요소. 정리 함수를 돌려줌
export function initProjectFilter(root) {
	const $tabs = $(root).find('[data-filter]');
	const $rows = $(root).find('.row');

	function selectTab(filter) {
		$tabs.each(function () {
			const selected = $(this).data('filter') === filter;
			$(this).toggleClass('on', selected).attr('aria-pressed', String(selected));
		});
	}

	function showRows(filter) {
		$rows.each(function () {
			$(this).toggle(filter === 'all' || $(this).data('company') === filter);
		});
	}

	$tabs.on('click', function () {
		const filter = $(this).data('filter');
		selectTab(filter);
		showRows(filter);
	});

	return function () {
		$tabs.off('click');
	};
}
