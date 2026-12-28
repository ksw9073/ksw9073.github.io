import { useEffect, useRef } from 'react';
import { initTopButton } from '../scripts/top';

// 맨 위로 버튼. 보이기·클릭은 scripts/top.js, 숨김은 visibility: hidden이라 초점 제외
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
