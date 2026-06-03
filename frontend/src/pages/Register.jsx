import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import logo from '../assets/datapro-logo.png';
import './Auth.css';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('escola');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const nameLabel = role === 'escola' ? 'Nome da escola' : 'Nome da empresa';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register({ role, name, email, password });
      navigate(user.role === 'escola' ? '/home-escola' : '/home-empresa');
    } catch (err) {
      setError(err.response?.data?.error || 'Nao foi possivel cadastrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <aside className="auth-side">
        <span className="tag">DATAPRO</span>
        <h1>Crie sua conta institucional.</h1>
        <p>
          Escolas cadastram e validam talentos. Empresas encontram os perfis
          certos. Tudo em uma plataforma feita para o ensino tecnico.
        </p>
      </aside>

      <main className="auth-form-side">
        <div className="auth-card">
          <img className="auth-logo" src={logo} alt="DataPro" />
          <h2>Criar conta</h2>
          <p className="subtitle">Selecione seu perfil e preencha os dados.</p>

          {error && <div className="alert-error">{error}</div>}

          <div className="role-toggle">
            <button
              type="button"
              className={`role-option ${role === 'escola' ? 'active' : ''}`}
              onClick={() => setRole('escola')}
            >
              Escola
              <small>Instituicao de ensino</small>
            </button>
            <button
              type="button"
              className={`role-option ${role === 'empresa' ? 'active' : ''}`}
              onClick={() => setRole('empresa')}
            >
              Empresa
              <small>Recrutador / RH</small>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="name">{nameLabel}</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={nameLabel}
                required
              />
            </div>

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
                placeholder="Minimo de 6 caracteres"
                minLength={6}
                required
              />
            </div>

            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Criando...' : 'Criar conta'}
            </button>
          </form>

          <p className="auth-alt">
            Ja tem conta? <Link to="/login">Entrar</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
