// 장식용 체크 아이콘(화면 읽기 제외)
export default function CheckIcon({ size, strokeWidth }) {
	return (
		<svg
			aria-hidden="true"
			fill="none"
			height={size}
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={strokeWidth}
			viewBox="0 0 24 24"
			width={size}
		>
			<path d="M5 12.5 10 17.5 19 7"></path>
		</svg>
	);
}
