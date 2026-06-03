import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import logo from '../assets/datapro-logo.png';
import './Auth.css';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'escola' ? '/home-escola' : '/home-empresa');
    } catch (err) {
      setError(err.response?.data?.error || 'Nao foi possivel entrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <span className="tag">DATAPRO</span>
        <h1>Conectando talentos tecnicos ao mercado.</h1>
        <p>
          A ponte oficial entre escolas tecnicas e empresas. Centralize perfis,
          organize oportunidades e acompanhe a jornada profissional dos alunos.
        </p>
      </aside>

      <main className="auth-form-side">
        <div className="auth-card">
          <img className="auth-logo" src={logo} alt="DataPro" />
          <h2>Entrar</h2>
          <p className="subtitle">Acesse sua conta para continuar.</p>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                required
              />
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="auth-alt">
            Ainda nao tem conta? <Link to="/cadastro">Cadastre-se</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
