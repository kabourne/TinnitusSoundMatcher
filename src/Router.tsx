import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import HeadphoneCheck from './pages/HeadphoneCheck';
import Calibration from './pages/Calibration';
import MatchPage from './pages/MatchPage';
import MMLPage from './pages/MMLPage';
import RIPage from './pages/RIPage';
import ReportPage from './pages/ReportPage';
import { useAudioStore } from './store/useAudioStore';

function Router() {
  const isInitialized = useAudioStore(state => state.isInitialized);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          
          {/* Protected Route: Audio must be initialized */}
          <Route path="/wizard/*" element={
             isInitialized ? (
               <Routes>
                 <Route path="headphone-check" element={<HeadphoneCheck />} />
                 <Route path="calibration" element={<Calibration />} />
                 <Route path="match" element={<MatchPage />} />
                 <Route path="mml" element={<MMLPage />} />
                 <Route path="ri" element={<RIPage />} />
                 <Route path="report" element={<ReportPage />} />
               </Routes>
             ) : (
               <Navigate to="/" replace />
             )
          } />
          
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default Router;

