// 장식용 안내(i) 아이콘(화면 읽기 제외)
export default function InfoIcon({ size = 20 }) {
	return (
		<svg
			aria-hidden="true"
			fill="none"
			height={size}
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="2"
			viewBox="0 0 24 24"
			width={size}
		>
			<circle cx="12" cy="12" r="9"></circle>
			<path d="M12 11v5M12 8h.01"></path>
		</svg>
	);
}
