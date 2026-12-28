// 프로젝트 칩: 기여도는 파랑(.chip), 형태는 갈색(.chip.br)
export default function Chip({ tone, children }) {
	return <span className={tone === 'form' ? 'chip br' : 'chip'}>{children}</span>;
}

export function ProjectChips({ project }) {
	return (
		<div className="chips">
			<Chip tone="share">{`기여도 ${project.share}%`}</Chip>
			<Chip tone="form">{project.form}</Chip>
		</div>
	);
}
