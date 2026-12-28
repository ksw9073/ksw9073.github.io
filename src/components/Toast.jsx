import { useEffect, useRef, useState } from 'react';
import { TOAST_SHOW } from '../utils/toast';

// 하단 토스트(App에 하나). showToast(문구)로 띄움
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
			// 떠 있으면 교체하고 시간 재시작. 같은 문구도 다시 읽히게 잠깐 비움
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
		// 알림 영역은 늘 그려 둬야 새 문구를 화면 읽기가 읽음
		<div className={`toast${cls}`} role="status" aria-live="polite">
			<p className="toast-msg">{message}</p>
		</div>
	);
}
