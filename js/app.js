// Aplicação Principal do Sistema PDV - COM DASHBOARD COLORIDO

// Variáveis globais
let usuarioAtual = "admin";
let paginaAtual = 'dashboard';

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Sistema PDV - Inicializando...');
    inicializarApp();
});

async function inicializarApp() {
    try {
        // Inicializar banco de dados
        console.log('📦 Inicializando banco de dados...');
        await inicializarBancoDados();
        
        // Atualizar data/hora
        console.log('🕒 Configurando data/hora...');
        atualizarDataHora();
        setInterval(atualizarDataHora, 1000);
        
        // Verificar conexão de rede
        console.log('🌐 Verificando conexão...');
        verificarConexao();
        
        // Carregar página inicial
        console.log('📊 Carregando dashboard inicial...');
        await carregarDashboard();
        
        console.log('✅ Sistema PDV inicializado com sucesso!');
        mostrarMensagem('Sistema carregado com sucesso!', 'success');
        
    } catch (error) {
        console.error('❌ Erro ao inicializar aplicação:', error);
        mostrarMensagem('Erro ao inicializar sistema. ' + error.message, 'error');
    }
}

// Sistema de banco de dados simplificado
async function inicializarBancoDados() {
    return new Promise((resolve, reject) => {
        try {
            // Verificar se já existe dados no localStorage
            if (!localStorage.getItem('pdv_produtos')) {
                // Dados iniciais
                const produtosIniciais = [
                    {
                        id: 1,
                        codigo: "001",
                        nome: "Arroz 5kg Tipo 1",
                        estoque: 52.00,
                        preco: 24.90,
                        custo: 18.50,
                        unidade: "un",
                        categoria: "alimentos",
                        ativo: true
                    },
                    {
                        id: 2,
                        codigo: "002",
                        nome: "Açúcar Cristal 1kg",
                        estoque: 120.00,
                        preco: 4.50,
                        custo: 3.20,
                        unidade: "un",
                        categoria: "alimentos",
                        ativo: true
                    },
                    {
                        id: 3,
                        codigo: "003",
                        nome: "Feijão Carioca 1kg",
                        estoque: 87.00,
                        preco: 8.90,
                        custo: 6.50,
                        unidade: "un",
                        categoria: "alimentos",
                        ativo: true
                    }
                ];
                
                localStorage.setItem('pdv_produtos', JSON.stringify(produtosIniciais));
                console.log('📦 Produtos iniciais criados');
            }
            
            if (!localStorage.getItem('pdv_config')) {
                const configInicial = {
                    empresa: {
                        nome: "Armazém do Bairro",
                        endereco: "Rua Principal, 123",
                        telefone: "(11) 99999-9999"
                    }
                };
                
                localStorage.setItem('pdv_config', JSON.stringify(configInicial));
                console.log('⚙️ Configurações iniciais criadas');
            }
            
            resolve(true);
            
        } catch (error) {
            reject(error);
        }
    });
}

// Navegação entre páginas
function carregarDashboard() {
    console.log('📊 Carregando Dashboard...');
    paginaAtual = 'dashboard';
    document.getElementById('pageTitle').textContent = 'Dashboard';
    document.getElementById('pageSubtitle').textContent = 'Visão geral do sistema';
    carregarConteudo('dashboard');
}

function carregarPDV() {
    console.log('💰 Carregando PDV...');
    paginaAtual = 'pdv';
    document.getElementById('pageTitle').textContent = 'Ponto de Venda';
    document.getElementById('pageSubtitle').textContent = 'Sistema de vendas';
    carregarConteudo('pdv');
}

function carregarProdutos() {
    console.log('📦 Carregando Produtos...');
    paginaAtual = 'produtos';
    document.getElementById('pageTitle').textContent = 'Produtos';
    document.getElementById('pageSubtitle').textContent = 'Gerenciamento de estoque';
    carregarConteudo('produtos');
}

function carregarRelatorios() {
    console.log('📈 Carregando Relatórios...');
    paginaAtual = 'relatorios';
    document.getElementById('pageTitle').textContent = 'Relatórios';
    document.getElementById('pageSubtitle').textContent = 'Análises e estatísticas';
    carregarConteudo('relatorios');
}

function carregarConfig() {
    console.log('⚙️ Carregando Configurações...');
    paginaAtual = 'config';
    document.getElementById('pageTitle').textContent = 'Configurações';
    document.getElementById('pageSubtitle').textContent = 'Configurações do sistema';
    carregarConteudo('config');
}

// Carregar conteúdo dinamicamente
async function carregarConteudo(pagina) {
    const conteudo = document.getElementById('conteudo');
    
    try {
        let html = '';
        
        switch(pagina) {
            case 'dashboard':
                html = await carregarDashboardHTML();
                break;
            case 'pdv':
                html = await carregarPDVHTML();
                break;
            case 'produtos':
                html = await carregarProdutosHTML();
                break;
            case 'relatorios':
                html = await carregarRelatoriosHTML();
                break;
            case 'config':
                html = await carregarConfigHTML();
                break;
            default:
                html = await carregarDashboardHTML();
        }
        
        conteudo.innerHTML = html;
        
        // Inicializar scripts específicos da página
        setTimeout(() => {
            switch(pagina) {
                case 'dashboard':
                    inicializarDashboard();
                    break;
                case 'pdv':
                    inicializarPDV();
                    break;
                case 'produtos':
                    inicializarProdutos();
                    break;
                case 'relatorios':
                    inicializarRelatorios();
                    break;
                case 'config':
                    inicializarConfig();
                    break;
            }
        }, 100);
        
    } catch (error) {
        console.error(`❌ Erro ao carregar ${pagina}:`, error);
        conteudo.innerHTML = `
            <div style="text-align: center; padding: 50px 20px; background: white; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.1);">
                <i class="fas fa-exclamation-triangle" style="font-size: 4rem; color: #e74c3c; margin-bottom: 20px;"></i>
                <h3 style="color: #2c3e50; margin-bottom: 10px;">Erro ao carregar a página</h3>
                <p style="color: #666; margin-bottom: 20px;">${error.message}</p>
                <button onclick="carregarDashboard()" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600;">
                    <i class="fas fa-home"></i> Voltar ao Dashboard
                </button>
            </div>
        `;
    }
}

// HTML Dashboard - COM CORES
async function carregarDashboardHTML() {
    return `
        <div class="dashboard">
            <div class="stats-cards">
                <div class="stat-card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                    <div class="stat-icon">
                        <i class="fas fa-shopping-cart"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Vendas Hoje</h3>
                        <div class="stat-value" id="vendasHoje">0</div>
                        <div class="stat-change">+0% vs ontem</div>
                    </div>
                </div>
                
                <div class="stat-card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                    <div class="stat-icon">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Faturamento</h3>
                        <div class="stat-value" id="faturamentoHoje">R$ 0,00</div>
                        <div class="stat-change">+0% vs ontem</div>
                    </div>
                </div>
                
                <div class="stat-card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                    <div class="stat-icon">
                        <i class="fas fa-boxes"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Produtos em Estoque</h3>
                        <div class="stat-value" id="totalProdutos">0</div>
                        <div class="stat-change" id="produtosBaixoEstoque">0 com baixo estoque</div>
                    </div>
                </div>
                
                <div class="stat-card" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                    <div class="stat-icon">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Clientes Atendidos</h3>
                        <div class="stat-value" id="clientesHoje">0</div>
                        <div class="stat-change">Ticket médio: R$ 0,00</div>
                    </div>
                </div>
            </div>
            
            <div class="quick-actions">
    <!-- Substitua o onclick por href -->
    <a href="pdv.html" class="quick-action-btn" style="text-decoration: none; color: inherit;">
        <div class="action-icon" style="background: #4CAF50;">
            <i class="fas fa-cash-register"></i>
        </div>
        <span>Abrir PDV</span>
    </a>
    
    <!-- Ou mantenha o botão com window.location -->
    
</div>
                            <button class="quick-action-btn" onclick="carregarProdutos()">
                                <div class="action-icon" style="background: #3498db;">
                                    <i class="fas fa-box"></i>
                                </div>
                                <span>Novo Produto</span>
                            </button>
                            
                            <button class="quick-action-btn" onclick="gerarRelatorioRapido()">
                                <div class="action-icon" style="background: #9b59b6;">
                                    <i class="fas fa-chart-line"></i>
                                </div>
                                <span>Relatório</span>
                            </button>
                            
                            <button class="quick-action-btn" onclick="abrirCaixa()">
                                <div class="action-icon" style="background: #e74c3c;">
                                    <i class="fas fa-cash-register"></i>
                                </div>
                                <span>Abrir Caixa</span>
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="dashboard-card">
                    <div class="card-header">
                        <h3><i class="fas fa-exclamation-triangle"></i> Produtos com Baixo Estoque</h3>
                    </div>
                    <div class="card-body">
                        <div class="low-stock-list" id="lowStockList">
                            <p style="color: #666; text-align: center; padding: 20px;">Carregando...</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-card full-width">
                <div class="card-header">
                    <h3><i class="fas fa-history"></i> Últimas Vendas</h3>
                    <button class="btn-sm" onclick="verTodasVendas()">Ver todas</button>
                </div>
                <div class="card-body">
                    <div class="recent-sales" id="recentSales">
                        <p style="color: #666; text-align: center; padding: 20px;">Nenhuma venda registrada ainda</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// HTML PDV
async function carregarPDVHTML() {
    return `
        <div class="pdv-container">
            <div class="pdv-header">
                <h2><i class="fas fa-cash-register"></i> Ponto de Venda</h2>
                <div class="pdv-status">
                    <span class="status-badge" style="background: #4CAF50;">Caixa: Aberto</span>
                    <span class="status-badge" style="background: #3498db;">Operador: ${usuarioAtual}</span>
                </div>
            </div>
            
            <div class="pdv-layout">
                <div class="pdv-left">
                    <div class="search-box">
                        <input type="text" placeholder="Digite código ou nome do produto..." id="searchProductInput">
                        <button onclick="buscarProdutoPDV()"><i class="fas fa-search"></i></button>
                    </div>
                    
                    <div class="product-list" id="pdvProductList">
                        <!-- Produtos serão carregados aqui -->
                    </div>
                </div>
                
                <div class="pdv-center">
                    <div class="cart-header">
                        <h3>Carrinho de Venda</h3>
                        <button class="btn-danger" onclick="limparCarrinho()">Limpar</button>
                    </div>
                    
                    <div class="cart-items" id="cartItems">
                        <div class="empty-cart">
                            <i class="fas fa-shopping-cart"></i>
                            <p>Carrinho vazio</p>
                            <small>Adicione produtos usando a busca</small>
                        </div>
                    </div>
                    
                    <div class="cart-summary">
                        <div class="summary-row">
                            <span>Subtotal:</span>
                            <span id="subtotal">R$ 0,00</span>
                        </div>
                        <div class="summary-row">
                            <span>Desconto:</span>
                            <span id="desconto">R$ 0,00</span>
                        </div>
                        <div class="summary-row total">
                            <span>TOTAL:</span>
                            <span id="totalVenda">R$ 0,00</span>
                        </div>
                    </div>
                </div>
                
                <div class="pdv-right">
                    <div class="payment-options">
                        <h4>Forma de Pagamento</h4>
                        <div class="payment-buttons">
                            <button class="payment-btn active">Dinheiro</button>
                            <button class="payment-btn">Cartão</button>
                            <button class="payment-btn">PIX</button>
                        </div>
                        
                        <div class="payment-details">
                            <input type="number" placeholder="Valor recebido" id="valorRecebido">
                            <div class="troco">
                                <span>Troco:</span>
                                <span id="troco">R$ 0,00</span>
                            </div>
                        </div>
                        
                        <button class="btn-success btn-large" onclick="finalizarVenda()">
                            <i class="fas fa-check-circle"></i> Finalizar Venda
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// HTML Produtos
async function carregarProdutosHTML() {
    return `
        <div class="produtos-container">
            <div class="section-header">
                <h2><i class="fas fa-boxes"></i> Gerenciamento de Produtos</h2>
                <button class="btn-primary" onclick="novoProduto()">
                    <i class="fas fa-plus"></i> Novo Produto
                </button>
            </div>
            
            <div class="products-table-container">
                <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <input type="text" id="buscaProduto" placeholder="Buscar produto..." style="padding: 10px; border: 2px solid #e0e0e0; border-radius: 8px; width: 300px;">
                        <button onclick="filtrarProdutos()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">
                            <i class="fas fa-search"></i> Buscar
                        </button>
                    </div>
                    <span id="contadorProdutos" style="color: #666;">Carregando...</span>
                </div>
                
                <table class="products-table">
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Produto</th>
                            <th>Estoque</th>
                            <th>Preço</th>
                            <th>Status</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody id="productsTableBody">
                        <tr>
                            <td colspan="6" style="text-align: center; padding: 30px;">
                                <i class="fas fa-spinner fa-spin"></i> Carregando produtos...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// HTML Relatórios
async function carregarRelatoriosHTML() {
    return `
        <div class="relatorios-container">
            <div class="section-header">
                <h2><i class="fas fa-chart-bar"></i> Relatórios</h2>
            </div>
            
            <div class="reports-grid">
                <div class="report-card" onclick="gerarRelatorioVendas()">
                    <div class="report-icon" style="background: #4CAF50;">
                        <i class="fas fa-shopping-cart"></i>
                    </div>
                    <h3>Relatório de Vendas</h3>
                    <p>Vendas por período, produtos mais vendidos, ticket médio</p>
                </div>
                
                <div class="report-card" onclick="gerarRelatorioEstoque()">
                    <div class="report-icon" style="background: #3498db;">
                        <i class="fas fa-boxes"></i>
                    </div>
                    <h3>Relatório de Estoque</h3>
                    <p>Posição do estoque, produtos em falta, giro de estoque</p>
                </div>
                
                <div class="report-card" onclick="gerarRelatorioFinanceiro()">
                    <div class="report-icon" style="background: #9b59b6;">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <h3>Relatório Financeiro</h3>
                    <p>Faturamento, lucratividade, despesas, fluxo de caixa</p>
                </div>
                
                <div class="report-card" onclick="gerarRelatorioClientes()">
                    <div class="report-icon" style="background: #e74c3c;">
                        <i class="fas fa-users"></i>
                    </div>
                    <h3>Relatório de Clientes</h3>
                    <p>Clientes frequentes, ticket médio, histórico de compras</p>
                </div>
            </div>
        </div>
    `;
}

// HTML Configurações
async function carregarConfigHTML() {
    return `
        <div class="config-container">
            <div class="section-header">
                <h2><i class="fas fa-cog"></i> Configurações</h2>
            </div>
            
            <div class="config-sections">
                <div class="config-section">
                    <h3><i class="fas fa-store"></i> Empresa</h3>
                    <div class="form-group">
                        <label>Nome da Empresa:</label>
                        <input type="text" id="empresaNome" value="Armazém do Bairro">
                    </div>
                    <div class="form-group">
                        <label>Endereço:</label>
                        <input type="text" id="empresaEndereco" value="Rua Principal, 123">
                    </div>
                </div>
                
                <div class="config-section">
                    <h3><i class="fas fa-print"></i> Impressora</h3>
                    <div class="form-group">
                        <label>Tipo de Impressora:</label>
                        <select id="tipoImpressora">
                            <option value="termica">Térmica (Cupom)</option>
                            <option value="laser">Laser (A4)</option>
                        </select>
                    </div>
                </div>
                
                <div class="config-section">
                    <h3><i class="fas fa-wifi"></i> Rede</h3>
                    <div class="form-group">
                        <label>Sincronização Automática:</label>
                        <input type="checkbox" id="sincAuto" checked>
                    </div>
                </div>
                
                <button class="btn-primary btn-large" onclick="salvarConfiguracoes()">
                    <i class="fas fa-save"></i> Salvar Configurações
                </button>
            </div>
        </div>
    `;
}

// Inicialização específica de páginas
function inicializarDashboard() {
    console.log('📊 Inicializando dashboard...');
    carregarDadosDashboard();
}

function inicializarPDV() {
    console.log('💰 Inicializando PDV...');
    
    // Inicializar sistema PDV
    if (typeof PDVCompleto !== 'undefined') {
        window.pdv = new PDVCompleto();
        window.pdv.inicializar();
    }
}

function inicializarProdutos() {
    console.log('📦 Inicializando produtos...');
    carregarListaProdutos();
}

function inicializarRelatorios() {
    console.log('📈 Inicializando relatórios...');
}

function inicializarConfig() {
    console.log('⚙️ Inicializando configurações...');
}

// Funções do Dashboard
async function carregarDadosDashboard() {
    try {
        // Carregar produtos
        const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        
        // Atualizar estatísticas
        document.getElementById('totalProdutos').textContent = produtos.length;
        
        // Contar produtos com baixo estoque
        const baixoEstoque = produtos.filter(p => p.estoque < 10).length;
        document.getElementById('produtosBaixoEstoque').textContent = `${baixoEstoque} com baixo estoque`;
        
        // Carregar lista de produtos com baixo estoque
        const lowStockList = document.getElementById('lowStockList');
        if (lowStockList) {
            if (baixoEstoque > 0) {
                let html = '';
                produtos.filter(p => p.estoque < 10).forEach(produto => {
                    html += `
                        <div class="low-stock-item">
                            <div class="product-info">
                                <strong>${produto.nome}</strong>
                                <small>Cód: ${produto.codigo}</small>
                            </div>
                            <div class="stock-info ${produto.estoque < 5 ? 'critical' : 'warning'}">
                                ${produto.estoque} ${produto.unidade || 'un'}
                            </div>
                        </div>
                    `;
                });
                lowStockList.innerHTML = html;
            } else {
                lowStockList.innerHTML = `
                    <div style="text-align: center; padding: 20px; color: #27ae60;">
                        <i class="fas fa-check-circle" style="font-size: 2rem; margin-bottom: 10px;"></i>
                        <p>Todos os produtos estão com estoque adequado!</p>
                    </div>
                `;
            }
        }
        
    } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error);
    }
}

// Funções auxiliares
function atualizarDataHora() {
    const agora = new Date();
    const dataFormatada = agora.toLocaleDateString('pt-BR');
    const horaFormatada = agora.toLocaleTimeString('pt-BR');
    const dataHoraElement = document.getElementById('dataHora');
    if (dataHoraElement) {
        dataHoraElement.textContent = `${dataFormatada} ${horaFormatada}`;
    }
}

function verificarConexao() {
    const statusElement = document.getElementById('statusConexao');
    if (statusElement) {
        if (navigator.onLine) {
            statusElement.innerHTML = '<i class="fas fa-wifi"></i> Online';
            statusElement.style.background = '#4CAF50';
        } else {
            statusElement.innerHTML = '<i class="fas fa-wifi-slash"></i> Offline';
            statusElement.style.background = '#e74c3c';
        }
    }
}

function mostrarMensagem(texto, tipo = 'info') {
    // Remover mensagens antigas
    const mensagensAntigas = document.querySelectorAll('.mensagem-flutuante');
    mensagensAntigas.forEach(msg => msg.remove());
    
    // Criar nova mensagem
    const mensagem = document.createElement('div');
    mensagem.className = `mensagem-flutuante mensagem-${tipo}`;
    mensagem.innerHTML = `
        <div class="mensagem-conteudo">
            <i class="fas ${tipo === 'success' ? 'fa-check-circle' : tipo === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${texto}</span>
            <button onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Estilos
    mensagem.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${tipo === 'success' ? '#4CAF50' : tipo === 'error' ? '#e74c3c' : tipo === 'warning' ? '#f39c12' : '#3498db'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        max-width: 400px;
    `;
    
    document.body.appendChild(mensagem);
    
    // Remover após 5 segundos
    setTimeout(() => {
        if (mensagem.parentElement) {
            mensagem.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => mensagem.remove(), 300);
        }
    }, 5000);
}

function logout() {
    if (confirm('Deseja realmente sair do sistema?')) {
        localStorage.removeItem('sessao_pdv');
        window.location.reload();
    }
}

// Adicionar estilos CSS para o dashboard colorido
function adicionarEstilosDashboard() {
    const styles = `
        /* Dashboard Styles */
        .dashboard {
            padding: 20px;
        }
        
        .stats-cards {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        
        .stat-card {
            background: white;
            border-radius: 15px;
            padding: 25px;
            color: white;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            gap: 20px;
            transition: transform 0.3s;
        }
        
        .stat-card:hover {
            transform: translateY(-5px);
        }
        
        .stat-icon {
            width: 60px;
            height: 60px;
            background: rgba(255,255,255,0.2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.8rem;
        }
        
        .stat-info {
            flex: 1;
        }
        
        .stat-info h3 {
            font-size: 0.95rem;
            opacity: 0.9;
            margin-bottom: 5px;
            font-weight: 500;
        }
        
        .stat-value {
            font-size: 2.2rem;
            font-weight: 700;
            margin: 5px 0;
        }
        
        .stat-change {
            font-size: 0.85rem;
            opacity: 0.9;
        }
        
        .dashboard-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
        }
        
        @media (max-width: 768px) {
            .dashboard-grid {
                grid-template-columns: 1fr;
            }
        }
        
        .dashboard-card {
            background: white;
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.08);
        }
        
        .dashboard-card.full-width {
            grid-column: 1 / -1;
        }
        
        .card-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .card-header h3 {
            color: #2c3e50;
            font-size: 1.2rem;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .btn-sm {
            padding: 8px 15px;
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 5px;
            cursor: pointer;
            font-size: 0.9rem;
            color: #495057;
            transition: all 0.3s;
        }
        
        .btn-sm:hover {
            background: #e9ecef;
        }
        
        .card-body {
            margin-top: 15px;
        }
        
        .quick-actions {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
        }
        
        .quick-action-btn {
            background: white;
            border: 2px solid #f0f0f0;
            border-radius: 10px;
            padding: 20px;
            cursor: pointer;
            transition: all 0.3s;
            text-align: center;
        }
        
        .quick-action-btn:hover {
            border-color: #4CAF50;
            transform: translateY(-2px);
        }
        
        .action-icon {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 10px;
            color: white;
            font-size: 1.5rem;
        }
        
        .low-stock-list {
            max-height: 300px;
            overflow-y: auto;
        }
        
        .low-stock-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 12px 15px;
            border-bottom: 1px solid #f0f0f0;
        }
        
        .low-stock-item:hover {
            background: #f8f9fa;
        }
        
        .product-info {
            flex: 1;
        }
        
        .product-info strong {
            display: block;
            color: #2c3e50;
        }
        
        .product-info small {
            color: #666;
            font-size: 0.85rem;
        }
        
        .stock-info {
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.9rem;
            font-weight: 600;
        }
        
        .stock-info.warning {
            background: #fff3cd;
            color: #856404;
        }
        
        .stock-info.critical {
            background: #f8d7da;
            color: #721c24;
        }
        
        .recent-sales {
            overflow-x: auto;
        }
        
        /* PDV Styles */
        .pdv-container {
            padding: 20px;
        }
        
        .pdv-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            padding: 20px;
            background: white;
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.08);
        }
        
        .pdv-header h2 {
            color: #2c3e50;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .pdv-status {
            display: flex;
            gap: 10px;
        }
        
        .pdv-layout {
            display: grid;
            grid-template-columns: 300px 1fr 300px;
            gap: 20px;
            height: 70vh;
        }
        
        @media (max-width: 1200px) {
            .pdv-layout {
                grid-template-columns: 1fr;
                height: auto;
            }
        }
        
        .pdv-left, .pdv-center, .pdv-right {
            background: white;
            border-radius: 15px;
            padding: 20px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.08);
        }
        
        .search-box {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
        }
        
        .search-box input {
            flex: 1;
            padding: 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 1rem;
        }
        
        .search-box button {
            padding: 12px 20px;
            background: #4CAF50;
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
        }
        
        .product-list {
            height: calc(100% - 70px);
            overflow-y: auto;
            border: 1px solid #f0f0f0;
            border-radius: 8px;
            padding: 10px;
        }
        
        .cart-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .cart-items {
            height: calc(100% - 150px);
            overflow-y: auto;
            border: 1px solid #f0f0f0;
            border-radius: 8px;
            padding: 10px;
            margin-bottom: 20px;
        }
        
        .empty-cart {
            text-align: center;
            padding: 40px 20px;
            color: #999;
        }
        
        .empty-cart i {
            font-size: 3rem;
            margin-bottom: 10px;
            color: #dee2e6;
        }
        
        .cart-summary {
            padding: 20px;
            background: #f8f9fa;
            border-radius: 10px;
        }
        
        .summary-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding-bottom: 10px;
            border-bottom: 1px solid #e9ecef;
        }
        
        .summary-row.total {
            font-size: 1.3rem;
            font-weight: bold;
            color: #2c3e50;
            border-bottom: none;
        }
        
        .payment-options {
            height: 100%;
            display: flex;
            flex-direction: column;
        }
        
        .payment-buttons {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 10px;
            margin: 20px 0;
        }
        
        .payment-btn {
            padding: 15px 10px;
            border: 2px solid #e0e0e0;
            background: white;
            border-radius: 8px;
            cursor: pointer;
        }
        
        .payment-btn.active {
            border-color: #4CAF50;
            background: #4CAF50;
            color: white;
        }
        
        .btn-success {
            background: #28a745;
            color: white;
        }
        
        .btn-danger {
            background: #e74c3c;
            color: white;
        }
        
        .btn-primary {
            background: #3498db;
            color: white;
        }
        
        .btn-large {
            padding: 15px 30px;
            font-size: 1.1rem;
        }
        
        /* Produtos Styles */
        .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            padding: 25px;
            background: white;
            border-radius: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.08);
        }
        
        .products-table-container {
            background: white;
            border-radius: 15px;
            padding: 25px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.08);
            overflow-x: auto;
        }
        
        .products-table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .products-table th {
            background: #2c3e50;
            color: white;
            padding: 15px;
            text-align: left;
            font-weight: 600;
        }
        
        .products-table td {
            padding: 15px;
            border-bottom: 1px solid #f0f0f0;
        }
        
        .products-table tr:hover {
            background: #f8f9fa;
        }
        
        /* Relatórios Styles */
        .reports-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
        }
        
        .report-card {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.08);
            text-align: center;
            cursor: pointer;
            transition: all 0.3s;
        }
        
        .report-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        }
        
        .report-icon {
            width: 70px;
            height: 70px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 20px;
            color: white;
            font-size: 1.8rem;
        }
        
        .report-card h3 {
            color: #2c3e50;
            margin-bottom: 10px;
        }
        
        .report-card p {
            color: #666;
            font-size: 0.95rem;
            line-height: 1.5;
        }
        
        /* Configurações Styles */
        .config-sections {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.08);
        }
        
        .config-section {
            margin-bottom: 30px;
            padding-bottom: 30px;
            border-bottom: 2px solid #f0f0f0;
        }
        
        .config-section h3 {
            color: #2c3e50;
            margin-bottom: 20px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        .form-group label {
            display: block;
            margin-bottom: 8px;
            font-weight: 500;
            color: #495057;
        }
        
        .form-group input, .form-group select {
            width: 100%;
            padding: 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 1rem;
        }
        
        /* Animações */
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        /* Botões comuns */
        button {
            padding: 10px 20px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s;
        }
        
        button:hover {
            opacity: 0.9;
        }
    `;
    
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}

// Funções de exemplo para os botões
function gerarRelatorioRapido() {
    mostrarMensagem('Gerando relatório rápido...', 'info');
}

function abrirCaixa() {
    mostrarMensagem('Caixa aberto com sucesso!', 'success');
}

function verTodasVendas() {
    mostrarMensagem('Abrindo histórico de vendas...', 'info');
}

function buscarProdutoPDV() {
    mostrarMensagem('Buscando produto...', 'info');
}

function limparCarrinho() {
    mostrarMensagem('Carrinho limpo!', 'warning');
}

function finalizarVenda() {
    mostrarMensagem('Venda finalizada com sucesso!', 'success');
}

function novoProduto() {
    mostrarMensagem('Abrindo cadastro de produto...', 'info');
}

function carregarListaProdutos() {
    // Implementar carregamento de produtos
    setTimeout(() => {
        const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        const tableBody = document.getElementById('productsTableBody');
        
        if (tableBody && produtos.length > 0) {
            let html = '';
            produtos.forEach(produto => {
                html += `
                    <tr>
                        <td>${produto.codigo}</td>
                        <td>${produto.nome}</td>
                        <td>${produto.estoque} ${produto.unidade || 'un'}</td>
                        <td>R$ ${produto.preco?.toFixed(2) || '0.00'}</td>
                        <td><span class="status-badge" style="background: #4CAF50;">Ativo</span></td>
                        <td>
                            <button class="btn-sm">Editar</button>
                        </td>
                    </tr>
                `;
            });
            tableBody.innerHTML = html;
        }
    }, 1000);
}

// Funções de relatório
function gerarRelatorioVendas() {
    mostrarMensagem('Gerando relatório de vendas...', 'info');
}

function gerarRelatorioEstoque() {
    mostrarMensagem('Gerando relatório de estoque...', 'info');
}

function gerarRelatorioFinanceiro() {
    mostrarMensagem('Gerando relatório financeiro...', 'info');
}

function gerarRelatorioClientes() {
    mostrarMensagem('Gerando relatório de clientes...', 'info');
}

function salvarConfiguracoes() {
    mostrarMensagem('Configurações salvas com sucesso!', 'success');
}

// Sistema de Gerenciamento de Produtos
let produtosCadastrados = [];

// Carregar lista de produtos na tabela
async function carregarListaProdutos() {
    try {
        const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        produtosCadastrados = produtos;
        const tableBody = document.getElementById('productsTableBody');
        
        if (tableBody) {
            if (produtos.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align: center; padding: 40px;">
                            <i class="fas fa-box-open" style="font-size: 2rem; color: #ccc; margin-bottom: 15px;"></i>
                            <h4 style="color: #666; margin-bottom: 10px;">Nenhum produto cadastrado</h4>
                            <p style="color: #999; margin-bottom: 20px;">Cadastre seu primeiro produto para começar</p>
                            <button onclick="novoProduto()" style="padding: 10px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">
                                <i class="fas fa-plus"></i> Cadastrar Primeiro Produto
                            </button>
                        </td>
                    </tr>
                `;
                return;
            }
            
            let html = '';
            produtos.forEach(produto => {
                const statusEstoque = produto.estoque <= 0 ? 'Sem Estoque' : 
                                    produto.estoque < 5 ? 'Baixo' : 
                                    produto.estoque < 10 ? 'Médio' : 'Normal';
                
                const statusCor = produto.estoque <= 0 ? '#e74c3c' : 
                                produto.estoque < 5 ? '#f39c12' : 
                                produto.estoque < 10 ? '#f1c40f' : '#2ecc71';
                
                html += `
                    <tr>
                        <td style="font-weight: bold; color: #2c3e50;">${produto.codigo || '--'}</td>
                        <td>
                            <strong>${produto.nome || 'Sem nome'}</strong>
                            ${produto.descricao ? `<br><small style="color: #666;">${produto.descricao}</small>` : ''}
                        </td>
                        <td>
                            <div style="display: flex; align-items: center; gap: 10px;">
                                <span style="font-weight: bold;">${produto.estoque?.toFixed(2) || '0.00'}</span>
                                <span style="color: #666;">${produto.unidade || 'un'}</span>
                                <span style="font-size: 0.8rem; padding: 2px 8px; background: ${statusCor}20; color: ${statusCor}; border-radius: 10px;">
                                    ${statusEstoque}
                                </span>
                            </div>
                        </td>
                        <td style="font-weight: bold; color: #27ae60;">
                            R$ ${produto.preco?.toFixed(2) || '0.00'}
                        </td>
                        <td>
                            <span style="padding: 4px 12px; background: ${produto.ativo !== false ? '#d4edda' : '#f8d7da'}; color: ${produto.ativo !== false ? '#155724' : '#721c24'}; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">
                                ${produto.ativo !== false ? 'ATIVO' : 'INATIVO'}
                            </span>
                        </td>
                        <td>
                            <div style="display: flex; gap: 8px;">
                                <button onclick="editarProduto(${produto.id})" style="padding: 6px 12px; background: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">
                                    <i class="fas fa-edit"></i> Editar
                                </button>
                                <button onclick="excluirProduto(${produto.id})" style="padding: 6px 12px; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });
            tableBody.innerHTML = html;
        }
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        mostrarMensagem('Erro ao carregar lista de produtos', 'error');
    }
}

// Modal de Produto
function abrirModalProduto(produtoId = null) {
    const modalHTML = `
        <div class="modal-overlay" id="modalProdutoOverlay" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center;">
            <div class="modal-content" style="background: white; border-radius: 15px; width: 90%; max-width: 700px; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
                <div class="modal-header" style="padding: 25px 30px; border-bottom: 2px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center;">
                    <h2 style="color: #2c3e50; font-size: 1.5rem;">
                        <i class="fas fa-box"></i>
                        ${produtoId ? 'Editar Produto' : 'Novo Produto'}
                    </h2>
                    <button onclick="fecharModalProduto()" style="background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #666;">×</button>
                </div>
                
                <div class="modal-body" style="padding: 30px;">
                    <form id="formProduto" onsubmit="salvarProdutoForm(event, ${produtoId})">
                        <input type="hidden" id="produtoId" value="${produtoId || ''}">
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Código *</label>
                                <input type="text" id="codigoProduto" required style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                                <small style="color: #666; font-size: 0.85rem;">Código único do produto</small>
                            </div>
                            
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Nome do Produto *</label>
                                <input type="text" id="nomeProduto" required style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                            </div>
                        </div>
                        
                        <div class="form-group" style="margin-bottom: 20px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Descrição</label>
                            <textarea id="descricaoProduto" rows="3" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem; resize: vertical;"></textarea>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Categoria</label>
                                <select id="categoriaProduto" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                                    <option value="">Selecione...</option>
                                    <option value="alimentos">Alimentos</option>
                                    <option value="bebidas">Bebidas</option>
                                    <option value="limpeza">Limpeza</option>
                                    <option value="higiene">Higiene</option>
                                    <option value="mercearia">Mercearia</option>
                                    <option value="outros">Outros</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Unidade</label>
                                <select id="unidadeProduto" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                                    <option value="un">Unidade (un)</option>
                                    <option value="kg">Quilograma (kg)</option>
                                    <option value="g">Grama (g)</option>
                                    <option value="lt">Litro (lt)</option>
                                    <option value="ml">Mililitro (ml)</option>
                                    <option value="cx">Caixa (cx)</option>
                                    <option value="pct">Pacote (pct)</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Código de Barras</label>
                                <input type="text" id="codigoBarrasProduto" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                            </div>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 20px;">
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Estoque Inicial</label>
                                <input type="number" id="estoqueProduto" step="0.01" min="0" value="0" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                            </div>
                            
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Preço de Custo</label>
                                <input type="number" id="custoProduto" step="0.01" min="0" value="0" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                            </div>
                            
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Preço de Venda *</label>
                                <input type="number" id="precoProduto" required step="0.01" min="0" value="0" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                            </div>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 25px;">
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Fornecedor</label>
                                <input type="text" id="fornecedorProduto" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                            </div>
                            
                            <div class="form-group">
                                <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #495057;">Localização</label>
                                <input type="text" id="localizacaoProduto" placeholder="Ex: Prateleira A3" style="width: 100%; padding: 12px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 1rem;">
                            </div>
                        </div>
                        
                        <div style="display: flex; gap: 30px; margin-bottom: 30px;">
                            <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                                <input type="checkbox" id="ativoProduto" checked style="width: 18px; height: 18px;">
                                <span style="font-weight: 500; color: #495057;">Produto Ativo</span>
                            </label>
                            
                            <label style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                                <input type="checkbox" id="controlaEstoqueProduto" checked style="width: 18px; height: 18px;">
                                <span style="font-weight: 500; color: #495057;">Controlar Estoque</span>
                            </label>
                        </div>
                        
                        <div style="display: flex; justify-content: flex-end; gap: 15px; padding-top: 20px; border-top: 1px solid #f0f0f0;">
                            <button type="button" onclick="fecharModalProduto()" style="padding: 12px 25px; background: #f8f9fa; color: #495057; border: 1px solid #dee2e6; border-radius: 8px; cursor: pointer; font-weight: 600;">
                                Cancelar
                            </button>
                            <button type="submit" style="padding: 12px 25px; background: #4CAF50; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
                                <i class="fas fa-save"></i> Salvar Produto
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    // Remover modal anterior se existir
    const modalAntigo = document.getElementById('modalProdutoOverlay');
    if (modalAntigo) modalAntigo.remove();
    
    // Adicionar novo modal
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Se for edição, carregar dados do produto
    if (produtoId) {
        carregarDadosProduto(produtoId);
    }
}

function fecharModalProduto() {
    const modal = document.getElementById('modalProdutoOverlay');
    if (modal) modal.remove();
}

async function carregarDadosProduto(produtoId) {
    try {
        const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        const produto = produtos.find(p => p.id == produtoId);
        
        if (produto) {
            document.getElementById('codigoProduto').value = produto.codigo || '';
            document.getElementById('nomeProduto').value = produto.nome || '';
            document.getElementById('descricaoProduto').value = produto.descricao || '';
            document.getElementById('categoriaProduto').value = produto.categoria || '';
            document.getElementById('unidadeProduto').value = produto.unidade || 'un';
            document.getElementById('codigoBarrasProduto').value = produto.codigo_barras || '';
            document.getElementById('estoqueProduto').value = produto.estoque || 0;
            document.getElementById('custoProduto').value = produto.custo || 0;
            document.getElementById('precoProduto').value = produto.preco || 0;
            document.getElementById('fornecedorProduto').value = produto.fornecedor || '';
            document.getElementById('localizacaoProduto').value = produto.localizacao || '';
            document.getElementById('ativoProduto').checked = produto.ativo !== false;
            document.getElementById('controlaEstoqueProduto').checked = produto.controla_estoque !== false;
        }
    } catch (error) {
        console.error('Erro ao carregar dados do produto:', error);
        mostrarMensagem('Erro ao carregar dados do produto', 'error');
    }
}

async function salvarProdutoForm(event, produtoId = null) {
    event.preventDefault();
    
    try {
        const produto = {
            codigo: document.getElementById('codigoProduto').value.trim(),
            nome: document.getElementById('nomeProduto').value.trim(),
            descricao: document.getElementById('descricaoProduto').value.trim(),
            categoria: document.getElementById('categoriaProduto').value,
            unidade: document.getElementById('unidadeProduto').value,
            codigo_barras: document.getElementById('codigoBarrasProduto').value.trim(),
            estoque: parseFloat(document.getElementById('estoqueProduto').value) || 0,
            custo: parseFloat(document.getElementById('custoProduto').value) || 0,
            preco: parseFloat(document.getElementById('precoProduto').value) || 0,
            fornecedor: document.getElementById('fornecedorProduto').value.trim(),
            localizacao: document.getElementById('localizacaoProduto').value.trim(),
            ativo: document.getElementById('ativoProduto').checked,
            controla_estoque: document.getElementById('controlaEstoqueProduto').checked,
            data_atualizacao: new Date().toISOString()
        };
        
        // Validações
        if (!produto.codigo) {
            mostrarMensagem('Código do produto é obrigatório!', 'error');
            return;
        }
        
        if (!produto.nome) {
            mostrarMensagem('Nome do produto é obrigatório!', 'error');
            return;
        }
        
        if (produto.preco <= 0) {
            mostrarMensagem('Preço de venda deve ser maior que zero!', 'error');
            return;
        }
        
        // Carregar produtos existentes
        let produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        
        // Verificar se código já existe (para novo produto)
        if (!produtoId) {
            const produtoExistente = produtos.find(p => p.codigo === produto.codigo);
            if (produtoExistente) {
                mostrarMensagem('Código já existe! Use outro código.', 'error');
                return;
            }
            
            // Gerar novo ID
            const novoId = produtos.length > 0 ? Math.max(...produtos.map(p => p.id)) + 1 : 1;
            produto.id = novoId;
            produto.data_cadastro = new Date().toISOString();
            
            produtos.push(produto);
            
        } else {
            // Editar produto existente
            produto.id = produtoId;
            const index = produtos.findIndex(p => p.id == produtoId);
            
            if (index !== -1) {
                // Manter data de cadastro original
                produto.data_cadastro = produtos[index].data_cadastro || new Date().toISOString();
                produtos[index] = produto;
            } else {
                mostrarMensagem('Produto não encontrado para edição!', 'error');
                return;
            }
        }
        
        // Salvar no localStorage
        localStorage.setItem('pdv_produtos', JSON.stringify(produtos));
        
        // Fechar modal
        fecharModalProduto();
        
        // Atualizar lista
        carregarListaProdutos();
        
        // Atualizar dashboard se estiver aberto
        if (paginaAtual === 'dashboard') {
            carregarDadosDashboard();
        }
        
        mostrarMensagem(
            produtoId ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!',
            'success'
        );
        
    } catch (error) {
        console.error('Erro ao salvar produto:', error);
        mostrarMensagem('Erro ao salvar produto!', 'error');
    }
}

async function excluirProduto(produtoId) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) {
        return;
    }
    
    try {
        let produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        produtos = produtos.filter(p => p.id != produtoId);
        
        localStorage.setItem('pdv_produtos', JSON.stringify(produtos));
        
        // Atualizar lista
        carregarListaProdutos();
        
        // Atualizar dashboard se estiver aberto
        if (paginaAtual === 'dashboard') {
            carregarDadosDashboard();
        }
        
        mostrarMensagem('Produto excluído com sucesso!', 'success');
        
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        mostrarMensagem('Erro ao excluir produto!', 'error');
    }
}

// Atualizar as funções de navegação
function novoProduto() {
    abrirModalProduto();
    mostrarMensagem('Abrindo cadastro de produto...', 'info');
}

function editarProduto(produtoId) {
    abrirModalProduto(produtoId);
    mostrarMensagem('Abrindo edição de produto...', 'info');
}

// Atualizar a função inicializarProdutos
function inicializarProdutos() {
    console.log('📦 Inicializando produtos...');
    carregarListaProdutos();
}

// Adicionar eventos para melhorar a experiência
document.addEventListener('click', function(event) {
    // Fechar modal ao clicar no overlay
    if (event.target.id === 'modalProdutoOverlay') {
        fecharModalProduto();
    }
});

function filtrarProdutos() {
    const busca = document.getElementById('buscaProduto').value.toLowerCase();
    const tableBody = document.getElementById('productsTableBody');
    const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
    
    if (!busca.trim()) {
        carregarListaProdutos();
        return;
    }
    
    const produtosFiltrados = produtos.filter(produto => 
        (produto.codigo && produto.codigo.toLowerCase().includes(busca)) ||
        (produto.nome && produto.nome.toLowerCase().includes(busca)) ||
        (produto.descricao && produto.descricao.toLowerCase().includes(busca))
    );
    
    if (produtosFiltrados.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px;">
                    <i class="fas fa-search" style="font-size: 2rem; color: #ccc; margin-bottom: 15px;"></i>
                    <h4 style="color: #666;">Nenhum produto encontrado</h4>
                    <p style="color: #999;">Tente outro termo de busca</p>
                </td>
            </tr>
        `;
    } else {
        let html = '';
        produtosFiltrados.forEach(produto => {
            const statusEstoque = produto.estoque <= 0 ? 'Sem Estoque' : 
                                produto.estoque < 5 ? 'Baixo' : 
                                produto.estoque < 10 ? 'Médio' : 'Normal';
            
            const statusCor = produto.estoque <= 0 ? '#e74c3c' : 
                            produto.estoque < 5 ? '#f39c12' : 
                            produto.estoque < 10 ? '#f1c40f' : '#2ecc71';
            
            html += `
                <tr>
                    <td style="font-weight: bold; color: #2c3e50;">${produto.codigo || '--'}</td>
                    <td>
                        <strong>${produto.nome || 'Sem nome'}</strong>
                        ${produto.descricao ? `<br><small style="color: #666;">${produto.descricao}</small>` : ''}
                    </td>
                    <td>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <span style="font-weight: bold;">${produto.estoque?.toFixed(2) || '0.00'}</span>
                            <span style="color: #666;">${produto.unidade || 'un'}</span>
                            <span style="font-size: 0.8rem; padding: 2px 8px; background: ${statusCor}20; color: ${statusCor}; border-radius: 10px;">
                                ${statusEstoque}
                            </span>
                        </div>
                    </td>
                    <td style="font-weight: bold; color: #27ae60;">
                        R$ ${produto.preco?.toFixed(2) || '0.00'}
                    </td>
                    <td>
                        <span style="padding: 4px 12px; background: ${produto.ativo !== false ? '#d4edda' : '#f8d7da'}; color: ${produto.ativo !== false ? '#155724' : '#721c24'}; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">
                            ${produto.ativo !== false ? 'ATIVO' : 'INATIVO'}
                        </span>
                    </td>
                    <td>
                        <div style="display: flex; gap: 8px;">
                            <button onclick="editarProduto(${produto.id})" style="padding: 6px 12px; background: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">
                                <i class="fas fa-edit"></i> Editar
                            </button>
                            <button onclick="excluirProduto(${produto.id})" style="padding: 6px 12px; background: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 0.85rem;">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        tableBody.innerHTML = html;
    }
    
    document.getElementById('contadorProdutos').textContent = 
        `${produtosFiltrados.length} de ${produtos.length} produtos`;
}

// Adicionar ao escopo global
window.filtrarProdutos = filtrarProdutos;

// Adicionar estas funções ao escopo global
window.novoProduto = novoProduto;
window.editarProduto = editarProduto;
window.excluirProduto = excluirProduto;
window.fecharModalProduto = fecharModalProduto;
window.salvarProdutoForm = salvarProdutoForm;

// Inicializar estilos quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', adicionarEstilosDashboard);

// Exportar funções para o escopo global
window.carregarDashboard = carregarDashboard;
window.carregarPDV = carregarPDV;
window.carregarProdutos = carregarProdutos;
window.carregarRelatorios = carregarRelatorios;
window.carregarConfig = carregarConfig;
window.logout = logout;
// ============================================================
// RELATÓRIOS - FUNÇÕES COMPLETAS (VERSÃO INTEGRADA)
// ============================================================

function gerarRelatorioVendas() {
    console.log('📊 Gerando relatório de vendas...');
    
    const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
    const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
    
    // Versão 1: Estatísticas detalhadas
    const hoje = new Date().toISOString().split('T')[0];
    const vendasHoje = vendas.filter(v => (v.data || v.dataHora || '').includes(hoje));
    const totalHoje = vendasHoje.reduce((s, v) => s + (v.total || 0), 0);
    const ticketMedio = vendasHoje.length > 0 ? totalHoje / vendasHoje.length : 0;
    
    // Vendas do mês
    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();
    const vendasMes = vendas.filter(v => {
        const data = new Date(v.data || v.dataHora);
        return data.getMonth() === mesAtual && data.getFullYear() === anoAtual;
    });
    const totalMes = vendasMes.reduce((s, v) => s + (v.total || 0), 0);
    
    // Produtos mais vendidos
    const produtosVendidos = {};
    vendas.forEach(venda => {
        if (venda.itens) {
            venda.itens.forEach(item => {
                const nome = item.nome || item.produto_nome || 'Produto';
                produtosVendidos[nome] = (produtosVendidos[nome] || 0) + (item.quantidade || 1);
            });
        }
    });
    
    const topProdutos = Object.entries(produtosVendidos)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);
    
    // Versão 2: Tabela de vendas do dia (simplificada)
    const vendasHojeDetalhes = vendas.filter(v => v.data && v.data.startsWith(hoje));
    
    // Gerar HTML do relatório combinado
    const conteudo = document.getElementById('conteudo');
    conteudo.innerHTML = `
        <div class="relatorio-container" style="padding: 20px;">
            <div class="relatorio-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <h2 style="color: #2c3e50; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-shopping-cart" style="color: #4CAF50;"></i>
                    Relatório de Vendas - ${new Date().toLocaleDateString('pt-BR')}
                </h2>
                <div style="display: flex; gap: 10px;">
                    <button onclick="imprimirRelatorio()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                    <button onclick="exportarRelatorioCSV('vendas')" style="padding: 10px 20px; background: #27ae60; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-file-excel"></i> Exportar CSV
                    </button>
                    <button onclick="carregarRelatorios()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                </div>
            </div>
            
            <div class="relatorio-resumo" style="display: flex; gap: 20px; margin-bottom: 30px; flex-wrap: wrap;">
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #3498db;">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">Total de Vendas (Hoje)</span>
                    <span class="resumo-valor" style="font-size: 1.5rem; font-weight: bold; color: #2c3e50;">R$ ${totalHoje.toFixed(2)}</span>
                </div>
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #4CAF50;">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">Quantidade de Vendas</span>
                    <span class="resumo-valor" style="font-size: 1.5rem; font-weight: bold; color: #2c3e50;">${vendasHoje.length}</span>
                </div>
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #9b59b6;">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">Ticket Médio</span>
                    <span class="resumo-valor" style="font-size: 1.5rem; font-weight: bold; color: #2c3e50;">R$ ${ticketMedio.toFixed(2)}</span>
                </div>
            </div>
            
            <div class="stats-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px;">
                <div class="stat-box" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Vendas Hoje</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${vendasHoje.length}</div>
                    <small>R$ ${totalHoje.toFixed(2)}</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Vendas no Mês</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${vendasMes.length}</div>
                    <small>R$ ${totalMes.toFixed(2)}</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Ticket Médio</h4>
                    <div style="font-size: 2rem; font-weight: bold;">R$ ${ticketMedio.toFixed(2)}</div>
                    <small>por venda</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Total Geral</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${vendas.length}</div>
                    <small>vendas registradas</small>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
                <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">
                    <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-trophy" style="color: #f1c40f;"></i> Top 10 Produtos Mais Vendidos</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f8f9fa;">
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">#</th>
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Produto</th>
                                <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Qtd Vendida</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${topProdutos.length > 0 ? topProdutos.map((p, i) => `
                                <tr style="border-bottom: 1px solid #f0f0f0;">
                                    <td style="padding: 12px; font-weight: bold; color: ${i < 3 ? '#f1c40f' : '#666'};">${i + 1}º</td>
                                    <td style="padding: 12px;">${p[0]}</td>
                                    <td style="padding: 12px; text-align: right; font-weight: bold; color: #27ae60;">${p[1]}</td>
                                </tr>
                            `).join('') : '<tr><td colspan="3" style="padding: 20px; text-align: center; color: #999;">Nenhum produto vendido ainda</td></tr>'}
                        </tbody>
                    </table>
                </div>
                
                <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">
                    <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-history" style="color: #3498db;"></i> Últimas Vendas</h3>
                    <div style="max-height: 400px; overflow-y: auto;">
                        ${vendas.slice(-10).reverse().map(v => `
                            <div style="padding: 12px; border-bottom: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center;">
                                <div>
                                    <strong>#${v.id || '--'}</strong>
                                    <small style="color: #666; display: block;">${new Date(v.dataHora || v.data).toLocaleString('pt-BR')}</small>
                                </div>
                                <div style="text-align: right;">
                                    <strong style="color: #27ae60;">R$ ${(v.total || 0).toFixed(2)}</strong>
                                    <small style="color: #666; display: block;">${v.itens?.length || 0} itens</small>
                                </div>
                            </div>
                        `).join('') || '<p style="text-align: center; color: #999; padding: 20px;">Nenhuma venda registrada</p>'}
                    </div>
                </div>
            </div>
            
            <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08); margin-top: 20px;">
                <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-list-alt"></i> Vendas do Dia (Detalhado)</h3>
                <table style="width: 100%; border-collapse: collapse;" class="relatorio-tabela">
                    <thead>
                        <tr style="background: #f8f9fa;">
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Hora</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Itens</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Pagamento</th>
                            <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${vendasHojeDetalhes.map(v => `
                            <tr style="border-bottom: 1px solid #f0f0f0;">
                                <td style="padding: 12px;">${v.hora || '--'}</td>
                                <td style="padding: 12px;">${v.itens ? v.itens.length : 0} produto(s)</td>
                                <td style="padding: 12px;">${v.formaPagamento || v.pagamento || '--'}</td>
                                <td style="padding: 12px; text-align: right; font-weight: bold; color: #27ae60;">R$ ${(v.total || 0).toFixed(2)}</td>
                            </tr>
                        `).join('') || '<tr><td colspan="4" style="padding: 20px; text-align: center; color: #999;">Nenhuma venda hoje</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    mostrarMensagem('Relatório de vendas gerado com sucesso!', 'success');
}

function gerarRelatorioEstoque() {
    console.log('📦 Gerando relatório de estoque...');
    
    const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
    
    // Estatísticas da versão 1
    const totalProdutos = produtos.length;
    const produtosAtivos = produtos.filter(p => p.ativo !== false).length;
    const baixoEstoque = produtos.filter(p => p.estoque < 10 && p.estoque > 0).length;
    const semEstoque = produtos.filter(p => p.estoque <= 0).length;
    const estoqueNormal = produtos.filter(p => p.estoque >= 10).length;
    
    // Valor total em estoque da versão 1
    const valorEstoque = produtos.reduce((s, p) => s + ((p.estoque || 0) * (p.custo || p.preco || 0)), 0);
    
    // Estatísticas da versão 2 (com custo)
    const custoTotal = produtos.reduce((sum, p) => sum + ((p.precoCusto || p.custo || 0) * (p.estoque || 0)), 0);
    const valorEstoqueVenda = produtos.reduce((sum, p) => sum + ((p.preco || 0) * (p.estoque || 0)), 0);
    const produtosBaixoEstoque = produtos.filter(p => (p.estoque || 0) <= (p.estoqueMinimo || 5));
    
    // Ordenar por estoque
    const produtosOrdenados = [...produtos].sort((a, b) => (a.estoque || 0) - (b.estoque || 0));
    
    const conteudo = document.getElementById('conteudo');
    conteudo.innerHTML = `
        <div class="relatorio-container" style="padding: 20px;">
            <div class="relatorio-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <h2 style="color: #2c3e50; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-boxes" style="color: #3498db;"></i>
                    Relatório de Estoque
                </h2>
                <div style="display: flex; gap: 10px;">
                    <button onclick="imprimirRelatorio()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                    <button onclick="exportarRelatorioCSV('estoque')" style="padding: 10px 20px; background: #27ae60; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-file-excel"></i> Exportar CSV
                    </button>
                    <button onclick="carregarRelatorios()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                </div>
            </div>
            
            <!-- BUSCA POR CÓDIGO (Versão 2) -->
            <div style="margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 8px;">
                <label style="font-weight: bold; margin-bottom: 8px; display: block;">🔍 Buscar por Código do Produto:</label>
                <div style="display: flex; gap: 10px;">
                    <input type="text" id="buscaCodigoProduto" placeholder="Digite o código..." 
                           style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 5px; font-size: 16px;">
                    <button onclick="buscarProdutoPorCodigo()" 
                            style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Buscar
                    </button>
                    <button onclick="limparBuscaProduto()" 
                            style="padding: 10px 20px; background: #6c757d; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Limpar
                    </button>
                </div>
                <div id="resultadoBuscaProduto" style="margin-top: 15px;"></div>
            </div>
            
            <div class="stats-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px;">
                <div class="stat-box" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Total Produtos</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${totalProdutos}</div>
                    <small>${produtosAtivos} ativos</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Estoque Normal</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${estoqueNormal}</div>
                    <small>produtos</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Baixo Estoque</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${baixoEstoque}</div>
                    <small>${semEstoque} sem estoque</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Valor em Estoque</h4>
                    <div style="font-size: 1.5rem; font-weight: bold;">R$ ${valorEstoque.toFixed(2)}</div>
                    <small>custo total</small>
                </div>
            </div>
            
            <!-- RESUMO COM CUSTO TOTAL (Versão 2) -->
            <div class="relatorio-resumo" style="display: flex; gap: 20px; margin-bottom: 30px; flex-wrap: wrap;">
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #dc3545;">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">💰 Custo Total do Estoque</span>
                    <span class="resumo-valor" style="font-size: 1.2rem; font-weight: bold; color: #dc3545;">R$ ${custoTotal.toFixed(2)}</span>
                </div>
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #28a745;">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">💵 Valor de Venda do Estoque</span>
                    <span class="resumo-valor" style="font-size: 1.2rem; font-weight: bold; color: #28a745;">R$ ${valorEstoqueVenda.toFixed(2)}</span>
                </div>
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #007bff;">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">📊 Lucro Potencial</span>
                    <span class="resumo-valor" style="font-size: 1.2rem; font-weight: bold; color: #007bff;">R$ ${(valorEstoqueVenda - custoTotal).toFixed(2)}</span>
                </div>
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid ${produtosBaixoEstoque.length > 0 ? '#dc3545' : '#28a745'};">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">⚠️ Produtos em Baixo Estoque</span>
                    <span class="resumo-valor" style="font-size: 1.2rem; font-weight: bold; color: ${produtosBaixoEstoque.length > 0 ? '#dc3545' : '#28a745'};">${produtosBaixoEstoque.length}</span>
                </div>
            </div>
            
            <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">
                <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-list"></i> Lista Completa de Produtos</h3>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse;" id="tabelaEstoqueCompleta">
                        <thead>
                            <tr style="background: #f8f9fa;">
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Código</th>
                                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Produto</th>
                                <th style="padding: 12px; text-align: center; border-bottom: 2px solid #dee2e6;">Estoque</th>
                                <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Custo</th>
                                <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Preço</th>
                                <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Custo Total</th>
                                <th style="padding: 12px; text-align: center; border-bottom: 2px solid #dee2e6;">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${produtosOrdenados.map(p => {
                                const estoqueAtual = p.estoque || 0;
                                const estoqueMin = p.estoqueMinimo || 5;
                                const precoCusto = p.precoCusto || p.custo || 0;
                                const custoTotalProd = precoCusto * estoqueAtual;
                                
                                // Status da versão 1
                                const status1 = estoqueAtual <= 0 ? 'Sem Estoque' : estoqueAtual < 5 ? 'Crítico' : estoqueAtual < 10 ? 'Baixo' : 'Normal';
                                const cor1 = estoqueAtual <= 0 ? '#e74c3c' : estoqueAtual < 5 ? '#e74c3c' : estoqueAtual < 10 ? '#f39c12' : '#27ae60';
                                
                                // Status da versão 2
                                const status2 = estoqueAtual <= estoqueMin ? '⚠️ Baixo' : '✅ OK';
                                
                                return `
                                    <tr style="border-bottom: 1px solid #f0f0f0;">
                                        <td style="padding: 12px; font-weight: bold;">${p.codigo || p.id || '--'}</td>
                                        <td style="padding: 12px;">${p.nome || 'Sem nome'}</td>
                                        <td style="padding: 12px; text-align: center; font-weight: bold; color: ${cor1};">${estoqueAtual.toFixed(2)} ${p.unidade || 'un'}</td>
                                        <td style="padding: 12px; text-align: right;">R$ ${precoCusto.toFixed(2)}</td>
                                        <td style="padding: 12px; text-align: right; font-weight: bold; color: #27ae60;">R$ ${(p.preco || 0).toFixed(2)}</td>
                                        <td style="padding: 12px; text-align: right; color: #dc3545; font-weight: bold;">R$ ${custoTotalProd.toFixed(2)}</td>
                                        <td style="padding: 12px; text-align: center;">
                                            <span style="padding: 4px 12px; background: ${cor1}20; color: ${cor1}; border-radius: 12px; font-size: 0.8rem; font-weight: 600;">${status1}</span>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
    
    mostrarMensagem('Relatório de estoque gerado com sucesso!', 'success');
}

function gerarRelatorioFinanceiro(mesAno = null) {
    console.log('💰 Gerando relatório financeiro...');
    
    const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
    const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
    
    // Versão 1: Dados básicos
    const hoje = new Date().toISOString().split('T')[0];
    const mesAtual = new Date().getMonth();
    const anoAtual = new Date().getFullYear();
    
    const vendasHoje = vendas.filter(v => (v.data || v.dataHora || '').includes(hoje));
    const vendasMes = vendas.filter(v => {
        const data = new Date(v.data || v.dataHora);
        return data.getMonth() === mesAtual && data.getFullYear() === anoAtual;
    });
    
    const faturamentoHoje = vendasHoje.reduce((s, v) => s + (v.total || 0), 0);
    const faturamentoMes = vendasMes.reduce((s, v) => s + (v.total || 0), 0);
    const faturamentoTotal = vendas.reduce((s, v) => s + (v.total || 0), 0);
    
    // Lucro estimado (30% do faturamento)
    const lucroEstimado = faturamentoMes * 0.30;
    
    // Valor em estoque
    const valorEstoque = produtos.reduce((s, p) => s + ((p.estoque || 0) * (p.custo || 0)), 0);
    
    // Versão 2: Relatório financeiro com seletor de mês
    const agora = new Date();
    if (!mesAno) {
        mesAno = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;
    }
    
    const [ano, mes] = mesAno.split('-');
    const mesNome = new Date(ano, mes - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    
    // Verificar se o mês selecionado é o mês atual
    const mesAtualSelecionado = mesAno === `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;
    
    // Filtrar vendas do mês selecionado (versão 2)
    const vendasMesSelecionado = vendas.filter(v => {
        if (!v.data) return false;
        return v.data.startsWith(mesAno);
    });
    
    // Calcular totais versão 2
    const receitaTotal = vendasMesSelecionado.reduce((sum, v) => sum + (v.total || 0), 0);
    
    // Calcular custo (se disponível nos itens)
    let custoTotal = 0;
    vendasMesSelecionado.forEach(v => {
        if (v.itens) {
            v.itens.forEach(item => {
                custoTotal += (item.precoCusto || item.custo || 0) * (item.quantidade || 1);
            });
        }
    });
    
    const lucroEstimado2 = receitaTotal - custoTotal;
    
    // Agrupar por dia (versão 2)
    const vendasPorDia = {};
    vendasMesSelecionado.forEach(v => {
        const dia = v.data ? v.data.split('T')[0] : (v.dataHora ? v.dataHora.split('T')[0] : '');
        if (dia) {
            if (!vendasPorDia[dia]) {
                vendasPorDia[dia] = { total: 0, quantidade: 0 };
            }
            vendasPorDia[dia].total += v.total || 0;
            vendasPorDia[dia].quantidade += 1;
        }
    });
    
    // Gerar lista de meses disponíveis (últimos 12 meses)
    let mesesDisponiveis = [];
    for (let i = 0; i < 12; i++) {
        const d = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
        const valor = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        mesesDisponiveis.push({ valor, label });
    }
    
    const conteudo = document.getElementById('conteudo');
    conteudo.innerHTML = `
        <div class="relatorio-container" style="padding: 20px;">
            <div class="relatorio-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <h2 style="color: #2c3e50; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-money-bill-wave" style="color: #9b59b6;"></i>
                    Relatório Financeiro
                </h2>
                <div style="display: flex; gap: 10px;">
                    <button onclick="imprimirRelatorio()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                    <button onclick="exportarRelatorioCSV('financeiro')" style="padding: 10px 20px; background: #27ae60; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-file-excel"></i> Exportar CSV
                    </button>
                    <button onclick="carregarRelatorios()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                </div>
            </div>
            
            <!-- SELETOR DE MÊS (Versão 2) -->
            <div style="margin-bottom: 20px; padding: 15px; background: #e7f3ff; border-radius: 8px; border: 1px solid #007bff;">
                <label style="font-weight: bold; margin-right: 10px;">📅 Selecionar Mês:</label>
                <select id="seletorMesFinanceiro" onchange="gerarRelatorioFinanceiro(this.value)" 
                        style="padding: 10px 15px; font-size: 16px; border-radius: 5px; border: 1px solid #007bff; cursor: pointer;">
                    ${mesesDisponiveis.map(m => `
                        <option value="${m.valor}" ${m.valor === mesAno ? 'selected' : ''}>${m.label}</option>
                    `).join('')}
                </select>
            </div>
            
            <h3 style="text-transform: capitalize; color: #333; margin-bottom: 20px;">📊 ${mesNome}</h3>
            
            <div class="stats-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px;">
                <div class="stat-box" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">${mesAtualSelecionado ? 'Faturamento Hoje' : 'Faturamento Total'}</h4>
                    <div style="font-size: 1.5rem; font-weight: bold;">R$ ${mesAtualSelecionado ? faturamentoHoje.toFixed(2) : receitaTotal.toFixed(2)}</div>
                    <small>${mesAtualSelecionado ? vendasHoje.length : vendasMesSelecionado.length} vendas</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Faturamento do Mês</h4>
                    <div style="font-size: 1.5rem; font-weight: bold;">R$ ${receitaTotal.toFixed(2)}</div>
                    <small>${vendasMesSelecionado.length} vendas</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Lucro Estimado</h4>
                    <div style="font-size: 1.5rem; font-weight: bold; color: ${lucroEstimado2 >= 0 ? '#ffffff' : '#ffdddd'}">R$ ${lucroEstimado2.toFixed(2)}</div>
                    <small>Receita - Custo</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Valor em Estoque</h4>
                    <div style="font-size: 1.5rem; font-weight: bold;">R$ ${valorEstoque.toFixed(2)}</div>
                    <small>custo total</small>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
                <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">
                    <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-chart-line"></i> Resumo Financeiro</h3>
                    <div style="display: grid; grid-template-columns: 1fr; gap: 15px;">
                        <div>
                            <h4 style="color: #27ae60; margin-bottom: 10px;"><i class="fas fa-arrow-up"></i> Entradas</h4>
                            <table style="width: 100%;">
                                <tr><td style="padding: 8px 0;">Faturamento Total Geral:</td><td style="text-align: right; font-weight: bold;">R$ ${faturamentoTotal.toFixed(2)}</td></tr>
                                <tr><td style="padding: 8px 0;">Faturamento do Mês (${mesNome}):</td><td style="text-align: right; font-weight: bold; color: #27ae60;">R$ ${receitaTotal.toFixed(2)}</td></tr>
                                ${mesAtualSelecionado ? `
                                <tr><td style="padding: 8px 0;">Faturamento de Hoje:</td><td style="text-align: right; font-weight: bold;">R$ ${faturamentoHoje.toFixed(2)}</td></tr>
                                ` : ''}
                            </table>
                        </div>
                        <div>
                            <h4 style="color: #dc3545; margin-bottom: 10px;"><i class="fas fa-arrow-down"></i> Custos</h4>
                            <table style="width: 100%;">
                                <tr><td style="padding: 8px 0;">Custo do Mês:</td><td style="text-align: right; font-weight: bold; color: #dc3545;">R$ ${custoTotal.toFixed(2)}</td></tr>
                                <tr><td style="padding: 8px 0;">Valor em Estoque:</td><td style="text-align: right; font-weight: bold;">R$ ${valorEstoque.toFixed(2)}</td></tr>
                            </table>
                        </div>
                    </div>
                </div>
                
                <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">
                    <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-info-circle"></i> Informações</h3>
                    <div style="display: grid; grid-template-columns: 1fr; gap: 15px;">
                        <table style="width: 100%;">
                            <tr><td style="padding: 8px 0;">Total de Vendas:</td><td style="text-align: right; font-weight: bold;">${vendas.length}</td></tr>
                            <tr><td style="padding: 8px 0;">Ticket Médio:</td><td style="text-align: right; font-weight: bold;">R$ ${vendas.length > 0 ? (faturamentoTotal / vendas.length).toFixed(2) : '0.00'}</td></tr>
                            <tr><td style="padding: 8px 0;">Produtos Cadastrados:</td><td style="text-align: right; font-weight: bold;">${produtos.length}</td></tr>
                        </table>
                    </div>
                </div>
            </div>
            
            <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">
                <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-calendar-day"></i> Vendas por Dia (${mesNome})</h3>
                <table style="width: 100%; border-collapse: collapse;" class="relatorio-tabela">
                    <thead>
                        <tr style="background: #f8f9fa;">
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Data</th>
                            <th style="padding: 12px; text-align: center; border-bottom: 2px solid #dee2e6;">Qtd Vendas</th>
                            <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Total do Dia</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${Object.keys(vendasPorDia).sort().reverse().map(dia => `
                            <tr style="border-bottom: 1px solid #f0f0f0;">
                                <td style="padding: 12px;">${new Date(dia + 'T12:00:00').toLocaleDateString('pt-BR')}</td>
                                <td style="padding: 12px; text-align: center;">${vendasPorDia[dia].quantidade}</td>
                                <td style="padding: 12px; text-align: right; font-weight: bold; color: #27ae60;">R$ ${vendasPorDia[dia].total.toFixed(2)}</td>
                            </tr>
                        `).join('') || '<tr><td colspan="3" style="padding: 20px; text-align: center; color: #999;">Nenhuma venda neste mês</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    mostrarMensagem('Relatório financeiro gerado com sucesso!', 'success');
}

function gerarRelatorioClientes() {
    console.log('👥 Gerando relatório de clientes...');
    
    const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
    
    // Agrupar por cliente (versão 1)
    const clientesMap = {};
    vendas.forEach(venda => {
        const cliente = venda.cliente || venda.clienteNome || 'Cliente Anônimo';
        if (!clientesMap[cliente]) {
            clientesMap[cliente] = { total: 0, compras: 0 };
        }
        clientesMap[cliente].total += venda.total || 0;
        clientesMap[cliente].compras += 1;
    });
    
    const clientes = Object.entries(clientesMap)
        .map(([nome, dados]) => ({ nome, ...dados, ticketMedio: dados.total / dados.compras }))
        .sort((a, b) => b.total - a.total);
    
    const totalClientes = clientes.length;
    const clientesAtivos = clientes.filter(c => c.compras > 1).length;
    
    // Agrupar por cliente (versão 2)
    const clientesArray = clientes.map(c => ({
        nome: c.nome,
        totalCompras: c.total,
        quantidadeCompras: c.compras
    }));
    
    const conteudo = document.getElementById('conteudo');
    conteudo.innerHTML = `
        <div class="relatorio-container" style="padding: 20px;">
            <div class="relatorio-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px;">
                <h2 style="color: #2c3e50; display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-users" style="color: #e74c3c;"></i>
                    Relatório de Clientes
                </h2>
                <div style="display: flex; gap: 10px;">
                    <button onclick="imprimirRelatorio()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                    <button onclick="exportarRelatorioCSV('clientes')" style="padding: 10px 20px; background: #27ae60; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-file-excel"></i> Exportar CSV
                    </button>
                    <button onclick="carregarRelatorios()" style="padding: 10px 20px; background: #95a5a6; color: white; border: none; border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-arrow-left"></i> Voltar
                    </button>
                </div>
            </div>
            
            <div class="stats-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px;">
                <div class="stat-box" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Total de Clientes</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${totalClientes}</div>
                    <small>clientes únicos</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Clientes Recorrentes</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${clientesAtivos}</div>
                    <small>mais de 1 compra</small>
                </div>
                <div class="stat-box" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 25px; border-radius: 15px; color: white;">
                    <h4 style="opacity: 0.9; margin-bottom: 10px;">Total de Vendas</h4>
                    <div style="font-size: 2rem; font-weight: bold;">${vendas.length}</div>
                    <small>vendas realizadas</small>
                </div>
            </div>
            
            <div class="relatorio-resumo" style="display: flex; gap: 20px; margin-bottom: 30px; flex-wrap: wrap;">
                <div class="resumo-item" style="flex: 1; min-width: 200px; background: #f8f9fa; padding: 20px; border-radius: 10px; border-left: 4px solid #007bff;">
                    <span class="resumo-label" style="display: block; color: #666; margin-bottom: 5px;">Total de Clientes</span>
                    <span class="resumo-valor" style="font-size: 1.5rem; font-weight: bold; color: #2c3e50;">${clientesArray.length}</span>
                </div>
            </div>
            
            <div class="card" style="background: white; padding: 25px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.08);">
                <h3 style="margin-bottom: 20px; color: #2c3e50;"><i class="fas fa-trophy" style="color: #f1c40f;"></i> Ranking de Clientes</h3>
                <table style="width: 100%; border-collapse: collapse;" class="relatorio-tabela">
                    <thead>
                        <tr style="background: #f8f9fa;">
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">#</th>
                            <th style="padding: 12px; text-align: left; border-bottom: 2px solid #dee2e6;">Cliente</th>
                            <th style="padding: 12px; text-align: center; border-bottom: 2px solid #dee2e6;">Compras</th>
                            <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Total Gasto</th>
                            <th style="padding: 12px; text-align: right; border-bottom: 2px solid #dee2e6;">Ticket Médio</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${clientes.length > 0 ? clientes.slice(0, 20).map((c, i) => `
                            <tr style="border-bottom: 1px solid #f0f0f0;">
                                <td style="padding: 12px; font-weight: bold; color: ${i < 3 ? '#f1c40f' : '#666'};">${i + 1}º</td>
                                <td style="padding: 12px;">${c.nome}</td>
                                <td style="padding: 12px; text-align: center;">${c.compras}</td>
                                <td style="padding: 12px; text-align: right; font-weight: bold; color: #27ae60;">R$ ${c.total.toFixed(2)}</td>
                                <td style="padding: 12px; text-align: right;">R$ ${c.ticketMedio.toFixed(2)}</td>
                            </tr>
                        `).join('') : '<tr><td colspan="5" style="padding: 30px; text-align: center; color: #999;">Nenhum cliente registrado ainda</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    mostrarMensagem('Relatório de clientes gerado com sucesso!', 'success');
}

// ==================== FUNÇÕES ADICIONAIS DO NOVO CÓDIGO ====================

// Função para buscar produto por código (do novo código)
function buscarProdutoPorCodigo() {
    const codigo = document.getElementById('buscaCodigoProduto').value.trim();
    const resultadoDiv = document.getElementById('resultadoBuscaProduto');
    
    if (!codigo) {
        resultadoDiv.innerHTML = '<p style="color: #dc3545;">Digite um código para buscar.</p>';
        return;
    }
    
    const produtos = JSON.parse(localStorage.getItem('pdv_produtos')) || [];
    const produto = produtos.find(p => 
        (p.codigo && p.codigo.toString().toLowerCase() === codigo.toLowerCase()) ||
        (p.id && p.id.toString().toLowerCase() === codigo.toLowerCase())
    );
    
    if (produto) {
        const precoCusto = produto.precoCusto || produto.custo || 0;
        const precoVenda = produto.preco || 0;
        const estoqueAtual = produto.estoque || 0;
        const custoTotal = precoCusto * estoqueAtual;
        const valorVendaTotal = precoVenda * estoqueAtual;
        const lucroUnitario = precoVenda - precoCusto;
        const lucroTotal = lucroUnitario * estoqueAtual;
        const margemLucro = precoCusto > 0 ? ((lucroUnitario / precoCusto) * 100).toFixed(1) : '0';
        
        resultadoDiv.innerHTML = `
            <div style="background: #d4edda; padding: 15px; border-radius: 8px; border: 1px solid #28a745;">
                <h4 style="margin: 0 0 10px 0; color: #155724;">✅ Produto Encontrado</h4>
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <tr><td style="padding: 5px; font-weight: bold;">Código:</td><td><strong>${produto.codigo || produto.id}</strong></td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Nome:</td><td>${produto.nome}</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Estoque Atual:</td><td>${estoqueAtual} ${produto.unidade || 'un'}</td></tr>
                    <tr><td colspan="2" style="padding: 10px 5px; font-weight: bold; border-top: 1px solid #ccc; border-bottom: 1px solid #ccc; background: #f8f9fa;">DETALHES FINANCEIROS</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Preço de Custo:</td><td style="color: #dc3545; font-weight: bold;">R$ ${precoCusto.toFixed(2)}</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Preço de Venda:</td><td style="color: #28a745; font-weight: bold;">R$ ${precoVenda.toFixed(2)}</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Lucro por Unidade:</td><td style="color: ${lucroUnitario >= 0 ? '#28a745' : '#dc3545'}; font-weight: bold;">R$ ${lucroUnitario.toFixed(2)} (${margemLucro}%)</td></tr>
                    <tr><td colspan="2" style="padding: 10px 5px; font-weight: bold; border-top: 1px solid #ccc; border-bottom: 1px solid #ccc; background: #f8f9fa;">TOTAIS EM ESTOQUE</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Custo Total:</td><td style="color: #dc3545; font-weight: bold;">R$ ${custoTotal.toFixed(2)}</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Valor de Venda Total:</td><td style="color: #28a745; font-weight: bold;">R$ ${valorVendaTotal.toFixed(2)}</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Lucro Total Potencial:</td><td style="color: ${lucroTotal >= 0 ? '#28a745' : '#dc3545'}; font-weight: bold;">R$ ${lucroTotal.toFixed(2)}</td></tr>
                    <tr><td style="padding: 5px; font-weight: bold;">Status:</td><td style="color: ${estoqueAtual <= (produto.estoqueMinimo || 5) ? '#dc3545' : '#28a745'};">
                        ${estoqueAtual <= (produto.estoqueMinimo || 5) ? '⚠️ Baixo Estoque' : '✅ Estoque OK'}
                    </td></tr>
                </table>
                ${estoqueAtual <= (produto.estoqueMinimo || 5) ? 
                    '<div style="margin-top: 10px; padding: 8px; background: #fff3cd; border-radius: 5px; border: 1px solid #ffeaa7; color: #856404;">⚠️ Atenção: Estoque abaixo do mínimo recomendado!</div>' : 
                    ''}
            </div>
        `;
    } else {
        resultadoDiv.innerHTML = `
            <div style="background: #f8d7da; padding: 15px; border-radius: 8px; border: 1px solid #dc3545;">
                <p style="margin: 0; color: #721c24;">❌ Nenhum produto encontrado com o código "${codigo}"</p>
            </div>
        `;
    }
}

// Limpar busca (do novo código)
function limparBuscaProduto() {
    document.getElementById('buscaCodigoProduto').value = '';
    document.getElementById('resultadoBuscaProduto').innerHTML = '';
}

// ==================== FUNÇÕES COMPARTILHADAS ====================

function gerarRelatorioRapido() {
    console.log('⚡ Gerando relatório rápido...');
    gerarRelatorioVendas();
}

function imprimirRelatorio() {
    window.print();
}

function exportarRelatorioCSV(tipo) {
    let csv = '';
    let nomeArquivo = '';
    
    if (tipo === 'vendas') {
        const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
        // Versão 1
        csv = 'ID,Data,Hora,Itens,Total,Pagamento\n';
        vendas.forEach(v => {
            const data = v.data || v.dataHora || '';
            const hora = v.hora || data.split('T')[1]?.substring(0, 5) || '';
            csv += `${v.id || '--'},${data.split('T')[0] || ''},${hora},${v.itens?.length || 0},${v.total || 0},${v.pagamento || v.formaPagamento || 'Dinheiro'}\n`;
        });
        nomeArquivo = 'relatorio_vendas.csv';
    } else if (tipo === 'estoque') {
        const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        // Versão 2
        csv = 'Codigo,Nome,Estoque,Unidade,PrecoCusto,PrecoVenda,CustoTotal,Status\n';
        produtos.forEach(p => {
            const estoqueAtual = p.estoque || 0;
            const precoCusto = p.precoCusto || p.custo || 0;
            const custoTotal = precoCusto * estoqueAtual;
            const status = estoqueAtual <= (p.estoqueMinimo || 5) ? 'BAIXO' : 'NORMAL';
            csv += `${p.codigo || p.id || ''},${p.nome || ''},${estoqueAtual},${p.unidade || 'un'},${precoCusto},${p.preco || 0},${custoTotal},${status}\n`;
        });
        nomeArquivo = 'relatorio_estoque.csv';
    } else if (tipo === 'financeiro') {
        const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
        // Versão 2
        csv = 'Data,Total,Itens,Pagamento\n';
        vendas.forEach(v => {
            const data = v.data || v.dataHora || '';
            csv += `${data.split('T')[0] || ''},${v.total || 0},${v.itens?.length || 0},${v.pagamento || v.formaPagamento || ''}\n`;
        });
        nomeArquivo = 'relatorio_financeiro.csv';
    } else if (tipo === 'clientes') {
        const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
        const clientesMap = {};
        vendas.forEach(v => {
            const cliente = v.cliente || v.clienteNome || 'Cliente Anônimo';
            if (!clientesMap[cliente]) {
                clientesMap[cliente] = { total: 0, compras: 0 };
            }
            clientesMap[cliente].total += v.total || 0;
            clientesMap[cliente].compras += 1;
        });
        
        csv = 'Cliente,Compras,TotalGasto,TicketMedio\n';
        Object.entries(clientesMap).forEach(([nome, dados]) => {
            const ticketMedio = dados.compras > 0 ? dados.total / dados.compras : 0;
            csv += `${nome},${dados.compras},${dados.total},${ticketMedio}\n`;
        });
        nomeArquivo = 'relatorio_clientes.csv';
    }
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = nomeArquivo;
    link.click();
    
    mostrarMensagem('Arquivo CSV exportado com sucesso!', 'success');
}

function abrirCaixa() {
    mostrarMensagem('Caixa aberto! Redirecionando para o PDV...', 'success');
    setTimeout(() => {
        window.location.href = 'pdv.html';
    }, 1000);
}

function verTodasVendas() {
    gerarRelatorioVendas();
}

// Exportar funções para escopo global
window.gerarRelatorioVendas = gerarRelatorioVendas;
window.gerarRelatorioEstoque = gerarRelatorioEstoque;
window.gerarRelatorioFinanceiro = gerarRelatorioFinanceiro;
window.gerarRelatorioClientes = gerarRelatorioClientes;
window.gerarRelatorioRapido = gerarRelatorioRapido;
window.imprimirRelatorio = imprimirRelatorio;
window.exportarRelatorioCSV = exportarRelatorioCSV;
window.abrirCaixa = abrirCaixa;
window.verTodasVendas = verTodasVendas;
window.buscarProdutoPorCodigo = buscarProdutoPorCodigo;
window.limparBuscaProduto = limparBuscaProduto;