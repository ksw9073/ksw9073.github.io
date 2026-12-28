import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../data/site';
import { INQUIRY_OPEN } from '../utils/inquiry';
import { showToast } from '../utils/toast';
import { lockScroll, unlockScroll } from '../utils/scroll-lock';
import { checkCompany, checkContact, hyphenatePhone, isEmail } from '../utils/inquiry-check';

// 채용 문의 팝업(<dialog>, App에 하나). openInquiry()로 열고 Web3Forms로 메일 전송
const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT = 10000; // 응답 제한 시간(ms)
const EMPTY = { company: '', contact: '' };
const DONE_MESSAGE = '문의가 접수되었습니다.';

export default function InquiryDialog() {
	const dialogRef = useRef(null);
	// 연 버튼(닫으면 여기로 초점 복귀)
	const triggerRef = useRef(null);
	const companyRef = useRef(null);
	const contactRef = useRef(null);
	// 배경에서 누르기 시작했을 때만 닫음(입력란에서 끌다 밖에서 뗀 경우 제외)
	const downOnBackdrop = useRef(false);
	// idle·sending·error(성공은 팝업을 닫고 토스트)
	const [status, setStatus] = useState('idle');
	const [values, setValues] = useState(EMPTY);
	const [errors, setErrors] = useState(EMPTY);
	// 열 때마다 바꿔 폼을 새로 그림(메시지 칸까지 비움)
	const [formKey, setFormKey] = useState(0);
	const id = useId();
	const { pathname } = useLocation();

	useEffect(() => {
		const onOpen = (e) => {
			triggerRef.current = e.detail;
			openDialog();
		};
		window.addEventListener(INQUIRY_OPEN, onOpen);
		return () => window.removeEventListener(INQUIRY_OPEN, onOpen);
	}, []);

	// 열린 채 주소가 바뀌면(뒤로 가기) 닫음
	useEffect(() => {
		if (dialogRef.current.open) dialogRef.current.close();
	}, [pathname]);

	// 메뉴가 이미 잠갔어도 scroll-lock이 개수로 관리
	function openDialog() {
		if (dialogRef.current.open) return;
		// modal-open: header.js 정지, 메뉴는 Esc·Tab을 팝업에 맡김
		document.documentElement.classList.add('modal-open');
		lockScroll();
		setValues(EMPTY);
		setErrors(EMPTY);
		setStatus('idle');
		setFormKey((k) => k + 1);
		dialogRef.current.showModal();
	}

	// 닫힘(X·Esc·배경 모두): 잠금 해제 후 초점 복귀
	function onClose() {
		unlockScroll();
		document.documentElement.classList.remove('modal-open');
		// 연 버튼 → 햄버거 → 본문 중 보이는 곳으로
		const trigger = triggerRef.current;
		const menuBtn = document.querySelector('.menu-btn');
		// checkVisibility는 iOS 사파리 17.4부터라 없으면 크기·visibility로 판단
		const visible = (el) => {
			if (!el?.isConnected) return false;
			if (el.checkVisibility) return el.checkVisibility({ visibilityProperty: true });
			return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
		};
		const target = [trigger, menuBtn].find(visible) || document.getElementById('main');
		target?.focus({ preventScroll: true });
	}

	function close() {
		dialogRef.current.close();
	}

	// 입력하면 그 칸 오류를 지움. 연락처는 글자를 넣을 때만 하이픈 정리(지울 때는 그대로)
	function onChange(e) {
		const { name } = e.target;
		let { value } = e.target;
		if (name === 'contact' && e.nativeEvent.inputType?.startsWith('insert')) value = hyphenatePhone(value);
		setValues((v) => ({ ...v, [name]: value }));
		if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }));
	}

	// 성공: 비우고 닫은 뒤 토스트
	function finish() {
		setValues(EMPTY);
		setErrors(EMPTY);
		setStatus('idle');
		close();
		showToast(DONE_MESSAGE);
	}

	async function onSubmit(e) {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		// 검사는 문의하기 때만. 틀린 칸이 있으면 첫 칸으로 초점
		const companyError = checkCompany(values.company);
		const contactResult = checkContact(values.contact);
		setErrors({ company: companyError, contact: contactResult.error });
		if (companyError || contactResult.error) {
			(companyError ? companyRef : contactRef).current.focus();
			return;
		}
		const company = values.company.trim();
		const contact = contactResult.value;
		setValues((v) => ({ ...v, contact }));
		// 숨은 스팸 방지 칸이 체크되면 보내지 않고 성공처럼 처리
		if (data.get('botcheck')) {
			finish();
			return;
		}
		setStatus('sending');
		const controller = new AbortController();
		const timer = window.setTimeout(() => controller.abort(), TIMEOUT);
		try {
			const res = await fetch(ENDPOINT, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify({
					access_key: site.formKey,
					subject: `[포트폴리오] 채용 문의 - ${company}`,
					from_name: '포트폴리오 문의 폼',
					// 메일 본문 항목 이름. 메시지가 비어도 항목은 남김
					회사명: company,
					연락처: contact,
					메시지: data.get('message').trim() || '(없음)',
					// 이메일이면 메일에서 바로 답장하도록 회신 주소 지정
					...(isEmail(contact) && { replyto: contact }),
				}),
				signal: controller.signal,
			});
			const json = await res.json();
			if (!res.ok || json.success !== true) throw new Error('send failed');
			finish();
		} catch {
			setStatus('error');
		} finally {
			window.clearTimeout(timer);
		}
	}

	return (
		<dialog
			ref={dialogRef}
			className="inq"
			aria-labelledby={`${id}-title`}
			onClose={onClose}
			onPointerDown={(e) => {
				downOnBackdrop.current = e.target === e.currentTarget;
			}}
			onClick={(e) => {
				// 카드가 dialog를 꽉 채우므로 dialog 자체가 눌렸으면 배경
				if (downOnBackdrop.current && e.target === e.currentTarget) close();
			}}
		>
			<div className="inq-card">
				{/* PC는 X가 카드 오른쪽 위, 767 이하는 한 줄 헤더(CSS만 다름) */}
				<div className="inq-head">
					<h2 className="inq-title" id={`${id}-title`}>
						채용 문의
					</h2>
					<button type="button" className="inq-x" aria-label="닫기" onClick={close}>
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M6 6l12 12M18 6L6 18" />
						</svg>
					</button>
				</div>
				<p className="inq-desc">회사명과 연락처를 남겨주시면 확인 후 바로 연락드리겠습니다.</p>
				<div className="inq-msg" aria-live="assertive">
					{status === 'error' && (
						<p role="alert">
							전송하지 못했습니다. 잠시 후 다시 시도하시거나{' '}
							<a href={`mailto:${site.email}`}>{site.email}</a> 으로 연락 주세요.
						</p>
					)}
				</div>
				{/* noValidate: 브라우저 말풍선 대신 칸 아래 문구로 안내 */}
				<form key={formKey} className="inq-form" onSubmit={onSubmit} noValidate>
					{/* 오류 문구(.inq-err)는 비어 있어도 그려 자리를 지킴 */}
					<div className="inq-field">
						<label htmlFor={`${id}-company`}>
							회사명
							<span className="inq-req" aria-hidden="true">
								*
							</span>
						</label>
						<div className="inq-input">
							<input
								ref={companyRef}
								id={`${id}-company`}
								name="company"
								type="text"
								maxLength={80}
								autoComplete="organization"
								placeholder="회사명을 입력해 주세요"
								required
								value={values.company}
								onChange={onChange}
								aria-invalid={errors.company ? true : undefined}
								aria-describedby={errors.company ? `${id}-company-err` : undefined}
							/>
						</div>
						<p className="inq-err" id={`${id}-company-err`} role="alert">
							{errors.company}
						</p>
					</div>
					<div className="inq-field">
						<label htmlFor={`${id}-contact`}>
							연락처
							<span className="inq-req" aria-hidden="true">
								*
							</span>
						</label>
						<div className="inq-input">
							<input
								ref={contactRef}
								id={`${id}-contact`}
								name="contact"
								type="text"
								maxLength={120}
								placeholder="이메일 또는 전화번호"
								required
								value={values.contact}
								onChange={onChange}
								aria-invalid={errors.contact ? true : undefined}
								aria-describedby={errors.contact ? `${id}-contact-err` : undefined}
							/>
						</div>
						<p className="inq-err" id={`${id}-contact-err`} role="alert">
							{errors.contact}
						</p>
					</div>
					<div className="inq-field">
						<label htmlFor={`${id}-message`}>메시지</label>
						<div className="inq-input is-area">
							<textarea
								id={`${id}-message`}
								name="message"
								rows={5}
								maxLength={1500}
								placeholder="포지션, 근무 형태 등 자유롭게 적어주세요."
							/>
						</div>
						<p className="inq-note">
							입력하신 내용은 문의 회신 목적으로만 사용되며 별도로 저장되지 않습니다.
						</p>
					</div>
					{/* 스팸 방지 칸(화면 밖, 키보드·화면 읽기 제외) */}
					<div className="inq-hp" aria-hidden="true">
						<input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
					</div>
					<div className="inq-actions">
						<button type="submit" className="inq-submit" disabled={status === 'sending'}>
							{status === 'sending' ? '전송 중…' : '문의하기'}
						</button>
					</div>
				</form>
			</div>
		</dialog>
	);
}
