import { useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import PageHero from '../components/PageHero';
import ProjectCard from '../components/ProjectCard';
import { getCompanies, getProjects } from '../data/projects';
import { pageSeo } from '../data/seo';
import { initProjectFilter } from '../scripts/filter';
import '../styles/projects.css';
import '../styles/projects.responsive.css';

const count = (id) => getProjects({ company: id }).length;
const projects = getProjects();

// 처음엔 '전체' 선택 상태로 그리고, 탭 전환은 scripts/filter.js
function FilterTabs() {
	return (
		<div role="group" aria-label="회사별 필터" className="tabs">
			{getCompanies().map((c) => (
				<button
					key={c.id}
					type="button"
					data-filter={c.id}
					aria-pressed={c.id === 'all'}
					className={c.id === 'all' ? 'tab on' : 'tab'}
				>
					{`${c.name} ${count(c.id)}`}
				</button>
			))}
		</div>
	);
}

export default function Projects() {
	// jQuery는 이 영역 안에서만 동작
	const listRef = useRef(null);

	useEffect(() => initProjectFilter(listRef.current), []);

	return (
		<Layout page="page-projects" title={pageSeo.projects.title} description={pageSeo.projects.description}>
			<section className="list-sec">
				<div className="wrap" ref={listRef}>
					<PageHero
						eyebrow="PROJECTS"
						title="프로젝트"
						description={`블루엠텍과 퍼스트밸류에서 작업한 사이트 ${projects.length}개입니다. 줄을 누르면 상세 내용을 볼 수 있습니다.`}
					/>

					<FilterTabs />

					{/* 모두 그려 두고 filter.js가 data-company로 보이기·숨기기 */}
					<div className="list">
						{projects.map((p) => (
							<ProjectCard key={p.slug} project={p} variant="list" />
						))}
					</div>
				</div>
			</section>
		</Layout>
	);
}
