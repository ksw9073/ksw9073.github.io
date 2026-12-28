// 기술 태그 목록. 모양은 쓰는 곳의 클래스, as: 감싸는 요소(기본 div), 나머지 속성은 감싸는 요소로
export default function TechTags({ tags, as: Tag = 'div', ...rest }) {
	return (
		<Tag {...rest}>
			{tags.map((t) => (
				<span key={t}>{t}</span>
			))}
		</Tag>
	);
}
