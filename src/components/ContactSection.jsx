import CheckIcon from './CheckIcon';
import InquiryButton from './InquiryButton';
import { site } from '../data/site';

// 홈 하단 연락처 영역(스타일: home.css "연락처")
export default function ContactSection() {
	return (
		<section className="contact">
			<div className="wrap">
				<h2 className="contact-h">
					<CheckIcon size="26" strokeWidth="2" />
					함께 일할 기회를 찾고 있습니다
				</h2>
				<a className="bigmail" href={`mailto:${site.email}`}>
					{site.email}
				</a>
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
