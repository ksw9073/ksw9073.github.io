import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// 폰트는 CDN 없이 npm 패키지로 번들
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import App from './App';
import './styles/global.css';

// index.html의 head 기본값(JS 없는 미리보기용)은 Seo가 페이지마다 다시 넣으므로 먼저 지움
document.head
	.querySelectorAll(
		'title, meta[name="description"], link[rel="canonical"], meta[property="og:title"], meta[property="og:description"], meta[property="og:url"]'
	)
	.forEach((el) => el.remove());

// 등장 모션 숨김은 html.js-reveal 아래에서만: JS가 꺼져도 내용이 보이고, 첫 렌더 전에 붙여 깜빡임 방지
document.documentElement.classList.add('js-reveal');

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<App />
	</StrictMode>
);
