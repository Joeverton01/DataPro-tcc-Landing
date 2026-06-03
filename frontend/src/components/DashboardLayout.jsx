import { useAuth } from '../auth/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import logo from '../assets/datapro-logo.png';
import './DashboardLayout.css';

/**
 * Layout base das paginas internas (Home Escola / Home Empresa).
 * Renderiza o menu lateral, a topbar e o conteudo recebido via children.
 *
 * Props:
 *  - title:     titulo da pagina
 *  - menu:      [{ label, icon }]  itens do menu lateral (apenas visual no MVP)
 *  - variant:   'escola' | 'empresa' (define cor de destaque do avatar)
 */
export default function DashboardLayout({ title, menu, variant, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const inicial = (user?.name || '?').trim().charAt(0).toUpperCase();

  return (
    <div className="dash">
      <aside className="sidebar">
        <div className="brand">
          <img src={logo} alt="DataPro" />
        </div>

        <nav>
          {menu.map((item, i) => (
            <button key={item.label} className={`nav-item ${i === 0 ? 'active' : ''}`} type="button">
              <span className="ico">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <button className="logout" type="button" onClick={handleLogout}>
          <span className="ico">⎋</span>
          Sair
        </button>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <p className="greeting">Bem-vindo(a) de volta, {user?.name}.</p>
          </div>
          <div className={`avatar ${variant}`}>{inicial}</div>
        </header>

        {children}
      </main>
    </div>
  );
}
