// dashboard-sync.js - VERSÃO CORRIGIDA ESPECIALMENTE PARA "VENDAS HOJE"

class DashboardSync {
    constructor() {
        console.log('🎯 DashboardSync - Foco no VENDAS HOJE');
        this.dadosDashboard = {
            resumo: {
                vendasHoje: 0,
                totalHoje: 0,
                ticketMedio: 0,
                clientesAtendidos: 0
            }
        };
        
        this.iniciar();
    }
    
    iniciar() {
        console.log('🚀 Iniciando sincronização com foco em VENDAS HOJE...');
        
        // Atualizar imediatamente
        setTimeout(() => {
            this.atualizarDados();
            this.atualizarTodosElementos();
        }, 500);
        
        // Evento de venda
        window.addEventListener('vendaRealizada', () => {
            console.log('💰 Venda realizada! Atualizando especialmente VENDAS HOJE...');
            this.atualizarDados();
            this.atualizarTodosElementos();
        });
        
        // Atualizar periodicamente
        setInterval(() => {
            this.atualizarDados();
            this.atualizarTodosElementos();
        }, 5000);
    }
    
    atualizarDados() {
        try {
            console.log('📊 Calculando dados...');
            
            const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
            console.log('📦 Total de vendas no sistema:', vendas.length);
            
            // Filtrar vendas de hoje
            const hoje = new Date().toISOString().split('T')[0];
            const vendasHoje = vendas.filter(v => {
                if (!v) return false;
                
                // Verificar vários formatos de data
                const dataVenda = v.data || v.dataHora || v.createdAt;
                if (!dataVenda) return false;
                
                return dataVenda.includes(hoje);
            });
            
            console.log('🛍️ Vendas HOJE encontradas:', vendasHoje.length);
            
            // Calcular resumo
            this.dadosDashboard.resumo.vendasHoje = vendasHoje.length;
            this.dadosDashboard.resumo.totalHoje = vendasHoje.reduce((s, v) => s + (v.total || 0), 0);
            this.dadosDashboard.resumo.clientesAtendidos = vendasHoje.length;
            this.dadosDashboard.resumo.ticketMedio = vendasHoje.length > 0 ? 
                this.dadosDashboard.resumo.totalHoje / vendasHoje.length : 0;
            
            console.log('✅ Dados calculados:', {
                vendasHoje: this.dadosDashboard.resumo.vendasHoje,
                totalHoje: this.dadosDashboard.resumo.totalHoje,
                ticketMedio: this.dadosDashboard.resumo.ticketMedio
            });
            
            return true;
            
        } catch (error) {
            console.error('❌ Erro:', error);
            return false;
        }
    }
    
    atualizarTodosElementos() {
        console.log('🎨 Atualizando TODOS os elementos do dashboard...');
        const resumo = this.dadosDashboard.resumo;
        const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        const baixoEstoque = produtos.filter(p => p && p.estoque < 10).length;
        
        // 1. ATUALIZAR "VENDAS HOJE" - MÉTODO DIRETO E SIMPLES
        console.log('🔍 Procurando elemento "Vendas Hoje"...');
        
        // Método 1: Procurar por ID
        let vendasHojeEl = document.getElementById('vendasHoje');
        
        // Método 2: Se não encontrar por ID, procurar por texto
        if (!vendasHojeEl) {
            console.log('⚠️ ID não encontrado, procurando por texto...');
            const elementos = document.querySelectorAll('div, span, h3, p');
            elementos.forEach(el => {
                if (el.textContent && el.textContent.includes('Vendas Hoje')) {
                    console.log('✅ Encontrado por texto:', el);
                    // Procurar número próximo
                    const parent = el.parentElement;
                    if (parent) {
                        const numeros = parent.querySelectorAll('div, span');
                        numeros.forEach(num => {
                            if (num.textContent.match(/^\d+$/)) {
                                vendasHojeEl = num;
                                console.log('✅ Número encontrado:', num);
                            }
                        });
                    }
                }
            });
        }
        
        // Atualizar o valor se encontrado
        if (vendasHojeEl) {
            vendasHojeEl.textContent = resumo.vendasHoje;
            console.log('✅ "Vendas Hoje" atualizado para:', resumo.vendasHoje);
            
            // Atualizar também o texto "+0% vs ontem" ou similar
            this.atualizarTextoSecundario(vendasHojeEl, 'vs ontem', resumo.vendasHoje);
        } else {
            console.error('❌ Elemento "Vendas Hoje" NÃO encontrado!');
            this.procurarElementosManualmente();
        }
        
        // 2. ATUALIZAR FATURAMENTO
        let faturamentoEl = document.getElementById('faturamentoHoje');
        if (faturamentoEl) {
            faturamentoEl.textContent = `R$ ${resumo.totalHoje.toFixed(2)}`;
            console.log('✅ Faturamento atualizado:', resumo.totalHoje.toFixed(2));
        }
        
        // 3. ATUALIZAR CLIENTES ATENDIDOS
        let clientesEl = document.getElementById('clientesAtendidos');
        if (clientesEl) {
            clientesEl.textContent = resumo.clientesAtendidos;
            console.log('✅ Clientes atualizado:', resumo.clientesAtendidos);
            
            // Atualizar ticket médio
            const card = clientesEl.closest('.card, .stat-card, .dashboard-card');
            if (card) {
                const elementos = card.querySelectorAll('div, span, p');
                elementos.forEach(el => {
                    if (el.textContent.includes('Ticket médio')) {
                        el.textContent = `Ticket médio: R$ ${resumo.ticketMedio.toFixed(2)}`;
                    }
                });
            }
        }
        
        // 4. ATUALIZAR PRODUTOS
        let produtosEl = document.getElementById('produtosEstoque');
        if (produtosEl) {
            produtosEl.textContent = produtos.length;
            console.log('✅ Produtos atualizado:', produtos.length);
            
            // Atualizar baixo estoque
            const card = produtosEl.closest('.card, .stat-card, .dashboard-card');
            if (card) {
                const elementos = card.querySelectorAll('div, span, p');
                elementos.forEach(el => {
                    if (el.textContent.includes('baixo estoque')) {
                        el.textContent = `${baixoEstoque} com baixo estoque`;
                        el.style.color = baixoEstoque > 0 ? '#ff9800' : '#4CAF50';
                    }
                });
            }
        }
        
        // 5. ATUALIZAR ÚLTIMA ATUALIZAÇÃO
        const atualizacaoEl = document.getElementById('ultimaAtualizacao');
        if (atualizacaoEl) {
            atualizacaoEl.textContent = `Última atualização: ${new Date().toLocaleTimeString('pt-BR')}`;
        }
        
        console.log('✅ Dashboard atualizado!');
    }
    
    atualizarTextoSecundario(elementoPrincipal, textoBusca, valor) {
        // Procurar texto secundário perto do elemento principal
        const card = elementoPrincipal.closest('.card, .stat-card, .dashboard-card');
        if (!card) return;
        
        const elementos = card.querySelectorAll('div, span, p, small');
        elementos.forEach(el => {
            const texto = el.textContent.trim();
            
            // Se contém "vs ontem" ou "%"
            if (texto.includes(textoBusca) || texto.includes('%')) {
                if (valor > 0) {
                    el.textContent = `+${valor} vendas hoje`;
                    el.style.color = '#4CAF50';
                    el.style.fontWeight = 'bold';
                    console.log('✅ Texto secundário atualizado:', el.textContent);
                } else {
                    el.textContent = 'Sem vendas hoje';
                    el.style.color = '#666';
                }
            }
        });
    }
    
    procurarElementosManualmente() {
        console.log('🔍 Buscando elementos manualmente...');
        
        // Procurar todos os cards
        const cards = document.querySelectorAll('.card, .stat-card, .dashboard-card');
        cards.forEach((card, index) => {
            console.log(`📋 Card ${index + 1}:`, card.textContent.substring(0, 100));
            
            // Verificar se é o card de Vendas Hoje
            if (card.textContent.includes('Vendas Hoje')) {
                console.log('🎯 Card "Vendas Hoje" encontrado!');
                
                // Procurar número dentro do card
                const elementos = card.querySelectorAll('div, span, h1, h2, h3, p');
                elementos.forEach(el => {
                    const texto = el.textContent.trim();
                    
                    // Se é um número (0, 1, 2, etc.)
                    if (texto.match(/^\d+$/)) {
                        el.textContent = this.dadosDashboard.resumo.vendasHoje;
                        console.log('✅ Número atualizado:', el.textContent);
                    }
                    
                    // Se contém "+0% vs ontem" ou similar
                    if (texto.includes('vs ontem') || texto.includes('%')) {
                        if (this.dadosDashboard.resumo.vendasHoje > 0) {
                            el.textContent = `+${this.dadosDashboard.resumo.vendasHoje} vendas hoje`;
                            el.style.color = '#4CAF50';
                            el.style.fontWeight = 'bold';
                        }
                    }
                });
            }
        });
    }
    
    // Forçar atualização
    atualizar() {
        console.log('🔁 Forçando atualização completa...');
        this.atualizarDados();
        this.atualizarTodosElementos();
    }
}

// Instância
let dashboardSync = null;

function iniciarDashboardSync() {
    if (!dashboardSync) {
        dashboardSync = new DashboardSync();
        window.dashboardSync = dashboardSync;
        console.log('✅ DashboardSync inicializado com foco em VENDAS HOJE');
    }
    return dashboardSync;
}

// TESTE RÁPIDO - Adicionar botão de teste
function adicionarBotaoTeste() {
    const btn = document.createElement('button');
    btn.innerHTML = '🔄 Testar VENDAS HOJE';
    btn.onclick = () => {
        console.log('🧪 TESTE: Verificando vendas...');
        const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
        console.log('Vendas totais:', vendas.length);
        
        if (window.dashboardSync) {
            window.dashboardSync.atualizar();
            alert(`Vendas hoje: ${window.dashboardSync.dadosDashboard.resumo.vendasHoje}`);
        }
    };
    btn.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: #FF5722;
        color: white;
        border: none;
        padding: 10px 15px;
        border-radius: 5px;
        cursor: pointer;
        z-index: 9999;
        font-size: 14px;
        box-shadow: 0 3px 10px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(btn);
}

// Iniciar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        iniciarDashboardSync();
        setTimeout(adicionarBotaoTeste, 1000);
    });
} else {
    iniciarDashboardSync();
    setTimeout(adicionarBotaoTeste, 1000);
}

// Exportar
window.iniciarDashboardSync = iniciarDashboardSync;