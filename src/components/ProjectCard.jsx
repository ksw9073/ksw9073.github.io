import { Link } from 'react-router-dom';
import { asset } from '../utils/asset';
import { ProjectChips } from './Chip';
import TechTags from './TechTags';

// 프로젝트 카드. home: 홈 대표 카드, list: 목록 한 줄(900px 이하는 CSS로 카드형)
export default function ProjectCard({ project: p, variant = 'list' }) {
	const to = `/projects/${p.slug}`;
	// 한 문자열로 넣어야 글자 간격(커닝)이 원래와 같음
	const meta = `${p.companyName} · ${p.period}`;

	if (variant === 'home') {
		return (
			<article className="pcard rv">
				{/* 아래 "자세히 보기"와 같은 링크라 키보드·화면 읽기에서는 제외 */}
				<Link className="fimg" to={to} aria-hidden="true" tabIndex={-1}>
					<div className="frame">
						<div className="bar">
							<i></i>
							<i></i>
							<i></i>
						</div>
						<img alt="" className="thumb" decoding="async" loading="lazy" src={asset(p.thumb)} />
					</div>
				</Link>
				<div className="pbody">
					<ProjectChips project={p} />
					<p className="pmeta muted">{meta}</p>
					<h3 className="ptitle">{p.name}</h3>
					<p className="pdesc">{p.intro}</p>
					<TechTags className="ftech" tags={p.featured.tech} />
					<Link className="flink" to={to} aria-label={`${p.name} 자세히 보기`}>
						자세히 보기 <span aria-hidden="true">→</span>
					</Link>
				</div>
			</article>
		);
	}

	return (
		<Link className="row" to={to} data-company={p.company}>
			{/* 링크 안에 이름(h2)이 있어 썸네일은 장식 */}
			<img className="thumb" src={asset(p.thumb)} alt="" loading="lazy" decoding="async" />
			<ProjectChips project={p} />
			<div className="info">
				<p className="meta">{meta}</p>
				<h2>{p.name}</h2>
				<p className="desc">{p.intro}</p>
			</div>
			<span className="go" aria-hidden="true">
				→
			</span>
		</Link>
	);
}
