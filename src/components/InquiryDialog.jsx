import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../data/site';
import { INQUIRY_OPEN } from '../utils/inquiry';
import { lockScroll, unlockScroll } from '../utils/scroll-lock';
import { checkCompany, checkContact, hyphenatePhone, isEmail } from '../utils/inquiry-check';

// 채용 문의 팝업(<dialog>). App에 하나만 두고, 헤더·사이드 메뉴·연락처의 "채용 문의" 버튼(InquiryButton)이 openInquiry()로 엽니다.
// 스타일은 global.css의 "채용 문의 팝업"에서 관리합니다.
// 보낸 내용은 Web3Forms가 메일로 전달합니다. site.formKey가 비어 있으면 App에서 이 컴포넌트를 그리지 않습니다.
const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT = 10000; // 응답이 이 시간(ms)을 넘기면 실패로 봅니다.
const EMPTY = { company: '', contact: '' };

export default function InquiryDialog() {
	const dialogRef = useRef(null);
	// 팝업을 연 버튼(닫으면 이 버튼으로 초점을 돌려놓음)
	const triggerRef = useRef(null);
	const doneRef = useRef(null);
	const companyRef = useRef(null);
	const contactRef = useRef(null);
	// 바깥(배경)에서 누르기 시작했는지. 입력란에서 끌다가 바깥에서 뗀 경우는 닫지 않습니다.
	const downOnBackdrop = useRef(false);
	// idle: 입력 중, sending: 전송 중, done: 전달 완료, error: 실패
	const [status, setStatus] = useState('idle');
	// 회사명·연락처 입력값과 칸별 오류 문구(빈 문자열이면 오류 없음)
	const [values, setValues] = useState(EMPTY);
	const [errors, setErrors] = useState(EMPTY);
	// 열 때마다 바꿔 폼을 새로 그립니다(메시지 칸까지 비우기).
	const [formKey, setFormKey] = useState(0);
	const id = useId();
	const { pathname } = useLocation();

	// 전달 완료 화면으로 바뀌면 폼(초점이 있던 문의하기 버튼)이 사라지므로, 초점을 닫기 버튼으로 옮깁니다.
	useEffect(() => {
		if (status === 'done') doneRef.current?.focus();
	}, [status]);

	// 어느 버튼에서든 openInquiry(버튼)를 부르면 이 팝업이 열립니다.
	useEffect(() => {
		const onOpen = (e) => {
			triggerRef.current = e.detail;
			openDialog();
		};
		window.addEventListener(INQUIRY_OPEN, onOpen);
		return () => window.removeEventListener(INQUIRY_OPEN, onOpen);
	}, []);

	// 열린 채로 주소가 바뀌면(브라우저 뒤로 가기) 닫습니다.
	useEffect(() => {
		if (dialogRef.current.open) dialogRef.current.close();
	}, [pathname]);

	// 열기: 뒤 페이지 스크롤을 잠그고 모달로 엽니다. 모바일 메뉴가 이미 잠가 두었으면 잠금은 겹쳐 세기만 합니다.
	function openDialog() {
		if (dialogRef.current.open) return;
		// modal-open이 붙어 있는 동안 header.js는 스크롤 상태를 바꾸지 않고, 모바일 메뉴는 Esc·Tab을 팝업에 맡깁니다.
		document.documentElement.classList.add('modal-open');
		lockScroll();
		// 다시 열면 입력값·오류·전송 상태를 처음으로 되돌립니다.
		setValues(EMPTY);
		setErrors(EMPTY);
		setStatus('idle');
		setFormKey((k) => k + 1);
		dialogRef.current.showModal();
	}

	// 닫힘(X·닫기 버튼·Esc·배경 클릭 모두 여기로): 잠금을 풀고(메뉴가 열려 있으면 메뉴 잠금은 유지) 여는 버튼으로 초점을 돌려놓습니다.
	function onClose() {
		unlockScroll();
		document.documentElement.classList.remove('modal-open');
		// 연 버튼이 보이면(메뉴 안 버튼은 메뉴가 열려 있는 동안) 그 버튼으로, 숨겨졌으면 햄버거 버튼, 그것도 없으면 본문으로.
		const trigger = triggerRef.current;
		const menuBtn = document.querySelector('.menu-btn');
		// checkVisibility는 iOS 사파리 17.4부터라, 없으면 크기·visibility로 대신 판단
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

	// 입력: 값을 반영하고, 그 칸에 오류가 있었다면 고치는 중이므로 바로 지웁니다.
	// 연락처는 숫자를 입력하는 중(글자 추가)일 때 자릿수에 맞춰 하이픈을 넣습니다. 지울 때는 그대로 둡니다.
	function onChange(e) {
		const { name } = e.target;
		let { value } = e.target;
		if (name === 'contact' && e.nativeEvent.inputType?.startsWith('insert')) value = hyphenatePhone(value);
		setValues((v) => ({ ...v, [name]: value }));
		if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }));
	}

	// 칸을 벗어날 때 검사합니다. 연락처가 맞는 전화번호면 하이픈 형태로 정리합니다.
	function onBlur(e) {
		const { name, value } = e.target;
		if (name === 'company') {
			setErrors((er) => ({ ...er, company: checkCompany(value) }));
			return;
		}
		const result = checkContact(value);
		setErrors((er) => ({ ...er, contact: result.error }));
		if (!result.error) setValues((v) => ({ ...v, contact: result.value }));
	}

	async function onSubmit(e) {
		e.preventDefault();
		const data = new FormData(e.currentTarget);
		// 두 칸을 모두 검사하고, 틀린 칸이 있으면 보내지 않고 첫 번째 틀린 칸으로 초점을 옮깁니다.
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
		// 스팸 방지용 숨은 체크박스가 체크되어 있으면 보내지 않습니다(사람은 볼 수 없는 칸).
		if (data.get('botcheck')) {
			setStatus('done');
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
					// 메일 본문에는 아래 이름 그대로 항목이 나옵니다. 메시지가 비어도 항목은 보이게 둡니다.
					회사명: company,
					연락처: contact,
					메시지: data.get('message').trim() || '(없음)',
					// 연락처가 이메일이면 메일에서 바로 답장할 수 있게 회신 주소로 지정합니다.
					...(isEmail(contact) && { replyto: contact }),
				}),
				signal: controller.signal,
			});
			const json = await res.json();
			if (!res.ok || !json.success) throw new Error('send failed');
			setStatus('done');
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
				// 카드(.inq-card)가 dialog를 꽉 채우므로, dialog 자신이 눌렸다면 바깥 배경입니다.
				if (downOnBackdrop.current && e.target === e.currentTarget) close();
			}}
		>
			<div className="inq-card">
				{/* 머리(제목 + 닫기). PC는 닫기를 카드 오른쪽 위에, 767px 이하는 한 줄 고정 헤더로(CSS만 다름) */}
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
				{status === 'done' ? (
					<div className="inq-done">
						<p role="status">문의가 전달되었습니다. 확인 후 남겨 주신 연락처로 답장드리겠습니다.</p>
						<button ref={doneRef} type="button" className="inq-submit" onClick={close}>
							닫기
						</button>
					</div>
				) : (
					<>
						<p className="inq-desc">회사명과 연락처를 남겨주시면 확인 후 바로 연락드리겠습니다.</p>
						{/* 실패 안내: 화면 읽기가 바로 읽도록 role="alert"(aria-live 포함) */}
						<div className="inq-msg" aria-live="assertive">
							{status === 'error' && (
								<p role="alert">
									전송하지 못했습니다. 잠시 후 다시 시도하시거나{' '}
									<a href={`mailto:${site.email}`}>{site.email}</a> 으로 연락 주세요.
								</p>
							)}
						</div>
						{/* noValidate: 브라우저 기본 말풍선 대신 칸 아래 문구로 안내(required는 화면 읽기용으로 둠) */}
						<form key={formKey} className="inq-form" onSubmit={onSubmit} noValidate>
							{/* 칸 아래 오류 문구(.inq-err)는 오류가 없어도 비운 채로 두어 자리를 지킵니다(나타나도 아래 칸·버튼이 밀리지 않음). */}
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
										onBlur={onBlur}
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
										onBlur={onBlur}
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
							{/* 스팸 방지: 화면 밖으로 뺀 체크박스(키보드·화면 읽기에서도 제외) */}
							<div className="inq-hp" aria-hidden="true">
								<input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
							</div>
							{/* 버튼 영역. 600px 이하에서 내용이 짧으면 화면 맨 아래, 길면 안내 문구 아래 */}
							<div className="inq-actions">
								<button type="submit" className="inq-submit" disabled={status === 'sending'}>
									{status === 'sending' ? '전송 중…' : '문의하기'}
								</button>
							</div>
						</form>
					</>
				)}
			</div>
		</dialog>
	);
}
