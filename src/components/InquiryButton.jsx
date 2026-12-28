import { site } from '../data/site';
import { openInquiry } from '../utils/inquiry';

// 채용 문의 버튼(헤더·메뉴·연락처 공용). formKey가 없으면 그리지 않음
export default function InquiryButton({ className }) {
	if (!site.formKey) return null;
	return (
		<button
			type="button"
			className={className}
			aria-haspopup="dialog"
			onClick={(e) => openInquiry(e.currentTarget)}
		>
			채용 문의
		</button>
	);
}
