

import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { GoalPage } from './pages/GoalPage';
import { CreateGoalPage } from './pages/CreateGoalPage';
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import { ArchivedPage } from './pages/ArchivedPage';
import { JoinGoalPage } from './pages/JoinGoalPage';
import { SettingsPage } from './pages/SettingsPage';
import { MenuIcon, XIcon } from './components/Icons';
import { NotificationContainer } from './components/Notifications';

const SplashScreen: React.FC = () => {
  const [visible, setVisible] = useState(true);
  const navigate = useNavigate();
  const { user } = useAppContext();
  const location = useLocation();

  useEffect(() => {
    // Don't run splash screen logic if we are on a join link
    if(location.pathname.startsWith('/join/')) {
        setVisible(false);
        setTimeout(() => {
            if(user) {
                navigate(location.pathname);
            } else {
                navigate('/auth');
            }
        }, 100);
        return;
    }
      
    const timer = setTimeout(() => {
      setVisible(false);
      // Wait for fade out transition before navigating
      setTimeout(() => {
         if (user) {
            navigate('/home');
         } else {
            navigate('/auth');
         }
      }, 500);
    }, 4000); // 5 seconds total (4s content + 1s fade)

    return () => clearTimeout(timer);
  }, [navigate, user, location.pathname]);

  return (
    <div className={`fixed inset-0 bg-dark-bg z-50 flex flex-col items-center justify-center transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="text-center">
        <h1 className="text-5xl font-bold text-brand-primary animate-pulse">Meta Junto</h1>
        <p className="text-gray-400 mt-2">Alcançando objetivos em equipe.</p>
      </div>
      <div className="absolute bottom-10 text-center p-4 bg-dark-card rounded-lg w-11/12 max-w-md">
        <p className="text-sm font-semibold">Anúncio</p>
        <p className="text-xs text-gray-400 mt-1">Este app é mantido por anúncios. O seu começa em 5 segundos...</p>
        <div className="w-full bg-dark-border rounded-full h-1.5 mt-2">
            <div className="bg-brand-primary h-1.5 rounded-full animate-[progress_4s_linear_forwards]" style={{animationFillMode: 'forwards'}}></div>
        </div>
        <style>{`
            @keyframes progress {
                from { width: 0% }
                to { width: 100% }
            }
        `}</style>
      </div>
    </div>
  );
};

const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user } = useAppContext();
  const location = useLocation();

  if (!user) {
    sessionStorage.setItem('meta-junto-redirect', location.pathname);
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return children;
};

const Header: React.FC = () => {
    const navigate = useNavigate();
    const { user, logout } = useAppContext();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/auth');
    };
    
    const navLinks = [
        { name: 'Minhas Metas', path: '/home' },
        { name: 'Arquivadas', path: '/archived' },
        { name: 'Perfil', path: '/profile' },
        { name: 'Configurações', path: '/settings' },
    ];

    return (
        <header className="bg-dark-card/80 backdrop-blur-sm sticky top-0 z-40">
            <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <span onClick={() => navigate('/home')} className="font-bold text-2xl text-brand-primary cursor-pointer">Meta Junto</span>
                    </div>
                    <div className="hidden md:block">
                        <div className="ml-10 flex items-center space-x-4">
                            {navLinks.map(link => (
                                <button key={link.name} onClick={() => navigate(link.path)} className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium">{link.name}</button>
                            ))}
                            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md text-sm font-medium">Sair</button>
                        </div>
                    </div>
                    <div className="md:hidden flex items-center">
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white">
                            {isMenuOpen ? <XIcon /> : <MenuIcon />}
                        </button>
                    </div>
                </div>
            </nav>
            {isMenuOpen && (
                <div className="md:hidden">
                    <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                        {navLinks.map(link => (
                             <button key={link.name} onClick={() => { navigate(link.path); setIsMenuOpen(false); }} className="text-gray-300 hover:bg-gray-700 hover:text-white block w-full text-left px-3 py-2 rounded-md text-base font-medium">{link.name}</button>
                        ))}
                        <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="bg-red-600 hover:bg-red-700 text-white block w-full text-left px-3 py-2 rounded-md text-base font-medium">Sair</button>
                    </div>
                </div>
            )}
        </header>
    );
};


const AppRoutes: React.FC = () => {
    const { user, loading } = useAppContext();
    const location = useLocation();

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-brand-primary"></div>
            </div>
        );
    }
    
    const showHeader = location.pathname !== '/' && location.pathname !== '/auth' && !location.pathname.startsWith('/join');

    return (
        <div className="min-h-screen flex flex-col">
            {user && showHeader && <Header />}
            <NotificationContainer />
            <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
                <Routes>
                    <Route path="/" element={<SplashScreen />} />
                    <Route path="/auth" element={user ? <Navigate to="/home" /> : <AuthPage />} />
                    <Route path="/join/:goalId" element={<PrivateRoute><JoinGoalPage /></PrivateRoute>} />
                    <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
                    <Route path="/goal/:id" element={<PrivateRoute><GoalPage /></PrivateRoute>} />
                    <Route path="/create" element={<PrivateRoute><CreateGoalPage /></PrivateRoute>} />
                    <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                    <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
                    <Route path="/archived" element={<PrivateRoute><ArchivedPage /></PrivateRoute>} />
                    <Route path="*" element={<Navigate to={user ? "/home" : "/"} />} />
                </Routes>
            </main>
        </div>
    );
};


function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  );
}

export default App;