// Sistema de Gerenciamento de Produtos

class GerenciadorProdutos {
    constructor() {
        this.produtos = [];
        this.produtosFiltrados = [];
        this.categorias = [];
        this.paginaAtual = 1;
        this.itensPorPagina = 20;
        this.produtosSelecionados = new Set();
        
        this.inicializar();
    }

    async inicializar() {
        console.log('Inicializando gerenciador de produtos...');
        
        try {
            await this.carregarProdutos();
            await this.carregarCategorias();
            this.atualizarInterface();
            this.atualizarEstatisticas();
            this.criarGraficoCategorias();
            
            document.getElementById('statusProdutos').innerHTML = 
                '<i class="fas fa-check-circle"></i> Pronto';
                
            console.log('Gerenciador de produtos inicializado');
        } catch (error) {
            console.error('Erro ao inicializar gerenciador:', error);
            document.getElementById('statusProdutos').innerHTML = 
                '<i class="fas fa-exclamation-circle"></i> Erro ao carregar';
        }
    }

    async carregarProdutos() {
        try {
            // ✅ CORREÇÃO:
if (typeof database !== 'undefined') {
    this.produtos = await database.getProdutos();
} else {
    this.produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
}

            this.produtosFiltrados = [...this.produtos];
            this.atualizarContadores();
            return true;
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            mostrarMensagem('Erro ao carregar produtos!', 'error');
            return false;
        }
    }

    async carregarCategorias() {
        try {
            // Extrair categorias únicas dos produtos
            const categoriasSet = new Set();
            this.produtos.forEach(produto => {
                if (produto.categoria) {
                    categoriasSet.add(produto.categoria);
                }
            });
            
            this.categorias = Array.from(categoriasSet).sort();
            
            // Atualizar select de categorias
            const selectCategoria = document.getElementById('produtoCategoria');
            const selectFiltroCategoria = document.getElementById('filtroCategoria');
            
            if (selectCategoria) {
                let html = '<option value="">Selecione...</option>';
                this.categorias.forEach(categoria => {
                    const formatada = this.formatarCategoria(categoria);
                    html += `<option value="${categoria}">${formatada}</option>`;
                });
                html += '<option value="nova">+ Nova Categoria</option>';
                selectCategoria.innerHTML = html;
            }
            
            if (selectFiltroCategoria) {
                let html = '<option value="">Todas as categorias</option>';
                this.categorias.forEach(categoria => {
                    const formatada = this.formatarCategoria(categoria);
                    html += `<option value="${categoria}">${formatada}</option>`;
                });
                selectFiltroCategoria.innerHTML = html;
            }
            
            return true;
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
            return false;
        }
    }

    formatarCategoria(categoria) {
        if (!categoria) return '';
        return categoria
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    atualizarInterface() {
        this.atualizarTabela();
        this.atualizarPaginacao();
    }

    atualizarTabela() {
        const tbody = document.getElementById('corpoTabelaProdutos');
        if (!tbody) return;

        if (this.produtosFiltrados.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 40px;">
                        <i class="fas fa-box-open" style="font-size: 3rem; color: #ccc; margin-bottom: 15px;"></i>
                        <h4>Nenhum produto encontrado</h4>
                        <p>Tente alterar os filtros de busca ou cadastre um novo produto.</p>
                        <button class="btn btn-primary mt-3" onclick="abrirModalProduto()">
                            <i class="fas fa-plus-circle"></i> Cadastrar Primeiro Produto
                        </button>
                    </td>
                </tr>
            `;
            return;
        }

        // Calcular índices para paginação
        const inicio = (this.paginaAtual - 1) * this.itensPorPagina;
        const fim = inicio + this.itensPorPagina;
        const produtosPagina = this.produtosFiltrados.slice(inicio, fim);

        let html = '';
        produtosPagina.forEach((produto, index) => {
            const isSelecionado = this.produtosSelecionados.has(produto.id);
            const estoqueStatus = this.getClassEstoque(produto.estoque);
            const statusClass = produto.ativo !== false ? 'status-ativo' : 'status-inativo';
            const statusText = produto.ativo !== false ? 
                (estoqueStatus === 'baixo' || estoqueStatus === 'critico' ? 'BAIXO' : 'ATIVO') : 
                'INATIVO';
            
            html += `
                <tr class="${isSelecionado ? 'selecionado' : ''}" data-id="${produto.id}">
                    <td>
                        <input type="checkbox" 
                               class="produto-checkbox" 
                               data-id="${produto.id}"
                               ${isSelecionado ? 'checked' : ''}
                               onchange="produtos.toggleSelecionarProduto(${produto.id})">
                    </td>
                    <td class="col-codigo">${produto.codigo || '--'}</td>
                    <td class="col-produto">
                        <span class="col-produto-nome">${produto.nome}</span>
                        ${produto.descricao ? 
                            `<span class="col-produto-desc" title="${produto.descricao}">${produto.descricao}</span>` : 
                            ''}
                    </td>
                    <td class="col-categoria">
                        ${produto.categoria ? 
                            `<span>${this.formatarCategoria(produto.categoria)}</span>` : 
                            '<span class="text-muted">--</span>'}
                    </td>
                    <td class="col-estoque ${estoqueStatus}">
                        ${produto.estoque?.toFixed(2) || '0.00'} ${produto.unidade || 'un'}
                    </td>
                    <td class="col-preco">
                        <span class="col-preco-venda">R$ ${produto.preco?.toFixed(2) || '0.00'}</span>
                    </td>
                    <td class="col-preco">
                        <span class="col-preco-custo">R$ ${produto.custo?.toFixed(2) || '0.00'}</span>
                    </td>
                    <td class="col-status">
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </td>
                    <td class="col-acoes">
                        <button class="btn-acao btn-editar" title="Editar" onclick="produtos.editarProduto(${produto.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-acao btn-movimentar" title="Movimentar Estoque" onclick="produtos.abrirModalMovimentacao(${produto.id})">
                            <i class="fas fa-exchange-alt"></i>
                        </button>
                        <button class="btn-acao btn-excluir" title="Excluir" onclick="produtos.excluirProduto(${produto.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    getClassEstoque(estoque) {
        if (!estoque || estoque <= 0) return 'critico';
        if (estoque < 5) return 'critico';
        if (estoque < 10) return 'baixo';
        return 'suficiente';
    }

    atualizarPaginacao() {
        const paginacao = document.getElementById('paginacaoProdutos');
        if (!paginacao) return;

        const totalPaginas = Math.ceil(this.produtosFiltrados.length / this.itensPorPagina);
        
        if (totalPaginas <= 1) {
            paginacao.innerHTML = `
                <div class="paginacao-info">
                    Mostrando ${this.produtosFiltrados.length} produtos
                </div>
            `;
            return;
        }

        let html = `
            <button onclick="produtos.mudarPagina(1)" ${this.paginaAtual === 1 ? 'disabled' : ''}>
                <i class="fas fa-angle-double-left"></i>
            </button>
            <button onclick="produtos.mudarPagina(${this.paginaAtual - 1})" ${this.paginaAtual === 1 ? 'disabled' : ''}>
                <i class="fas fa-angle-left"></i>
            </button>
        `;

        // Mostrar números de página
        const maxBotoes = 5;
        let inicioPaginas = Math.max(1, this.paginaAtual - Math.floor(maxBotoes / 2));
        let fimPaginas = Math.min(totalPaginas, inicioPaginas + maxBotoes - 1);
        
        if (fimPaginas - inicioPaginas + 1 < maxBotoes) {
            inicioPaginas = Math.max(1, fimPaginas - maxBotoes + 1);
        }

        for (let i = inicioPaginas; i <= fimPaginas; i++) {
            html += `
                <button onclick="produtos.mudarPagina(${i})" ${this.paginaAtual === i ? 'class="active"' : ''}>
                    ${i}
                </button>
            `;
        }

        html += `
            <button onclick="produtos.mudarPagina(${this.paginaAtual + 1})" ${this.paginaAtual === totalPaginas ? 'disabled' : ''}>
                <i class="fas fa-angle-right"></i>
            </button>
            <button onclick="produtos.mudarPagina(${totalPaginas})" ${this.paginaAtual === totalPaginas ? 'disabled' : ''}>
                <i class="fas fa-angle-double-right"></i>
            </button>
            <div class="paginacao-info">
                Página ${this.paginaAtual} de ${totalPaginas} • 
                ${this.produtosFiltrados.length} produtos
            </div>
        `;

        paginacao.innerHTML = html;
    }

    mudarPagina(pagina) {
        if (pagina < 1 || pagina > Math.ceil(this.produtosFiltrados.length / this.itensPorPagina)) {
            return;
        }
        
        this.paginaAtual = pagina;
        this.atualizarInterface();
        
        // Scroll para o topo da tabela
        const tabela = document.getElementById('tabelaProdutos');
        if (tabela) {
            tabela.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    async filtrarProdutos() {
        try {
            const busca = document.getElementById('buscaProdutos').value.toLowerCase();
            const categoria = document.getElementById('filtroCategoria').value;
            const status = document.getElementById('filtroStatus').value;
            const ordenar = document.getElementById('ordenarPor').value;
            
            // Filtrar produtos
            this.produtosFiltrados = this.produtos.filter(produto => {
                // Filtro de busca
                if (busca) {
                    const matchCodigo = produto.codigo?.toLowerCase().includes(busca);
                    const matchNome = produto.nome?.toLowerCase().includes(busca);
                    const matchDesc = produto.descricao?.toLowerCase().includes(busca);
                    
                    if (!matchCodigo && !matchNome && !matchDesc) {
                        return false;
                    }
                }
                
                // Filtro de categoria
                if (categoria && produto.categoria !== categoria) {
                    return false;
                }
                
                // Filtro de status
                if (status) {
                    switch(status) {
                        case 'ativo':
                            if (produto.ativo === false) return false;
                            break;
                        case 'inativo':
                            if (produto.ativo !== false) return false;
                            break;
                        case 'baixo_estoque':
                            if (!produto.estoque || produto.estoque >= 10 || produto.ativo === false) return false;
                            break;
                        case 'sem_estoque':
                            if (produto.estoque > 0) return false;
                            break;
                    }
                }
                
                return true;
            });
            
            // Ordenar produtos
            this.produtosFiltrados.sort((a, b) => {
                switch(ordenar) {
                    case 'nome':
                        return (a.nome || '').localeCompare(b.nome || '');
                    case 'nome_desc':
                        return (b.nome || '').localeCompare(a.nome || '');
                    case 'codigo':
                        return (a.codigo || '').localeCompare(b.codigo || '');
                    case 'estoque_asc':
                        return (a.estoque || 0) - (b.estoque || 0);
                    case 'estoque_desc':
                        return (b.estoque || 0) - (a.estoque || 0);
                    case 'preco_asc':
                        return (a.preco || 0) - (b.preco || 0);
                    case 'preco_desc':
                        return (b.preco || 0) - (a.preco || 0);
                    case 'data_cadastro':
                        return new Date(b.data_cadastro || 0) - new Date(a.data_cadastro || 0);
                    default:
                        return 0;
                }
            });
            
            // Resetar para primeira página
            this.paginaAtual = 1;
            this.produtosSelecionados.clear();
            
            // Atualizar interface
            this.atualizarInterface();
            this.atualizarContadores();
            
        } catch (error) {
            console.error('Erro ao filtrar produtos:', error);
        }
    }

    atualizarContadores() {
        const total = this.produtos.length;
        const ativos = this.produtos.filter(p => p.ativo !== false).length;
        const baixoEstoque = this.produtos.filter(p => 
            p.ativo !== false && p.estoque && p.estoque < 10
        ).length;
        const inativos = this.produtos.filter(p => p.ativo === false).length;
        const filtrados = this.produtosFiltrados.length;
        
        // Atualizar elementos
        document.getElementById('totalProdutosLista').textContent = `${filtrados} produtos`;
        document.getElementById('produtosAtivos').textContent = `${ativos} ativos`;
        document.getElementById('produtosBaixoEstoque').textContent = `${baixoEstoque} com baixo estoque`;
        
        document.getElementById('totalProdutosFooter').textContent = total;
        document.getElementById('baixoEstoqueFooter').textContent = baixoEstoque;
        document.getElementById('inativosFooter').textContent = inativos;
        
        // Atualizar timestamp
        const agora = new Date();
        document.getElementById('ultimaAtualizacaoProdutos').textContent = 
            agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }

    atualizarEstatisticas() {
        let valorTotal = 0;
        let custoTotal = 0;
        let lucroPotencial = 0;
        
        this.produtos.forEach(produto => {
            if (produto.ativo !== false && produto.estoque && produto.estoque > 0) {
                const valor = produto.estoque * (produto.preco || 0);
                const custo = produto.estoque * (produto.custo || 0);
                
                valorTotal += valor;
                custoTotal += custo;
                lucroPotencial += (valor - custo);
            }
        });
        
        document.getElementById('valorTotalEstoque').textContent = `R$ ${valorTotal.toFixed(2)}`;
        document.getElementById('custoTotalEstoque').textContent = `R$ ${custoTotal.toFixed(2)}`;
        document.getElementById('lucroPotencial').textContent = `R$ ${lucroPotencial.toFixed(2)}`;
    }

    criarGraficoCategorias() {
        const container = document.getElementById('graficoCategorias');
        if (!container) return;
        
        // Agrupar produtos por categoria
        const categoriasMap = new Map();
        this.produtos.forEach(produto => {
            if (produto.ativo !== false) {
                const categoria = produto.categoria || 'Sem Categoria';
                const valor = (produto.estoque || 0) * (produto.preco || 0);
                
                if (categoriasMap.has(categoria)) {
                    categoriasMap.set(categoria, categoriasMap.get(categoria) + valor);
                } else {
                    categoriasMap.set(categoria, valor);
                }
            }
        });
        
        // Converter para array e ordenar
        const categoriasArray = Array.from(categoriasMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5); // Top 5 categorias
        
        if (categoriasArray.length === 0) {
            container.innerHTML = '<p class="text-muted">Nenhum dado disponível</p>';
            return;
        }
        
        // Encontrar valor máximo para escala
        const maxValor = Math.max(...categoriasArray.map(c => c[1]));
        
        let html = '';
        categoriasArray.forEach(([categoria, valor]) => {
            const altura = maxValor > 0 ? (valor / maxValor) * 100 : 0;
            const formatada = this.formatarCategoria(categoria);
            
            html += `
                <div class="barra-categoria" style="height: ${altura}%;" title="${formatada}: R$ ${valor.toFixed(2)}">
                    <div class="barra-label">${formatada.substring(0, 8)}</div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    // Modal Produto
    abrirModalProduto(produtoId = null) {
        const modal = document.getElementById('modalProduto');
        const titulo = document.getElementById('tituloModalProduto');
        const form = document.getElementById('formProduto');
        
        if (produtoId) {
            // Modo edição
            titulo.textContent = 'Editar Produto';
            this.carregarProdutoParaEdicao(produtoId);
        } else {
            // Modo novo produto
            titulo.textContent = 'Novo Produto';
            form.reset();
            document.getElementById('produtoId').value = '';
            document.getElementById('produtoAtivo').checked = true;
            document.getElementById('produtoControlaEstoque').checked = true;
            document.getElementById('produtoEstoque').value = '0';
            document.getElementById('produtoPrecoCusto').value = '0';
            document.getElementById('produtoPrecoVenda').value = '0';
            document.getElementById('produtoEstoqueMinimo').value = '10';
        }
        
        modal.classList.add('active');
    }

    async carregarProdutoParaEdicao(produtoId) {
        try {
            const produto = await database.getProdutoPorId(produtoId);
            if (!produto) {
                throw new Error('Produto não encontrado');
            }
            
            // Preencher formulário
            document.getElementById('produtoId').value = produto.id;
            document.getElementById('produtoCodigo').value = produto.codigo || '';
            document.getElementById('produtoNome').value = produto.nome || '';
            document.getElementById('produtoDescricao').value = produto.descricao || '';
            document.getElementById('produtoCategoria').value = produto.categoria || '';
            document.getElementById('produtoUnidade').value = produto.unidade || 'un';
            document.getElementById('produtoCodigoBarras').value = produto.codigo_barras || '';
            document.getElementById('produtoEstoque').value = produto.estoque || 0;
            document.getElementById('produtoPrecoCusto').value = produto.custo || 0;
            document.getElementById('produtoPrecoVenda').value = produto.preco || 0;
            document.getElementById('produtoEstoqueMinimo').value = produto.estoque_minimo || 10;
            document.getElementById('produtoEstoqueMaximo').value = produto.estoque_maximo || '';
            document.getElementById('produtoFornecedor').value = produto.fornecedor || '';
            document.getElementById('produtoLocalizacao').value = produto.localizacao || '';
            document.getElementById('produtoAtivo').checked = produto.ativo !== false;
            document.getElementById('produtoControlaEstoque').checked = produto.controla_estoque !== false;
            
            // Calcular margem
            this.calcularMargem();
            
        } catch (error) {
            console.error('Erro ao carregar produto:', error);
            mostrarMensagem('Erro ao carregar produto para edição!', 'error');
            this.fecharModalProduto();
        }
    }

    calcularMargem() {
        const custo = parseFloat(document.getElementById('produtoPrecoCusto').value) || 0;
        const venda = parseFloat(document.getElementById('produtoPrecoVenda').value) || 0;
        
        if (custo > 0 && venda > 0) {
            const margem = ((venda - custo) / custo) * 100;
            document.getElementById('produtoMargem').value = margem.toFixed(2);
        } else {
            document.getElementById('produtoMargem').value = '0';
        }
    }

    fecharModalProduto() {
        document.getElementById('modalProduto').classList.remove('active');
    }

    async salvarProduto(event) {
        event.preventDefault();
        
        try {
            const produto = {
                codigo: document.getElementById('produtoCodigo').value.trim(),
                nome: document.getElementById('produtoNome').value.trim(),
                descricao: document.getElementById('produtoDescricao').value.trim(),
                categoria: document.getElementById('produtoCategoria').value,
                unidade: document.getElementById('produtoUnidade').value,
                codigo_barras: document.getElementById('produtoCodigoBarras').value.trim(),
                estoque: parseFloat(document.getElementById('produtoEstoque').value) || 0,
                custo: parseFloat(document.getElementById('produtoPrecoCusto').value) || 0,
                preco: parseFloat(document.getElementById('produtoPrecoVenda').value) || 0,
                estoque_minimo: parseFloat(document.getElementById('produtoEstoqueMinimo').value) || 0,
                estoque_maximo: parseFloat(document.getElementById('produtoEstoqueMaximo').value) || null,
                fornecedor: document.getElementById('produtoFornecedor').value.trim(),
                localizacao: document.getElementById('produtoLocalizacao').value.trim(),
                ativo: document.getElementById('produtoAtivo').checked,
                controla_estoque: document.getElementById('produtoControlaEstoque').checked
            };
            
            const produtoId = document.getElementById('produtoId').value;
            if (produtoId) {
                produto.id = parseInt(produtoId);
            }
            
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
            
            // Verificar se código já existe (para novo produto)
            if (!produtoId) {
                const produtoExistente = await database.getProdutoPorCodigo(produto.codigo);
                if (produtoExistente) {
                    mostrarMensagem('Código já existe! Use outro código.', 'error');
                    return;
                }
            }
            
            // Salvar produto
            const idSalvo = await database.salvarProduto(produto);
            
            // Atualizar dados
            await this.carregarProdutos();
            await this.carregarCategorias();
            this.filtrarProdutos();
            this.atualizarEstatisticas();
            this.criarGraficoCategorias();
            
            // Fechar modal e mostrar mensagem
            this.fecharModalProduto();
            mostrarMensagem(`Produto ${produtoId ? 'atualizado' : 'cadastrado'} com sucesso!`, 'success');
            
        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            mostrarMensagem('Erro ao salvar produto!', 'error');
        }
    }

    async editarProduto(produtoId) {
        this.abrirModalProduto(produtoId);
    }

    async excluirProduto(produtoId) {
        if (!confirm('Tem certeza que deseja excluir este produto?')) {
            return;
        }
        
        try {
            const sucesso = await database.excluirProduto(produtoId);
            
            if (sucesso) {
                // Remover da lista de selecionados
                this.produtosSelecionados.delete(produtoId);
                
                // Atualizar dados
                await this.carregarProdutos();
                this.filtrarProdutos();
                this.atualizarEstatisticas();
                this.criarGraficoCategorias();
                
                mostrarMensagem('Produto excluído com sucesso!', 'success');
            } else {
                mostrarMensagem('Erro ao excluir produto!', 'error');
            }
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            mostrarMensagem('Erro ao excluir produto!', 'error');
        }
    }

    // Modal Movimentação
    async abrirModalMovimentacao(produtoId) {
        try {
            const produto = await database.getProdutoPorId(produtoId);
            if (!produto) {
                throw new Error('Produto não encontrado');
            }
            
            document.getElementById('movProdutoId').value = produtoId;
            document.getElementById('movProdutoNome').value = produto.nome;
            document.getElementById('movProdutoInfo').textContent = 
                `${produto.codigo} - ${produto.nome} (Estoque atual: ${produto.estoque} ${produto.unidade || 'un'})`;
            
            document.getElementById('movQuantidade').value = '';
            document.getElementById('movMotivo').value = '';
            
            const modal = document.getElementById('modalMovimentacao');
            modal.classList.add('active');
            
        } catch (error) {
            console.error('Erro ao abrir modal de movimentação:', error);
            mostrarMensagem('Erro ao carregar produto!', 'error');
        }
    }

    fecharModalMovimentacao() {
        document.getElementById('modalMovimentacao').classList.remove('active');
    }

    async registrarMovimentacao(event) {
        event.preventDefault();
        
        try {
            const produtoId = document.getElementById('movProdutoId').value;
            const tipo = document.getElementById('movTipo').value;
            const quantidade = parseFloat(document.getElementById('movQuantidade').value);
            const motivo = document.getElementById('movMotivo').value.trim();
            const usuario = document.getElementById('movUsuario').value;
            
            if (!tipo) {
                mostrarMensagem('Selecione o tipo de movimentação!', 'error');
                return;
            }
            
            if (!quantidade || quantidade === 0) {
                mostrarMensagem('Informe a quantidade!', 'error');
                return;
            }
            
            // Registrar movimentação
            const movId = await database.registrarMovimentacao({
                produto_id: parseInt(produtoId),
                tipo: tipo,
                quantidade: quantidade,
                motivo: motivo,
                usuario: usuario
            });
            
            // Atualizar produto
            const produto = await database.getProdutoPorId(produtoId);
            if (produto) {
                produto.estoque = (produto.estoque || 0) + quantidade;
                await database.salvarProduto(produto);
            }
            
            // Fechar modal e atualizar dados
            this.fecharModalMovimentacao();
            await this.carregarProdutos();
            this.filtrarProdutos();
            this.atualizarEstatisticas();
            
            mostrarMensagem('Movimentação registrada com sucesso!', 'success');
            
        } catch (error) {
            console.error('Erro ao registrar movimentação:', error);
            mostrarMensagem('Erro ao registrar movimentação!', 'error');
        }
    }

    // Seleção de produtos
    toggleSelecionarProduto(produtoId) {
        if (this.produtosSelecionados.has(produtoId)) {
            this.produtosSelecionados.delete(produtoId);
        } else {
            this.produtosSelecionados.add(produtoId);
        }
        
        // Atualizar linha da tabela
        const linha = document.querySelector(`tr[data-id="${produtoId}"]`);
        if (linha) {
            linha.classList.toggle('selecionado');
        }
        
        // Atualizar checkbox "selecionar todos"
        this.atualizarCheckboxSelecionarTodos();
    }

    selecionarTodosProdutos() {
        const selecionarTodos = document.getElementById('selecionarTodos').checked;
        const checkboxes = document.querySelectorAll('.produto-checkbox');
        
        checkboxes.forEach(checkbox => {
            const produtoId = parseInt(checkbox.dataset.id);
            
            if (selecionarTodos) {
                this.produtosSelecionados.add(produtoId);
                checkbox.checked = true;
                
                const linha = checkbox.closest('tr');
                if (linha) {
                    linha.classList.add('selecionado');
                }
            } else {
                this.produtosSelecionados.delete(produtoId);
                checkbox.checked = false;
                
                const linha = checkbox.closest('tr');
                if (linha) {
                    linha.classList.remove('selecionado');
                }
            }
        });
    }

    atualizarCheckboxSelecionarTodos() {
        const selecionarTodos = document.getElementById('selecionarTodos');
        const totalCheckboxes = document.querySelectorAll('.produto-checkbox').length;
        const selecionados = document.querySelectorAll('.produto-checkbox:checked').length;
        
        selecionarTodos.checked = totalCheckboxes > 0 && selecionados === totalCheckboxes;
        selecionarTodos.indeterminate = selecionados > 0 && selecionados < totalCheckboxes;
    }

    // Ações em massa
    async ajustarPrecos() {
        if (this.produtosSelecionados.size === 0) {
            mostrarMensagem('Selecione produtos para ajustar preços!', 'warning');
            return;
        }
        
        const porcentagem = prompt('Porcentagem de ajuste (+ para aumento, - para redução):', '10');
        if (!porcentagem || isNaN(porcentagem)) return;
        
        const percent = parseFloat(porcentagem) / 100;
        
        try {
            for (const produtoId of this.produtosSelecionados) {
                const produto = await database.getProdutoPorId(produtoId);
                if (produto && produto.preco) {
                    produto.preco = produto.preco * (1 + percent);
                    await database.salvarProduto(produto);
                }
            }
            
            // Atualizar dados
            await this.carregarProdutos();
            this.filtrarProdutos();
            this.atualizarEstatisticas();
            
            mostrarMensagem(`Preços ajustados em ${porcentagem}% para ${this.produtosSelecionados.size} produtos!`, 'success');
            
            // Limpar seleção
            this.produtosSelecionados.clear();
            this.selecionarTodosProdutos();
            
        } catch (error) {
            console.error('Erro ao ajustar preços:', error);
            mostrarMensagem('Erro ao ajustar preços!', 'error');
        }
    }

    async atualizarEstoque() {
        if (this.produtosSelecionados.size === 0) {
            mostrarMensagem('Selecione produtos para atualizar estoque!', 'warning');
            return;
        }
        
        const quantidade = prompt('Quantidade para adicionar (use - para remover):', '0');
        if (!quantidade || isNaN(quantidade)) return;
        
        const qtd = parseFloat(quantidade);
        const motivo = prompt('Motivo da atualização:', 'Ajuste de inventário');
        
        try {
            for (const produtoId of this.produtosSelecionados) {
                const produto = await database.getProdutoPorId(produtoId);
                if (produto) {
                    // Atualizar estoque
                    produto.estoque = (produto.estoque || 0) + qtd;
                    if (produto.estoque < 0) produto.estoque = 0;
                    
                    await database.salvarProduto(produto);
                    
                    // Registrar movimentação
                    await database.registrarMovimentacao({
                        produto_id: produtoId,
                        tipo: qtd >= 0 ? 'ENTRADA' : 'SAIDA',
                        quantidade: Math.abs(qtd),
                        motivo: motivo || 'Ajuste em massa',
                        usuario: 'admin'
                    });
                }
            }
            
            // Atualizar dados
            await this.carregarProdutos();
            this.filtrarProdutos();
            this.atualizarEstatisticas();
            
            mostrarMensagem(`Estoque atualizado para ${this.produtosSelecionados.size} produtos!`, 'success');
            
            // Limpar seleção
            this.produtosSelecionados.clear();
            this.selecionarTodosProdutos();
            
        } catch (error) {
            console.error('Erro ao atualizar estoque:', error);
            mostrarMensagem('Erro ao atualizar estoque!', 'error');
        }
    }

    async inativarProdutos() {
        if (this.produtosSelecionados.size === 0) {
            mostrarMensagem('Selecione produtos para inativar!', 'warning');
            return;
        }
        
        if (!confirm(`Inativar ${this.produtosSelecionados.size} produtos selecionados?`)) {
            return;
        }
        
        try {
            for (const produtoId of this.produtosSelecionados) {
                const produto = await database.getProdutoPorId(produtoId);
                if (produto) {
                    produto.ativo = false;
                    await database.salvarProduto(produto);
                }
            }
            
            // Atualizar dados
            await this.carregarProdutos();
            this.filtrarProdutos();
            this.atualizarEstatisticas();
            this.criarGraficoCategorias();
            
            mostrarMensagem(`${this.produtosSelecionados.size} produtos inativados!`, 'success');
            
            // Limpar seleção
            this.produtosSelecionados.clear();
            this.selecionarTodosProdutos();
            
        } catch (error) {
            console.error('Erro ao inativar produtos:', error);
            mostrarMensagem('Erro ao inativar produtos!', 'error');
        }
    }

    async exportarCatalogo() {
        try {
            const produtosAtivos = this.produtos.filter(p => p.ativo !== false);
            
            const conteudo = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Catálogo de Produtos - ${new Date().toLocaleDateString('pt-BR')}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                        .catalogo { max-width: 800px; margin: 0 auto; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .header h1 { color: #2c3e50; }
                        .table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                        .table th { background: #2c3e50; color: white; padding: 12px; text-align: left; }
                        .table td { padding: 10px; border-bottom: 1px solid #ddd; }
                        .total { text-align: right; font-size: 1.1em; font-weight: bold; }
                        .footer { margin-top: 50px; text-align: center; color: #666; }
                    </style>
                </head>
                <body>
                    <div class="catalogo">
                        <div class="header">
                            <h1>Catálogo de Produtos</h1>
                            <p>Gerado em: ${new Date().toLocaleString('pt-BR')}</p>
                            <p>Total de produtos: ${produtosAtivos.length}</p>
                        </div>
                        
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Código</th>
                                    <th>Produto</th>
                                    <th>Categoria</th>
                                    <th>Estoque</th>
                                    <th>Preço</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${produtosAtivos.map(produto => `
                                    <tr>
                                        <td>${produto.codigo || '--'}</td>
                                        <td>${produto.nome}</td>
                                        <td>${produto.categoria || '--'}</td>
                                        <td>${produto.estoque?.toFixed(2) || '0.00'} ${produto.unidade || 'un'}</td>
                                        <td>R$ ${produto.preco?.toFixed(2) || '0.00'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                        
                        <div class="footer">
                            <p>Catálogo gerado automaticamente pelo Sistema PDV Armazém</p>
                        </div>
                    </div>
                </body>
                </html>
            `;
            
            const novaJanela = window.open('', '_blank');
            novaJanela.document.write(conteudo);
            novaJanela.document.close();
            
            mostrarMensagem('Catálogo gerado com sucesso!', 'success');
            
        } catch (error) {
            console.error('Erro ao exportar catálogo:', error);
            mostrarMensagem('Erro ao gerar catálogo!', 'error');
        }
    }

    async importarProdutos() {
        mostrarMensagem('Funcionalidade de importação em desenvolvimento', 'info');
    }

    async exportarProdutos() {
        try {
            const data = {
                produtos: this.produtos,
                timestamp: new Date().toISOString(),
                total: this.produtos.length
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `produtos-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            mostrarMensagem('Produtos exportados com sucesso!', 'success');
        } catch (error) {
            console.error('Erro ao exportar produtos:', error);
            mostrarMensagem('Erro ao exportar produtos!', 'error');
        }
    }

    async limparEstoque() {
        if (!confirm('ATENÇÃO: Esta ação irá zerar o estoque de TODOS os produtos. Continuar?')) {
            return;
        }
        
        try {
            for (const produto of this.produtos) {
                if (produto.estoque && produto.estoque > 0) {
                    produto.estoque = 0;
                    await database.salvarProduto(produto);
                    
                    // Registrar movimentação
                    await database.registrarMovimentacao({
                        produto_id: produto.id,
                        tipo: 'AJUSTE',
                        quantidade: -produto.estoque,
                        motivo: 'Limpeza geral de estoque',
                        usuario: 'admin'
                    });
                }
            }
            
            // Atualizar dados
            await this.carregarProdutos();
            this.filtrarProdutos();
            this.atualizarEstatisticas();
            
            mostrarMensagem('Estoque zerado para todos os produtos!', 'success');
            
        } catch (error) {
            console.error('Erro ao limpar estoque:', error);
            mostrarMensagem('Erro ao limpar estoque!', 'error');
        }
    }
}

// Instância global do gerenciador de produtos
const produtos = new GerenciadorProdutos();

// Exportar para uso global
window.produtos = produtos;

// Configurar eventos
document.addEventListener('DOMContentLoaded', function() {
    // Calcular margem quando preços mudarem
    const precoCusto = document.getElementById('produtoPrecoCusto');
    const precoVenda = document.getElementById('produtoPrecoVenda');
    
    if (precoCusto && precoVenda) {
        precoCusto.addEventListener('change', () => produtos.calcularMargem());
        precoVenda.addEventListener('change', () => produtos.calcularMargem());
    }
    
    // Seleção de nova categoria
    const selectCategoria = document.getElementById('produtoCategoria');
    if (selectCategoria) {
        selectCategoria.addEventListener('change', function() {
            if (this.value === 'nova') {
                const novaCategoria = prompt('Nome da nova categoria:');
                if (novaCategoria && novaCategoria.trim()) {
                    // Adicionar nova categoria
                    const categoriaFormatada = novaCategoria.trim().toLowerCase().replace(/\s+/g, '_');
                    produtos.categorias.push(categoriaFormatada);
                    produtos.carregarCategorias();
                    
                    // Selecionar nova categoria
                    this.value = categoriaFormatada;
                } else {
                    this.value = '';
                }
            }
        });
    }
});