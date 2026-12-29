import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import CheckIcon from './CheckIcon';
import InfoIcon from './InfoIcon';
import { TOAST_SHOW } from '../utils/toast';

// 하단 토스트 목록(App에 하나). showToast(문구, 'error')로 띄움
const MAX = 3; // 동시에 보이는 개수
const HIDE_MS = 2500; // 사라지기 시작
const REMOVE_MS = 3500; // 목록에서 제거
const MOVE_MS = 300; // 위로 밀려 올라가는 시간

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export default function Toast() {
	const [items, setItems] = useState([]);
	const boxRef = useRef(null);
	const nodes = useRef(new Map()); // id → 요소
	const tops = useRef(new Map()); // id → 지난 렌더의 위치(밀림 계산용)
	const timers = useRef(new Map()); // id → [사라짐, 제거]
	const order = useRef([]); // 화면에 있는 id(오래된 것부터)
	const nextId = useRef(0);

	useEffect(() => {
		const timerMap = timers.current;
		const drop = (id) => {
			(timerMap.get(id) || []).forEach((t) => window.clearTimeout(t));
			timerMap.delete(id);
		};
		const onShow = (e) => {
			const id = ++nextId.current;
			const { message, type } = e.detail;
			order.current.push(id);
			// 4번째부터는 가장 오래된 것(맨 위)부터 바로 제거
			while (order.current.length > MAX) drop(order.current.shift());
			setItems((list) => [...list, { id, message, type, hiding: false }].slice(-MAX));
			timerMap.set(id, [
				window.setTimeout(() => {
					setItems((list) => list.map((t) => (t.id === id ? { ...t, hiding: true } : t)));
				}, HIDE_MS),
				window.setTimeout(() => {
					timerMap.delete(id);
					order.current = order.current.filter((n) => n !== id);
					setItems((list) => list.filter((t) => t.id !== id));
				}, REMOVE_MS),
			]);
		};
		window.addEventListener(TOAST_SHOW, onShow);
		return () => {
			window.removeEventListener(TOAST_SHOW, onShow);
			[...timerMap.keys()].forEach(drop);
			order.current = [];
		};
	}, []);

	// 새 토스트가 아래에 붙으면 기존 것은 레이아웃상 순간 이동하므로, 이전 위치에서 제자리로 움직임(FLIP)
	useLayoutEffect(() => {
		const boxTop = boxRef.current.getBoundingClientRect().top;
		const seen = new Map();
		nodes.current.forEach((el, id) => {
			// offsetTop은 등장·사라짐 이동(translate)을 빼고 잰 위치
			const top = boxTop + el.offsetTop;
			const prev = tops.current.get(id);
			if (prev !== undefined && prev !== top && !reduceMotion.matches) {
				el.animate([{ transform: `translateY(${prev - top}px)` }, { transform: 'none' }], {
					duration: MOVE_MS,
					easing: 'ease-out',
				});
			}
			seen.set(id, top);
		});
		tops.current = seen;
	}, [items]);

	return (
		// 알림 영역은 늘 그려 둬야 새 문구를 화면 읽기가 읽음
		<div ref={boxRef} className="toast" role="status" aria-live="polite">
			{items.map((t) => (
				<p
					key={t.id}
					ref={(el) => {
						if (el) nodes.current.set(t.id, el);
						else nodes.current.delete(t.id);
					}}
					className={`toast-item${t.hiding ? ' is-hide' : ''}`}
				>
					{t.type === 'error' ? <InfoIcon size="18" /> : <CheckIcon size="18" strokeWidth="2.4" />}
					<span>{t.message}</span>
				</p>
			))}
		</div>
	);
}
