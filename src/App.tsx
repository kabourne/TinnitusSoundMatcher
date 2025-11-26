import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import HeadphoneCheck from './pages/HeadphoneCheck';
import { useAudioStore } from './store/useAudioStore';

// Placeholder for other pages
const Calibration = () => <div className="p-8 text-center">Calibration (Coming Soon)</div>;

function App() {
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

export default App;
