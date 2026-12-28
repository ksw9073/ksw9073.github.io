// 채용 문의 폼 입력 검사(InquiryDialog에서 사용). 오류가 없으면 빈 문자열을 돌려줍니다.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 회사명: 한글·영문·숫자·공백과 "(주)"만 허용합니다. "(주)"를 모두 지운 뒤 나머지를 검사합니다.
export function checkCompany(value) {
	const text = value.trim();
	if (!text) return '회사명을 입력해 주세요.';
	if (!/^[가-힣a-zA-Z0-9\s]+$/.test(text.replaceAll('(주)', ''))) {
		return '(주)를 제외한 특수문자는 입력할 수 없습니다.';
	}
	return '';
}

// 전화번호 형식(하이픈을 뺀 숫자 기준). 괄호로 묶은 덩어리 사이에 하이픈을 넣습니다.
const PHONES = [
	/^(01[016789])(\d{3,4})(\d{4})$/, // 휴대폰: 010-1234-5678, 011-123-4567
	/^(02)(\d{3,4})(\d{4})$/, // 서울: 02-123-4567, 02-1234-5678
	/^(0[3-6]\d)(\d{3,4})(\d{4})$/, // 지역번호: 031-123-4567, 031-1234-5678
	/^(1[5-9]\d{2})(\d{4})$/, // 대표번호(15XX·16XX·18XX 등): 1588-1234
];

// 숫자만으로 된 전화번호가 형식에 맞으면 하이픈을 넣은 값을, 아니면 null을 돌려줍니다.
function formatPhone(digits) {
	for (const re of PHONES) {
		const m = digits.match(re);
		if (m) return m.slice(1).join('-');
	}
	return null;
}

const CONTACT_FORMAT = '이메일 또는 전화번호 형식으로 입력해 주세요. (예: 010-0000-0000)';

// 연락처: @가 있으면 이메일, 없으면 전화번호(숫자와 하이픈만)로 검사합니다.
// 통과하면 value에 정리된 값(전화번호는 하이픈을 넣은 형태)을 담아 돌려줍니다.
export function checkContact(value) {
	const text = value.trim();
	if (!text) return { error: '연락처를 입력해 주세요.', value: text };
	if (text.includes('@')) {
		return { error: EMAIL.test(text) ? '' : CONTACT_FORMAT, value: text };
	}
	if (!/^[\d-]+$/.test(text)) return { error: CONTACT_FORMAT, value: text };
	const phone = formatPhone(text.replace(/-/g, ''));
	return phone ? { error: '', value: phone } : { error: CONTACT_FORMAT, value: text };
}

// 입력 중 하이픈 넣기: 숫자(와 하이픈)만 입력하는 중일 때 자릿수에 맞춰 하이픈을 넣습니다.
// 지역번호 자리(02는 2자리, 0으로 시작하면 3자리, 그 밖은 대표번호 4자리) 뒤는 남은 숫자가 8자리면 4-4, 그보다 적으면 3-4로 나눕니다.
// 형식보다 길게 입력하면 숫자를 지우지 않고 그대로 두어, 검사 때 오류로 알려 줍니다.
export function hyphenatePhone(value) {
	if (!/^[\d-]+$/.test(value)) return value;
	const digits = value.replace(/-/g, '');
	const head = digits.startsWith('02') ? 2 : digits.startsWith('0') ? 3 : 4;
	if (digits.length <= head) return digits;
	const rest = digits.slice(head);
	if (head === 4) return rest.length > 4 ? digits : `${digits.slice(0, 4)}-${rest}`;
	if (rest.length > 8) return digits;
	if (rest.length <= 3) return `${digits.slice(0, head)}-${rest}`;
	const mid = rest.length === 8 ? 4 : 3;
	return `${digits.slice(0, head)}-${rest.slice(0, mid)}-${rest.slice(mid)}`;
}

export function isEmail(value) {
	return EMAIL.test(value);
}
