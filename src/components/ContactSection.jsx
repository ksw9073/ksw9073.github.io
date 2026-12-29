import CheckIcon from './CheckIcon';
import InquiryButton from './InquiryButton';
import { site } from '../data/site';
import { showToast } from '../utils/toast';

// 메일 앱을 여는 대신 주소를 복사(clipboard는 https·localhost에서만 있어 실패도 안내)
async function copyEmail() {
	try {
		await navigator.clipboard.writeText(site.email);
		showToast('이메일 주소를 복사했습니다.');
	} catch {
		showToast('복사하지 못했습니다. 직접 입력해 주세요.', 'error');
	}
}

// 홈 하단 연락처 영역(스타일: home.css "연락처")
export default function ContactSection() {
	return (
		<section className="contact">
			<div className="wrap">
				<h2 className="contact-h">
					<CheckIcon size="26" strokeWidth="2" />
					함께 일할 기회를 찾고 있습니다
				</h2>
				<button
					type="button"
					className="bigmail"
					aria-label={`이메일 주소 ${site.email} 복사`}
					onClick={copyEmail}
				>
					{site.email}
				</button>
				<p className="contact-text">
					채용 제안이나 작업에 대한 질문은 <br className="br-m" />
					메일로 편하게 보내 주세요.
				</p>
				<div className="btn-row contact-btns">
					<InquiryButton className="contact-btn pri" />
					<a
						className="contact-btn line"
						title="새 창 열림"
						href={site.github}
						target="_blank"
						rel="noopener noreferrer"
					>
						GitHub
					</a>
				</div>
			</div>
		</section>
	);
}
