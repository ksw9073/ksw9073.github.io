import { site } from '../data/site';

export default function Footer() {
	return (
		<footer className="site-footer">
			<div className="wrap bar">
				<span lang="en">{site.copyright}</span>
				{/* 방문 통계(site.statsCode)를 쓸 때만 가운데에 안내합니다. */}
				{site.statsCode && (
					<p className="stats-note">
						사이트 개선을 위해 익명 방문 통계를 수집합니다. 쿠키나 IP는 저장하지 않습니다.
					</p>
				)}
				<span>{site.updated}</span>
			</div>
		</footer>
	);
}
