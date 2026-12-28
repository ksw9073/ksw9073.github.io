import Header from './Header';
import Footer from './Footer';
import Seo from './Seo';
import TopButton from './TopButton';

// 본문 바로가기: 주소에 #이 붙지 않게 기본 동작을 막고 main으로 초점만 옮김
function skipToMain(event) {
	event.preventDefault();
	const main = document.getElementById('main');
	if (main) main.focus();
}

// 공통 틀. page: 페이지 스타일 범위 클래스, ref: 홈 등장 모션용, header·footer: false면 생략(404)
export default function Layout({ page, title, description, ref, header = true, footer = true, children }) {
	return (
		<div className={`page ${page}`} ref={ref}>
			<Seo title={title} description={description} />
			<a className="skip-link" href="#main" onClick={skipToMain}>
				본문 바로가기
			</a>
			{header && <Header />}
			<main id="main" tabIndex={-1}>
				{children}
			</main>
			{footer && <Footer />}
			<TopButton />
		</div>
	);
}
