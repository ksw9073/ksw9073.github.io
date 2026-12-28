import { Fragment } from 'react';
import { Link } from 'react-router-dom';

// 홈 외 페이지 상단(라벨·위치·제목·설명). 크기·위 여백은 global.css "페이지 히어로" 변수
// breadcrumb: 마지막 항목이 현재 페이지, aside: 제목 옆 카드(프로필)
export default function PageHero({ eyebrow, breadcrumb, title, description, aside }) {
	const text = (
		<>
			<h1 className="ph-title">{title}</h1>
			{description && <p className="ph-desc">{description}</p>}
		</>
	);
	return (
		<div className="page-hero">
			<div className="ph-top">
				<p className="ph-label">{eyebrow}</p>
				{breadcrumb && (
					<nav aria-label="현재 위치" className="ph-crumb">
						{breadcrumb.map((item, i) =>
							item.to ? (
								<Fragment key={item.label}>
									<Link to={item.to}>{item.label}</Link>
									<span aria-hidden="true">/</span>
								</Fragment>
							) : (
								<span key={item.label} aria-current={i === breadcrumb.length - 1 ? 'page' : undefined}>
									{item.label}
								</span>
							)
						)}
					</nav>
				)}
			</div>
			{aside ? (
				<div className="ph-main">
					<div>{text}</div>
					{aside}
				</div>
			) : (
				text
			)}
		</div>
	);
}
