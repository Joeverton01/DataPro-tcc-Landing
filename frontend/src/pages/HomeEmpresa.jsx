import DashboardLayout from '../components/DashboardLayout.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const MENU = [
  { label: 'Inicio', icon: '🏠' },
  { label: 'Buscar talentos', icon: '🔍' },
  { label: 'Selecionados', icon: '⭐' },
  { label: 'Escolas', icon: '🏫' },
];

export default function HomeEmpresa() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Painel da Empresa" menu={MENU} variant="empresa">
      <section className="profile-card">
        <h2>Dados da empresa</h2>
        <p className="hint">Informacoes da sua conta no DataPro.</p>

        <div className="info-row">
          <span className="label">Nome da empresa</span>
          <span className="value">{user?.name}</span>
        </div>
        <div className="info-row">
          <span className="label">E-mail</span>
          <span className="value">{user?.email}</span>
        </div>
        <div className="info-row">
          <span className="label">Tipo de usuario</span>
          <span className="value">
            <span className="badge empresa">Empresa</span>
          </span>
        </div>
      </section>
    </DashboardLayout>
  );
}
