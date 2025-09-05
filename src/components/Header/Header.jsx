// src/components/Header/Header.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase/firebaseConfig';
import Button from '../Button/Button';
import styles from './Header.module.css';
import logo from '../../assets/logo.jpg';

const Header = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
      setIsMobileMenuOpen(false); // Fecha o menu ao fazer logout
    } catch (error) {
      console.error('Erro ao fazer logout:', error.message);
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Função para extrair o nome do usuário do email
  const getUserName = () => {
    if (currentUser && currentUser.email) {
      return currentUser.email.split('@')[0];
    }
    return 'Usuário';
  };

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <Link to="/" onClick={closeMobileMenu}>
          <img src={logo} alt="Barbearia Logo" />
        </Link>
      </div>

      {/* Menu Desktop */}
      <nav className={styles.nav}>
        {currentUser && (
          <span className={styles.welcomeText}>
            Olá, {getUserName()}!
          </span>
        )}
        
        {!currentUser && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Cadastrar</Link>
          </>
        )}
        
        {currentUser && (
          <Button 
            onClick={handleLogout} 
            variant="secondary" 
            className={styles.mobileLogoutButton} // usa o mesmo estilo do mobile
          >
            Logout
          </Button>
        )}
      </nav>

      {/* Botão único (☰ / ×) */}
      <button 
        className={styles.hamburger}
        onClick={toggleMobileMenu}
        aria-label="Menu"
      >
        {isMobileMenuOpen ? '×' : '☰'}
      </button>

      {/* Menu Mobile */}
      <div className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
        <div className={styles.mobileMenuOverlay} onClick={closeMobileMenu}></div>
        <div className={styles.mobileMenuContent}>
          <div className={styles.mobileMenuHeader}></div>

          {/* Links de Navegação */}
          <nav className={styles.mobileNav}>
            {!currentUser && (
              <>
                <Link to="/login" onClick={closeMobileMenu}>Login</Link>
                <Link to="/signup" onClick={closeMobileMenu}>Cadastrar</Link>
              </>
            )}
          </nav>

          {/* Área de Boas-vindas e Logout (fixada no final) */}
          {currentUser && (
            <div className={styles.mobileUserArea}>
              <div className={styles.mobileWelcome}>
                <span>Olá, {getUserName()}!</span>
              </div>
              <Button 
                onClick={handleLogout} 
                variant="secondary" 
                className={styles.mobileLogoutButton}
              >
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
