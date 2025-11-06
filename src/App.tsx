import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Students } from './pages/Students';
import { StudentDetail } from './pages/StudentDetail';
import { Teachers } from './pages/Teachers';
import { TeacherDetail } from './pages/TeacherDetail';
import { Employees } from './pages/Employees';
import { EmployeeDetail } from './pages/EmployeeDetail';
import { Payments } from './pages/Payments';
import { StudentPayments } from './pages/StudentPayments';
import { Settings } from './pages/Settings';
import { Reports } from './pages/Reports';
import { Login } from './pages/Login';
import { SplashScreen } from './components/common/SplashScreen';
import DesignGuide from './pages/DesignGuide';
import { NotFound } from './pages/NotFound';
import { authService } from './services/auth.service';
import { useTheme } from './hooks/useTheme';

// Composant interne pour gérer la navigation après le splash
function AppContent() {
  const [isAuthConfigured, setIsAuthConfigured] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  
  // Appliquer le thème personnalisé
  useTheme();

  useEffect(() => {
    // Vérifier l'état de l'authentification au chargement
    const authConfigured = authService.isAuthConfigured();
    const authenticated = authService.isAuthenticated();
    
    setIsAuthConfigured(authConfigured);
    setIsAuthenticated(authenticated);
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setShowSplash(true);
  };

  const handleSplashComplete = () => {
    setShowSplash(false);
    // Rediriger vers le dashboard après le splash
    navigate('/', { replace: true });
  };

  // Afficher le splash screen après connexion
  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  // Chargement initial
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Route du guide design sans layout */}
      <Route path="/design-guide" element={<DesignGuide />} />
      
      {/* Si l'authentification est configurée mais l'utilisateur n'est pas connecté */}
      {isAuthConfigured && !isAuthenticated ? (
        <>
          <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      ) : (
        /* Routes avec layout - accessible si pas d'auth configurée OU si authentifié */
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/students/:id" element={<StudentDetail />} />
              <Route path="/teachers" element={<Teachers />} />
              <Route path="/teachers/:id" element={<TeacherDetail />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/employees/:id" element={<EmployeeDetail />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/student-payments" element={<StudentPayments />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        } />
      )}
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
