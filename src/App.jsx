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
		// 해시(#) 없는 주소, 배포 경로는 vite base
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
			{/* 팝업·토스트는 앱에 하나씩. 토스트는 팝업이 닫혀도 남도록 밖에 둠 */}
			{site.formKey && <InquiryDialog />}
			<Toast />
		</BrowserRouter>
	);
}
