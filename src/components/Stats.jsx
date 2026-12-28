import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../data/site';

// 방문 통계(GoatCounter). site.statsCode가 있을 때만 스크립트를 한 번 불러옵니다.
// SPA라 첫 로드 자동 집계는 끄고(no_onload), 주소(경로)가 바뀔 때마다 한 번씩 직접 집계합니다.
// GoatCounter 스크립트는 localhost 같은 로컬 주소에서는 집계하지 않습니다.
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
	// 마지막으로 집계한 경로. 같은 경로를 두 번 세지 않습니다(개발 모드에서 효과가 두 번 실행되는 경우 포함).
	const last = useRef('');

	useEffect(() => {
		if (!site.statsCode) return;
		// 배포 경로(/web/)까지 포함한 실제 주소로 집계합니다.
		const path = window.location.pathname;
		if (path === last.current) return;
		last.current = path;
		loadCounter()
			.then(() => window.goatcounter?.count({ path }))
			// 광고 차단 등으로 스크립트를 못 불러와도 사이트 동작에는 영향이 없게 조용히 넘깁니다.
			.catch(() => {});
	}, [pathname]);

	return null;
}
