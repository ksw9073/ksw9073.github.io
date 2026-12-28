// 사이트 공통 정보. 헤더·푸터·연락처·프로필·채용 문의·방문 통계가 함께 씁니다.
// 경력기술서 PDF(career) 경로는 public/ 기준이라 asset()으로 감싸서 씁니다.
export const site = {
	name: '김성우',
	nameEn: 'Kim Sungwoo',
	role: '웹 퍼블리싱 · UI 개발',
	email: 'k_sw0703@naver.com',
	github: 'https://github.com/ksw9073/web',
	copyright: '© 2026 Kim Sungwoo',
	updated: 'Last updated 2026.12',
	career: 'pdf/career.pdf',
	// 채용 문의 폼(Web3Forms) 접근 키. 비우면 "채용 문의" 버튼과 팝업을 그리지 않습니다.
	formKey: '20bda276-75e1-4a7b-a71d-0dd2b71bb32f',
	// 방문 통계(GoatCounter) 코드. https://<코드>.goatcounter.com 의 <코드> 부분이고, 비우면 스크립트와 푸터 안내 문구를 넣지 않습니다.
	statsCode: 'ksw9073',
};
