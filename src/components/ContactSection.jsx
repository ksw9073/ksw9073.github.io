import CheckIcon from './CheckIcon';
import InquiryButton from './InquiryButton';
import { site } from '../data/site';

// 페이지 맨 아래 검은 연락처 영역(홈 전용). 스타일은 home.css·home.responsive.css의 "연락처"에서 관리합니다.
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
				{/* 버튼 줄: 채용 문의(공용 팝업을 엶, formKey가 있을 때만) + GitHub(새 창으로 열고, title로 알립니다) */}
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
