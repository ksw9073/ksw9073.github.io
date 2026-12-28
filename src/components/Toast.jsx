import { useEffect, useRef, useState } from 'react';
import { TOAST_SHOW } from '../utils/toast';

// 화면 아래 가운데에 잠깐 떠오르는 안내(예: 채용 문의 전달 완료). App에 하나만 두고 showToast(문구)로 띄웁니다.
// 스타일은 global.css의 "토스트"에서 관리합니다.
const SHOW_MS = 4000; // 떠 있는 시간
const FADE_MS = 200; // 사라지는 시간(CSS .toast.is-hide와 같게)

export default function Toast() {
	const [message, setMessage] = useState('');
	// off: 숨김(아래 대기), show: 올라와 보임, hide: 그 자리에서 흐려지는 중
	const [phase, setPhase] = useState('off');
	const timers = useRef([]);

	useEffect(() => {
		const clear = () => {
			timers.current.forEach((id) => window.clearTimeout(id));
			timers.current = [];
		};
		const later = (fn, ms) => timers.current.push(window.setTimeout(fn, ms));
		const onShow = (e) => {
			clear();
			// 떠 있는 동안 다시 오면 문구를 바꾸고 시간을 처음부터. 같은 문구도 다시 읽히도록 잠깐 비웠다가 넣음
			setMessage('');
			later(() => {
				setMessage(e.detail);
				setPhase('show');
			}, 50);
			later(() => setPhase('hide'), 50 + SHOW_MS);
			later(
				() => {
					setPhase('off');
					setMessage('');
				},
				50 + SHOW_MS + FADE_MS
			);
		};
		window.addEventListener(TOAST_SHOW, onShow);
		return () => {
			window.removeEventListener(TOAST_SHOW, onShow);
			clear();
		};
	}, []);

	const cls = phase === 'off' ? '' : ` is-${phase}`;
	return (
		// 알림 영역은 늘 그려 두어야 문구가 들어올 때 화면 읽기가 읽어 줍니다.
		<div className={`toast${cls}`} role="status" aria-live="polite">
			<p className="toast-msg">{message}</p>
		</div>
	);
}
