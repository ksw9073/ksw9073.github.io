import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { asset } from '../utils/asset';
import { initStickyHeader } from '../scripts/header';
import InquiryButton from './InquiryButton';
import { lockScroll, unlockScroll } from '../utils/scroll-lock';
import { menus } from '../data/nav';
import { site } from '../data/site';

// 메뉴가 열린 동안 Tab 키가 머무를 수 있는 요소(헤더의 로고·X 버튼 + 메뉴 안 링크)
const FOCUSABLE = '.hd-in a, .hd-in button, .side-menu a, .side-menu button';

export default function Header() {
	const headerRef = useRef(null);
	const innerRef = useRef(null);
	const btnRef = useRef(null);
	const menuRef = useRef(null);
	const { pathname } = useLocation();
	const isHome = pathname === '/';
	// 모바일(767px 이하) 전체 메뉴 열림 상태. 데스크톱에서는 메뉴가 항상 보이므로 상태와 무관합니다.
	const [open, setOpen] = useState(false);
	// 닫은 뒤 햄버거 버튼으로 초점을 되돌릴지(페이지 이동·화면 확대로 닫힐 때는 되돌리지 않음)
	const refocus = useRef(false);

	// 스크롤 방향에 따라 고정 헤더를 보이고 숨깁니다.
	useEffect(() => initStickyHeader(innerRef.current), []);

	// 페이지를 옮기면 메뉴를 닫습니다.
	useEffect(() => setOpen(false), [pathname]);

	// 닫힌 뒤 햄버거 버튼으로 초점을 돌려놓습니다(메뉴가 숨겨지는 렌더 뒤로 미룸).
	useEffect(() => {
		if (open || !refocus.current) return undefined;
		refocus.current = false;
		const id = window.setTimeout(() => btnRef.current?.focus(), 0);
		return () => window.clearTimeout(id);
	}, [open]);

	// 열려 있는 동안: 뒤 페이지 스크롤 잠금, 초점을 메뉴 안으로, Esc·화면이 768px 이상으로 넓어질 때 닫기
	// 닫히는 경우는 X 버튼, 메뉴 링크, Esc(채용 문의 팝업이 닫혀 있을 때), 폭 768px 이상뿐(빈 곳 터치는 스크롤일 수 있어 닫지 않음)
	useEffect(() => {
		if (!open) return undefined;
		const html = document.documentElement;
		const main = document.getElementById('main');
		const footer = document.querySelector('.site-footer');

		html.classList.add('menu-open');
		lockScroll();
		// 메뉴 뒤의 본문·푸터는 키보드와 화면 읽기에서 빠지게 합니다.
		if (main) main.inert = true;
		if (footer) footer.inert = true;
		// 지난번 스크롤 위치를 지우고 맨 위부터 보여 주며, 첫 메뉴 링크로 초점을 옮깁니다.
		menuRef.current.querySelector('.side-menu-in').scrollTop = 0;
		menuRef.current.querySelector('a').focus({ preventScroll: true });

		const closeAndFocus = () => {
			refocus.current = true;
			setOpen(false);
		};
		const onKey = (e) => {
			// 메뉴 위에 채용 문의 팝업이 열려 있으면 Esc·Tab은 팝업 몫(Esc는 팝업만 닫힘)
			if (html.classList.contains('modal-open') || e.target.closest?.('dialog')) return;
			if (e.key === 'Escape') {
				closeAndFocus();
				return;
			}
			// Tab이 헤더와 메뉴 안에서만 돌게 합니다.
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
		// 폭 기준이라 모바일 주소창이 접히며 높이만 바뀔 때는 닫히지 않음
		const mq = window.matchMedia('(min-width: 768px)');
		const onWide = (e) => e.matches && setOpen(false);
		document.addEventListener('keydown', onKey);
		mq.addEventListener('change', onWide);
		return () => {
			document.removeEventListener('keydown', onKey);
			mq.removeEventListener('change', onWide);
			if (main) main.inert = false;
			if (footer) footer.inert = false;
			// 잠금을 풀고 원래 스크롤 위치로 되돌린 뒤에 menu-open을 뗍니다(header.js가 이 되돌림을 스크롤로 착각하지 않게).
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
					{/* 오른쪽 묶음: PC는 메뉴 + 채용 문의, 767 이하는 채용 문의 + 햄버거(420 이하는 햄버거만) */}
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
			{/* 767px 이하에서만 쓰는 전체 메뉴. 닫혀 있으면 visibility: hidden이라 초점이 가지 않습니다. */}
			{/* 높이가 모자라면 헤더 줄 아래 영역(.side-menu-in)만 스크롤 */}
			{/* 같은 페이지 링크(주소가 바뀌지 않음)를 눌러도 닫히도록 링크 클릭 때 닫습니다. */}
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
						{/* 채용 문의: 메뉴를 연 채 그 위에 팝업이 열리고, 팝업을 닫으면 이 버튼으로 초점이 돌아옵니다. */}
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
