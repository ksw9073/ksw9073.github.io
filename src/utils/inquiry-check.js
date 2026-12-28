// 채용 문의 입력 검사. 오류가 없으면 빈 문자열

// 이메일: 영문·숫자·. _ % + -만, 끝은 영문 2자 이상
const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// 회사명: 한글·영문·숫자·공백과 (주)만
export function checkCompany(value) {
	const text = value.trim();
	if (!text) return '회사명을 입력해 주세요.';
	if (!/^[가-힣a-zA-Z0-9\s]+$/.test(text.replaceAll('(주)', ''))) {
		return '특수문자는 입력할 수 없습니다.';
	}
	return '';
}

// 유효한 전화번호(숫자만 기준)
const PHONES = [
	/^1[5-8]\d{2}\d{4}$/, // 대표번호: 1588-1234
	/^010\d{8}$/, // 휴대폰: 010-1234-5678
	/^01[16-9]\d{7,8}$/, // 옛 휴대폰: 011-234-5678
	/^(02|0[3-6]\d|070|080|050[2-8])\d{7,8}$/, // 지역·인터넷(070)·수신자 부담(080)·안심번호(050X)
];

// 숫자를 자릿수에 맞춰 하이픈 형태로(입력 중·검사 통과 뒤 공용). 형식보다 길면 그대로 둬 검사에서 오류
// 02: 2자리 이하 그대로, 3~5자리 02-xxx, 6~9자리 02-xxx-xxxx, 10자리 02-xxxx-xxxx
// 1로 시작(대표번호): 4자리 이하 그대로, 5~8자리 xxxx-xxxx
// 그 밖: 3자리 이하 그대로, 4~6자리 xxx-xxx, 7~10자리 xxx-xxx-xxxx, 11자리 xxx-xxxx-xxxx
export function formatPhone(digits) {
	const n = digits.length;
	if (digits.startsWith('02')) {
		if (n <= 2 || n > 10) return digits;
		if (n <= 5) return `02-${digits.slice(2)}`;
		if (n <= 9) return `02-${digits.slice(2, 5)}-${digits.slice(5)}`;
		return `02-${digits.slice(2, 6)}-${digits.slice(6)}`;
	}
	if (digits.startsWith('1')) {
		if (n <= 4 || n > 8) return digits;
		return `${digits.slice(0, 4)}-${digits.slice(4)}`;
	}
	if (n <= 3 || n > 11) return digits;
	if (n <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
	if (n <= 10) return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
	return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

const CONTACT_FORMAT = '이메일 또는 전화번호 형식으로 입력해 주세요.';

// 연락처: @가 있으면 이메일, 없으면 전화번호. 통과하면 value에 정리된 값
export function checkContact(value) {
	const text = value.trim();
	if (!text) return { error: '연락처를 입력해 주세요.', value: text };
	if (text.includes('@')) return { error: EMAIL.test(text) ? '' : CONTACT_FORMAT, value: text };
	if (!/^[\d\s-]+$/.test(text)) return { error: CONTACT_FORMAT, value: text };
	const digits = text.replace(/\D/g, '');
	if (!PHONES.some((re) => re.test(digits))) return { error: CONTACT_FORMAT, value: text };
	return { error: '', value: formatPhone(digits) };
}

// 입력 중 정리: 숫자로 시작하고 @가 없을 때만 전화번호로 보고 정리(이메일 입력은 그대로)
export function hyphenatePhone(value) {
	if (value.includes('@') || !/^\s*\d/.test(value)) return value;
	return formatPhone(value.replace(/\D/g, ''));
}

export function isEmail(value) {
	return EMAIL.test(value);
}
