(function ($) {

    "use strict";

    // =========================================================================
    // CONFIGURAÇÃO CENTRAL
    // Único lugar para ajustar a altura do cabeçalho fixo.
    // =========================================================================
    var HEADER_H = 80;

    // Com height:100% no #root (theme.css do React), o scroll real fica no body
    // enquanto window.pageYOffset permanece 0. offset().top quebra nesse cenário;
    // usamos getBoundingClientRect + getScrollTop() em todo o fluxo de navegação.
    function getScrollTop() {
        var el = document.scrollingElement || document.documentElement;
        return el ? el.scrollTop : 0;
    }

    function getElementTop(el) {
        return el.getBoundingClientRect().top + getScrollTop();
    }

    function scrollToSection(el) {
        animating = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(function () { animating = false; }, 700);
    }

    // =========================================================================
    // MAPA DE SEÇÕES
    //
    // Este mapa resolve o bug principal: o ID #propostas fica DENTRO da div
    // .services (não é uma seção raiz), então o rastreador de scroll não pode
    // usar offset().top dele para calcular visibilidade — geraria detecção dupla
    // com #servicos e corromperia o highlight do menu.
    //
    // Estrutura de cada entrada:
    //   menuHref    → o href do link no menu (para marcar .active)
    //   trackTarget → o seletor da seção PAI que ocupa o espaço na tela
    //                 (usada APENAS pelo rastreador, não pelo scroll suave)
    //
    // O scroll suave sempre anima para o menuHref original — o usuário
    // chega exatamente onde clicou.
    // =========================================================================
    var SECTIONS = [
        { menuHref: '#inicio', trackTarget: '#inicio' },
        { menuHref: '#propostas', trackTarget: '.services' }, // <-- âncora filha, rastreia a seção pai
        { menuHref: '#servicos', trackTarget: '#servicos' },
        { menuHref: '#equipe', trackTarget: '#equipe' },
        { menuHref: '#contatos', trackTarget: '#contatos' },
        { menuHref: '#faq', trackTarget: '#faq' }
    ];

    // =========================================================================
    // 1. PRÉ-CARREGADOR
    // =========================================================================
    $(window).on('load', function () {
        $('#js-preloader').addClass('loaded');
        $("#preloader").animate({ opacity: 0 }, 600, function () {
            setTimeout(function () {
                $("#preloader").css("visibility", "hidden").fadeOut();
            }, 300);
        });
    });
    // =========================================================================
    // 2. ISOTOPE — LÓGICA BLINDADA CONTRA O REACT (ESPERA RENDERIZAR)
    // =========================================================================
    function iniciarIsotope() {
        var $box = $('.event_box');
        var $filter = $('.event_filter');

        // Se o React ainda NÃO colocou o HTML na tela, tenta de novo em 100ms
        if (!$box.length || !$filter.length) {
            setTimeout(iniciarIsotope, 100);
            return;
        }

        // Quando o HTML finalmente existir, criamos o motor do filtro
        var iso = new Isotope($box[0], {
            itemSelector: '.event_outer',
            layoutMode: 'masonry',
            filter: '.escolas'
        });

        // Ativa os cliques nos botões (Escola, Aluno, Empresa)
        // Usamos delegação no documento para não perder o clique se o React re-renderizar
        $(document).off('click.isoFilter').on('click.isoFilter', '.event_filter a', function (e) {
            e.preventDefault();
            iso.arrange({ filter: $(this).data('filter') });
            $('.event_filter .is_active').removeClass('is_active');
            $(this).addClass('is_active');
        });

        // Garante que as imagens não amassem os cards
        var images = $box[0].querySelectorAll('img');
        images.forEach(function (img) {
            if (img.complete) { iso.layout(); }
            else { img.addEventListener('load', function () { iso.layout(); }); }
        });
        setTimeout(function () { iso.layout(); }, 600);
    }

    // Dispara a função assim que o arquivo é lido, forçando a espera pelo React
    iniciarIsotope();
    // =========================================================================
    // 3. FUNDO AZUL DO MENU AO ROLAR
    // =========================================================================
    $(window).on('scroll.landingScroll', function () {
        $("header").toggleClass("background-header", getScrollTop() >= 50);
    });

    // =========================================================================
    // 4. CARROSSÉIS
    // =========================================================================
    $('.owl-banner').owlCarousel({
        center: true, items: 1, loop: true, nav: false, autoplay: true, margin: 30
    });

    $('.owl-testimonials').owlCarousel({
        center: true, items: 1, loop: true, nav: true, margin: 30,
        navText: [
            '<i class="fa fa-angle-left" aria-hidden="true"></i>',
            '<i class="fa fa-angle-right" aria-hidden="true"></i>'
        ]
    });

    // =========================================================================
    // 5. MENU HAMBÚRGUER MOBILE
    // =========================================================================
    $(".menu-trigger").on('click', function () {
        $(this).toggleClass('active');
        $('.header-area .nav').slideToggle(200);
    });

    // =========================================================================
    // 6. SCROLL SUAVE — captura qualquer link âncora da página
    //
    // Usa delegação em $(document) para funcionar com links do menu,
    // botões do banner ("Conheça a Solução") e qualquer outro CTA.
    // =========================================================================
    var animating = false; // trava: impede que o onScroll interfira durante a animação

    $(document).on('click.landingNav', 'a[href^="#"]', function (e) {
        var href = $(this).attr('href');

        // Ignora links sem destino real (href="#", href="#!", etc.)
        if (!href || href === '#' || !/^#[A-Za-z][\w-]*$/.test(href)) { return; }

        var $target = $(href);
        if (!$target.length) { return; }

        e.preventDefault();

        setActiveLink(href);

        if ($(window).width() <= 1024) {
            $('.menu-trigger').removeClass('active');
            $('.header-area .nav').slideUp(200);
        }

        scrollToSection($target[0]);
    });

    // =========================================================================
    // 7. RASTREADOR DE SCROLL (onScroll)
    //
    // Percorre o SECTIONS do fim para o início.
    // A primeira seção cujo topo já passou pelo limiar de detecção é a ativa.
    // Isso garante que apenas UMA seção seja ativa por vez, mesmo quando
    // #propostas (div filho) e .services (div pai) estão sobrepostos.
    // =========================================================================
    function onScroll() {
        if (animating) { return; } // não interfere durante animações

        var scrollTop = getScrollTop();
        var threshold = scrollTop + HEADER_H + 5;
        var activeHref = null;

        for (var i = SECTIONS.length - 1; i >= 0; i--) {
            var $section = $(SECTIONS[i].trackTarget);
            if (!$section.length) { continue; }

            if (getElementTop($section[0]) <= threshold) {
                activeHref = SECTIONS[i].menuHref;
                break;
            }
        }

        if (activeHref) {
            setActiveLink(activeHref);
        }
    }

    // Atualiza a classe .active no menu sem disparar eventos de clique
    function setActiveLink(href) {
        $('.scroll-to-section a').removeClass('active');
        $('.scroll-to-section a[href="' + href + '"]').addClass('active');
    }

    $(window).on('scroll.landingScroll', onScroll);
    onScroll();

    // =========================================================================
    // 8. PARALLAX DE COBERTURA
    // =========================================================================
    $(window).on('load', function () {
        if ($('.cover').length) {
            $('.cover').parallax({
                imageSrc: $('.cover').data('image'),
                zIndex: '1'
            });
        }
    });

})(window.jQuery);