import { useEffect, useRef } from 'react';
import { initTopButton } from '../scripts/top';

// 오른쪽 아래 고정 "맨 위로" 버튼(모든 페이지, Layout에서 그림). 보이기·숨기기와 클릭 동작은 scripts/top.js가 맡습니다.
// 숨김 상태는 visibility: hidden이라 Tab 초점이 가지 않습니다. 스타일은 global.css의 "맨 위로 버튼"에서 관리합니다.
export default function TopButton() {
	const ref = useRef(null);

	useEffect(() => initTopButton(ref.current), []);

	return (
		<button ref={ref} type="button" className="top-btn" aria-label="맨 위로">
			<svg viewBox="0 0 24 24" aria-hidden="true">
				<path d="M12 19V5M5 12l7-7 7 7" />
			</svg>
		</button>
	);
}
