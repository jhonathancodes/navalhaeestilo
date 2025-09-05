// src/pages/login/Login.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/Button/Button';
import { MdWarning, MdArrowBack } from 'react-icons/md';
import { FaGoogle } from 'react-icons/fa';
import styles from './Login.module.css';
import logo from '../../assets/logo.jpg'

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/');
    } catch (e) {
      setError('Email ou senha incorretos. Tente novamente.');
    }
    setLoading(false);
  };
  
  const handleGoogleLogin = async () => {
    try {
      setError('');
      setLoading(true);
      await signInWithGoogle();
      navigate('/');
    } catch (e) {
      setError('Falha no login com Google. Tente novamente.');
    }
    setLoading(false);
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  return (
    <div className={styles.loginContainer}>
      <form onSubmit={handleLogin} className={styles.loginForm}>
        <img className={styles.logo} src={logo} />
        {error && (
          <div className={styles.error}>
            <MdWarning />
            <span>{error}</span>
          </div>
        )}

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-mail"
          required
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          required
        />

        <Button type="submit" disabled={loading}>
          {loading ? 'Entrando...' : 'Entrar'}
        </Button>

        <div className={styles.divider}>
          <span>ou</span>
        </div>

        <Button 
          type="button"
          onClick={handleGoogleLogin} 
          disabled={loading} 
          className={styles.googleButton}
        >
          <FaGoogle className={styles.googleIcon} />
          Entrar com Google
        </Button>

        <p>
          Não tem uma conta? <Link to="/signup">Cadastre-se</Link>
        </p>

        {/* Botão de voltar para Home */}
        <button 
          type="button"
          onClick={handleBackToHome}
          className={styles.backButton}
          disabled={loading}
        >
          <MdArrowBack className={styles.backIcon} />
          <span className={styles.backText}>Voltar para Home</span>
        </button>
      </form>
    </div>
  );
};

export default Login;