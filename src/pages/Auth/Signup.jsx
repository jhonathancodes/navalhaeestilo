  // src/pages/Auth/Signup.jsx
  import React, { useState } from 'react';
  import { useNavigate, Link } from 'react-router-dom';
  import { useAuth } from '../../contexts/AuthContext';
  import Button from '../../components/Button/Button';
  import styles from './Signup.module.css';

  const Signup = () => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleSignup = async (e) => {
      e.preventDefault();
      setError('');
      try {
        await signup(email, password, name, phone);
        alert('Cadastro realizado com sucesso! Faça login.');
        navigate('/login');
      } catch (err) {
        setError(err.message);
        console.error('Erro ao cadastrar:', err.message);
      }
    };

    return (
      <div className={styles.signupContainer}>
        <form onSubmit={handleSignup} className={styles.signupForm}>
          <h2>Cadastre-se</h2>
          {error && <p className={styles.error}>{error}</p>}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome Completo"
            required
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Telefone (DDD + Número)"
            required
          />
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
          <Button type="submit">Cadastrar</Button>
          <p>Já tem uma conta? <Link to="/login">Faça Login</Link></p>
        </form>
      </div>
    );
  };

  export default Signup;