import DashboardLayout from '../components/DashboardLayout.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

const MENU = [
  { label: 'Inicio', icon: '🏠' },
  { label: 'Alunos', icon: '🎓' },
  { label: 'Empresas', icon: '🏢' },
  { label: 'Solicitacoes', icon: '📨' },
];

export default function HomeEscola() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Painel da Escola" menu={MENU} variant="escola">
      <section className="profile-card">
        <h2>Dados da instituicao</h2>
        <p className="hint">Informacoes da sua conta no DataPro.</p>

        <div className="info-row">
          <span className="label">Nome da escola</span>
          <span className="value">{user?.name}</span>
        </div>
        <div className="info-row">
          <span className="label">E-mail</span>
          <span className="value">{user?.email}</span>
        </div>
        <div className="info-row">
          <span className="label">Tipo de usuario</span>
          <span className="value">
            <span className="badge">Escola</span>
          </span>
        </div>
      </section>
    </DashboardLayout>
  );
}
