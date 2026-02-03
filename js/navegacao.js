// Sistema de Navegação SPA

// Mapeamento de páginas
const paginas = {
    'dashboard': {
        titulo: 'Dashboard',
        subtitulo: 'Visão geral do sistema',
        carregar: carregarDashboard
    },
    'pdv': {
        titulo: 'Ponto de Venda',
        subtitulo: 'Sistema de vendas',
        carregar: carregarPDV
    },
    'produtos': {
        titulo: 'Produtos',
        subtitulo: 'Gerenciamento de estoque',
        carregar: carregarProdutos
    },
    'relatorios': {
        titulo: 'Relatórios',
        subtitulo: 'Análises e estatísticas',
        carregar: carregarRelatorios
    },
    'config': {
        titulo: 'Configurações',
        subtitulo: 'Configurações do sistema',
        carregar: carregarConfig
    }
};

// Navegação
function navegarPara(pagina) {
    // Validar página
    if (!paginas[pagina]) {
        pagina = 'dashboard';
    }

    // Atualizar URL
    window.location.hash = pagina;
    
    // Atualizar interface
    carregarPagina(pagina);
}

function carregarPagina(pagina) {
    const infoPagina = paginas[pagina];
    
    // Atualizar título
    document.getElementById('pageTitle').textContent = infoPagina.titulo;
    document.getElementById('pageSubtitle').textContent = infoPagina.subtitulo;
    
    // Atualizar menu ativo
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    document.getElementById(`menu-${pagina}`).classList.add('active');
    
    // Carregar conteúdo
    infoPagina.carregar();
}

// Inicializar navegação
document.addEventListener('DOMContentLoaded', function() {
    // Configurar eventos do menu
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            if (href) {
                const pagina = href.replace('#', '');
                navegarPara(pagina);
            }
        });
    });
    
    // Carregar página inicial
    const paginaInicial = window.location.hash.replace('#', '') || 'dashboard';
    carregarPagina(paginaInicial);
    
    // Configurar evento de hashchange
    window.addEventListener('hashchange', function() {
        const pagina = window.location.hash.replace('#', '') || 'dashboard';
        carregarPagina(pagina);
    });
});