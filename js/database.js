// Sistema de Banco de Dados Local para PDV

class DatabasePDV {
    constructor() {
        this.dbName = 'pdv_armazem';
        this.version = 2;
        this.connected = false;
        this.syncQueue = [];
        this.init();
    }

    async init() {
        try {
            await this.initializeLocalStorage();
            await this.loadConfig();
            await this.startSyncService();
            this.connected = true;
            console.log('Banco de dados inicializado com sucesso');
        } catch (error) {
            console.error('Erro ao inicializar banco de dados:', error);
            this.connected = false;
        }
    }

    // Inicializar localStorage com dados padrão
    async initializeLocalStorage() {
        const defaultData = {
            produtos: this.getProdutosPadrao(),
            vendas: [],
            pre_vendas: [],
            movimentacoes: [],
            clientes: [],
            usuarios: [{ id: 1, nome: 'Administrador', usuario: 'admin', senha: 'admin123', nivel: 'admin' }],
            config: this.getConfigPadrao()
        };

        // Verificar se já existe dados
        if (!localStorage.getItem('pdv_produtos')) {
            localStorage.setItem('pdv_produtos', JSON.stringify(defaultData.produtos));
            console.log('Produtos padrão inicializados');
        }

        if (!localStorage.getItem('pdv_config')) {
            localStorage.setItem('pdv_config', JSON.stringify(defaultData.config));
            console.log('Configurações padrão inicializadas');
        }

        // Inicializar outros dados se necessário
        ['pdv_vendas', 'pdv_pre_vendas', 'pdv_movimentacoes', 'pdv_clientes', 'pdv_usuarios'].forEach(key => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify([]));
            }
        });

        return true;
    }

    // Produtos padrão do sistema
    getProdutosPadrao() {
        return [
            {
                id: 1,
                codigo: "001",
                nome: "Arroz 5kg Tipo 1",
                estoque: 52.00,
                preco: 24.90,
                custo: 18.50,
                unidade: "un",
                categoria: "alimentos",
                ativo: true,
                data_cadastro: new Date().toISOString()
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
                ativo: true,
                data_cadastro: new Date().toISOString()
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
                ativo: true,
                data_cadastro: new Date().toISOString()
            },
            {
                id: 4,
                codigo: "004",
                nome: "Óleo de Soja 900ml",
                estoque: 34.00,
                preco: 7.50,
                custo: 5.80,
                unidade: "un",
                categoria: "alimentos",
                ativo: true,
                data_cadastro: new Date().toISOString()
            },
            {
                id: 5,
                codigo: "005",
                nome: "Café 500g",
                estoque: 45.00,
                preco: 18.90,
                custo: 14.50,
                unidade: "un",
                categoria: "alimentos",
                ativo: true,
                data_cadastro: new Date().toISOString()
            }
        ];
    }

    // Configurações padrão
    getConfigPadrao() {
        return {
            empresa: {
                nome: "Armazém do Bairro",
                endereco: "Rua Principal, 123 - Centro",
                telefone: "(11) 99999-9999",
                cnpj: "00.000.000/0001-00",
                email: "contato@armazem.com.br"
            },
            impressora: {
                nome: "Impressora Cupom Térmica",
                tipo: "termica",
                largura: 80,
                cortar_automatico: true,
                abrir_gaveta: false
            },
            rede: {
                modo: "local", // local, rede
                ip_servidor: "192.168.1.100",
                porta: 3000,
                sincronizacao_automatica: true,
                intervalo_sync: 30 // segundos
            },
            pdv: {
                permitir_pre_venda: true,
                exibir_estoque_venda: true,
                bloquear_venda_sem_estoque: false,
                usar_codigo_barras: true,
                desconto_maximo: 20
            },
            estoque: {
                alerta_minimo: 10,
                alerta_critico: 5,
                controlar_validade: false,
                dias_validade_alerta: 30
            }
        };
    }

    // Carregar configurações
    async loadConfig() {
        try {
            const config = localStorage.getItem('pdv_config');
            return config ? JSON.parse(config) : this.getConfigPadrao();
        } catch (error) {
            console.error('Erro ao carregar configurações:', error);
            return this.getConfigPadrao();
        }
    }

    // Salvar configurações
    async saveConfig(config) {
        try {
            localStorage.setItem('pdv_config', JSON.stringify(config));
            await this.syncData('config', config);
            return true;
        } catch (error) {
            console.error('Erro ao salvar configurações:', error);
            return false;
        }
    }

    // CRUD Produtos
    async getProdutos(filtros = {}) {
        try {
            let produtos = JSON.parse(localStorage.getItem('pdv_produtos') || '[]');
            
            // Aplicar filtros
            if (filtros.ativo !== undefined) {
                produtos = produtos.filter(p => p.ativo === filtros.ativo);
            }
            
            if (filtros.categoria) {
                produtos = produtos.filter(p => p.categoria === filtros.categoria);
            }
            
            if (filtros.busca) {
                const busca = filtros.busca.toLowerCase();
                produtos = produtos.filter(p => 
                    p.nome.toLowerCase().includes(busca) || 
                    p.codigo.toLowerCase().includes(busca)
                );
            }
            
            return produtos;
        } catch (error) {
            console.error('Erro ao buscar produtos:', error);
            return [];
        }
    }

    async getProdutoPorId(id) {
        const produtos = await this.getProdutos();
        return produtos.find(p => p.id == id) || null;
    }

    async getProdutoPorCodigo(codigo) {
        const produtos = await this.getProdutos();
        return produtos.find(p => p.codigo == codigo) || null;
    }

    async salvarProduto(produto) {
        try {
            let produtos = await this.getProdutos();
            
            if (produto.id) {
                // Atualizar produto existente
                const index = produtos.findIndex(p => p.id == produto.id);
                if (index !== -1) {
                    // Registrar movimentação se estoque foi alterado
                    if (produto.estoque !== undefined && produtos[index].estoque !== produto.estoque) {
                        await this.registrarMovimentacao({
                            produto_id: produto.id,
                            tipo: 'AJUSTE',
                            quantidade: produto.estoque - produtos[index].estoque,
                            motivo: 'Edição de produto',
                            usuario: this.getUsuarioAtual()
                        });
                    }
                    
                    produtos[index] = { ...produtos[index], ...produto, data_atualizacao: new Date().toISOString() };
                }
            } else {
                // Novo produto
                const novoId = Math.max(0, ...produtos.map(p => p.id || 0)) + 1;
                produto.id = novoId;
                produto.data_cadastro = new Date().toISOString();
                produto.ativo = produto.ativo !== false;
                
                // Registrar movimentação inicial
                if (produto.estoque && produto.estoque > 0) {
                    await this.registrarMovimentacao({
                        produto_id: novoId,
                        tipo: 'ENTRADA',
                        quantidade: produto.estoque,
                        motivo: 'Cadastro inicial',
                        usuario: this.getUsuarioAtual()
                    });
                }
                
                produtos.push(produto);
            }
            
            localStorage.setItem('pdv_produtos', JSON.stringify(produtos));
            await this.syncData('produtos', produtos);
            
            return produto.id;
        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            throw error;
        }
    }

    async excluirProduto(id) {
        try {
            let produtos = await this.getProdutos();
            produtos = produtos.filter(p => p.id != id);
            localStorage.setItem('pdv_produtos', JSON.stringify(produtos));
            await this.syncData('produtos', produtos);
            return true;
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            return false;
        }
    }

    // CRUD Vendas
    async getVendas(filtros = {}) {
        try {
            let vendas = JSON.parse(localStorage.getItem('pdv_vendas') || '[]');
            
            if (filtros.data) {
                vendas = vendas.filter(v => v.data === filtros.data);
            }
            
            if (filtros.data_inicio && filtros.data_fim) {
                vendas = vendas.filter(v => {
                    const dataVenda = new Date(v.data || v.dataHora);
                    return dataVenda >= new Date(filtros.data_inicio) && 
                           dataVenda <= new Date(filtros.data_fim);
                });
            }
            
            return vendas;
        } catch (error) {
            console.error('Erro ao buscar vendas:', error);
            return [];
        }
    }

    async registrarVenda(venda) {
        try {
            let vendas = await this.getVendas();
            const produtos = await this.getProdutos();
            
            // Gerar ID da venda
            const novoId = Math.max(0, ...vendas.map(v => v.id || 0)) + 1;
            venda.id = novoId;
            venda.data = new Date().toISOString().split('T')[0];
            venda.dataHora = new Date().toISOString();
            venda.status = 'FINALIZADA';
            
            // Atualizar estoque e registrar movimentações
            for (const item of venda.itens) {
                const produto = produtos.find(p => p.id == item.produto_id);
                if (produto) {
                    // Atualizar estoque
                    produto.estoque -= item.quantidade;
                    
                    // Registrar movimentação
                    await this.registrarMovimentacao({
                        produto_id: produto.id,
                        tipo: 'SAÍDA',
                        quantidade: item.quantidade,
                        motivo: `Venda #${novoId}`,
                        usuario: this.getUsuarioAtual(),
                        venda_id: novoId
                    });
                }
            }
            
            // Salvar produtos atualizados
            localStorage.setItem('pdv_produtos', JSON.stringify(produtos));
            
            // Adicionar venda
            vendas.push(venda);
            localStorage.setItem('pdv_vendas', JSON.stringify(vendas));
            
            // Sincronizar
            await this.syncData('vendas', [venda]);
            await this.syncData('produtos', produtos);
            
            return novoId;
        } catch (error) {
            console.error('Erro ao registrar venda:', error);
            throw error;
        }
    }

    // Pré-vendas
    async salvarPreVenda(preVenda) {
        try {
            let preVendas = JSON.parse(localStorage.getItem('pdv_pre_vendas') || '[]');
            const novoId = Math.max(0, ...preVendas.map(p => p.id || 0)) + 1;
            
            preVenda.id = novoId;
            preVenda.data = new Date().toISOString();
            preVenda.status = 'ABERTA';
            
            preVendas.push(preVenda);
            localStorage.setItem('pdv_pre_vendas', JSON.stringify(preVendas));
            
            return novoId;
        } catch (error) {
            console.error('Erro ao salvar pré-venda:', error);
            throw error;
        }
    }

    async converterPreVendaParaVenda(preVendaId) {
        try {
            let preVendas = JSON.parse(localStorage.getItem('pdv_pre_vendas') || '[]');
            const preVenda = preVendas.find(p => p.id == preVendaId);
            
            if (!preVenda) {
                throw new Error('Pré-venda não encontrada');
            }
            
            // Registrar como venda normal
            const vendaId = await this.registrarVenda({
                ...preVenda,
                status: 'FINALIZADA'
            });
            
            // Remover pré-venda
            preVendas = preVendas.filter(p => p.id != preVendaId);
            localStorage.setItem('pdv_pre_vendas', JSON.stringify(preVendas));
            
            return vendaId;
        } catch (error) {
            console.error('Erro ao converter pré-venda:', error);
            throw error;
        }
    }

    // Movimentações de estoque
    async registrarMovimentacao(movimentacao) {
        try {
            let movimentacoes = JSON.parse(localStorage.getItem('pdv_movimentacoes') || '[]');
            
            movimentacao.id = Math.max(0, ...movimentacoes.map(m => m.id || 0)) + 1;
            movimentacao.dataHora = new Date().toISOString();
            
            movimentacoes.push(movimentacao);
            localStorage.setItem('pdv_movimentacoes', JSON.stringify(movimentacoes));
            
            await this.syncData('movimentacoes', [movimentacao]);
            
            return movimentacao.id;
        } catch (error) {
            console.error('Erro ao registrar movimentação:', error);
            throw error;
        }
    }

    async getMovimentacoes(filtros = {}) {
        try {
            let movimentacoes = JSON.parse(localStorage.getItem('pdv_movimentacoes') || '[]');
            
            if (filtros.produto_id) {
                movimentacoes = movimentacoes.filter(m => m.produto_id == filtros.produto_id);
            }
            
            if (filtros.tipo) {
                movimentacoes = movimentacoes.filter(m => m.tipo === filtros.tipo);
            }
            
            if (filtros.data_inicio && filtros.data_fim) {
                movimentacoes = movimentacoes.filter(m => {
                    const dataMov = new Date(m.dataHora);
                    return dataMov >= new Date(filtros.data_inicio) && 
                           dataMov <= new Date(filtros.data_fim);
                });
            }
            
            // Ordenar por data mais recente
            movimentacoes.sort((a, b) => new Date(b.dataHora) - new Date(a.dataHora));
            
            return movimentacoes;
        } catch (error) {
            console.error('Erro ao buscar movimentações:', error);
            return [];
        }
    }

    // Sincronização em rede
    async startSyncService() {
        const config = await this.loadConfig();
        
        if (config.rede?.sincronizacao_automatica && config.rede.modo === 'rede') {
            setInterval(async () => {
                await this.syncAll();
            }, (config.rede.intervalo_sync || 30) * 1000);
        }
    }

    async syncAll() {
        if (!navigator.onLine) {
            console.log('Offline - aguardando conexão para sincronizar');
            return false;
        }

        try {
            const config = await this.loadConfig();
            
            if (config.rede.modo !== 'rede' || !config.rede.ip_servidor) {
                return false;
            }

            const syncData = {
                produtos: JSON.parse(localStorage.getItem('pdv_produtos') || '[]'),
                vendas: JSON.parse(localStorage.getItem('pdv_vendas') || '[]'),
                movimentacoes: JSON.parse(localStorage.getItem('pdv_movimentacoes') || '[]'),
                timestamp: new Date().toISOString()
            };

            // Aqui você implementaria a chamada HTTP para o servidor
            // Exemplo com fetch (comentado pois precisa de servidor real):
            /*
            const response = await fetch(`http://${config.rede.ip_servidor}:${config.rede.porta}/sync`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(syncData)
            });
            
            if (response.ok) {
                const resposta = await response.json();
                // Atualizar dados locais com resposta do servidor
                if (resposta.produtos) {
                    localStorage.setItem('pdv_produtos', JSON.stringify(resposta.produtos));
                }
                console.log('Sincronização realizada com sucesso');
                return true;
            }
            */

            console.log('Dados prontos para sincronização:', syncData);
            return true;

        } catch (error) {
            console.error('Erro na sincronização:', error);
            return false;
        }
    }

    async syncData(tipo, dados) {
        // Adiciona à fila de sincronização
        this.syncQueue.push({ tipo, dados, timestamp: new Date().toISOString() });
        
        // Tenta sincronizar imediatamente se online
        if (navigator.onLine && this.syncQueue.length > 0) {
            await this.processSyncQueue();
        }
        
        // Salva fila no localStorage para recuperação posterior
        localStorage.setItem('pdv_sync_queue', JSON.stringify(this.syncQueue));
    }

    async processSyncQueue() {
        while (this.syncQueue.length > 0) {
            const item = this.syncQueue.shift();
            // Implementar envio para servidor aqui
            console.log('Sincronizando:', item);
        }
        localStorage.removeItem('pdv_sync_queue');
    }

    // Utilitários
    getUsuarioAtual() {
        // Em um sistema real, isso viria da autenticação
        return 'admin';
    }

    async backup() {
        try {
            const backup = {
                produtos: JSON.parse(localStorage.getItem('pdv_produtos') || '[]'),
                vendas: JSON.parse(localStorage.getItem('pdv_vendas') || '[]'),
                pre_vendas: JSON.parse(localStorage.getItem('pdv_pre_vendas') || '[]'),
                movimentacoes: JSON.parse(localStorage.getItem('pdv_movimentacoes') || '[]'),
                config: JSON.parse(localStorage.getItem('pdv_config') || '{}'),
                timestamp: new Date().toISOString()
            };

            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `backup-pdv-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);

            return true;
        } catch (error) {
            console.error('Erro ao criar backup:', error);
            return false;
        }
    }

    async restore(backupData) {
        try {
            const backup = JSON.parse(backupData);
            
            // Validar estrutura do backup
            if (!backup.produtos || !backup.config) {
                throw new Error('Backup inválido');
            }

            // Restaurar dados
            localStorage.setItem('pdv_produtos', JSON.stringify(backup.produtos));
            localStorage.setItem('pdv_vendas', JSON.stringify(backup.vendas || []));
            localStorage.setItem('pdv_pre_vendas', JSON.stringify(backup.pre_vendas || []));
            localStorage.setItem('pdv_movimentacoes', JSON.stringify(backup.movimentacoes || []));
            localStorage.setItem('pdv_config', JSON.stringify(backup.config));

            console.log('Backup restaurado com sucesso');
            return true;
        } catch (error) {
            console.error('Erro ao restaurar backup:', error);
            throw error;
        }
    }
}

// Instância global do banco de dados
const database = new DatabasePDV();

// Funções globais para compatibilidade
async function inicializarBancoDados() {
    return await database.init();
}

// Exportar para uso global
window.database = database;
window.inicializarBancoDados = inicializarBancoDados;