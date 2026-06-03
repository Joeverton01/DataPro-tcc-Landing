import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

/**
 * Protege rotas por autenticacao e por perfil.
 * - Sem usuario logado  -> redireciona para /login
 * - Perfil diferente do exigido -> redireciona para a home correta
 */
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: 40 }}>Carregando...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    const destino = user.role === 'escola' ? '/home-escola' : '/home-empresa';
    return <Navigate to={destino} replace />;
  }

  return children;
}
