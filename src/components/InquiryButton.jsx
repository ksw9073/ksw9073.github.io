import { site } from '../data/site';
import { openInquiry } from '../utils/inquiry';

// "채용 문의" 버튼(헤더·사이드 메뉴·연락처). 모두 같은 팝업(InquiryDialog)을 엽니다.
// site.formKey가 비어 있으면 그리지 않습니다. 모양은 쓰는 곳의 className으로 정합니다.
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
