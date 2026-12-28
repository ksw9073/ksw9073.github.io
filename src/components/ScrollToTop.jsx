import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// 페이지 이동 시 맨 위로, 새 페이지임을 알리게 본문에 초점(첫 접속 제외)
export default function ScrollToTop() {
	const { pathname } = useLocation();
	const first = useRef(true);
	useEffect(() => {
		window.scrollTo(0, 0);
		if (first.current) {
			first.current = false;
			return;
		}
		const main = document.getElementById('main');
		if (main) main.focus({ preventScroll: true });
	}, [pathname]);
	return null;
}
