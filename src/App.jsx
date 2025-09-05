import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import ClientDashboard from './pages/client/ClientDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import Home from './pages/Home';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';
import NotFound from './pages/NotFound';
import './App.css'; // Um CSS para o layout geral do App

// Componente para rotas protegidas
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, userRole, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!currentUser) {
    // Não autenticado, redireciona para login
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Autenticado, mas sem permissão, redireciona para a home ou uma página de acesso negado
    return <Navigate to="/" />;
  }

  return children;
};

// Componente para renderizar Header condicionalmente
const ConditionalHeader = () => {
  const location = useLocation();
  
  // Define as rotas onde o Header deve aparecer
  const routesWithHeader = ['/client/dashboard', '/admin/dashboard'];
  
  // Verifica se a rota atual deve mostrar o Header
  const shouldShowHeader = routesWithHeader.includes(location.pathname);
  
  return shouldShowHeader ? <Header /> : null;
};

const App = () => {
  return (
    <div className="app-container">
      <Router>
        <AuthProvider>
          <ConditionalHeader />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Rotas Protegidas para Cliente */}
              <Route
                path="/client/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['client']}>
                    <ClientDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Rotas Protegidas para Administrador */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Rota para 404 - Not Found */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </AuthProvider>
      </Router>
    </div>
  );
};

export default App;