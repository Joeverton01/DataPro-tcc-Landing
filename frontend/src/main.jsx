import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import './theme.css';

// Obs.: StrictMode foi intencionalmente removido. A landing integra bibliotecas
// imperativas (jQuery, Owl Carousel, Isotope) e o duplo mount/unmount do
// StrictMode em desenvolvimento causaria dupla inicializacao desses plugins.
ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
