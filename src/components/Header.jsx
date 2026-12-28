import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { asset } from '../utils/asset';
import { initStickyHeader } from '../scripts/header';
import InquiryButton from './InquiryButton';
import { lockScroll, unlockScroll } from '../utils/scroll-lock';
import { menus } from '../data/nav';
import { site } from '../data/site';

// 메뉴가 열린 동안 Tab이 도는 요소(헤더 + 메뉴)
const FOCUSABLE = '.hd-in a, .hd-in button, .side-menu a, .side-menu button';

export default function Header() {
	const headerRef = useRef(null);
	const innerRef = useRef(null);
	const btnRef = useRef(null);
	const menuRef = useRef(null);
	const { pathname } = useLocation();
	const isHome = pathname === '/';
	// 767px 이하 전체 메뉴 열림 상태
	const [open, setOpen] = useState(false);
	// 닫힌 뒤 햄버거로 초점을 돌릴지(페이지 이동·화면 확대로 닫힐 때는 안 돌림)
	const refocus = useRef(false);

	useEffect(() => initStickyHeader(innerRef.current), []);

	useEffect(() => setOpen(false), [pathname]);

	// 메뉴가 숨겨진 렌더 뒤에 초점 복귀
	useEffect(() => {
		if (open || !refocus.current) return undefined;
		refocus.current = false;
		const id = window.setTimeout(() => btnRef.current?.focus(), 0);
		return () => window.clearTimeout(id);
	}, [open]);

	// 열린 동안: 스크롤 잠금·inert·초점 가두기. 닫힘은 X·메뉴 링크·Esc·폭 768 이상만(빈 곳 터치는 스크롤일 수 있어 제외)
	useEffect(() => {
		if (!open) return undefined;
		const html = document.documentElement;
		const main = document.getElementById('main');
		const footer = document.querySelector('.site-footer');

		html.classList.add('menu-open');
		lockScroll();
		// 메뉴 뒤 본문·푸터는 키보드·화면 읽기에서 제외
		if (main) main.inert = true;
		if (footer) footer.inert = true;
		// 매번 맨 위부터 보이고 첫 메뉴 링크로 초점
		menuRef.current.querySelector('.side-menu-in').scrollTop = 0;
		menuRef.current.querySelector('a').focus({ preventScroll: true });

		const closeAndFocus = () => {
			refocus.current = true;
			setOpen(false);
		};
		const onKey = (e) => {
			// 위에 채용 문의 팝업이 열려 있으면 Esc·Tab은 팝업 몫
			if (html.classList.contains('modal-open') || e.target.closest?.('dialog')) return;
			if (e.key === 'Escape') {
				closeAndFocus();
				return;
			}
			// Tab이 헤더·메뉴 안에서만 돌게
			if (e.key !== 'Tab') return;
			const items = [...headerRef.current.querySelectorAll(FOCUSABLE)];
			const first = items[0];
			const last = items[items.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		};
		// 폭 기준이라 주소창 접힘(높이 변화)으로는 닫히지 않음
		const mq = window.matchMedia('(min-width: 768px)');
		const onWide = (e) => e.matches && setOpen(false);
		document.addEventListener('keydown', onKey);
		mq.addEventListener('change', onWide);
		return () => {
			document.removeEventListener('keydown', onKey);
			mq.removeEventListener('change', onWide);
			if (main) main.inert = false;
			if (footer) footer.inert = false;
			// 스크롤 위치를 되돌린 뒤 menu-open을 떼야 header.js가 이를 스크롤로 착각하지 않음
			unlockScroll();
			html.classList.remove('menu-open');
		};
	}, [open]);

	return (
		<header className={`site-header${isHome ? ' is-home' : ''}`} ref={headerRef}>
			<div className="hd-in" ref={innerRef}>
				<div className="wrap bar">
					<Link to="/" className="brand">
						<img
							src={asset('images/logo-full.png')}
							alt="Kim Sungwoo Web Publisher 로고"
							width="141"
							height="35"
						/>
					</Link>
					{/* PC: 메뉴 + 채용 문의, 767 이하: 채용 문의 + 햄버거(420 이하는 햄버거만) */}
					<div className="hd-acts">
						<nav className="gnb" aria-label="주 메뉴">
							{menus.map((m) => (
								<NavLink key={m.to} to={m.to} end={m.end}>
									{m.label}
								</NavLink>
							))}
						</nav>
						<InquiryButton className="hd-inq" />
						<button
							ref={btnRef}
							type="button"
							className={`menu-btn${open ? ' is-open' : ''}`}
							aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
							aria-expanded={open}
							aria-controls="side-menu"
							onClick={() => {
								if (open) refocus.current = true;
								setOpen((v) => !v);
							}}
						>
							<span className="menu-bar" aria-hidden="true" />
							<span className="menu-bar" aria-hidden="true" />
							<span className="menu-bar" aria-hidden="true" />
						</button>
					</div>
				</div>
			</div>
			{/* 767px 이하 전체 메뉴. 닫혀 있으면 visibility: hidden이라 초점 제외 */}
			{/* 같은 페이지 링크(주소 변화 없음)도 닫히게 링크 클릭으로 닫음 */}
			<div
				id="side-menu"
				className={`side-menu${open ? ' is-open' : ''}`}
				ref={menuRef}
				onClick={(e) => e.target.closest('a') && setOpen(false)}
			>
				<div className="side-menu-in">
					<nav className="mnav" aria-label="전체 메뉴">
						{menus.map((m) => (
							<NavLink key={m.to} to={m.to} end={m.end}>
								<span className="ko">{m.label}</span>
								<span className="en" lang="en">
									{m.en}
								</span>
							</NavLink>
						))}
					</nav>
					<div className="mfoot">
						{/* 메뉴를 연 채 위에 팝업이 열리고, 닫으면 이 버튼으로 초점 복귀 */}
						<div className="mbtns">
							<InquiryButton className="pri" />
							<a href={site.github} target="_blank" rel="noopener noreferrer" title="새 창 열림">
								GitHub
							</a>
						</div>
						<p className="mcopy" lang="en">
							{site.copyright}
						</p>
					</div>
				</div>
			</div>
		</header>
	);
}
