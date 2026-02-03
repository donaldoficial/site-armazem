// Sistema PDV Completo Funcional - VERSÃO CORRIGIDA

// Sistema PDV Completo Funcional
class PDVCompleto {
    constructor() {
        console.log('💰 Criando instância do PDV...');
        this.carrinho = [];
        this.total = 0;
        this.subtotal = 0;
        this.desconto = 0;
        this.formaPagamento = 'dinheiro';
        this.valorRecebido = 0;
        this.troco = 0;
        this.produtos = [];
        
        // Inicializar após um pequeno delay para garantir que o DOM está pronto
        setTimeout(() => {
            this.inicializar();
        }, 100);
    }

    async inicializar() {
        console.log('💰 Inicializando PDV...');
        await this.carregarProdutos();
        this.atualizarCarrinho();
        this.configurarEventos();
        this.mostrarMensagem('PDV pronto para uso!', 'success');
    }

    async carregarProdutos() {
        try {
            const produtosStorage = localStorage.getItem('pdv_produtos');
            this.produtos = produtosStorage ? JSON.parse(produtosStorage) : [];
            console.log(`📦 Carregados ${this.produtos.length} produtos`);
            this.exibirProdutos(this.produtos.slice(0, 20));
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.produtos = [];
        }
    }

    exibirProdutos(produtos) {
        const container = document.getElementById('pdvProductList');
        if (!container) {
            console.error('❌ Container de produtos não encontrado!');
            return;
        }

        if (produtos.length === 0) {
            container.innerHTML = `
                <div class="empty-product-list">
                    <i class="fas fa-box-open"></i>
                    <p>Nenhum produto cadastrado</p>
                    <small>Cadastre produtos no menu Produtos</small>
                </div>
            `;
            return;
        }

        let html = '';
        produtos.forEach(produto => {
            const estoqueStatus = produto.estoque <= 0 ? 'sem-estoque' : 
                                produto.estoque < 5 ? 'baixo-estoque' : 
                                produto.estoque < 10 ? 'medio-estoque' : 'normal';
            
            const statusText = produto.estoque <= 0 ? 'ESGOTADO' : 
                             produto.estoque < 5 ? 'BAIXO' : 
                             produto.estoque < 10 ? 'MÉDIO' : 'DISPONÍVEL';
            
            const statusColor = produto.estoque <= 0 ? '#e74c3c' : 
                              produto.estoque < 5 ? '#f39c12' : 
                              produto.estoque < 10 ? '#f1c40f' : '#27ae60';
            
            html += `
                <div class="product-item" onclick="window.pdvInstance.adicionarAoCarrinho(${produto.id})" 
                     data-id="${produto.id}">
                    <div class="product-info">
                        <div class="product-name">${produto.nome}</div>
                        <div class="product-details">
                            <span class="product-code">Cód: ${produto.codigo}</span>
                            <span class="stock-status" style="background: ${statusColor}20; color: ${statusColor};">
                                ${statusText}
                            </span>
                        </div>
                    </div>
                    <div class="product-price">
                        R$ ${produto.preco?.toFixed(2) || '0.00'}
                        <small>Estoque: ${produto.estoque} ${produto.unidade || 'un'}</small>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    }

    adicionarAoCarrinho(produtoId, quantidade = 1) {
        console.log(`➕ Adicionando produto ${produtoId} ao carrinho`);
        
        const produto = this.produtos.find(p => p.id == produtoId);
        
        if (!produto) {
            this.mostrarMensagem('Produto não encontrado!', 'error');
            return;
        }

        if (produto.estoque < quantidade && produto.estoque > 0) {
            this.mostrarMensagem(`Estoque insuficiente! Disponível: ${produto.estoque}`, 'error');
            return;
        }

        if (produto.estoque <= 0) {
            this.mostrarMensagem('Produto esgotado!', 'error');
            return;
        }

        // Verificar se já está no carrinho
        const itemExistente = this.carrinho.find(item => item.id == produtoId);
        
        if (itemExistente) {
            itemExistente.quantidade += quantidade;
            itemExistente.total = itemExistente.quantidade * produto.preco;
        } else {
            this.carrinho.push({
                id: produto.id,
                codigo: produto.codigo,
                nome: produto.nome,
                preco: produto.preco,
                quantidade: quantidade,
                total: produto.preco * quantidade,
                unidade: produto.unidade || 'un'
            });
        }

        this.atualizarCarrinho();
        this.calcularTotais();
        this.mostrarMensagem(`${produto.nome} adicionado ao carrinho`, 'success');
    }

    atualizarCarrinho() {
        const container = document.getElementById('cartItems');
        const totalItens = document.getElementById('totalItens');
        
        if (!container) {
            console.error('❌ Container do carrinho não encontrado!');
            return;
        }

        if (this.carrinho.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Carrinho vazio</p>
                    <small>Adicione produtos usando a busca ou clique nos produtos ao lado</small>
                </div>
            `;
            
            if (totalItens) {
                totalItens.textContent = '0 itens';
            }
            return;
        }

        let html = '';
        this.carrinho.forEach((item, index) => {
            html += `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <div class="cart-item-name">${item.nome}</div>
                        <div class="cart-item-details">
                            <span>Cód: ${item.codigo}</span>
                            <span>${item.preco.toFixed(2)}/${item.unidade}</span>
                        </div>
                    </div>
                    
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="window.pdvInstance.alterarQuantidade(${index}, -1)">-</button>
                        <span class="qty-value">${item.quantidade} ${item.unidade}</span>
                        <button class="qty-btn" onclick="window.pdvInstance.alterarQuantidade(${index}, 1)">+</button>
                    </div>
                    
                    <div class="cart-item-total">R$ ${item.total.toFixed(2)}</div>
                    
                    <div class="cart-item-actions">
                        <button class="action-btn edit" onclick="window.pdvInstance.editarQuantidade(${index})" title="Editar quantidade">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="action-btn remove" onclick="window.pdvInstance.removerItem(${index})" title="Remover">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
        
        if (totalItens) {
            const totalQtd = this.carrinho.reduce((sum, item) => sum + item.quantidade, 0);
            totalItens.textContent = `${totalQtd} ${totalQtd === 1 ? 'item' : 'itens'}`;
        }
    }

    alterarQuantidade(index, delta) {
        const item = this.carrinho[index];
        const novaQuantidade = item.quantidade + delta;
        
        if (novaQuantidade < 1) {
            this.removerItem(index);
            return;
        }
        
        // Verificar estoque
        const produto = this.produtos.find(p => p.id == item.id);
        if (produto && novaQuantidade > produto.estoque) {
            this.mostrarMensagem(`Estoque insuficiente! Disponível: ${produto.estoque}`, 'error');
            return;
        }
        
        item.quantidade = novaQuantidade;
        item.total = item.quantidade * item.preco;
        
        this.atualizarCarrinho();
        this.calcularTotais();
    }

    editarQuantidade(index) {
        const item = this.carrinho[index];
        const novaQuantidade = prompt(`Quantidade para ${item.nome}:`, item.quantidade);
        
        if (novaQuantidade && !isNaN(novaQuantidade) && novaQuantidade > 0) {
            // Verificar estoque
            const produto = this.produtos.find(p => p.id == item.id);
            if (produto && novaQuantidade > produto.estoque) {
                this.mostrarMensagem(`Estoque insuficiente! Disponível: ${produto.estoque}`, 'error');
                return;
            }
            
            item.quantidade = parseFloat(novaQuantidade);
            item.total = item.quantidade * item.preco;
            this.atualizarCarrinho();
            this.calcularTotais();
        }
    }

    removerItem(index) {
        if (confirm('Remover este item do carrinho?')) {
            this.carrinho.splice(index, 1);
            this.atualizarCarrinho();
            this.calcularTotais();
            this.mostrarMensagem('Item removido do carrinho', 'warning');
        }
    }

    calcularTotais() {
        this.subtotal = this.carrinho.reduce((total, item) => total + item.total, 0);
        this.total = this.subtotal - this.desconto;
        
        // Atualizar interface
        const subtotalEl = document.getElementById('subtotal');
        const descontoEl = document.getElementById('desconto');
        const totalEl = document.getElementById('totalVenda');
        
        if (subtotalEl) subtotalEl.textContent = `R$ ${this.subtotal.toFixed(2)}`;
        if (descontoEl) descontoEl.textContent = `R$ ${this.desconto.toFixed(2)}`;
        if (totalEl) totalEl.textContent = `R$ ${this.total.toFixed(2)}`;
        
        // Calcular troco se houver valor recebido
        const valorRecebidoEl = document.getElementById('valorRecebido');
        if (valorRecebidoEl && valorRecebidoEl.value) {
            this.valorRecebido = parseFloat(valorRecebidoEl.value) || 0;
            this.troco = this.valorRecebido - this.total;
            this.atualizarTroco();
        }
    }

    // FUNÇÕES DE DESCONTO - Adicione estas funções após a função calcularTotais()

aplicarDesconto() {
    const valorDescontoInput = document.getElementById('valorDesconto');
    const tipoDescontoSelecionado = document.querySelector('input[name="tipoDesconto"]:checked').value;
    
    if (!valorDescontoInput) {
        this.mostrarMensagem('Campo de desconto não encontrado!', 'error');
        return;
    }
    
    const valor = parseFloat(valorDescontoInput.value) || 0;
    
    if (valor <= 0) {
        this.mostrarMensagem('Digite um valor de desconto válido!', 'warning');
        return;
    }
    
    if (tipoDescontoSelecionado === 'percentual') {
        // Desconto percentual
        if (valor > 100) {
            this.mostrarMensagem('Desconto percentual não pode ser maior que 100%!', 'error');
            return;
        }
        this.desconto = this.subtotal * (valor / 100);
        this.mostrarMensagem(`Desconto de ${valor}% aplicado: R$ ${this.desconto.toFixed(2)}`, 'success');
    } else {
        // Desconto em valor
        if (valor > this.subtotal) {
            this.mostrarMensagem(`Desconto não pode ser maior que o subtotal (R$ ${this.subtotal.toFixed(2)})!`, 'error');
            return;
        }
        this.desconto = valor;
        this.mostrarMensagem(`Desconto de R$ ${valor.toFixed(2)} aplicado!`, 'success');
    }
    
    this.calcularTotais();
}

removerDesconto() {
    this.desconto = 0;
    
    const valorDescontoInput = document.getElementById('valorDesconto');
    if (valorDescontoInput) {
        valorDescontoInput.value = '0';
    }
    
    this.calcularTotais();
    this.mostrarMensagem('Desconto removido!', 'warning');
}

// Atualize a função calcularTotais para incluir o desconto:
calcularTotais() {
    this.subtotal = this.carrinho.reduce((total, item) => total + item.total, 0);
    this.total = this.subtotal - this.desconto;
    
    if (this.total < 0) this.total = 0;
    
    // Atualizar interface
    const subtotalEl = document.getElementById('subtotal');
    const descontoEl = document.getElementById('desconto');
    const totalEl = document.getElementById('totalVenda');
    
    if (subtotalEl) subtotalEl.textContent = `R$ ${this.subtotal.toFixed(2)}`;
    if (descontoEl) descontoEl.textContent = `- R$ ${this.desconto.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `R$ ${this.total.toFixed(2)}`;
    
    // Calcular troco se houver valor recebido
    const valorRecebidoEl = document.getElementById('valorRecebido');
    if (valorRecebidoEl && valorRecebidoEl.value) {
        this.valorRecebido = parseFloat(valorRecebidoEl.value) || 0;
        this.troco = this.valorRecebido - this.total;
        this.atualizarTroco();
    }
    
    // Atualizar botão finalizar
    this.atualizarBotaoFinalizar();
}

atualizarBotaoFinalizar() {
    const btnFinalizar = document.getElementById('btnFinalizarVenda');
    if (btnFinalizar) {
        const totalFinalizar = document.getElementById('totalFinalizar');
        if (totalFinalizar) {
            totalFinalizar.textContent = `R$ ${this.total.toFixed(2)}`;
        }
        
        // Destacar se tem desconto
        if (this.desconto > 0) {
            btnFinalizar.style.background = 'linear-gradient(135deg, #27ae60, #2ecc71)';
        } else {
            btnFinalizar.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        }
    }
}

    selecionarPagamento(forma) {
    console.log(`💳 Selecionando forma de pagamento: ${forma}`);
    this.formaPagamento = forma;
    
    // Atualizar botões - MÉTODO SIMPLES E DIRETO
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.classList.remove('active');
        
        // Verificar qual botão corresponde à forma selecionada
        const btnText = btn.textContent.toLowerCase();
        const btnForma = btn.getAttribute('data-forma');
        
        if (forma === 'dinheiro' && (btnText.includes('dinheiro') || btnForma === 'dinheiro')) {
            btn.classList.add('active');
        } else if (forma === 'cartao' && (btnText.includes('cartão') || btnText.includes('cartao') || btnForma === 'cartao')) {
            btn.classList.add('active');
        } else if (forma === 'pix' && (btnText.includes('pix') || btnForma === 'pix')) {
            btn.classList.add('active');
        } else if (forma === 'vale' && (btnText.includes('vale') || btnForma === 'vale')) {
            btn.classList.add('active');
        }
    });
    
    // Mostrar/ocultar campos conforme pagamento
    const valorRecebidoSection = document.getElementById('valorRecebidoSection');
    const trocoSection = document.getElementById('trocoSection');
    
    if (forma === 'dinheiro') {
        if (valorRecebidoSection) valorRecebidoSection.style.display = 'block';
        if (trocoSection) trocoSection.style.display = 'block';
    } else {
        if (valorRecebidoSection) valorRecebidoSection.style.display = 'none';
        if (trocoSection) trocoSection.style.display = 'none';
        this.valorRecebido = this.total;
        this.troco = 0;
        this.atualizarTroco();
    }
    
    this.mostrarMensagem(`Pagamento: ${forma.toUpperCase()} selecionado`, 'success');
}

    atualizarValorRecebido(valor) {
        this.valorRecebido = parseFloat(valor) || 0;
        this.troco = this.valorRecebido - this.total;
        this.atualizarTroco();
    }

    atualizarTroco() {
        const trocoEl = document.getElementById('troco');
        
        if (trocoEl) {
            if (this.troco >= 0) {
                trocoEl.textContent = `R$ ${this.troco.toFixed(2)}`;
                trocoEl.style.color = '#27ae60';
            } else {
                trocoEl.textContent = `R$ ${Math.abs(this.troco).toFixed(2)}`;
                trocoEl.style.color = '#e74c3c';
            }
        }
    }

    // SUBSTITUA a função finalizarVenda atual por esta versão corrigida:
// SUBSTITUA a função finalizarVenda por esta:

finalizarVenda() {
    console.log('🎯 FINALIZANDO VENDA...');
    
    // Verificar se há produtos no carrinho
    if (this.carrinho.length === 0) {
        this.mostrarMensagem('❌ Carrinho vazio! Adicione produtos antes de finalizar.', 'warning');
        return;
    }
    
    console.log('📦 Itens no carrinho:', this.carrinho.length);
    console.log('💰 Total:', this.total);
    console.log('💳 Forma de pagamento:', this.formaPagamento);
    
    // Se for dinheiro, verificar valor recebido
    if (this.formaPagamento === 'dinheiro') {
        const valorRecebidoEl = document.getElementById('valorRecebido');
        if (valorRecebidoEl) {
            this.valorRecebido = parseFloat(valorRecebidoEl.value) || 0;
            console.log('💵 Valor recebido:', this.valorRecebido);
            
            if (this.valorRecebido < this.total) {
                const falta = this.total - this.valorRecebido;
                this.mostrarMensagem(`❌ Valor insuficiente! Faltam R$ ${falta.toFixed(2)}`, 'error');
                return;
            }
            
            this.troco = this.valorRecebido - this.total;
            console.log('🔄 Troco:', this.troco);
        }
    } else {
        // Para outras formas de pagamento
        this.valorRecebido = this.total;
        this.troco = 0;
    }
    
    // Criar mensagem de confirmação
    let msg = `FINALIZAR VENDA?\n\n`;
    msg += `📦 Total de Itens: ${this.carrinho.reduce((sum, item) => sum + item.quantidade, 0)}\n`;
    msg += `💰 Valor Total: R$ ${this.total.toFixed(2)}\n`;
    
    if (this.desconto > 0) {
        msg += `🎯 Desconto: R$ ${this.desconto.toFixed(2)}\n`;
    }
    
    msg += `💳 Pagamento: ${this.formaPagamento.toUpperCase()}\n`;
    
    if (this.formaPagamento === 'dinheiro') {
        msg += `💵 Recebido: R$ ${this.valorRecebido.toFixed(2)}\n`;
        msg += `🔄 Troco: R$ ${this.troco.toFixed(2)}\n`;
    }
    
    msg += `\nConfirmar?`;
    
    // Pedir confirmação
    if (!confirm(msg)) {
        console.log('❌ Venda cancelada pelo usuário');
        return;
    }
    
    try {
        // 1. ATUALIZAR ESTOQUE
        console.log('📦 Atualizando estoque...');
        this.atualizarEstoqueProdutos();
        
        // 2. GERAR NÚMERO DA VENDA
        console.log('🔢 Gerando número da venda...');
        const numeroVenda = this.gerarNumeroVenda();
        console.log('✅ Número da venda:', numeroVenda);
        
        // 3. SALVAR VENDA
        console.log('💾 Salvando venda...');
        this.salvarVenda(numeroVenda);
        
        // 4. MOSTRAR CUPOM
        console.log('🧾 Mostrando cupom...');
        this.mostrarCupom(numeroVenda);
        
        // 5. LIMPAR CARRINHO
        console.log('🗑️ Limpando carrinho...');
        this.limparCarrinho();
        
        // 6. MENSAGEM DE SUCESSO
        console.log('✅ Venda finalizada com sucesso!');
        let msgSucesso = `✅ Venda #${numeroVenda} finalizada!`;
        if (this.formaPagamento === 'dinheiro') {
            msgSucesso += ` Troco: R$ ${this.troco.toFixed(2)}`;
        }
        this.mostrarMensagem(msgSucesso, 'success');
        
    } catch (error) {
        console.error('❌ ERRO ao finalizar venda:', error);
        this.mostrarMensagem(`❌ Erro: ${error.message}`, 'error');
    }
}
    atualizarEstoqueProdutos() {
        this.carrinho.forEach(item => {
            const produtoIndex = this.produtos.findIndex(p => p.id == item.id);
            if (produtoIndex !== -1) {
                this.produtos[produtoIndex].estoque -= item.quantidade;
                if (this.produtos[produtoIndex].estoque < 0) {
                    this.produtos[produtoIndex].estoque = 0;
                }
            }
        });
        
        // Salvar produtos atualizados
        localStorage.setItem('pdv_produtos', JSON.stringify(this.produtos));
    }

    gerarNumeroVenda() {
        const hoje = new Date();
        return `${hoje.getFullYear()}${String(hoje.getMonth() + 1).padStart(2, '0')}${String(hoje.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
    }

    // Na função finalizarVenda() do pdv.js, verifique esta parte:
salvarVenda(numeroVenda) {
    const venda = {
        numero: numeroVenda,
        data: new Date().toISOString(),
        dataFormatada: new Date().toLocaleDateString('pt-BR'),
        hora: new Date().toLocaleTimeString('pt-BR'),
        itens: this.carrinho,
        subtotal: this.subtotal,
        desconto: this.desconto,
        total: this.total,
        formaPagamento: this.formaPagamento,
        valorRecebido: this.valorRecebido,
        troco: this.troco,
        status: 'FINALIZADA'
    };
    
    // Salvar no histórico de vendas
    let vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
    vendas.push(venda);
    localStorage.setItem('pdv_vendas', JSON.stringify(vendas));
    
    // Disparar evento customizado para atualizar dashboard
    const event = new CustomEvent('vendaRealizada', { detail: venda });
    window.dispatchEvent(event);
    
    return venda;
}

    mostrarCupom(numeroVenda) {
    const config = JSON.parse(localStorage.getItem('pdv_config') || '{}');
    
    let cupomHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 2000; display: flex; align-items: center; justify-content: center;">
            <div style="background: white; border-radius: 15px; padding: 30px; max-width: 500px; width: 90%; max-height: 85vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
                <div style="text-align: center; margin-bottom: 20px;">
                    <h2 style="color: #2c3e50; border-bottom: 3px solid #4CAF50; padding-bottom: 10px;">CUPOM FISCAL</h2>
                    <p style="color: #666; font-size: 0.9rem; margin-top: 5px;">#${numeroVenda}</p>
                </div>
                
                <div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 10px;">
                    <p style="font-weight: bold; color: #2c3e50; margin-bottom: 5px;">${config.empresa?.nome || 'LOJA'}</p>
                    <p style="color: #666; font-size: 0.9rem; margin-bottom: 3px;">${config.empresa?.endereco || ''}</p>
                    <p style="color: #666; font-size: 0.9rem;">${config.empresa?.telefone || ''}</p>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <table style="width: 100%; font-size: 0.9rem; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #2c3e50; color: white;">
                                <th style="padding: 10px; text-align: left;">Produto</th>
                                <th style="padding: 10px; text-align: center;">Qtd</th>
                                <th style="padding: 10px; text-align: right;">Valor</th>
                                <th style="padding: 10px; text-align: right;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
    `;
    
    this.carrinho.forEach((item, index) => {
        cupomHTML += `
            <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 10px;">${item.nome}</td>
                <td style="padding: 10px; text-align: center;">${item.quantidade} ${item.unidade}</td>
                <td style="padding: 10px; text-align: right;">R$ ${item.preco.toFixed(2)}</td>
                <td style="padding: 10px; text-align: right; font-weight: bold;">R$ ${item.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    cupomHTML += `
                        </tbody>
                    </table>
                </div>
                
                <div style="border-top: 2px solid #ddd; padding-top: 15px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>Subtotal:</span>
                        <span>R$ ${this.subtotal.toFixed(2)}</span>
                    </div>
    `;
    
    if (this.desconto > 0) {
        cupomHTML += `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; color: #27ae60;">
                        <span>Desconto:</span>
                        <span>- R$ ${this.desconto.toFixed(2)}</span>
                    </div>
        `;
    }
    
    cupomHTML += `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-weight: bold; font-size: 1.2rem; padding-top: 10px; border-top: 2px dashed #ddd;">
                        <span>TOTAL:</span>
                        <span>R$ ${this.total.toFixed(2)}</span>
                    </div>
                    
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <span>Forma de Pagamento:</span>
                            <span style="font-weight: bold; color: #2c3e50;">${this.formaPagamento.toUpperCase()}</span>
                        </div>
    `;
    
    if (this.formaPagamento === 'dinheiro') {
        cupomHTML += `
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <span>Valor Recebido:</span>
                            <span>R$ ${this.valorRecebido.toFixed(2)}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <span>Troco:</span>
                            <span style="font-weight: bold; color: #27ae60;">R$ ${this.troco.toFixed(2)}</span>
                        </div>
        `;
    }
    
    cupomHTML += `
                    </div>
                </div>
                
                <div style="text-align: center; margin-top: 20px; padding-top: 15px; border-top: 1px solid #ddd;">
                    <p style="color: #666; font-size: 0.9rem;">Obrigado pela preferência!</p>
                    <p style="color: #666; font-size: 0.9rem;">Volte sempre!</p>
                    <p style="color: #999; font-size: 0.8rem; margin-top: 10px;">${new Date().toLocaleString('pt-BR')}</p>
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: center; margin-top: 20px;">
                    <button onclick="this.parentElement.parentElement.remove()" style="padding: 10px 20px; background: #f8f9fa; color: #495057; border: 1px solid #dee2e6; border-radius: 5px; cursor: pointer; font-weight: 600;">
                        Fechar
                    </button>
                    <button onclick="window.print(); this.parentElement.parentElement.remove()" style="padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600;">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Remover cupom anterior se existir
    const cupomAnterior = document.querySelector('.cupom-fiscal-overlay');
    if (cupomAnterior) cupomAnterior.remove();
    
    // Adicionar novo cupom
    const div = document.createElement('div');
    div.className = 'cupom-fiscal-overlay';
    div.innerHTML = cupomHTML;
    document.body.appendChild(div);
}
// FUNÇÕES PARA MODAL DE DESCONTO

abrirModalDesconto() {
    console.log('📊 Abrindo modal de desconto...');
    const modal = document.getElementById('modalDesconto');
    if (modal) {
        modal.style.display = 'flex';
        
        // Atualizar informações
        this.atualizarInfoDesconto();
        
        // Configurar tipo de desconto
        this.configurarTipoDesconto();
    }
}

fecharModalDesconto() {
    console.log('❌ Fechando modal de desconto...');
    const modal = document.getElementById('modalDesconto');
    if (modal) {
        modal.style.display = 'none';
    }
}

atualizarInfoDesconto() {
    // Atualizar subtotal no modal
    const subtotalEl = document.getElementById('subtotalModal');
    const maxDescontoEl = document.getElementById('maxDesconto');
    
    if (subtotalEl) {
        subtotalEl.textContent = `R$ ${this.subtotal.toFixed(2)}`;
    }
    
    if (maxDescontoEl) {
        maxDescontoEl.textContent = `R$ ${this.subtotal.toFixed(2)}`;
    }
}

configurarTipoDesconto() {
    const radios = document.querySelectorAll('input[name="tipoDesconto"]');
    const simboloEl = document.getElementById('simboloDesconto');
    
    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            if (radio.value === 'percentual') {
                if (simboloEl) simboloEl.textContent = '%';
            } else {
                if (simboloEl) simboloEl.textContent = 'R$';
            }
        });
    });
}

aplicarDescontoModal() {
    const valorInput = document.getElementById('valorDescontoInput');
    const tipoDesconto = document.querySelector('input[name="tipoDesconto"]:checked').value;
    
    if (!valorInput) {
        this.mostrarMensagem('Erro: Campo de desconto não encontrado!', 'error');
        return;
    }
    
    const valor = parseFloat(valorInput.value) || 0;
    
    if (valor <= 0) {
        this.mostrarMensagem('Digite um valor de desconto válido!', 'warning');
        return;
    }
    
    if (tipoDesconto === 'percentual') {
        // Desconto percentual
        if (valor > 100) {
            this.mostrarMensagem('Desconto não pode ser maior que 100%!', 'error');
            return;
        }
        this.desconto = this.subtotal * (valor / 100);
        this.mostrarMensagem(`Desconto de ${valor}% aplicado! (R$ ${this.desconto.toFixed(2)})`, 'success');
    } else {
        // Desconto em valor
        if (valor > this.subtotal) {
            this.mostrarMensagem(`Desconto não pode ser maior que o subtotal! (R$ ${this.subtotal.toFixed(2)})`, 'error');
            return;
        }
        this.desconto = valor;
        this.mostrarMensagem(`Desconto de R$ ${valor.toFixed(2)} aplicado!`, 'success');
    }
    
    this.calcularTotais();
    this.fecharModalDesconto();
}
    limparCarrinho() {
        this.carrinho = [];
        this.subtotal = 0;
        this.desconto = 0;
        this.total = 0;
        this.valorRecebido = 0;
        this.troco = 0;
        
        this.atualizarCarrinho();
        this.calcularTotais();
        
        // Limpar campos
        const valorRecebidoEl = document.getElementById('valorRecebido');
        const descontoInput = document.getElementById('descontoInput');
        
        if (valorRecebidoEl) valorRecebidoEl.value = '';
        if (descontoInput) descontoInput.value = '';
        
        // Resetar forma de pagamento para dinheiro
        this.selecionarPagamento('dinheiro');
    }

    buscarProduto() {
        const searchInput = document.getElementById('searchProductInput');
        if (!searchInput) {
            console.error('❌ Campo de busca não encontrado!');
            return;
        }
        
        const termo = searchInput.value.trim().toLowerCase();
        
        if (!termo) {
            this.exibirProdutos(this.produtos.slice(0, 20));
            return;
        }
        
        const produtosFiltrados = this.produtos.filter(produto => 
            (produto.codigo && produto.codigo.toLowerCase().includes(termo)) ||
            (produto.nome && produto.nome.toLowerCase().includes(termo))
        );
        
        this.exibirProdutos(produtosFiltrados);
        
        if (produtosFiltrados.length === 0) {
            this.mostrarMensagem('Nenhum produto encontrado', 'info');
        }
    }

    // CORREÇÃO DOS EVENTOS - CONFIGURAÇÃO DIRETA
    configurarEventos() {
        console.log('⚙️ Configurando eventos do PDV...');
        
        // 1. Botão de busca
        const btnBuscar = document.querySelector('.search-box button');
        if (btnBuscar) {
            btnBuscar.onclick = () => {
                console.log('🔍 Botão de busca clicado');
                this.buscarProduto();
            };
        }
        
        // 2. Input de busca com Enter
        const searchInput = document.getElementById('searchProductInput');
        if (searchInput) {
            searchInput.onkeypress = (e) => {
                if (e.key === 'Enter') {
                    console.log('🔍 Enter pressionado na busca');
                    this.buscarProduto();
                }
            };
        }
        
        // 3. Botões de pagamento
       console.log('🔍 Procurando botões de pagamento...');

// Encontrar botões de forma mais segura
const btnDinheiro = document.getElementById('btnPagDinheiro') || 
                    document.querySelector('[data-forma="dinheiro"]') ||
                    encontrarBotaoPorTexto('Dinheiro');

const btnCartao = document.getElementById('btnPagCartao') || 
                   document.querySelector('[data-forma="cartao"], [data-forma="cartão"]') ||
                   encontrarBotaoPorTexto('Cartão');

const btnPix = document.getElementById('btnPagPix') || 
                document.querySelector('[data-forma="pix"]') ||
                encontrarBotaoPorTexto('PIX');

const btnVale = document.getElementById('btnPagVale') || 
                 document.querySelector('[data-forma="vale"]') ||
                 encontrarBotaoPorTexto('Vale');

                 

// Função auxiliar para encontrar botão por texto
function encontrarBotaoPorTexto(texto) {
    const botoes = document.querySelectorAll('.payment-btn');
    for (let btn of botoes) {
        if (btn.textContent.includes(texto)) {
            return btn;
        }
    }
    return null;
}
// Adicione estas configurações na função configurarEventos():

// 8. Botão aplicar desconto
const btnAplicarDesconto = document.getElementById('btnAplicarDesconto');
if (btnAplicarDesconto) {
    btnAplicarDesconto.onclick = () => {
        console.log('💰 Aplicando desconto');
        this.aplicarDesconto();
    };
}

// 9. Botão remover desconto
const btnRemoverDesconto = document.getElementById('btnRemoverDesconto');
if (btnRemoverDesconto) {
    btnRemoverDesconto.onclick = () => {
        console.log('🗑️ Removendo desconto');
        this.removerDesconto();
    };
}

// 10. Input de desconto com Enter
const inputDesconto = document.getElementById('valorDesconto');
if (inputDesconto) {
    inputDesconto.onkeypress = (e) => {
        if (e.key === 'Enter') {
            this.aplicarDesconto();
        }
    };
}
// Configurar dinheiro
if (btnDinheiro) {
    btnDinheiro.onclick = () => {
        console.log('💵 Dinheiro selecionado');
        this.selecionarPagamento('dinheiro');
    };
    console.log('✅ Botão Dinheiro configurado');
} else {
    console.warn('⚠️ Botão Dinheiro não encontrado');
}

// Configurar cartão
if (btnCartao) {
    btnCartao.onclick = () => {
        console.log('💳 Cartão selecionado');
        this.selecionarPagamento('cartao');
    };
    console.log('✅ Botão Cartão configurado');
} else {
    console.warn('⚠️ Botão Cartão não encontrado');
}
// Adicione estas configurações:

// 11. Botão abrir modal de desconto
const btnAbrirDesconto = document.getElementById('btnAbrirDesconto');
if (btnAbrirDesconto) {
    btnAbrirDesconto.onclick = () => {
        this.abrirModalDesconto();
    };
}

// 12. Botão fechar modal de desconto
const btnFecharDesconto = document.getElementById('btnFecharDesconto');
if (btnFecharDesconto) {
    btnFecharDesconto.onclick = () => {
        this.fecharModalDesconto();
    };
}

// 13. Botão aplicar desconto no modal
const btnAplicarDescontoModal = document.getElementById('btnAplicarDescontoModal');
if (btnAplicarDescontoModal) {
    btnAplicarDescontoModal.onclick = () => {
        this.aplicarDescontoModal();
    };
}

// 14. Botão cancelar desconto
const btnCancelarDesconto = document.getElementById('btnCancelarDesconto');
if (btnCancelarDesconto) {
    btnCancelarDesconto.onclick = () => {
        this.fecharModalDesconto();
    };
}

// 15. Input de desconto no modal com Enter
const inputDescontoModal = document.getElementById('valorDescontoInput');
if (inputDescontoModal) {
    inputDescontoModal.onkeypress = (e) => {
        if (e.key === 'Enter') {
            this.aplicarDescontoModal();
        }
    };
}

// Configurar PIX
if (btnPix) {
    btnPix.onclick = () => {
        console.log('📱 PIX selecionado');
        this.selecionarPagamento('pix');
    };
    console.log('✅ Botão PIX configurado');
} else {
    console.warn('⚠️ Botão PIX não encontrado');
}

// Configurar vale
if (btnVale) {
    btnVale.onclick = () => {
        console.log('🎫 Vale selecionado');
        this.selecionarPagamento('vale');
    };
    console.log('✅ Botão Vale configurado');
} else {
    console.warn('⚠️ Botão Vale não encontrado');
}

// Se nenhum botão for encontrado, tentar configurar todos os .payment-btn
const todosBotoes = document.querySelectorAll('.payment-btn');
if (todosBotoes.length > 0 && (!btnDinheiro || !btnCartao || !btnPix || !btnVale)) {
    console.log('🔄 Configurando todos os botões .payment-btn...');
    todosBotoes.forEach(btn => {
        btn.onclick = () => {
            const texto = btn.textContent.toLowerCase();
            let forma = 'dinheiro';
            
            if (texto.includes('cartão') || texto.includes('cartao')) {
                forma = 'cartao';
            } else if (texto.includes('pix')) {
                forma = 'pix';
            } else if (texto.includes('vale')) {
                forma = 'vale';
            }
            
            console.log(`🎯 Pagamento selecionado: ${forma}`);
            this.selecionarPagamento(forma);
        };
    });
}
// Configurar dinheiro
if (btnDinheiro) {
    btnDinheiro.onclick = () => {
        console.log('💵 Dinheiro selecionado');
        this.selecionarPagamento('dinheiro');
    };
}

// Configurar cartão
if (btnCartao) {
    btnCartao.onclick = () => {
        console.log('💳 Cartão selecionado');
        this.selecionarPagamento('cartao');
    };
}

// Configurar PIX
if (btnPix) {
    btnPix.onclick = () => {
        console.log('📱 PIX selecionado');
        this.selecionarPagamento('pix');
    };
}

// Configurar vale
if (btnVale) {
    btnVale.onclick = () => {
        console.log('🎫 Vale selecionado');
        this.selecionarPagamento('vale');
    };
}

console.log(`💳 Botões configurados: Dinheiro=${!!btnDinheiro}, Cartão=${!!btnCartao}, PIX=${!!btnPix}, Vale=${!!btnVale}`);
        
        // 4. Botão aplicar desconto
       
        
        // 5. Input de valor recebido
        const valorRecebidoInput = document.getElementById('valorRecebido');
        if (valorRecebidoInput) {
            valorRecebidoInput.oninput = (e) => {
                this.atualizarValorRecebido(e.target.value);
            };
        }
        
        // 6. Botão finalizar venda
        const btnFinalizarVenda = document.getElementById('btnFinalizarVenda');
        if (btnFinalizarVenda) {
            btnFinalizarVenda.onclick = () => {
                console.log('✅ Finalizando venda');
                this.finalizarVenda();
            };
        }
        
        // 7. Botão limpar carrinho
        const btnLimparCarrinho = document.getElementById('btnLimparCarrinho');
        if (btnLimparCarrinho) {
            btnLimparCarrinho.onclick = () => {
                if (confirm('Limpar todo o carrinho?')) {
                    console.log('🗑️ Limpando carrinho');
                    this.limparCarrinho();
                }
            };
        }
        
        console.log('✅ Eventos configurados com sucesso!');
    }

    mostrarMensagem(texto, tipo = 'info') {
        // Remover mensagens antigas
        const mensagensAntigas = document.querySelectorAll('.pdv-mensagem');
        mensagensAntigas.forEach(msg => msg.remove());
        
        // Criar nova mensagem
        const mensagem = document.createElement('div');
        mensagem.className = `pdv-mensagem mensagem-${tipo}`;
        mensagem.innerHTML = `
            <div class="mensagem-conteudo">
                <i class="fas ${tipo === 'success' ? 'fa-check-circle' : tipo === 'error' ? 'fa-exclamation-circle' : tipo === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i>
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
}

// Instância global do PDV
let pdvInstance = null;

// Função para inicializar o PDV
function inicializarPDV() {
    console.log('🚀 Inicializando PDV...');
    
    // Criar instância do PDV
    pdvInstance = new PDVCompleto();
    
    // Tornar acessível globalmente
    window.pdvInstance = pdvInstance;
    
    // Configurar atalhos de teclado
    document.addEventListener('keydown', (e) => {
        // F2 para focar na busca
        if (e.key === 'F2' || e.key === 'F4') {
            e.preventDefault();
            const searchInput = document.getElementById('searchProductInput');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }
        
        // F9 para finalizar venda
        if (e.key === 'F9') {
            e.preventDefault();
            if (pdvInstance) {
                pdvInstance.finalizarVenda();
            }
        }
        
        // ESC para limpar carrinho
        if (e.key === 'Escape') {
            e.preventDefault();
            if (pdvInstance && confirm('Limpar carrinho?')) {
                pdvInstance.limparCarrinho();
            }
        }
    });
    
    console.log('✅ PDV inicializado e pronto!');
}

// Inicializar quando a página carregar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarPDV);
} else {
    inicializarPDV();
}

// Exportar funções para uso global
window.inicializarPDV = inicializarPDV;

// Adicionar CSS para as mensagens
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .pdv-mensagem .mensagem-conteudo {
        display: flex;
        align-items: center;
        gap: 15px;
    }
    
    .pdv-mensagem .mensagem-conteudo button {
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .pdv-mensagem .mensagem-conteudo button:hover {
        background: rgba(255,255,255,0.1);
        border-radius: 50%;
    }
    
    /* Estilos para os botões de pagamento ativos */
    .payment-btn.active {
        background: #4CAF50 !important;
        color: white !important;
        border-color: #4CAF50 !important;
    }
`;
document.head.appendChild(style);
// Teste dos botões de pagamento
function testarPagamentos() {
    console.log('🧪 Testando botões de pagamento...');
    
    // Simular clique nos botões
    const botoes = document.querySelectorAll('.payment-btn');
    console.log(`Encontrados ${botoes.length} botões de pagamento`);
    
    botoes.forEach((btn, index) => {
        console.log(`Botão ${index + 1}:`, {
            texto: btn.textContent,
            id: btn.id,
            dataForma: btn.getAttribute('data-forma'),
            classes: btn.className
        });
        
        // Adicionar evento de clique para debug
        btn.addEventListener('click', function() {
            console.log(`✅ Botão clicado: ${this.textContent.trim()}`);
        });
    });
}

// Executar teste após 2 segundos
setTimeout(testarPagamentos, 2000);