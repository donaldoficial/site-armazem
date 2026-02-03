// Dashboard do Sistema PDV

let dadosDashboard = {
    resumo: {
        vendasHoje: 0,
        totalHoje: 0,
        ticketMedio: 0,
        clientesAtendidos: 0
    },
    produtosBaixoEstoque: [],
    ultimasVendas: [],
    estatisticas: {
        produtosCadastrados: 0,
        vendasMes: 0,
        lucroMes: 0,
        despesasMes: 0
    }
};

async function inicializarDashboard() {
    console.log('Inicializando dashboard...');
    
    try {
        // Carregar dados do dashboard
        await carregarDadosDashboard();
        
        // Atualizar elementos da página
        atualizarResumoVendas();
        atualizarProdutosBaixoEstoque();
        atualizarUltimasVendas();
        atualizarEstatisticas();
        atualizarGraficoVendas();
        atualizarInfoEmpresa();
        
        // Configurar atualização automática
        setInterval(atualizarDadosDashboard, 30000); // Atualizar a cada 30 segundos
        
        console.log('Dashboard inicializado com sucesso');
    } catch (error) {
        console.error('Erro ao inicializar dashboard:', error);
        mostrarMensagem('Erro ao carregar dashboard. Tentando novamente...', 'error');
        setTimeout(inicializarDashboard, 5000);
    }
}

async function carregarDadosDashboard() {
    try {
        // Carregar dados do localStorage
        const produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
        const vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
        
        // Calcular resumo de vendas do dia
        const hoje = new Date().toISOString().split('T')[0];
        const vendasHoje = vendas.filter(v => v.data && v.data.startsWith(hoje));
        
        dadosDashboard.resumo.vendasHoje = vendasHoje.length;
        dadosDashboard.resumo.totalHoje = vendasHoje.reduce((total, v) => total + (v.total || 0), 0);
        dadosDashboard.resumo.clientesAtendidos = new Set(vendasHoje.map(v => v.clienteId || v.clienteNome || 'anonimo')).size;
        dadosDashboard.resumo.ticketMedio = vendasHoje.length > 0 ? 
            dadosDashboard.resumo.totalHoje / vendasHoje.length : 0;
        
        // Identificar produtos com baixo estoque (menos de 10 unidades)
        dadosDashboard.produtosBaixoEstoque = produtos
            .filter(p => p.estoque < 10 && p.ativo !== false)
            .sort((a, b) => a.estoque - b.estoque)
            .slice(0, 10);
        
        // Obter últimas vendas
        dadosDashboard.ultimasVendas = vendas
            .sort((a, b) => new Date(b.dataHora || b.data || 0) - new Date(a.dataHora || a.data || 0))
            .slice(0, 10);
        
        // Calcular estatísticas do mês
        const mesAtual = new Date().getMonth();
        const anoAtual = new Date().getFullYear();
        const vendasMes = vendas.filter(v => {
            const dataVenda = new Date(v.data || v.dataHora);
            return dataVenda.getMonth() === mesAtual && dataVenda.getFullYear() === anoAtual;
        });
        
        dadosDashboard.estatisticas.produtosCadastrados = produtos.length;
        dadosDashboard.estatisticas.vendasMes = vendasMes.length;
        dadosDashboard.estatisticas.lucroMes = vendasMes.reduce((total, v) => total + (v.lucro || v.total * 0.3), 0);
        
        return true;
    } catch (error) {
        console.error('Erro ao carregar dados do dashboard:', error);
        return false;
    }
}

function atualizarResumoVendas() {
    const resumo = dadosDashboard.resumo;
    
    const html = `
        <div class="resumo-card">
            <div class="resumo-label">
                <i class="fas fa-shopping-cart"></i>
                <span>Vendas Hoje</span>
            </div>
            <div class="resumo-valor">${resumo.vendasHoje}</div>
            <div class="resumo-variacao">
                <i class="fas ${resumo.vendasHoje > 0 ? 'fa-arrow-up' : 'fa-minus'}"></i>
                ${resumo.vendasHoje > 0 ? '+ ' + resumo.vendasHoje : 'Sem vendas'} hoje
            </div>
        </div>
        
        <div class="resumo-card">
            <div class="resumo-label">
                <i class="fas fa-money-bill-wave"></i>
                <span>Total Hoje</span>
            </div>
            <div class="resumo-valor">R$ ${resumo.totalHoje.toFixed(2)}</div>
            <div class="resumo-variacao">
                <i class="fas ${resumo.totalHoje > 0 ? 'fa-arrow-up' : 'fa-minus'}"></i>
                ${resumo.totalHoje > 0 ? 'Faturamento' : 'Sem faturamento'}
            </div>
        </div>
        
        <div class="resumo-card">
            <div class="resumo-label">
                <i class="fas fa-receipt"></i>
                <span>Ticket Médio</span>
            </div>
            <div class="resumo-valor">R$ ${resumo.ticketMedio.toFixed(2)}</div>
            <div class="resumo-variacao">
                <i class="fas ${resumo.ticketMedio > 50 ? 'fa-arrow-up text-success' : 'fa-arrow-down'}"></i>
                ${resumo.ticketMedio > 50 ? 'Alto' : 'Médio'}
            </div>
        </div>
        
        <div class="resumo-card">
            <div class="resumo-label">
                <i class="fas fa-users"></i>
                <span>Clientes Atendidos</span>
            </div>
            <div class="resumo-valor">${resumo.clientesAtendidos}</div>
            <div class="resumo-variacao">
                <i class="fas fa-user-check"></i>
                Atendidos hoje
            </div>
        </div>
    `;
    
    document.getElementById('resumoVendas').innerHTML = html;
}

function atualizarProdutosBaixoEstoque() {
    const produtos = dadosDashboard.produtosBaixoEstoque;
    const tabela = document.getElementById('tabelaBaixoEstoque');
    
    if (!tabela) return;
    
    if (produtos.length === 0) {
        tabela.innerHTML = `
            <tbody>
                <tr>
                    <td colspan="3" style="text-align: center; padding: 40px;">
                        <i class="fas fa-check-circle" style="font-size: 3rem; color: #4CAF50; margin-bottom: 15px;"></i>
                        <h3>Estoque em Dia!</h3>
                        <p>Todos os produtos estão com estoque adequado.</p>
                    </td>
                </tr>
            </tbody>
        `;
        return;
    }
    
    let html = '<tbody>';
    
    produtos.forEach(produto => {
        const status = produto.estoque < 5 ? 'CRÍTICO' : 'BAIXO';
        const classe = produto.estoque < 5 ? 'text-danger' : 'text-warning';
        const icone = produto.estoque < 5 ? 'fa-exclamation-triangle' : 'fa-exclamation-circle';
        
        html += `
            <tr>
                <td>
                    <strong>${produto.nome || produto.descricao}</strong>
                    <br>
                    <small class="text-muted">Cód: ${produto.codigo || produto.id}</small>
                </td>
                <td>
                    <span class="${classe}">
                        <i class="fas ${icone}"></i>
                        ${produto.estoque} ${produto.unidade || 'un'}
                    </span>
                </td>
                <td>
                    <span class="badge ${produto.estoque < 5 ? 'bg-danger' : 'bg-warning'}">
                        ${status}
                    </span>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody>';
    tabela.innerHTML = html;
    
    // Adicionar alerta se houver produtos críticos
    const criticos = produtos.filter(p => p.estoque < 5).length;
    if (criticos > 0) {
        const alerta = document.createElement('div');
        alerta.className = 'alerta-estoque critico';
        alerta.innerHTML = `
            <div class="alerta-texto">
                <i class="fas fa-exclamation-triangle"></i>
                <strong>ATENÇÃO:</strong> ${criticos} produto(s) com estoque crítico!
            </div>
            <button class="btn btn-sm btn-danger" onclick="carregarProdutos()">
                <i class="fas fa-boxes"></i> Ver Produtos
            </button>
        `;
        
        const card = tabela.closest('.card-body');
        if (card) {
            card.insertBefore(alerta, tabela);
        }
    }
}

function atualizarUltimasVendas() {
    const vendas = dadosDashboard.ultimasVendas;
    const tabela = document.getElementById('tabelaUltimasVendas');
    
    if (!tabela) return;
    
    if (vendas.length === 0) {
        tabela.innerHTML = `
          <tbody>
    <tr>
        <td colspan="5" style="text-align: center; padding: 40px;">
            <i class="fas fa-shopping-cart" style="font-size: 3rem; color: #ccc; margin-bottom: 15px;"></i>
            <h3>Nenhuma Venda Realizada</h3>
            <p>As vendas aparecerão aqui quando forem registradas.</p>
            <a href="pdv.html" class="btn btn-primary mt-3">
                <i class="fas fa-cash-register"></i> Realizar Primeira Venda
            </a>
        </td>
    </tr>
</tbody>
        `;
        return;
    }
    
    let html = '<tbody>';
    
    vendas.forEach(venda => {
        const data = venda.dataHora ? 
            new Date(venda.dataHora).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }) : 
            '--/-- --:--';
        
        const itens = venda.itens ? venda.itens.length : 0;
        const total = venda.total ? `R$ ${venda.total.toFixed(2)}` : 'R$ 0,00';
        const pagamento = venda.pagamento || 'Dinheiro';
        
        html += `
            <tr>
                <td>${data}</td>
                <td><strong>#${venda.id || '000'}</strong></td>
                <td>${itens} itens</td>
                <td><strong>${total}</strong></td>
                <td>
                    <span class="badge ${pagamento === 'Dinheiro' ? 'bg-success' : 'bg-info'}">
                        ${pagamento}
                    </span>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody>';
    tabela.innerHTML = html;
}

function atualizarEstatisticas() {
    const stats = dadosDashboard.estatisticas;
    
    // Atualizar contador de produtos no footer
    const totalProdutos = document.getElementById('totalProdutos');
    if (totalProdutos) {
        totalProdutos.textContent = `${stats.produtosCadastrados} produtos cadastrados`;
    }
    
    // Se houver elemento para estatísticas em tempo real
    const container = document.querySelector('.estatisticas-tempo-real');
    if (container) {
        container.innerHTML = `
            <div class="estatistica-item">
                <div class="estatistica-label">Produtos Cadastrados</div>
                <div class="estatistica-valor">${stats.produtosCadastrados}</div>
            </div>
            <div class="estatistica-item">
                <div class="estatistica-label">Vendas Este Mês</div>
                <div class="estatistica-valor">${stats.vendasMes}</div>
            </div>
            <div class="estatistica-item">
                <div class="estatistica-label">Lucro do Mês</div>
                <div class="estatistica-valor">R$ ${stats.lucroMes.toFixed(2)}</div>
            </div>
            <div class="estatistica-item">
                <div class="estatistica-label">Despesas</div>
                <div class="estatistica-valor">R$ ${stats.despesasMes.toFixed(2)}</div>
            </div>
        `;
    }
}

function atualizarGraficoVendas() {
    const container = document.querySelector('.grafico');
    if (!container) return;
    
    // Dados de exemplo para o gráfico
    const diasDaSemana = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const vendasPorDia = [120, 150, 180, 200, 350, 400, 250]; // Valores em R$
    
    // Encontrar valor máximo para escala
    const maxVendas = Math.max(...vendasPorDia);
    
    container.innerHTML = '';
    
    vendasPorDia.forEach((venda, index) => {
        const altura = (venda / maxVendas) * 100;
        const barra = document.createElement('div');
        barra.className = 'barra';
        barra.style.height = `${altura}%`;
        barra.innerHTML = `
            <div class="barra-valor">R$ ${venda}</div>
            <div class="barra-label">${diasDaSemana[index]}</div>
        `;
        container.appendChild(barra);
    });
}

function atualizarInfoEmpresa() {
    // Carregar configurações da empresa
    const config = JSON.parse(localStorage.getItem('pdv_config') || '{}');
    
    if (config.empresa && config.empresa.nome) {
        const nomeEmpresa = document.getElementById('nomeEmpresa');
        if (nomeEmpresa) {
            nomeEmpresa.textContent = config.empresa.nome;
        }
    }
}

async function atualizarDadosDashboard() {
    console.log('Atualizando dados do dashboard...');
    
    try {
        await carregarDadosDashboard();
        atualizarResumoVendas();
        atualizarProdutosBaixoEstoque();
        atualizarUltimasVendas();
        atualizarEstatisticas();
        
        // Mostrar notificação sutil
        const agora = new Date();
        const hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        console.log(`Dashboard atualizado às ${hora}`);
    } catch (error) {
        console.error('Erro ao atualizar dashboard:', error);
    }
}

// Adicionar estilos CSS dinamicamente se necessário
function adicionarEstilosDashboard() {
    const styles = `
        .text-success { color: #28a745 !important; }
        .text-danger { color: #dc3545 !important; }
        .text-warning { color: #ffc107 !important; }
        .text-muted { color: #6c757d !important; }
        
        .badge {
            padding: 0.25em 0.6em;
            font-size: 75%;
            font-weight: 700;
            line-height: 1;
            text-align: center;
            white-space: nowrap;
            vertical-align: baseline;
            border-radius: 0.25rem;
        }
        
        .bg-danger { background-color: #dc3545 !important; color: white; }
        .bg-warning { background-color: #ffc107 !important; color: #212529; }
        .bg-success { background-color: #28a745 !important; color: white; }
        .bg-info { background-color: #17a2b8 !important; color: white; }
        
        .mt-3 { margin-top: 1rem !important; }
    `;
    
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}

// Inicializar estilos quando o dashboard for carregado
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', adicionarEstilosDashboard);
} else {
    adicionarEstilosDashboard();
}