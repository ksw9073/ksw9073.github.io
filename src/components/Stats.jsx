import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../data/site';

// GoatCounter 방문 통계(statsCode가 있을 때만). SPA라 자동 집계를 끄고 경로가 바뀔 때 직접 집계
// localhost에서는 집계되지 않음
let loading = null;

function loadCounter() {
	if (!loading) {
		loading = new Promise((resolve, reject) => {
			const script = document.createElement('script');
			script.async = true;
			script.src = 'https://gc.zgo.at/count.js';
			script.dataset.goatcounter = `https://${site.statsCode}.goatcounter.com/count`;
			script.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
			script.onload = resolve;
			script.onerror = reject;
			document.head.append(script);
		});
	}
	return loading;
}

export default function Stats() {
	const { pathname } = useLocation();
	// 같은 경로 중복 집계 방지(개발 모드의 효과 두 번 실행 포함)
	const last = useRef('');

	useEffect(() => {
		if (!site.statsCode) return;
		// /web/까지 포함한 실제 주소로 집계
		const path = window.location.pathname;
		if (path === last.current) return;
		last.current = path;
		loadCounter()
			.then(() => window.goatcounter?.count({ path }))
			// 차단 등으로 못 불러와도 사이트 동작과 무관
			.catch(() => {});
	}, [pathname]);

	return null;
}
