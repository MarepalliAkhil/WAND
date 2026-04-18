import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import SpellBook from "./pages/SpellBook";
import VoiceMode from "./pages/VoiceMode";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import History from "./pages/History";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOtp from "./pages/VerifyOtp";
import ResetPassword from "./pages/ResetPassword";
import Contact from "./pages/Contact";
import SystemHealthModal from "./components/SystemHealthModal";
import Profile from "./pages/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import MagicalSystem from "./components/MagicalSystem";
import MagicalScroll from "./components/MagicalScroll";
import MagicEffectsWrapper from "./effects/MagicEffectsWrapper";
import "./styles/responsive.css";
import "./styles/Patronus.css";

function App() {
  return (
    <AuthProvider>
      <MagicalSystem>
        <MagicalScroll />
        <MagicEffectsWrapper />
        <Router>
          <div className="app" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', position: 'relative', zIndex: 1 }}>
          <Navbar />
          <SystemHealthModal />
          <main style={{ flex: 1 }}>
            <Routes>
              {/* Default landing route */}
              <Route path="/" element={<Navigate to="/signup" replace />} />

              {/* Public/Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/register" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-otp" element={<VerifyOtp />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Guest & User Accessible Routes */}
              <Route path="/home" element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } />
              <Route path="/contact" element={
                <ProtectedRoute>
                  <Contact />
                </ProtectedRoute>
              } />

              {/* Authenticated (User Only) Routes */}
              <Route path="/spellbook" element={
                <ProtectedRoute requireUser={true}>
                  <SpellBook />
                </ProtectedRoute>
              } />
              <Route path="/voice-mode" element={
                <ProtectedRoute requireUser={true}>
                  <VoiceMode />
                </ProtectedRoute>
              } />
              <Route path="/voicemode" element={
                <ProtectedRoute requireUser={true}>
                  <VoiceMode />
                </ProtectedRoute>
              } />
              <Route path="/history" element={
                <ProtectedRoute requireUser={true}>
                  <History />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute requireUser={true}>
                  <Profile />
                </ProtectedRoute>
              } />
              
              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/signup" replace />} />
            </Routes>
          </main>
          
          <footer style={{
            height: '60px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'transparent',
            backdropFilter: 'blur(5px)',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          }}>
            <p style={{
              fontSize: '0.9rem',
              letterSpacing: '1px',
              color: 'var(--text-secondary)',
            }}>
              W.A.N.D. is built by <span style={{ color: 'var(--accent-color)', fontWeight: '700' }}>BrightLord</span>.
            </p>
          </footer>
        </div>
        </Router>
      </MagicalSystem>
    </AuthProvider>
  );
}

export default App;
