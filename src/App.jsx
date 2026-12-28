import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import Stats from './components/Stats';
import InquiryDialog from './components/InquiryDialog';
import Toast from './components/Toast';
import { site } from './data/site';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

export default function App() {
	return (
		// 주소에 #이 붙지 않도록 BrowserRouter를 쓰고, 배포 경로(/web/)는 vite의 base에서 가져옵니다.
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<ScrollToTop />
			<Stats />
			<Routes>
				<Route path="/" element={<Home />} />
				<Route path="/projects" element={<Projects />} />
				<Route path="/projects/:slug" element={<ProjectDetail />} />
				<Route path="/profile" element={<Profile />} />
				<Route path="*" element={<NotFound />} />
			</Routes>
			{/* 채용 문의 팝업은 모든 페이지에서 하나만 씁니다(formKey가 있을 때만). */}
			{site.formKey && <InquiryDialog />}
			{/* 토스트(전달 완료 안내 등)도 하나만. 팝업이 닫혀도 남도록 팝업 밖에 둠 */}
			<Toast />
		</BrowserRouter>
	);
}
