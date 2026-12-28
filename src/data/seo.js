// 페이지별 제목·설명. Seo 컴포넌트와 빌드 스크립트가 함께 읽어 항상 같은 값
import { getProjects } from './projects.js';

// 대표 주소(canonical·og:url, 끝에 / 없음)
export const siteUrl = 'https://ksw9073.github.io/web';

export const pageSeo = {
	home: {
		title: '김성우 | 웹퍼블리셔 포트폴리오',
		description:
			'쇼핑몰, B2B 플랫폼, 핀테크 서비스의 반응형·적응형 화면과 UI 개발을 해 온 웹퍼블리셔 김성우의 포트폴리오입니다.',
	},
	projects: {
		title: '프로젝트 | 김성우',
		description: `블루엠텍과 퍼스트밸류에서 작업한 사이트 ${getProjects().length}개입니다.`,
	},
	profile: {
		title: '프로필 | 김성우',
		description:
			'B2B 커머스, 핀테크 플랫폼, 기업 사이트의 반응형·적응형 화면을 만들고, 화면이 움직이는 데 필요한 JavaScript 기능까지 직접 개발했습니다.',
	},
	notFound: {
		title: '페이지를 찾을 수 없습니다 | 김성우',
	},
};

// 상세는 프로젝트 이름·요약으로
export function detailSeo(p) {
	return { title: `${p.name} | 김성우`, description: p.summary };
}
