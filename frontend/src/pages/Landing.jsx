import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import landingHtml from '../landing/landingBody.html?raw';

/**
 * Pagina inicial publica (rota "/").
 *
 * O conteudo abaixo e o template estatico original do DataPro (HTML + jQuery
 * + Bootstrap). Em vez de reescrever ~740 linhas em JSX e perder os carrosseis
 * e animacoes, injetamos o markup intacto e carregamos o CSS/JS do template
 * dinamicamente apenas enquanto esta rota esta montada. Ao sair da landing,
 * tudo e removido para nao "vazar" estilos para as telas de Login/Cadastro/Home.
 *
 * Os botoes "Fazer Login" e "Acessar Sistema" sao conectados ao React Router.
 */

// CSS do template (ordem importa: bootstrap antes do tema)
const STYLES = [
  'https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap',
  '/landing/vendor/bootstrap/css/bootstrap.min.css',
  '/landing/assets/css/fontawesome.css',
  '/landing/assets/css/templatemo-scholar.css',
  '/landing/assets/css/owl.css',
  '/landing/assets/css/animate.css',
  'https://unpkg.com/swiper@7/swiper-bundle.min.css',
];

// JS do template (ordem importa: jQuery primeiro, depois os plugins, custom.js por ultimo)
const SCRIPTS = [
  '/landing/vendor/jquery/jquery.min.js',
  '/landing/vendor/bootstrap/js/bootstrap.min.js',
  '/landing/assets/js/isotope.min.js',
  '/landing/assets/js/owl-carousel.js',
  '/landing/assets/js/counter.js',
  '/landing/assets/js/custom.js',
];

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.async = false; // preserva a ordem de execucao
    el.dataset.landing = 'true';
    el.onload = resolve;
    el.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    document.body.appendChild(el);
  });
}

export default function Landing() {
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  // O usuario e mantido em um ref para que os handlers de clique (anexados uma
  // unica vez na montagem) sempre leiam o estado de auth ATUAL — evitando o
  // problema de "stale closure" enquanto o /auth/me ainda esta carregando.
  const userRef = useRef(user);
  userRef.current = user;

  // Destino do botao "Acessar Sistema": se ja logado vai para a home do perfil,
  // senao vai para o login.
  const entrar = () => {
    const u = userRef.current;
    if (u) {
      navigate(u.role === 'escola' ? '/home-escola' : '/home-empresa');
    } else {
      navigate('/login');
    }
  };

  useEffect(() => {
    let cancelled = false;

    document.body.classList.add('landing-page');

    // 1) injeta o CSS do template
    const links = STYLES.map((href) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      link.dataset.landing = 'true';
      document.head.appendChild(link);
      return link;
    });

    // 2) injeta o markup do template
    if (containerRef.current) {
      containerRef.current.innerHTML = landingHtml;
    }

    // 3) conecta os botoes de CTA ao React Router
    const onCtaClick = (e) => {
      e.preventDefault();
      navigate('/login');
    };
    const onAcessarClick = (e) => {
      e.preventDefault();
      entrar();
    };
    const btnLogin = containerRef.current?.querySelector('.btn-login');
    const btnAcessar = containerRef.current?.querySelector('.btn-acessar');
    btnLogin?.addEventListener('click', onCtaClick);
    btnAcessar?.addEventListener('click', onAcessarClick);

    // 4) carrega os scripts do template em sequencia
    (async () => {
      try {
        for (const src of SCRIPTS) {
          if (cancelled) return;
          await loadScript(src);
        }
        // o handler de preloader do template usa o evento window 'load',
        // que ja disparou; garantimos que o preloader nao fique preso.
        document.getElementById('js-preloader')?.classList.add('loaded');
      } catch (err) {
        console.error('[Landing]', err);
      }
    })();

    // 5) cleanup ao sair da rota
    return () => {
      cancelled = true;
      if (window.jQuery) {
        window.jQuery(document).off('.landingNav');
        window.jQuery(window).off('.landingScroll');
      }
      document.body.classList.remove('landing-page');
      btnLogin?.removeEventListener('click', onCtaClick);
      btnAcessar?.removeEventListener('click', onAcessarClick);
      links.forEach((l) => l.remove());
      document.querySelectorAll('script[data-landing="true"]').forEach((s) => s.remove());
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={containerRef} />;
}
