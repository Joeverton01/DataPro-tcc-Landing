import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import HomeEscola from './pages/HomeEscola.jsx';
import HomeEmpresa from './pages/HomeEmpresa.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Register />} />

      <Route
        path="/home-escola"
        element={
          <ProtectedRoute role="escola">
            <HomeEscola />
          </ProtectedRoute>
        }
      />
      <Route
        path="/home-empresa"
        element={
          <ProtectedRoute role="empresa">
            <HomeEmpresa />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
