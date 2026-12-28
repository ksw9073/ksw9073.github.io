import { useLocation } from 'react-router-dom';
import { siteUrl } from '../data/seo';

// 페이지별 head 태그(React 19가 <head>로 올림). 문구는 data/seo.js, 빌드 때 seo-pages.mjs도 같은 값

export default function Seo({ title, description }) {
	const { pathname } = useLocation(); // basename(/web) 뒤의 경로: '/', '/projects' 등
	const url = siteUrl + pathname;
	return (
		<>
			<title>{title}</title>
			{description && <meta name="description" content={description} />}
			{description && <meta property="og:description" content={description} />}
			<meta property="og:title" content={title} />
			<link rel="canonical" href={url} />
			<meta property="og:url" content={url} />
		</>
	);
}
